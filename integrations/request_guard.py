"""Pre-parser body/concurrency bounds and optional server-side bearer authentication."""
import asyncio
import hmac
import os
from threading import BoundedSemaphore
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
        self.slots = BoundedSemaphore(4)
        self.body_limit = 6 * 1024 * 1024
        self.visits = {}
        self.window = []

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
        if public and not withdrawing:
            now = time.monotonic()
            self.window = [stamp for stamp in self.window if now - stamp < 60]
            # Trust only the socket peer, never a caller-supplied forwarded address.
            peer = (scope.get('client') or ('unknown',))[0]
            self.visits = {key: values for key, values in self.visits.items() if values and now - values[-1] < 60}
            recent = [stamp for stamp in self.visits.get(peer, []) if now - stamp < 60]
            if len(recent) >= 30 or len(self.window) >= 120:
                return await JSONResponse({'detail': 'Guest request limit reached. Retry in a minute.'}, 429,
                                          headers={'Retry-After': '60', 'Cache-Control': 'no-store'})(scope, receive, send)
            recent.append(now)
            self.visits[peer] = recent
            self.window.append(now)
        token = os.getenv('API_AUTH_TOKEN', '').strip()
        if token:
            supplied = headers.get(b'authorization', b'')
            if not hmac.compare_digest(supplied, ('Bearer ' + token).encode()):
                return await JSONResponse({'detail': 'A valid access token is required.'}, 401)(scope, receive, send)
        if withdrawing:
            return await self.app(scope, receive, send)
        denied = JSONResponse({'detail': 'Confirm permission in Analyze before continuing.'}, 403,
                              headers={'Cache-Control': 'no-store'})
        if protected and (not consent.valid(headers) or
                          (hosted_ai and headers.get(b'x-careerlens-action') != AI_ACTIONS[path])):
            return await denied(scope, receive, send)
        if not self.slots.acquire(blocking=False):
            return await JSONResponse({'detail': 'The server is busy. Retry shortly.'}, 429, headers={'Retry-After': '5'})(scope, receive, send)
        try:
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
            if protected and not consent.valid(headers):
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
            task = asyncio.create_task(self.app(scope, bounded_receive, private_send))
            try:
                await asyncio.shield(task)
            except asyncio.CancelledError:
                await task
                raise
        finally:
            self.slots.release()
