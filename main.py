"""CareerLens API: rule-based analysis with optional self-hosted AI review."""

import asyncio
import importlib.util
import logging
import os

from dotenv import load_dotenv
from fastapi import FastAPI, Request, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel, Field, field_validator, HttpUrl, model_validator, ConfigDict
from integrations.consent import router as consent_router
from typing import Literal

load_dotenv()

from ml.careerlens_engine import CareerLensEngine
from ml.input_suitability import suitability_warning
from ml.rewrite_workflow import apply_edits
from ml.local_rewriter import generate_proposals, apply_local_edits, read_token
from ml.local_review import review_locally
from integrations.local_llm import local_model, LocalModelError, document_ai_enabled, inference_queue
from ml.demo_ai import demo_enabled
from ml.semantic_matching import SemanticMatcher
from integrations.job_boards import Arbeitnow, RemoteOK, LocationFilter
from ml.pdf_processing import MAX_PDF_BYTES, read_pdf_upload, extract_pdf, extract_pdf_isolated, ocr_available
from ml.model_registry import artifact_status
from integrations.request_guard import RequestGuard
from integrations.operations import Monitor, Operations
from ml.pdf_export import create_pdf
from ml.pdf_settings import PdfAppearance
from ml.word_export import create_docx, DOCX_MIME
from ml.career_matching import status as career_matching_status
from ml.guest_workspace import router as guest_router, Edit
from ml.reviewed_revision import prepare_revision
from ml.evidence_matching import status as evidence_matching_status

logger = logging.getLogger(__name__)
careerlens_engine = CareerLensEngine()
semantic_matcher = SemanticMatcher(os.getenv('GAT_MODEL_DIR', 'ml/models/gat_entities'))
job_board = Arbeitnow()
remote_job_board = RemoteOK()
MAX_TEXT_LENGTH = 50000
app = FastAPI(title="CareerLens API", version="1.1.0")
app.include_router(consent_router)
app.include_router(guest_router)


@app.exception_handler(RequestValidationError)
async def invalid_request(_request, exc):
    # Pydantic's default response includes rejected inputs, including PDF passwords.
    detail = 'Check the required fields and input limits.'
    for error in exc.errors():
        field = error['loc'][-1] if error['loc'] else None
        if field in ('resume', 'jobDescription') and error['type'] in ('string_too_long', 'value_error', 'string_too_short', 'missing'):
            label = 'resume' if field == 'resume' else 'job description'
            detail = f'Enter a nonblank {label} of up to 50,000 characters.'
            break
    return JSONResponse({'detail': detail,
                         'fields': ['.'.join(str(part) for part in item['loc']) for item in exc.errors()]},
                        status_code=422, headers={'Cache-Control': 'no-store'})
if os.getenv('API_AUTH_TOKEN', '') and len(os.getenv('API_AUTH_TOKEN', '').strip()) < 32:
    raise ValueError('API_AUTH_TOKEN must contain at least 32 characters, or be unset for local development.')
app.add_middleware(RequestGuard)
app.add_middleware(Monitor, operations=Operations())
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if origin.strip()],
    allow_credentials=False, allow_methods=["GET", "POST", "DELETE"], allow_headers=["Content-Type", "Authorization", "X-CareerLens-Consent", "X-CareerLens-Action"],
)


class AnalysisRequest(BaseModel):
    resume: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH)
    jobDescription: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH)
    useAI: bool = False
    useSemantic: bool = False
    useResearch: bool = False
    useEvidence:bool=False
    confirmResume: bool = False

    @field_validator("resume", "jobDescription")
    @classmethod
    def require_content(cls, value):
        if not value.strip():
            raise ValueError("Text cannot be blank.")
        return value.strip().replace('\r\n', '\n').replace('\r', '\n')


class RewriteRequest(AnalysisRequest):
    model_config = ConfigDict(extra='forbid')
    acceptedEdits: list[str] = Field(default_factory=list, max_length=500)
    template: str = Field(default='original', max_length=40)
    proposalToken: str = Field(default='', max_length=50000)
    customEdits: list[Edit] = Field(default_factory=list, max_length=100)


class ReviewedExport(RewriteRequest, PdfAppearance):
    pass


class ProposalRequest(AnalysisRequest):
    maskedGeminiConsent: str | None = Field(default=None, min_length=1, max_length=96)
    engine: Literal['gemma', 't5'] = 'gemma'


class CareerMatchRequest(BaseModel):
    resume: str = Field(min_length=1,max_length=MAX_TEXT_LENGTH)
    currentRoleCode: str = Field(default='',max_length=40)
    targetRoleCodes: list[str] = Field(default_factory=list,max_length=3)


