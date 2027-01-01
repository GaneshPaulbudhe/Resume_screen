"""Only the built-in fixture may reach the demo transport. Never accept document text."""
import asyncio
import json
import os
from pathlib import Path
import time
from typing import Literal

import requests
from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict

from integrations.local_llm import document_ai_enabled, inference_queue, local_model, LocalModelError
from integrations.writing_tips import generate_demo_json, tip_status, _retry_seconds
from ml.local_review import review_documents
from ml.local_rewriter import generate_proposals
from ml.rewrite_workflow import proposals

FIXTURE = json.loads((Path(__file__).resolve().parents[1] / 'data/edit_demo.json').read_text(encoding='utf-8'))


class DemoRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    operation: Literal['review', 'rewrite']


def demo_enabled():
    return os.getenv('CAREERLENS_FICTIONAL_DEMO') == 'true' or tip_status()


def fixture_result(operation, generate, model):
    resume, job = FIXTURE['resume'], FIXTURE['jd']
    if operation == 'review':
        return {'review': review_documents(resume, job, generate, model)}
    result = generate_proposals(resume, job, generate=generate, model=model, exact_only=True)
    return {k: result[k] for k in ('proposals', 'advisory', 'note', 'generated_proposal_count')}


def _gemini(operation):
    if os.getenv('CAREERLENS_GEMINI_SERVICE') == 'true':
        # Dedicated private network. No client headers, tokens, URLs or text.
        with requests.Session() as session:
            session.trust_env = False
            response = session.post('http://gemini:8080/demo', json={'operation': operation},
                                    timeout=(2, 15), allow_redirects=False)
            if response.status_code != 200 or len(response.content) > 200_000:
                raise HTTPException(503, 'Demo service unavailable.', headers={
                    'Retry-After': response.headers.get('Retry-After', '0')})
            result = response.json()
            if operation == 'review':
                if len(result['review']['reviewers']) != 3:
                    raise ValueError('Invalid review')
                return {'review': result['review']}
            return {k: result[k] for k in ('proposals', 'advisory', 'note', 'generated_proposal_count')}
    if tip_status():
        return fixture_result(operation, generate_demo_json, 'Gemini')
    raise HTTPException(503, 'No demo key.')


class DemoProvider:
    def __init__(self):
        self.failures = 0
        self.until = 0

    async def call(self, operation):
        if time.monotonic() < self.until:
            return None, 'gemini_cooldown'
        if os.getenv('CAREERLENS_GEMINI_SERVICE') != 'true' and not tip_status():
            return None, 'gemini_unconfigured'
        try:
            result = await asyncio.wait_for(asyncio.to_thread(_gemini, operation), timeout=15)
        except (HTTPException, requests.RequestException, TimeoutError, ValueError, TypeError, KeyError, IndexError, AttributeError) as exc:
            self.failures += 1
            delay = (getattr(exc, 'headers', None) or {}).get('Retry-After', '0')
            seconds = _retry_seconds(delay)
            if self.failures >= 2 or seconds:
                self.until = max(self.until, time.monotonic() + max(60, seconds))
            return None, 'gemini_unavailable'
        self.failures = 0
        return result, None


primary = DemoProvider()


async def run_demo(operation, request=None):
    if not demo_enabled():
        raise HTTPException(503, 'The fictional demo is unavailable. You can still explore the sample without AI.')
    result, reason = await primary.call(operation)
    if result is not None:
        return {**result, 'provider': 'gemini', 'fallback_reason': None}
    if document_ai_enabled() and local_model.model == 'qwen3:1.7b':
        try:
            result = await inference_queue.run(fixture_result, operation, local_model.generate, local_model.model,
                                               request=request, fixture=True)
            return {**result, 'provider': 'qwen', 'fallback_reason': reason}
        except (LocalModelError, ValueError, TypeError, KeyError, IndexError, AttributeError):
            pass
    baseline = {'provider': 'baseline', 'fallback_reason': reason,
                'note': 'AI is unavailable. Showing rule-based checks and suggestions.'}
    if operation == 'rewrite':
        baseline.update(proposals=proposals(FIXTURE['resume']), advisory=[], generated_proposal_count=0)
    return baseline
