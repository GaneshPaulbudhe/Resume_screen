"""Network-isolated Gemini adapter. The optional masked route is separate from the fixed demo."""
import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import dotenv_values
from fastapi import FastAPI, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from integrations.writing_tips import generate_demo_json, tip_status
from ml.hybrid_ai import MaskedRequest, generate_masked
from ml.demo_ai import DemoRequest, fixture_result


@asynccontextmanager
async def credentials(app):
    # Dedicated secret file only. Do not inherit document API environment or
    # interpolate variables from it. No credential is passed in Compose env.
    secret = Path('/run/secrets/gemini_demo')
    settings = dotenv_values(secret, interpolate=False) if secret.is_file() else {}
    for key in ('GEMINI_API_KEY', 'GEMINI_MODEL', 'GEMINI_ELIGIBILITY_CONFIRMED', 'GEMINI_FREE_TIER_CONFIRMED'):
        os.environ[key] = settings.get(key) or ''
    yield


app = FastAPI(lifespan=credentials, docs_url=None, redoc_url=None, openapi_url=None)


@app.exception_handler(RequestValidationError)
async def invalid_request(request, exc):
    return JSONResponse({'detail': 'Invalid AI request.'}, status_code=422)


@app.get('/health')
def health():
    return {'configured': tip_status()}


@app.post('/demo')
def demo(request: DemoRequest):
    try:
        result = fixture_result(request.operation, generate_demo_json, 'Gemini')
    except (ValueError, KeyError, TypeError, IndexError, AttributeError) as exc:
        raise HTTPException(502, 'The sample response could not be validated.') from exc
    return JSONResponse(result, headers={'Cache-Control': 'no-store'})


@app.post('/masked')
def masked(request: MaskedRequest):
    return JSONResponse(generate_masked(request), headers={'Cache-Control': 'no-store'})