class SalaryReference(BaseModel):
    model_config=ConfigDict(extra='forbid')
    id:str=Field(default='user-reference',max_length=80)
    title:str=Field(min_length=1,max_length=200)
    role:str=Field(min_length=1,max_length=150)
    url:HttpUrl
    as_of:str=Field(pattern=r'^20\d{2}(?:-\d{2}(?:-\d{2})?)?$')
    country:Literal['India']='India'
    currency:Literal['INR']='INR'
    pay_basis:Literal['ctc','base']
    geography:str=Field(min_length=1,max_length=200)
    method:str=Field(min_length=1,max_length=500)
    license:str=Field(min_length=3,max_length=500)
    experience_min:float=Field(ge=0,le=60,allow_inf_nan=False)
    experience_max:float=Field(ge=0,le=60,allow_inf_nan=False)
    annual_low:float=Field(gt=0,lt=1e11,allow_inf_nan=False)
    annual_high:float=Field(gt=0,lt=1e11,allow_inf_nan=False)

    @model_validator(mode='after')
    def ordered(self):
        from datetime import date
        if self.annual_high<self.annual_low or self.experience_max<self.experience_min:
            raise ValueError('Benchmark ranges must be ordered.')
        try:
            stamp=date.fromisoformat(self.as_of+('-01-01' if len(self.as_of)==4 else '-01' if len(self.as_of)==7 else ''))
        except ValueError:raise ValueError('Invalid source date.')
        if stamp>date.today():raise ValueError('Source date cannot be in the future.')
        return self


class SalaryRequest(BaseModel):
    offerText: str = Field(min_length=1,max_length=MAX_TEXT_LENGTH)
    referenceId: str = Field(default='',max_length=80)
    reference:SalaryReference|None=None
    experienceYears: float = Field(ge=0,le=60,allow_inf_nan=False)
    city: str = Field(default='India',max_length=100)
    payBasis: Literal['ctc','base','unspecified'] = 'unspecified'


class ExportRequest(BaseModel):
    resume: str = Field(min_length=1, max_length=MAX_TEXT_LENGTH)

    @field_validator('resume')
    @classmethod
    def nonblank(cls, value):
        if not value.strip():
            raise ValueError('Resume text cannot be blank.')
        return value


@app.get("/")
async def root():
    return {"message": "CareerLens API is running", "version": "1.1.0", "status": "healthy"}


@app.get("/health")
async def health_check():
    public = os.getenv('CAREERLENS_PUBLIC') == 'true'
    model_status = (await asyncio.to_thread(local_model.status)) if document_ai_enabled() else {'available': False}
    local_status = {'available': model_status['available']} if public else model_status
    research_models = await asyncio.to_thread(lambda: {
        'rewriter': artifact_status('ml/models/t5_rewriter', 'resume_rewriting'),
        'bias': artifact_status('ml/models/jd_bias', 'job_bias'),
        'weak_labels': artifact_status('ml/models/weak_labels', 'job_weak_labels'),
        'career': artifact_status('ml/models/career', 'career_trajectory'),
    })
    has_research_runtime = not public and all(importlib.util.find_spec(name) for name in ('torch', 'transformers'))
    return {"status": "healthy", "service": "CareerLens API", "version": "1.1.0",
            'job_feeds': not public or os.getenv('CAREERLENS_JOB_FEEDS_APPROVED') == 'true',
            "analysis_mode": "Evidence_Rules" if public else "Evidence_Rules_With_Self_Hosted_AI_And_Optional_GAT", "ml_engine": False, "public": public,
            "groq_available": False, "local_ai": local_status, "ai_demo": demo_enabled(), "authentication_required": bool(os.getenv('API_AUTH_TOKEN', '').strip()),
            "semantic_model": {"available": False} if public else semantic_matcher.status(),
            "research_models": {} if public else research_models,
            "capabilities": {"text_analysis": True, "pdf_text_extraction": True,
                             "job_wording_experiment": has_research_runtime and bool(research_models['bias'].get('trained')),
                             "t5_rewrite_experiment": has_research_runtime and local_status['available'] and bool(research_models['rewriter'].get('trained')),
                             "formatting_cleanup": True, "trained_matching": not public and semantic_matcher.status()['available'],
                             "career_prediction": False, "generative_rewriting": local_status['available'], "local_rewrite_proposals": local_status['available'],
                             "local_evidence_review": local_status['available'], "reviewed_rewrites": True, "salary_comparison": True, "semantic_evidence_retrieval":not public and evidence_matching_status()['available'], "skill_based_career_matching": career_matching_status()['available'], "ocr": ocr_available()}}


