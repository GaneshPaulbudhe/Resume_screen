"""Task 6 aggregate telemetry, privacy boundaries and optimization equivalence."""
import json
import os
import unittest
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

import main
from integrations.operations import Monitor, Operations
from ml.career_evidence import match_requirement, passages, terms
from ml.skills import SKILL_ALIASES, _pattern, skill_spans


class AggregateTests(unittest.TestCase):
    token = "FICTIONAL_METRICS_TOKEN_1234567890"
    url = "/internal/metrics"
    auth = {"Authorization": "Bearer " + token}

    def test_closed_without_secret_or_loopback(self):
        with patch.dict(os.environ, {"CAREERLENS_METRICS_TOKEN": self.token}):
            with TestClient(main.app) as client:
                self.assertEqual(client.get(self.url, headers={**self.auth, "X-Forwarded-For": "127.0.0.1"}).status_code, 404)
            with TestClient(main.app, client=("127.0.0.1", 3210)) as client:
                self.assertEqual(client.get(self.url).status_code, 404)
                self.assertEqual(client.get(self.url, headers={"Authorization": "Bearer wrong"}).status_code, 404)
                self.assertEqual(client.get(self.url + "?query=no", headers=self.auth).status_code, 404)
                self.assertEqual(client.post(self.url, headers=self.auth).status_code, 404)
                os.environ["CAREERLENS_METRICS_TOKEN"] = ""
                self.assertEqual(client.get(self.url, headers=self.auth).status_code, 404)

    def test_public_guard_capacity_and_privacy(self):
        with patch.dict(os.environ, {"CAREERLENS_METRICS_TOKEN": self.token, "CAREERLENS_PUBLIC": "true",
                                     "API_AUTH_TOKEN": "", "CAREERLENS_HOSTED_AI": "false"}):
            # Use a fresh guard so the real 30-request quota does not carry over to other tests.
            with patch.object(main.app, "middleware_stack", None):
                with TestClient(main.app, client=("127.0.0.1", 3210)) as client:
                    health = client.get("/health")
                    self.assertEqual(health.status_code, 200)
                    self.assertEqual(health.headers["cache-control"], "no-store")
                    grant = client.post("/api/consent", json={"version": "2026-12-27", "adult": True,
                                                              "authorized": True, "agreed": True})
                    receipt = grant.json()["token"]
                    headers = {"Authorization": "Bearer SecretMarker", "X-CareerLens-Consent": receipt}
                    try:
                        analyzed = client.post("/api/analyze", headers=headers, json={
                            "resume": "FictionalCandidateMarker\nExperience\nBuilt dashboards in Python.",
                            "jobDescription": "JobMarker requires Python.", "confirmResume": True})
                        self.assertEqual(analyzed.status_code, 200)
                    finally:
                        client.delete("/api/consent", headers=headers)
                    client.get("/SearchMarker?term=QueryMarker")
                    for _ in range(31):
                        response = client.post("/api/jobs", json={"query": "SearchTermMarker", "source": "invalid"})
                    self.assertEqual(response.status_code, 429)
                    self.assertEqual(response.headers["cache-control"], "no-store")
                    summary = client.get(self.url, headers=self.auth)
                    self.assertEqual(summary.status_code, 200)
                    self.assertEqual(summary.headers["cache-control"], "no-store")
                    self.assertNotIn("Marker", summary.text)
                    self.assertNotIn(self.token, summary.text)
                    self.assertNotIn(receipt, summary.text)
                    self.assertNotIn("127.0.0.1", summary.text)
                    body = summary.json()
                    self.assertEqual(body["active"], 0)
                    self.assertEqual(body["last_health_probe"], "ok")
                    self.assertIn("capacity", body["alerts"])
                    self.assertGreater(body["operations"]["jobs"]["capacity_rejections"], 0)
                    self.assertGreater(body["operations"]["analyze"]["count"], 0)

    def test_errors_cleanup_and_expiring_alerts(self):
        backend = FastAPI()

        @backend.get("/health")
        async def fails():
            raise RuntimeError("PrivateMarker")
        operations = Operations()
        with TestClient(Monitor(backend, operations)) as client:
            with self.assertRaises(RuntimeError):
                client.get("/health")
        data = operations.snapshot()
        self.assertNotIn("PrivateMarker", json.dumps(data))
        self.assertEqual(data["active"], 0)
        self.assertEqual(data["last_health_probe"], "failed")
        self.assertEqual(data["operations"]["health"]["server_errors"], 1)
        self.assertIn("server_error", data["alerts"])
        with patch("integrations.operations.monotonic", return_value=operations.started+90):
            self.assertEqual(operations.snapshot()["alerts"], [])


class OptimizedEvidenceTests(unittest.TestCase):
    def test_equivalent_aliases_and_offsets(self):
        text = " ".join(alias for skill, aliases in SKILL_ALIASES.items() for alias in [skill, *aliases])
        text += " Go go R r SQL Server ſQL GİT Gıt Kubernetes C+++ AWS1"
        expected = {}
        for skill, aliases in SKILL_ALIASES.items():
            for alias in [skill, *aliases]:
                for hit in _pattern(alias).finditer(text):
                    if alias in ("Go", "R") and hit.group() != alias:
                        continue
                    key = (hit.start(), skill)
                    expected[key] = max(hit.end(), expected.get(key, 0))
        self.assertEqual({(start, skill): end for skill, start, end, *_ in skill_spans(text)}, expected)

    def test_index_does_not_change_evidence(self):
        quotes = passages("I debugged software. Learning Python. Built SQL reports. No Java. Skills: ML.")
        index = {quote: set(terms(quote)) for quote in quotes}
        for label in ["debug software", "Python", "SQL", "Java", "machine learning", "build SQL reports"]:
            self.assertEqual(match_requirement(label, quotes), match_requirement(label, quotes, quote_terms=index))
