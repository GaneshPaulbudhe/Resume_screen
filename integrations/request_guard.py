"""Pre-parser body/concurrency bounds and optional server-side bearer authentication."""
import asyncio
import hmac
import math
import os
import time
from starlette.responses import JSONResponse

from integrations import consent

AI_ACTIONS = {'/api/workspace/review': b'review', '/api/rewrite-proposals': b'rewrite'}
NO_DOCUMENT = {'/api/consent', '/api/workspace/capabilities', '/api/workspace/tips',
               '/api/workspace/ai-demo', '/api/jobs', '/api/career-roles',
               '/api/career-explore', '/api/salary-references'}

PUBLIC_ROUTES = {'/api/consent', '/api/workspace/capabilities', '/api/workspace/analyze', '/api/workspace/audit',
                 '/api/workspace/export', '/api/workspace/extract', '/api/workspace/tips', '/api/workspace/ai-demo',
                 '/api/analyze', '/api/analyze-pdf', '/api/optimize-preview', '/api/export-reviewed',
                 '/api/jobs', '/api/career-roles', '/api/career-recommendations', '/api/career-explore',
                 '/api/salary-references', '/api/salary-compare'}


class RequestGuard:
    def __init__(self, app):
        self.app = app
        self.slots = asyncio.BoundedSemaphore(4)
        self.waiting = 0
        self.body_limit = 6 * 1024 * 1024
        self.visits = {}
        self.window = []

    async def _admit(self, queueable):
        # One ASGI loop. Allow a short burst without buffering any extra bodies.
        if not self.slots.locked():
            return await self.slots.acquire()
        if not queueable or self.waiting >= 4:
            return False
        self.waiting += 1
        try:
            async with asyncio.timeout(0.5):
                return await self.slots.acquire()
        except TimeoutError:
            return False
        finally:
            self.waiting -= 1

    def _retry_after(self, scope, receipt: consent.Receipt | None) -> int:
        """Account synchronously on the single worker before reading the body."""
        now = time.monotonic()
        cutoff = now - 60
        self.window = [stamp for stamp in self.window if stamp > cutoff]
        if len(self.window) >= 120:
            return math.ceil(self.window[0] - cutoff)

        # Next proxies visitors through one socket peer. Only a server-issued,
        # unexpired receipt earns its own budget. Never trust forwarded addresses.
        if receipt is None:
            peer = (scope.get('client') or ('unknown',))[0]
            self.visits = {key: stamps for key, stamps in self.visits.items() if stamps[-1] > cutoff}
            # Page loads and capability refreshes must not starve consent renewal.
            bucket = (peer, scope['path'] == '/api/consent')
            recent = self.visits.setdefault(bucket, [])
        else:
            recent = receipt.visits
        recent[:] = [stamp for stamp in recent if stamp > cutoff]
        if len(recent) >= 30:
            return math.ceil(recent[0] - cutoff)
        recent.append(now)
        self.window.append(now)
        return 0

    async def __call__(self, scope, receive, send):
        public = os.getenv('CAREERLENS_PUBLIC') == 'true'
        path = scope.get('path', '')
        hosted_ai = os.getenv('CAREERLENS_HOSTED_AI') == 'true' and path in AI_ACTIONS and scope.get('method') == 'POST'
        if public and scope['type'] == 'http' and not hosted_ai and path not in PUBLIC_ROUTES | {'/', '/health'}:
            return await JSONResponse({'detail': 'Not available on the guest service.'}, 404)(scope, receive, send)
        if scope['type'] != 'http' or not scope['path'].startswith('/api/') or scope['method'] == 'OPTIONS':
            return await self.app(scope, receive, send)
        headers = dict(scope['headers'])
        protected = public and path not in NO_DOCUMENT
        if public and path in {'/api/jobs', '/api/career-roles'} and (scope['method'] != 'POST' or scope.get('query_string')):
            return await JSONResponse({'detail': 'Use a POST body for search.'}, 405)(scope, receive, send)
        withdrawing = path == '/api/consent' and scope['method'] == 'DELETE'
        # Grant requests share a separate peer quota even if sent with an old receipt.
        receipt = consent.active_receipt(headers) if public and path != '/api/consent' else None
        if public and not withdrawing:
            delay = self._retry_after(scope, receipt)
            if delay:
                return await JSONResponse({'detail': 'Guest request limit reached. Retry shortly.'}, 429,
                                          headers={'Retry-After': str(delay), 'Cache-Control': 'no-store'})(scope, receive, send)
        token = os.getenv('API_AUTH_TOKEN', '').strip()
        if token:
            supplied = headers.get(b'authorization', b'')
            if not hmac.compare_digest(supplied, ('Bearer ' + token).encode()):
                return await JSONResponse({'detail': 'A valid access token is required.'}, 401)(scope, receive, send)
        if withdrawing:
            return await self.app(scope, receive, send)
        denied = JSONResponse({'detail': 'Confirm permission in Analyze before continuing.'}, 403,
                              headers={'Cache-Control': 'no-store'})
        if protected and (receipt is None or
                          (hosted_ai and headers.get(b'x-careerlens-action') != AI_ACTIONS[path])):
            return await denied(scope, receive, send)
        queueable = protected and path in {'/api/analyze', '/api/workspace/analyze',
                                           '/api/workspace/audit', '/api/workspace/export', '/api/export-reviewed'}
        if not await self._admit(queueable):
            return await JSONResponse({'detail': 'The server is busy. Retry shortly.'}, 429, headers={'Retry-After': '5', 'Cache-Control': 'no-store'})(scope, receive, send)
        try:
            if queueable and consent.active_receipt(headers) is not receipt:
                return await denied(scope, receive, send)
            content_length = headers.get(b'content-length')
            if content_length:
                try:
                    oversized = int(content_length) > self.body_limit
                except ValueError:
                    return await JSONResponse({'detail': 'Invalid content length.'}, 400)(scope, receive, send)
                if oversized:
                    return await JSONResponse({'detail': 'Request body exceeds 6 MB.'}, 413)(scope, receive, send)
            body, total = [], 0
            deadline = time.monotonic() + 120
            while True:
                try:
                    message = await asyncio.wait_for(receive(), timeout=max(0.001, deadline-time.monotonic()))
                except asyncio.TimeoutError:
                    return await JSONResponse({'detail': 'Request upload timed out.'}, 408)(scope, receive, send)
                if message['type'] == 'http.disconnect':
                    return
                chunk = message.get('body', b''); total += len(chunk)
                if total > self.body_limit:
                    return await JSONResponse({'detail': 'Request body exceeds 6 MB.'}, 413)(scope, receive, send)
                body.append(chunk)
                if not message.get('more_body', False):
                    break
            if protected and consent.active_receipt(headers) is not receipt:
                return await denied(scope, receive, send)
            delivered = False
            async def bounded_receive():
                nonlocal delivered
                if not delivered:
                    delivered = True
                    return {'type': 'http.request', 'body': b''.join(body), 'more_body': False}
                return await receive()
            async def private_send(message):
                if message['type'] == 'http.response.start':
                    message['headers'] = [*message.get('headers', []), (b'cache-control', b'no-store'), (b'x-content-type-options', b'nosniff')]
                await send(message)
            # Keep the slot until real processing finishes, including client cancellation.
            binding = consent.preview_key.set(receipt.preview_key if receipt else None)
            try:
                task = asyncio.create_task(self.app(scope, bounded_receive, private_send))
            finally:
                consent.preview_key.reset(binding)
            try:
                await asyncio.shield(task)
            except asyncio.CancelledError:
                await task
                raise
        finally:
            self.slots.release()