async def perform_analysis(resume, jd, use_ai=False, use_semantic=False, use_research=False,use_evidence=False, http_request=None):
    public = os.getenv('CAREERLENS_PUBLIC') == 'true'
    if public:
        use_ai = use_semantic = use_research = use_evidence = False
    try:
        result = await asyncio.to_thread(careerlens_engine.analyze_resume_jd_pair, resume, jd)
        from ml.document_privacy import privacy_summary
        result['documentPrivacy'] = await asyncio.to_thread(privacy_summary, resume, jd)
        if public:
            result['warnings'] = [
                'This measures recognized-skill coverage. Hiring and ATS outcomes depend on additional factors.'
                if warning == 'This is recognized-skill coverage, not an ATS acceptance probability or a trained GAT score.' else warning
                for warning in result.get('warnings', [])
            ]
        result['reviewedRevision'] = {'resume': resume, 'jobDescription': jd, 'acceptedEdits': [],
                                      'customEdits': [], 'template': 'original', 'proposalToken': ''}
        if use_evidence:
            from ml.evidence_matching import analyze
            try:
                result['detailed_results']['evidence_matching']=await asyncio.to_thread(analyze,resume,jd)
            except Exception:
                result['detailed_results']['evidence_matching']={'available':False,'reason':'Semantic passage retrieval failed. Baseline evidence checks remain available.'}
        if use_research:
            from ml.research_inference import jd_experiment
            try:
                result['detailed_results']['jd_experiment'] = await asyncio.to_thread(jd_experiment, jd)
            except Exception:
                result['detailed_results']['jd_experiment'] = {'available': False, 'reason': 'BERT wording analysis could not complete. The standard wording checks remain available.'}
        if use_semantic:
            try:
                result['detailed_results']['semantic_matching'] = await asyncio.to_thread(semantic_matcher.analyze, resume, jd)
            except Exception:
                result['detailed_results']['semantic_matching'] = {'available': False, 'reason': 'Semantic matching could not complete. Skill coverage remains available.'}
            result['warnings'].append('Semantic matching is experimental and has only been evaluated on synthetic relevance labels; it does not change the baseline score.')
        if use_ai:
            try:
                report = await inference_queue.run(review_locally, resume, jd, request=http_request)
                result['detailed_results']['local_review'] = report
                result['detailed_results']['reviewers'] = report['reviewers']
                fields = {'ATS & structure': 'atsFeedback', 'Technical evidence': 'techFeedback', 'Recruiter clarity': 'hrFeedback'}
                for reviewer in report['reviewers']:
                    notes = [f['statement'] for f in reviewer['strengths']+reviewer['concerns']]+reviewer['recommendations']
                    result['analysis'][fields[reviewer['persona']]] = ' '.join(notes) or 'Review the evidence checklist for supported findings.'
                result["review_method"] = "Local_Ollama"
                if report['rejected_unverified_items']:
                    result['warnings'].append(f"Discarded {report['rejected_unverified_items']} AI findings whose source evidence could not be verified.")
            except Exception:
                logger.warning("Local reviewer unavailable; returning rule-based results.")
                result['detailed_results']['local_review'] = {'available': False, 'reason': 'The AI review could not complete. Try again or continue with the evidence checklist.'}
                result["warnings"].append("The results use rule-based checks because AI review is unavailable.")
        return result
    except HTTPException:
        raise
    except Exception as exc:
        logger.error("Resume analysis failed (%s)", type(exc).__name__)
        raise HTTPException(status_code=500, detail="Analysis failed. Please try again.")


def check_resume_input(resume, job, confirmed):
    warning = suitability_warning(resume, job)
    if warning and not confirmed:
        raise HTTPException(status_code=422, detail={
            'code': 'review_resume_input', 'message': warning, 'resume': resume,
        })


@app.post("/api/analyze")
async def analyze_resume(request: AnalysisRequest, http_request: Request):
    check_resume_input(request.resume, request.jobDescription, request.confirmResume)
    return await perform_analysis(request.resume, request.jobDescription, request.useAI, request.useSemantic, request.useResearch,request.useEvidence, http_request=http_request)


