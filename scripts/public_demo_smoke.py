"""Check the static reviewer demo with its fictional fixture only."""

import argparse
from io import BytesIO
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from PyPDF2 import PdfReader


def check_demo(base_url: str) -> None:
    def get(path: str, method: str = "GET"):
        request = Request(base_url + path, method=method)
        try:
            with urlopen(request, timeout=10) as response:
                return response.status, response.headers, response.read()
        except HTTPError as response:
            with response:
                return response.status, response.headers, response.read()

    status, headers, body = get("/")
    assert status == 200, status
    for phrase in ("fictional résumé", "Supported SQL reporting for 4 internal teams.",
                   "Led SQL reporting for 40 internal teams.", "Team leadership"):
        assert phrase in body.decode("utf-8"), phrase
    assert "default-src 'none'" in headers["Content-Security-Policy"]
    assert headers["X-Content-Type-Options"] == "nosniff"
    assert get("/healthz")[2] == b"ok"
    assert get("/styles.css")[0] == 200
    assert get("/api/analyze")[0] == 404
    assert get("/api/analyze-pdf", "POST")[0] == 405
    assert get("/api/rewrite-proposals", "POST")[0] == 405

    status, headers, body = get("/careerlens-demo.pdf")
    assert status == 200 and body.startswith(b"%PDF")
    assert headers["Content-Disposition"].startswith("attachment")
    text = " ".join(page.extract_text() for page in PdfReader(BytesIO(body)).pages)
    assert "Supported SQL reporting for 4 internal teams." in text
    assert "Led SQL reporting" not in text
    print("Public demo, read-only HTTP surface, security headers, and approved PDF passed.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:8080")
    check_demo(parser.parse_args().url.rstrip("/"))
