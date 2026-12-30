"""Task 7 job filters use only fictional listings in automated tests."""
import json
import unittest
from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

from integrations.job_boards import Arbeitnow, RemoteOK, classify_location
from main import app


class JobDiscoveryTests(unittest.TestCase):
    def test_remote_eligibility_requires_location(self):
        for label in ('Worldwide', 'Remote', '', 'Asia', 'Anywhere except India', 'Outside India', 'India excluded'):
            with self.subTest(label=label):
                self.assertEqual(classify_location(label, True), 'unknown')
        self.assertEqual(classify_location('Bengaluru', True, 'Hybrid structure'), 'india')
        self.assertEqual(classify_location('Pune', False), 'india')
        self.assertEqual(classify_location('Remote within India', True), 'remote_india')
        self.assertEqual(classify_location('US Only', True), 'international')
        self.assertEqual(classify_location('Berlin', False), 'international')

    def test_filter_precedes_limit_and_preserves_attribution(self):
        rows = [{'legal': 'Source terms'}]
        for i, location in enumerate(['Worldwide', 'US only', 'India']):
            rows.append(dict(id=i+1, position='Analyst', company='Example', location=location,
                             url=f'https://remoteok.com/remote-jobs/{i+1}', description='<p>SQL</p><script>bad()</script>'))
        reply = MagicMock()
        reply.__enter__.return_value = reply
        reply.iter_content.return_value = [json.dumps(rows).encode()]
        with patch('integrations.job_boards.requests.get', return_value=reply) as get:
            board = RemoteOK()
            with patch('main.remote_job_board', board), TestClient(app) as client:
                payload = dict(source='remoteok', query='SQL', location='remote_india', limit=1)
                result = client.post('/api/jobs', json=payload)
                self.assertEqual(result.status_code, 200)
                job, = result.json()['jobs']
                self.assertEqual(job['id'], 'remoteok-3')
                self.assertEqual(job['source'], 'Remote OK')
                self.assertEqual(job['url'], rows[3]['url'])
                self.assertTrue(job['description_available'])
                self.assertEqual(job['description'], 'SQL')
                self.assertEqual(client.post('/api/jobs', json={**payload, 'location':'invalid'}).status_code, 422)
            self.assertEqual(len(board.search()['jobs']), 3)
            self.assertEqual(get.call_count, 1)
            self.assertNotIn('SQL', str(get.call_args))

    def test_missing_and_oversized_descriptions_are_link_only(self):
        board = Arbeitnow()
        fixture = dict(slug='example', title='Analyst', url='https://www.arbeitnow.com/jobs/test', location='India')
        for desc in [None, '<script>bad()</script>', 'x' * 50001]:
            job = board._listing({**fixture, 'description':desc})
            self.assertFalse(job['description_available'])
            self.assertEqual(job['description'], '')
            self.assertEqual(job['eligibility'], 'india')
        self.assertIsNone(board._listing({**fixture, 'url':'https://other@arbeitnow.com/jobs/test'}))

    def test_unavailable_provider_prompts_manual_fallback(self):
        with patch('main.job_board.search', side_effect=TimeoutError), TestClient(app) as client:
            response = client.post('/api/jobs', json={})
            self.assertEqual(response.status_code, 502)
            self.assertIn('Paste', response.json()['detail'])
