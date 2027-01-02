"""Short-lived hosted permission receipts for a single ASGI worker."""
import asyncio
from contextvars import ContextVar
import secrets
import time
from dataclasses import dataclass, field
from typing import Literal

from fastapi import APIRouter, Header, HTTPException
from pydantic import BaseModel, ConfigDict, StrictBool

router = APIRouter()
TTL = 1800
# Propagates into asyncio.to_thread without handing document code a bearer token.
preview_key = ContextVar("preview_key", default=None)


@dataclass
class Receipt:
    version: str
    expires: float
    preview_key: bytes = field(default_factory=lambda: secrets.token_bytes(32), repr=False)
    # Keep the session budget on the receipt so withdrawal also drops its history.
    visits: list[float] = field(default_factory=list)


# Mutated only on the worker event loop. No document, IP or account identifiers.
_receipts: dict[str, Receipt] = {}


class Permission(BaseModel):
    model_config = ConfigDict(extra="forbid")
    version: Literal["2027-01-01"]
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
    _receipts[token] = Receipt(permission.version, time.monotonic() + TTL)
    asyncio.get_running_loop().call_later(TTL, _receipts.pop, token, None)
    return {"token": token, "expiresIn": TTL, "version": permission.version}


@router.delete("/api/consent", status_code=204)
async def withdraw(x_careerlens_consent: str = Header(default="")):
    _receipts.pop(x_careerlens_consent, None)


def active_receipt(headers) -> Receipt | None:
    token = headers.get(b"x-careerlens-consent", b"").decode("latin1")
    receipt = _receipts.get(token)
    return receipt if receipt is not None and receipt.expires > time.monotonic() else None