@app.post('/api/optimize-preview')
async def optimize_preview(request: RewriteRequest):
    check_resume_input(request.resume, request.jobDescription, request.confirmResume)
    try:
        optimization = prepare_revision(request.resume, request.jobDescription, request.acceptedEdits,
                                        request.template, request.proposalToken, request.customEdits)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    before = await perform_analysis(request.resume, request.jobDescription)
    after = await perform_analysis(optimization['resume'], request.jobDescription, False,
                                   request.useSemantic, request.useResearch, request.useEvidence)
    original_score, revised_score = before['analysis']['atsScore'], after['analysis']['atsScore']
    after['optimization'] = {**optimization, 'sourceResume': request.resume,
                             'proposals': before['optimization']['proposals'], 'templates': before['optimization']['templates']}
    if rejected := before['optimization'].get('rejectedEdit'):
        after['optimization']['rejectedEdit'] = rejected
    if request.proposalToken:
        local_edits = read_token(request.proposalToken, request.resume, request.jobDescription)
        local_lines = {e['line'] for e in local_edits}
        after['optimization']['proposals'] = [e for e in before['optimization']['proposals'] if e['line'] not in local_lines]+local_edits
        after['optimization']['proposalToken'] = request.proposalToken
    after['optimizedResume'] = optimization['resume']
    after['reviewedRevision'] = request.model_dump(exclude={'useAI', 'useSemantic', 'useResearch', 'useEvidence'})
    after['comparison'] = {'before': original_score, 'after': revised_score,
                           'delta': revised_score - original_score if original_score is not None and revised_score is not None else None,
                           'metric': 'Recognized skill coverage',
                           'note': 'Factual wording changes may improve clarity without changing skill coverage.'}
    return after


@app.post('/api/export-reviewed')
async def export_reviewed(request: ReviewedExport):
    try:
        revision = prepare_revision(request.resume, request.jobDescription, request.acceptedEdits,
                                    request.template, request.proposalToken, request.customEdits)
        if request.exportFormat == 'docx':
            content = await asyncio.to_thread(create_docx, revision['resume'], **request.render_options())
            return Response(content, media_type=DOCX_MIME, headers={
                'Content-Disposition': 'attachment; filename="careerlens-resume.docx"'})
        content = await asyncio.to_thread(create_pdf, revision['resume'], **request.render_options())
        return Response(content, media_type='application/pdf', headers={
            'Content-Disposition': 'attachment; filename="careerlens-resume.pdf"'})
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc


@app.post('/api/rewrite-proposals')
async def local_rewrite_proposals(request: ProposalRequest, http_request: Request):
    if not document_ai_enabled():
        raise HTTPException(404, 'AI writing suggestions are unavailable on this deployment.')
    public = os.getenv('CAREERLENS_PUBLIC') == 'true'
    if request.maskedGeminiConsent:
        from ml.hybrid_ai import run_hybrid
        if request.engine != 'gemma':
            raise HTTPException(422, 'Masked rewriting requires the default engine.')
        return await run_hybrid('rewrite', request, http_request)
    if public and request.engine != 'gemma':
        raise HTTPException(422, 'This AI option is unavailable on this deployment.')
    try:
        return await inference_queue.run(generate_proposals, request.resume, request.jobDescription, request.engine,
                                         exact_only=public, request=http_request)
    except LocalModelError as exc:
        raise HTTPException(status_code=503, detail='AI writing suggestions are busy or unavailable. Try again or use the existing suggestions.') from exc
    except Exception:
        raise HTTPException(status_code=502, detail='AI writing suggestions could not be validated. Existing proposals remain available.')


@app.post('/api/export-pdf')
async def export_resume_pdf(request: ExportRequest):
    try:
        content = await asyncio.to_thread(create_pdf, request.resume)
        return Response(content, media_type='application/pdf', headers={'Content-Disposition':'attachment; filename="careerlens-resume.pdf"'})
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))


@app.post("/api/analyze-pdf")
async def analyze_pdf_resume(file: UploadFile = File(...), jobDescription: str = Form(...), useAI: bool = Form(False), useSemantic: bool = Form(False), useResearch: bool = Form(False), useEvidence:bool=Form(False), useOCR: bool = Form(False), pdfPassword: str = Form(''), confirmResume: bool = Form(False), *, http_request: Request = None):
    try:
        if not jobDescription.strip() or len(jobDescription) > MAX_TEXT_LENGTH:
            raise HTTPException(status_code=422, detail="Enter a job description of 1–50,000 characters.")
        content = await read_pdf_upload(file, pdfPassword)
        # Automatic scan detection is authoritative, including for older clients.
        document = await asyncio.to_thread(extract_pdf_isolated, content, True, pdfPassword)
        text = document['text']
        if not text.strip():
            raise HTTPException(status_code=400, detail="No readable text found. Scanned PDFs need OCR; paste the text instead.")
        if len(text) > MAX_TEXT_LENGTH:
            raise HTTPException(status_code=413, detail="Extracted resume text exceeds 50,000 characters.")
        check_resume_input(text.strip(), jobDescription.strip(), confirmResume)
        result = await perform_analysis(text.strip(), jobDescription.strip(), useAI, useSemantic, useResearch,useEvidence, http_request=http_request)
        result["pdf_processed"] = True
        result['document'] = {key: value for key, value in document.items() if key != 'text'}
        result['warnings'].extend(document['warnings'])
        return result
    finally:
        await file.close()


