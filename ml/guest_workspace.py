"""Stateless guest workflow. Documents and decisions are never stored in a result database."""
from fastapi import APIRouter, HTTPException, UploadFile, File, Form
from fastapi.responses import Response
from pydantic import BaseModel, ConfigDict, Field, field_validator
import asyncio
import json
import os
from pathlib import Path
import re
from threading import BoundedSemaphore
from typing import Literal

from ml.claim_auditor import audit_claim
from ml.careerlens_engine import CareerLensEngine
from ml.pdf_processing import extract_pdf_isolated, read_pdf_upload
from ml.pdf_export import create_pdf
from ml.pdf_settings import PdfAppearance
from ml.word_export import create_docx, DOCX_MIME
from ml.rewrite_workflow import proposals, reorder_sections, TEMPLATES
from ml.input_suitability import suitability_warning
from integrations.writing_tips import generate_demo_json, get_tip, tip_status
from integrations.local_llm import document_ai_enabled, local_model

router = APIRouter(prefix='/api/workspace')
engine = CareerLensEngine()
_pdf_slot = BoundedSemaphore(1)


def parse_guest_pdf(content, password):
    if not _pdf_slot.acquire(blocking=False):
        raise HTTPException(429, 'Another PDF is being processed. Retry shortly.')
    try:
        return extract_pdf_isolated(content, True, password)
    finally:
        _pdf_slot.release()


class Inputs(BaseModel):
    model_config = ConfigDict(extra='forbid')
    resume: str = Field(min_length=1, max_length=50000)
    jobDescription: str = Field(min_length=1, max_length=50000)
    confirmResume: bool = False

    @field_validator('resume', 'jobDescription')
    @classmethod
    def content(cls, value):
        if not value.strip():
            raise ValueError('Enter nonblank text.')
        return value.strip().replace('\r\n', '\n').replace('\r', '\n')


class Edit(BaseModel):
    model_config = ConfigDict(extra='forbid')
    line: int = Field(ge=1, le=50000)
    original: str = Field(min_length=1, max_length=2000)
    proposed: str = Field(min_length=1, max_length=2000)


class Revision(Inputs):
    edits: list[Edit] = Field(default_factory=list, max_length=100)
    template: str = Field(default='original', max_length=40)


class GuestExport(Revision, PdfAppearance):
    pass


class Audit(Inputs):
    edit: Edit


class Tip(BaseModel):
    model_config = ConfigDict(extra='forbid')
    topic: str = Field(pattern=r'^(evidence|supporting-role|metrics)$')


class DemoRequest(BaseModel):
    model_config = ConfigDict(extra='forbid')
    operation: Literal['review', 'rewrite']


def source_line(resume, edit):
    lines = resume.splitlines()
    if edit.line > len(lines) or lines[edit.line - 1] != edit.original:
        raise HTTPException(422, 'The source changed. Select a bullet from the current revision.')
    if not re.match(r'^\s*[-•●▪*]\s+', edit.original):
        raise HTTPException(422, 'Select one existing bullet. Identity, contact details and headings are preserved.')
    return lines


def reconstruct(request):
    lines = request.resume.splitlines()
    seen = set()
    for edit in request.edits:
        source_line(request.resume, edit)
        if edit.line in seen:
            raise HTTPException(422, 'An edit was selected more than once for the same line.')
        seen.add(edit.line)
        if not audit_claim(edit.original, edit.proposed)['can_apply']:
            raise HTTPException(422, 'An edit is blocked or needs review. Keep the source or use its supported alternative.')
        lines[edit.line - 1] = edit.proposed
    try:
        result = reorder_sections('\n'.join(lines), request.template)
        if len(result) > 50000:
            raise HTTPException(413, 'The revised document exceeds 50,000 characters.')
        return result
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc


@router.get('/capabilities')
async def capabilities(tips_only: bool = False):
    # The writing panel remounts after edits. It needs no inference server probe.
    if tips_only:
        return {'tips': tip_status()}
    ai_available = document_ai_enabled() and (await asyncio.to_thread(local_model.status))['available']
    return {'public': os.getenv('CAREERLENS_PUBLIC') == 'true', 'tips': tip_status(), 'ai_demo': tip_status(),
            'ai_review': ai_available, 'local_review': ai_available,
            'privacy': 'Documents are processed on this server without a saved history. Download your work before clearing or reloading.'}


