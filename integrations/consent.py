"""Short-lived hosted permission receipts for a single ASGI worker."""
import asyncio
import secrets
import time
from typing import Literal

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, ConfigDict, StrictBool

router = APIRouter()
TTL = 1800
# Mutated only on the worker event loop. No document, IP or account identifiers.
_receipts: dict[str, tuple[str, float]] = {}


class Permission(BaseModel):
    model_config = ConfigDict(extra="forbid")
    version: Literal["2026-12-27"]
    adult: StrictBool
    authorized: StrictBool
    agreed: StrictBool


@router.post("/api/consent")
async def grant(permission: Permission):
    if not (permission.adult and permission.authorized and permission.agreed):
        raise HTTPException(403, "Adult eligibility, permission and agreement are required.")
    if len(_receipts) >= 4000:
        raise HTTPException(429, "Too many active sessions. Try again later.")
    token = secrets.token_urlsafe(32)
    _receipts[token] = (permission.version, time.monotonic() + TTL)
    asyncio.get_running_loop().call_later(TTL, _receipts.pop, token, None)
    return {"token": token, "expiresIn": TTL, "version": permission.version}


@router.delete("/api/consent", status_code=204)
async def withdraw(x_careerlens_consent: str = Header(default="")):
    _receipts.pop(x_careerlens_consent, None)


def valid(headers):
    token = headers.get(b"x-careerlens-consent", b"").decode("latin1")
    receipt = _receipts.get(token)
    return receipt is not None and receipt[1] > time.monotonic()
