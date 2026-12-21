import asyncio
import types
import unittest
from unittest.mock import patch
from integrations.request_guard import RequestGuard


class UploadDeadlineTests(unittest.IsolatedAsyncioTestCase):
    async def simulate(self, elapsed):
        messages = []
        async def endpoint(scope, receive, send):
            self.assertEqual((await receive())['body'], b'fictional')
            await send({'type': 'http.response.start', 'status': 200, 'headers': []})
            await send({'type': 'http.response.body', 'body': b'ok'})
        async def receive():
            await asyncio.sleep(0.02)
            return {'type': 'http.request', 'body': b'fictional', 'more_body': False}
        async def send(message):
            messages.append(message)
        clock = iter([0, elapsed])
        with patch.dict('os.environ', {'API_AUTH_TOKEN': '', 'CAREERLENS_PUBLIC': 'false'}), patch('integrations.request_guard.time', types.SimpleNamespace(monotonic=lambda: next(clock))):
            await RequestGuard(endpoint)({'type': 'http', 'path': '/api/analyze-pdf', 'method': 'POST', 'headers': []}, receive, send)
        return messages[0]['status']

    async def test_slow_upload_within_deadline_reaches_parser(self):
        self.assertEqual(await self.simulate(60), 200)

    async def test_upload_deadline_remains_bounded(self):
        self.assertEqual(await self.simulate(121), 408)