@router.post('/analyze')
async def analyze(request: Revision):
    warning = suitability_warning(request.resume, request.jobDescription)
    if warning and not request.confirmResume:
        raise HTTPException(422, {'code': 'review_resume_input', 'message': warning, 'resume': request.resume})
    text = reconstruct(request)
    result = await asyncio.to_thread(engine.analyze_resume_jd_pair, text, request.jobDescription)
    # Return only this request's data. No shared results, cookies, tokens containing text, or history.
    return {'resume': text, 'sourceResume': request.resume, 'coverage': result['analysis']['atsScore'],
            'matching': {key: result['detailed_results']['matching'][key] for key in ('skill_overlap', 'missing_skills')},
            'evidence_summary': result['detailed_results']['evidence_summary'],
            'qualification_summary': result['detailed_results']['qualification_summary'],
            'requirements': result['detailed_results']['requirements'], 'proposals': proposals(text),
            'templates': [{'id': key, 'label': val['label']} for key, val in TEMPLATES.items()],
            'bullets': [{'line': i+1, 'original': line} for i, line in enumerate(text.splitlines())
                        if re.match(r'^\s*[-•●▪*]\s+', line) and len(line) <= 2000],
            'warnings': result['warnings'], 'note': 'Coverage counts recognized job skills. It is not a hiring probability.'}


@router.post('/audit')
async def audit(request: Audit):
    source_line(request.resume, request.edit)
    return {**audit_claim(request.edit.original, request.edit.proposed), 'line': request.edit.line}


@router.post('/export')
async def export(request: GuestExport):
    text = reconstruct(request)
    try:
        if request.exportFormat == 'docx':
            content = await asyncio.to_thread(create_docx, text, **request.render_options())
            return Response(content, media_type=DOCX_MIME, headers={
                'Content-Disposition': 'attachment; filename="careerlens-resume.docx"'})
        content = await asyncio.to_thread(create_pdf, text, **request.render_options())
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    return Response(content, media_type='application/pdf', headers={
        'Content-Disposition': 'attachment; filename="careerlens-resume.pdf"'})


@router.post('/extract')
async def extract(file: UploadFile = File(...), pdfPassword: str = Form('')):
    try:
        content = await read_pdf_upload(file, pdfPassword)
        return await asyncio.to_thread(parse_guest_pdf, content, pdfPassword)
    finally:
        await file.close()


@router.post('/tips')
async def tips(request: Tip):
    return await asyncio.to_thread(get_tip, request.topic)


@router.post('/review')
async def review(request: Inputs):
    if not document_ai_enabled():
        raise HTTPException(404, 'AI review is unavailable on this deployment.')
    from ml.local_review import review_locally
    try:
        return await asyncio.to_thread(review_locally, request.resume, request.jobDescription)
    except Exception:
        raise HTTPException(503, 'AI review could not complete. You can continue editing and exporting.')


@router.post('/ai-demo')
async def ai_demo(request: DemoRequest):
    if not tip_status():
        raise HTTPException(503, 'The Gemini demo is unavailable. You can still explore the sample without AI.')
    from ml.local_review import review_documents
    from ml.local_rewriter import generate_proposals

    fixture = json.loads((Path(__file__).resolve().parents[1] / 'data' / 'edit_demo.json').read_text(encoding='utf-8'))
    resume, job = fixture['resume'], fixture['jd']
    try:
        if request.operation == 'review':
            review_result = await asyncio.to_thread(review_documents, resume, job, generate_demo_json, 'Gemini')
            return {'review': review_result}
        result = await asyncio.to_thread(generate_proposals, resume, job, generate=generate_demo_json, model='Gemini', exact_only=True)
        return {'proposals': result['proposals'], 'advisory': result['advisory'], 'note': result['note']}
    except (ValueError, KeyError, TypeError) as exc:
        raise HTTPException(502, 'The AI demo returned invalid output. Please try again.') from exc
