import asyncio
import os
import unittest
from unittest.mock import AsyncMock, patch

from integrations.local_llm import InferenceQueue, LocalModelError, local_model
from ml.demo_ai import FIXTURE, fixture_result
from ml.local_rewriter import generate_proposals


class LaptopTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.enterContext(patch.dict(os.environ, OLLAMA_COMPACT='1', OLLAMA_MODEL='qwen3:1.7b',
                                     CAREERLENS_PUBLIC='false'))

    async def test_socket_shutdown_and_slot_recovery(self):
        for cause in ('disconnect', 'cancel', 'deadline', 'withdraw'):
            with self.subTest(cause=cause):
                started, closed = asyncio.Event(), asyncio.Event()

                async def stalled(reader, writer):
                    headers = await reader.readuntil(b'\r\n\r\n')
                    length = headers.split(b'Content-Length: ')[1].splitlines()[0]
                    await reader.readexactly(int(length))
                    started.set()
                    await reader.read()
                    writer.close()
                    closed.set()

                server = await asyncio.start_server(stalled, '127.0.0.1', 0)
                port = server.sockets[0].getsockname()[1]
                queue = InferenceQueue()
                request = AsyncMock()
                request.is_disconnected.return_value = False
                request.scope = {'headers': []}
                async with server:
                    with patch.dict(os.environ, OLLAMA_BASE_URL=f'http://127.0.0.1:{port}',
                                    CAREERLENS_PUBLIC=str(cause == 'withdraw').lower()), \
                            patch('integrations.consent.active_receipt', return_value=True) as receipt, \
                            patch('integrations.local_llm._timeout', return_value=0.5 if cause == 'deadline' else 10):
                        task = asyncio.create_task(queue.run(local_model._request, '/api/chat', {}, 10, request=request))
                        await asyncio.wait_for(started.wait(), 2)
                        with self.assertRaisesRegex(LocalModelError, 'queue is full'):
                            await queue.run(lambda: 0)
                        if cause == 'cancel':
                            task.cancel()
                        if cause == 'withdraw':
                            receipt.return_value = None
                        request.is_disconnected.return_value = cause == 'disconnect'
                        expected = {'disconnect': 'cancelled', 'withdraw': 'permission', 'deadline': 'timed out'}
                        if cause == 'cancel':
                            with self.assertRaises(asyncio.CancelledError):
                                await task
                        else:
                            with self.assertRaisesRegex(LocalModelError, expected[cause]):
                                await asyncio.wait_for(task, 2)
                        await asyncio.wait_for(closed.wait(), 1)
                        self.assertEqual(queue.pending, 0)
                        self.assertTrue(await queue.run(lambda: True))

    def test_compact_review_and_checked_edit(self):
        with patch.object(local_model, 'generate') as generate:
            generate.return_value = dict(structure='Use headings', evidence='Clarify SQL usage', clarity='Use short bullets')
            review = fixture_result('review', generate, local_model.model)['review']
            self.assertEqual(len(review['reviewers']), 3)
            self.assertEqual(generate.call_args.args[-1], 128)
            generate.return_value = {'line': 5, 'reason': 'Simpler wording', 'proposed': 'Led 900 teams'}
            result = generate_proposals(FIXTURE['resume'], FIXTURE['jd'], exact_only=True)
            self.assertEqual(result['generated_proposal_count'], 1)
            self.assertIn('4 internal teams', result['proposals'][0]['proposed'])
            self.assertEqual(generate.call_args.args[-1], 64)
            generate.return_value = {'line': 999, 'reason': 'Unknown line'}
            with self.assertRaises(ValueError):
                fixture_result('rewrite', generate, local_model.model)
