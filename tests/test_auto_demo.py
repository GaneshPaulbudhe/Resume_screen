"""Fictional-only transport, per-operation fallback and bounded inference."""
import asyncio
import os
import threading
import unittest
from unittest.mock import patch

from fastapi import HTTPException
from fastapi.testclient import TestClient

import main
from integrations.demo_service import app as provider_app
from integrations.local_llm import InferenceQueue, LocalModelError
from ml import demo_ai


class DemoTests(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch.dict(os.environ, CAREERLENS_PUBLIC='true', CAREERLENS_HOSTED_AI='true',
                                     CAREERLENS_FICTIONAL_DEMO='true', CAREERLENS_GEMINI_SERVICE='true',
                                     OLLAMA_MODEL='qwen3:1.7b', API_AUTH_TOKEN=''))
        self.enterContext(patch.object(main.app, 'middleware_stack', None))
        self.enterContext(patch.object(demo_ai, 'primary', demo_ai.DemoProvider()))
        self.client = self.enterContext(TestClient(main.app))
        self.url = '/api/workspace/ai-demo'

    def test_input_rejected_in_both_processes(self):
        with patch('ml.demo_ai.requests.Session') as outbound:
            provider = TestClient(provider_app)
            for field in ('resume', 'jobDescription', 'prompt', 'provider', 'sample', 'edits'):
                payload = {'operation': 'review', field: 'PRIVATE_MARKER'}
                for client, path in ((self.client, self.url), (provider, '/demo')):
                    response = client.post(path, json=payload)
                    self.assertEqual(response.status_code, 422)
                    self.assertNotIn('PRIVATE_MARKER', response.text)
            outbound.assert_not_called()

    def test_success_only_forwards_operation(self):
        with patch('ml.demo_ai.requests.Session') as factory, patch.object(demo_ai.local_model, 'generate') as fallback:
            session = factory.return_value.__enter__.return_value
            proxy = session.post.return_value
            proxy.status_code = 200
            proxy.content = b'{}'
            proxy.json.return_value = dict(proposals=[], advisory=[], note='No edits.', generated_proposal_count=0)
            response = self.client.post(self.url, json={'operation': 'rewrite'}, headers={'X-Secret': 'PRIVATE_MARKER'})
            self.assertEqual(response.json()['provider'], 'gemini')
            args = session.post.call_args.kwargs
            self.assertEqual(args['json'], {'operation': 'rewrite'})
            self.assertNotIn('PRIVATE_MARKER', str(args))
            self.assertFalse(session.trust_env)
            fallback.assert_not_called()

    def test_transient_failure_has_cooldown_then_recovers(self):
        with patch('ml.demo_ai._gemini', side_effect=[HTTPException(503), ValueError(), {'review': {}}]) as external, \
             patch.object(demo_ai.local_model, 'generate', return_value={'edits': []}) as ai:
            for reason in ['gemini_unavailable', 'gemini_unavailable', 'gemini_cooldown']:
                data = self.client.post(self.url, json={'operation': 'rewrite'}).json()
                self.assertEqual((data['provider'], data['fallback_reason']), ('qwen', reason))
                self.assertNotIn('proposalToken', data)
                self.assertEqual(ai.call_args.args[1]['resume'], demo_ai.FIXTURE['resume'])
            self.assertEqual(external.call_count, 2)
            demo_ai.primary.until = 0
            self.assertEqual(self.client.post(self.url, json={'operation': 'review'}).json()['provider'], 'gemini')

    def test_rate_limit_and_unavailable_qwen_keep_rules(self):
        with patch('ml.demo_ai._gemini', side_effect=HTTPException(429, headers={'Retry-After': '90'})) as external, \
             patch.object(demo_ai.local_model, 'generate', side_effect=LocalModelError('busy')):
            result = self.client.post(self.url, json={'operation': 'review'}).json()
            self.assertEqual(result['provider'], 'baseline')
            self.assertIn('requirements', result['baseline'])
            self.assertGreater(demo_ai.primary.until, demo_ai.time.monotonic() + 80)
            result = self.client.post(self.url, json={'operation': 'rewrite'}).json()
            self.assertTrue(result['proposals'])
            self.assertEqual(result['provider'], 'baseline')
            self.assertNotIn('proposalToken', result)
            external.assert_called_once()

    def test_retry_after_http_date_and_numeric(self):
        from integrations.writing_tips import _retry_seconds
        with patch('integrations.writing_tips.time.time', return_value=100):
            self.assertEqual(_retry_seconds('Thu, 01 Jan 1970 00:05:00 GMT'), 200)
            self.assertEqual(_retry_seconds('120'), 120)
            self.assertEqual(_retry_seconds(None), 0)

    def test_no_key_never_sends_documents(self):
        with patch.dict(os.environ, CAREERLENS_GEMINI_SERVICE='false', CAREERLENS_HOSTED_AI='false'), \
             patch('ml.demo_ai.requests.Session') as transport:
            self.assertTrue(self.client.get('/api/workspace/capabilities').json()['ai_demo'])
            self.assertEqual(self.client.post(self.url, json={'operation': 'rewrite'}).json()['provider'], 'baseline')
            transport.assert_not_called()


class QueueTests(unittest.IsolatedAsyncioTestCase):
    async def test_one_active_two_waiting_cancel_and_recover(self):
        queue = InferenceQueue()
        release = threading.Event()
        started = threading.Event()
        def first():
            started.set()
            release.wait(5)
        current = asyncio.create_task(queue.run(first))
        self.assertTrue(await asyncio.to_thread(started.wait, 2))
        second = asyncio.create_task(queue.run(lambda: 2))
        third = asyncio.create_task(queue.run(lambda: 3))
        await asyncio.sleep(0)
        try:
            with self.assertRaises(LocalModelError):
                await queue.run(lambda: 4)
            second.cancel()
            with self.assertRaises(asyncio.CancelledError):
                await second
            self.assertEqual(queue.pending, 2)
            self.assertFalse(third.done())
        finally:
            release.set()
        await current
        self.assertEqual(await third, 3)
        self.assertEqual(queue.pending, 0)