@app.get("/api/graph-data/{analysis_id}")
async def get_graph_data(analysis_id: str):
    raise HTTPException(status_code=410, detail="Use detailed_results.graph_analysis from your analysis response.")


class RoleSearch(BaseModel):
    model_config = ConfigDict(extra='forbid')
    query: str = Field(default='', max_length=100)


class JobSearch(RoleSearch):
    limit: int = Field(default=10, ge=1, le=20)
    source: Literal['arbeitnow', 'remoteok'] = 'arbeitnow'
    location: LocationFilter = 'all'


@app.post('/api/jobs')
async def find_jobs(request: JobSearch):
    return await search_jobs(request.query, request.limit, request.source, request.location)


@app.post('/api/career-roles')
async def find_roles(request: RoleSearch):
    return await career_roles(request.query)


@app.get('/api/jobs')
async def search_jobs(query: str = '', limit: int = 10, source: str = 'arbeitnow', location: LocationFilter = 'all'):
    if os.getenv('CAREERLENS_PUBLIC') == 'true' and os.getenv('CAREERLENS_JOB_FEEDS_APPROVED') != 'true':
        raise HTTPException(403, 'Job feeds are disabled. Paste an authorized description instead.')
    if len(query) > 100 or not 1 <= limit <= 20:
        raise HTTPException(status_code=422, detail='Use a search query of at most 100 characters and a limit of 1–20.')
    if source not in ('arbeitnow','remoteok'):
        raise HTTPException(status_code=422, detail='Choose Arbeitnow or Remote OK.')
    try:
        board = job_board if source == 'arbeitnow' else remote_job_board
        return await asyncio.to_thread(board.search, query, limit, location)
    except Exception:
        raise HTTPException(status_code=502, detail='Job listings are temporarily unavailable. Paste a job description instead.')


@app.get('/api/career-roles')
async def career_roles(query: str = ''):
    if not 2 <= len(query.strip()) <= 100:
        raise HTTPException(status_code=422, detail='Enter a role search of 2–100 characters.')
    from ml.career_experiment import search_roles
    try:
        return {'roles':await asyncio.to_thread(search_roles, query.strip())}
    except Exception:
        raise HTTPException(status_code=503, detail='Local ESCO catalog unavailable. Run the explicit taxonomy acquisition step.')


@app.get('/api/salary-references')
async def salary_references():
    from ml.salary import catalog
    return {'country':'India','references':catalog()}


@app.post('/api/salary-compare')
async def salary_compare(request:SalaryRequest):
    from ml.salary import compare
    try:
        reference={**request.reference.model_dump(mode='json'),'user_provided':True,'granularity':'user-provided'} if request.reference else None
        return await asyncio.to_thread(compare,request.offerText,request.referenceId,request.experienceYears,request.city,request.payBasis,reference)
    except ValueError as exc:
        raise HTTPException(status_code=422,detail=str(exc))


@app.post('/api/career-recommendations')
async def career_recommendations(request:CareerMatchRequest):
    from ml.career_matching import recommend
    try:
        return await asyncio.to_thread(recommend,request.resume,request.currentRoleCode,request.targetRoleCodes)
    except ValueError as exc:
        raise HTTPException(status_code=422,detail=str(exc))
    except Exception:
        raise HTTPException(status_code=503,detail='Local career profiles or encoder unavailable. Acquire career profiles and build the career index.')


@app.get('/api/career-explore')
async def career_explore(code: str):
    if len(code)>40:
        raise HTTPException(status_code=422, detail='Invalid role code.')
    from ml.career_experiment import explore
    try:
        return await asyncio.to_thread(explore, code)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    except Exception:
        raise HTTPException(status_code=503, detail='Local career research artifact or catalog unavailable.')


def extract_text_from_pdf(content: bytes) -> str:
    """Compatibility helper uses the maintained document workflow."""
    return extract_pdf(content)['text']


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=os.getenv('BACKEND_HOST', '127.0.0.1'), port=int(os.getenv("BACKEND_PORT", "8001")))
