"""Per-worker aggregates only. No event history, request fields or log sink."""
import hmac
import os
from pathlib import Path
from threading import active_count
from time import monotonic, process_time

from starlette.datastructures import MutableHeaders
from starlette.responses import JSONResponse

from integrations.request_guard import AI_ACTIONS, PUBLIC_ROUTES


# Only exact, fixed strings are eligible as keys. Unknown paths collapse to one bucket.
_OPERATIONS = {path: path.removeprefix("/api/").replace("/", "_")
               for path in PUBLIC_ROUTES | AI_ACTIONS.keys() | {"/api/export-pdf"}}
_OPERATIONS["/health"] = "health"


def _memory_kib():
    # Current FastAPI process only. Container and child memory are measured separately.
    try:
        for line in Path("/proc/self/status").read_text().splitlines():
            if line.startswith("VmRSS:"):
                return int(line.split()[1])
    except (OSError, ValueError, IndexError):
        pass
    return None


class Operations:
    """Synchronous accounting on the ASGI event loop, with no work offloaded."""
    def __init__(self):
        self.started = monotonic()
        self.active = self.peak = 0
        self.totals = {}
        self.alert_until = {}
        self.health = "unknown"

    def start(self):
        self.active += 1
        self.peak = max(self.peak, self.active)

    def finish(self, path, status, elapsed):
        self.active -= 1
        operation = _OPERATIONS.get(path, "other")
        row = self.totals.setdefault(operation, dict(count=0, client_errors=0, server_errors=0,
                                                     capacity_rejections=0, interrupted=0,
                                                     total_ms=0, max_ms=0))
        duration = round(elapsed * 1000)
        row["count"] += 1
        row["total_ms"] += duration
        row["max_ms"] = max(row["max_ms"], duration)
        if operation == "health":
            self.health = "ok" if 200 <= status < 300 else "failed"
        if not status:
            row["interrupted"] += 1
        elif status == 429:
            row["capacity_rejections"] += 1
            self.alert_until["capacity"] = monotonic() + 60
        elif status >= 500:
            row["server_errors"] += 1
            self.alert_until["server_error"] = monotonic() + 60
        elif status >= 400:
            row["client_errors"] += 1

    def snapshot(self):
        now = monotonic()
        return {
            "uptime_seconds": int(now - self.started),
            "cpu_seconds": round(process_time(), 3),
            "rss_kib": _memory_kib(),
            "threads": active_count(),
            "active": self.active,
            "peak_active": self.peak,
            "last_health_probe": self.health,
            "alerts": [key for key, until in self.alert_until.items() if until > now],
            "operations": {key: row.copy() for key, row in self.totals.items()},
        }


class Monitor:
    def __init__(self, app, operations):
        self.app = app
        self.operations = operations

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        path = scope["path"]
        if path == "/internal/metrics":
            secret = os.getenv("CAREERLENS_METRICS_TOKEN", "").strip()
            peer = (scope.get("client") or ("",))[0]
            supplied = dict(scope["headers"]).get(b"authorization", b"")
            allowed = (scope["method"] == "GET" and not scope.get("query_string")
                       and peer in {"127.0.0.1", "::1"} and len(secret) >= 32
                       and hmac.compare_digest(supplied, ("Bearer " + secret).encode()))
            response = JSONResponse(self.operations.snapshot() if allowed else {"detail": "Not found"},
                                    status_code=200 if allowed else 404,
                                    headers={"Cache-Control": "no-store"})
            return await response(scope, receive, send)

        status = 0

        async def observe(message):
            nonlocal status
            if message["type"] == "http.response.start":
                status = message["status"]
                # Cover health, early guard rejections and error responses too.
                MutableHeaders(scope=message)["Cache-Control"] = "no-store"
            await send(message)

        started = monotonic()
        self.operations.start()
        try:
            await self.app(scope, receive, observe)
        except Exception:
            status = 500
            raise
        finally:
            key = "" if path == "/health" and scope["method"] != "GET" else path
            self.operations.finish(key, status, monotonic() - started)
