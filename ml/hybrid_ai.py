"""Only masked text crosses the Gemini boundary. Validate all results on the originals."""
import json
import os
import re
from typing import Literal

import requests
from fastapi import HTTPException
from pydantic import Field

from integrations.local_llm import inference_queue, local_model, LocalModelError
from integrations.writing_tips import generate_json
from ml.document_privacy import approved_pair, _TOKEN
from ml.local_review import LocalReport, REVIEW_PROMPT, StrictModel, review_documents, review_locally
from ml.local_rewriter import RewriteBatch, generate_proposals
from ml.skills import extract_skills
from ml.rewrite_workflow import constrained_rewrite


class MaskedRequest(StrictModel):
    operation: Literal['review', 'rewrite']
    resume: str = Field(min_length=1, max_length=100000)
    job: str = Field(min_length=1, max_length=100000)


def generate_masked(request: MaskedRequest):
    """Build every derived field here, exclusively from the masked documents."""
    if os.getenv('CAREERLENS_MASKED_GEMINI') != 'true':
        raise HTTPException(503, 'Masked document processing is disabled.')
    if ('[NAME_' not in request.resume
            or re.search(r'@|https?://|\d{7}|confidential|proprietary|\bNDA\b',
                         request.resume + '\n' + request.job, re.I)):
        raise HTTPException(422, 'The masked text requires local processing.')
    data = {'resume': request.resume, 'job': request.job}
    rule = (' Preserve bracketed placeholders verbatim in quotes and edits, in their original order. '
            'Do not guess identities or use placeholders in explanations.')
    if request.operation == 'review':
        data['existing_skills'] = list(extract_skills(request.resume))
        return generate_json(REVIEW_PROMPT + rule, data, LocalReport.model_json_schema())
    # Offer the same constrained alternatives as Qwen, derived only from masked lines.
    data['approved_examples'] = [
        {'line': n, 'original': line, 'proposed': match[0]}
        for n, line in enumerate(request.resume.splitlines(), 1)
        if len(line) <= 1500 and (match := constrained_rewrite(line))
    ][:20]
    instruction = ('Select up to four relevant edits from approved_examples. Copy line, original and proposed '
                   'verbatim including punctuation and bullet markers. Explain each choice without identifiers. '
                   'Return an empty edits array if none qualify.')
    return generate_json(instruction + rule, data, RewriteBatch.model_json_schema(), 1800)


def _send(request):
    if os.getenv('CAREERLENS_GEMINI_SERVICE') != 'true':
        return generate_masked(request)
    with requests.Session() as session:
        session.trust_env = False
        response = session.post('http://gemini:8080/masked', json=request.model_dump(),
                                timeout=(2, 22), allow_redirects=False)
        if response.status_code != 200 or len(response.content) > 200_000:
            raise HTTPException(response.status_code if response.status_code != 200 else 502, 'Masked request unavailable.')
        return response.json()


def _restore_review(raw, cv, jd):
    report = LocalReport.model_validate(raw).model_dump()
    # Only expand placeholders inside actual source excerpts. Never interpolate
    # an arbitrary model-generated string with contact details.
    def quote(value, *sources):
        if not _TOKEN.search(value):
            return value
        for source in sources:
            if value in source.text:
                return source.restore(value, value)
        raise ValueError('Unrecognized masked quote.')

    for reviewer in report['reviewers']:
        for key in ('strengths', 'concerns'):
            for finding in reviewer[key]:
                sources = (cv,) if key == 'strengths' else (cv, jd)
                finding['evidence'] = [quote(q, *sources) for q in finding['evidence']]
    for item in report['alignment']:
        item['resume_quote'] = quote(item['resume_quote'], cv)
        item['job_quote'] = quote(item['job_quote'], jd)
    for item in report['job_flags']:
        item['phrase'] = quote(item['phrase'], jd)
    for item in report['career_options']:
        item['evidence'] = [quote(q, cv) for q in item['evidence']]
    for item in report['entities']:
        source = cv if item['source'] == 'resume' else jd
        item['quote'] = quote(item['quote'], source)
        item['name'] = quote(item['name'], source)
    if _TOKEN.search(json.dumps(report)):
        raise ValueError('Unresolved placeholder in feedback.')
    return report


def _restore_edits(raw, cv):
    batch = RewriteBatch.model_validate(raw)
    lines = cv.text.splitlines()
    for edit in batch.edits:
        if edit.line > len(lines) or lines[edit.line - 1] != edit.original:
            raise ValueError('Masked source line changed.')
        edit.proposed = cv.restore(edit.original, edit.proposed)
        edit.original = cv.restore(edit.original, edit.original)
    if _TOKEN.search(batch.model_dump_json()):
        raise ValueError('Unresolved placeholder in rewrite.')
    return batch.model_dump()


async def run_hybrid(operation, inputs, request):
    # Each provider gets a fresh check of the live receipt and client connection.
    args = (operation, inputs.resume, inputs.jobDescription)
    try:
        result = await inference_queue.run(_gemini_feedback, *args, inputs.maskedGeminiConsent, request=request)
        if isinstance(result, dict):
            return result
        return await inference_queue.run(_qwen_feedback, *args, result, request=request)
    except LocalModelError:
        raise HTTPException(503, 'AI queue unavailable. Evidence checks remain available.') from None


def _gemini_feedback(operation, resume, job, token):
    try:
        cv, jd = approved_pair(resume, job, token)
    except ValueError:
        raise HTTPException(403, 'Review the current masked documents and confirm again.') from None

    try:
        def restored_generation(*_):
            raw = _send(MaskedRequest(operation=operation, resume=cv.text, job=jd.text))
            return _restore_review(raw, cv, jd) if operation == 'review' else _restore_edits(raw, cv)

        if operation == 'review':
            result = review_documents(resume, job, restored_generation, 'Gemini')
        else:
            # Sign only restored and validated originals, never masked edits.
            result = generate_proposals(resume, job, generate=restored_generation, model='Gemini', exact_only=True)
            if 'model' not in result:
                return {**result, 'provider': 'baseline'}
            if (result['rejected'] or result['advisory']) and not result['generated_proposal_count']:
                raise ValueError('No valid generated edits.')
        return {**result, 'provider': 'gemini'}
    except HTTPException as exc:
        return {429: 'gemini_rate_limited', 502: 'gemini_invalid_output',
                504: 'gemini_timeout'}.get(exc.status_code, 'gemini_unavailable')
    except requests.Timeout:
        return 'gemini_timeout'
    except requests.RequestException:
        return 'gemini_unavailable'
    except (ValueError, TypeError, KeyError, IndexError, AttributeError, RecursionError):
        return 'gemini_invalid_output'


def _qwen_feedback(operation, resume, job, reason):
    try:
        if local_model.model != 'qwen3:1.7b':
            raise LocalModelError('Qwen unavailable.')
        result = (review_locally(resume, job) if operation == 'review'
                  else generate_proposals(resume, job, exact_only=True))
        return {**result, 'provider': 'qwen', 'fallback_reason': reason}
    except (LocalModelError, ValueError, TypeError, KeyError, IndexError, AttributeError):
        return {'provider': 'baseline', 'fallback_reason': reason, 'note': 'AI unavailable. Evidence checks remain available.'}
