"""Upload cleanup and interrupted-body checks with fictional inputs only."""
import asyncio
import os
import tempfile
import unittest
from unittest.mock import AsyncMock, patch

from fastapi import HTTPException, UploadFile
import main
from integrations.consent import Receipt
from integrations.request_guard import RequestGuard
from ml import guest_workspace


class UploadPrivacyTests(unittest.IsolatedAsyncioTestCase):
    async def test_permission_checked_before_body_and_again_before_dispatch(self):
        scope = {'type': 'http', 'path': '/api/workspace/extract', 'method': 'POST',
                 'headers': [], 'client': ('127.0.0.1', 1)}
        for checks, reads in [([None], 0), ([Receipt('test', float('inf')), None], 1)]:
            with self.subTest(checks=checks), \
                    patch.dict(os.environ, {'CAREERLENS_PUBLIC': 'true', 'API_AUTH_TOKEN': ''}), \
                    patch('integrations.request_guard.consent.active_receipt', side_effect=checks):
                app, send = AsyncMock(), AsyncMock()
                receive = AsyncMock(return_value={'type': 'http.request', 'body': b'fictional PDF'})
                await RequestGuard(app)(scope, receive, send)
                self.assertEqual(receive.await_count, reads)
                self.assertEqual(send.await_args_list[0].args[0]['status'], 403)
                app.assert_not_awaited()

    async def test_spooled_upload_closed_on_success_failure_and_timeout(self):
        for route in ('guest', 'main'):
            for outcome in ('success', 'failure', 'timeout'):
                with self.subTest(route=route, outcome=outcome):
                    stream = tempfile.SpooledTemporaryFile(max_size=100)
                    stream.write(b'%PDF-' + b'fictional' * 200)
                    stream.seek(0)
                    upload = UploadFile(stream, filename='fictional.pdf')
                    target = 'ml.guest_workspace.parse_guest_pdf' if route == 'guest' else 'main.extract_pdf_isolated'
                    effect = None if outcome == 'success' else HTTPException(408 if outcome == 'timeout' else 400, 'Fictional parser failure')
                    parsed = {'text': 'Fictional SQL resume', 'warnings': [], 'methods': ['pdf_text']}
                    with patch(target, return_value=parsed, side_effect=effect), \
                            patch('main.check_resume_input'), \
                            patch('main.perform_analysis', new=AsyncMock(return_value={'warnings': []})):
                        try:
                            if route == 'guest':
                                await guest_workspace.extract(upload, '')
                            else:
                                await main.analyze_pdf_resume(upload, 'SQL role', False, False, False, False, False, '', False)
                        except HTTPException as exc:
                            self.assertNotEqual(outcome, 'success')
                            self.assertEqual(exc.status_code, 408 if outcome == 'timeout' else 400)
                        else:
                            self.assertEqual(outcome, 'success')
                    self.assertTrue(stream.closed)

    async def test_disconnect_before_complete_body_does_not_invoke_parser(self):
        app = AsyncMock()
        guard = RequestGuard(app)
        receive = AsyncMock(side_effect=[{'type': 'http.request', 'body': b'fictional partial PDF', 'more_body': True},
                                        {'type': 'http.disconnect'}])
        scope = {'type': 'http', 'path': '/api/workspace/extract', 'method': 'POST', 'headers': [], 'client': ('127.0.0.1', 1)}
        with patch.dict(os.environ, {'CAREERLENS_PUBLIC': 'true', 'API_AUTH_TOKEN': ''}), \
                patch('integrations.request_guard.consent.active_receipt', return_value=Receipt('test', float('inf'))):
            await guard(scope, receive, AsyncMock())
        self.assertEqual(receive.await_count, 2)
        app.assert_not_awaited()
        # Every interrupted request released its admission slot.
        for _ in range(4):
            self.assertTrue(await guard._admit(False))
        self.assertFalse(await guard._admit(False))

    async def test_burst_queue_bounded_and_cancel_safe(self):
        guard = RequestGuard(AsyncMock())
        for _ in range(4):
            self.assertTrue(await guard._admit(False))
        waiting = [asyncio.create_task(guard._admit(True)) for _ in range(4)]
        await asyncio.sleep(0)
        self.assertEqual(guard.waiting, 4)
        self.assertFalse(await guard._admit(True))
        self.assertFalse(await guard._admit(False))
        waiting[0].cancel()
        with self.assertRaises(asyncio.CancelledError):
            await waiting[0]
        guard.slots.release()
        self.assertTrue(await waiting[1])
        self.assertEqual(await asyncio.gather(*waiting[2:]), [False, False])
        self.assertEqual(guard.waiting, 0)
        self.assertTrue(guard.slots.locked())


if __name__ == '__main__':
    unittest.main()
