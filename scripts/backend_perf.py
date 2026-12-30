"""Run from the repository root with the dev environment and psutil installed."""
import argparse
import hashlib
import io
import json
import math
import os
from pathlib import Path
import statistics
import subprocess
import sys
import threading
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

RESUME = "Fictional Candidate\nExperience\n" + "\n".join(
    f"Built Python and SQL dashboards for {n} internal teams using PostgreSQL and AWS."
    for n in range(1, 17)
) + "\nSkills: GitHub Actions, Docker, JavaScript, Kubernetes\nEducation\nBachelor of Science"
JOB = "Data engineer\nRequired: Python, SQL, Docker and AWS.\n3 years of experience required.\nPreferred: Kubernetes, Spark."
OPERATIONS = ("skills", "requirements", "analysis", "career", "pdf_export", "pdf_extract", "ocr")


def fixture(name):
    if name == "skills":
        from ml.skills import skill_evidence
        return lambda: skill_evidence(RESUME)
    if name == "requirements":
        from ml.requirements import requirements_check
        return lambda: requirements_check(RESUME, JOB)
    if name == "analysis":
        from ml.careerlens_engine import CareerLensEngine
        engine = CareerLensEngine()
        return lambda: engine.analyze_resume_jd_pair(RESUME, JOB)
    if name == "career":
        from ml.career_matching import recommend
        return lambda: recommend(RESUME)
    from ml.pdf_export import create_pdf
    from ml.pdf_processing import extract_pdf_isolated
    if name == "pdf_export":
        return lambda: create_pdf(RESUME)
    if name == "pdf_extract":
        pdf = create_pdf(RESUME)
    else:
        from PIL import Image, ImageDraw, ImageFont
        image = Image.new("RGB", (600, 800), "white")
        ImageDraw.Draw(image).text((35, 40), "Fictional resume Python SQL", fill="black",
                                  font=ImageFont.truetype("public/fonts/NotoSans-Regular.ttf", 28))
        stream = io.BytesIO()
        image.save(stream, format="PDF")
        pdf = stream.getvalue()
    return lambda: extract_pdf_isolated(pdf)


def measure(name, runs):
    import psutil
    process = psutil.Process(os.getpid())
    operation = fixture(name)
    peak = 0
    stop = threading.Event()

    def sample():
        nonlocal peak
        while not stop.is_set():
            rss = 0
            for task in [process, *process.children(recursive=True)]:
                try:
                    rss += task.memory_info().rss
                except psutil.NoSuchProcess:
                    continue
            peak = max(peak, rss)
            stop.wait(0.01)

    monitor = threading.Thread(target=sample)
    monitor.start()
    times = []
    try:
        for _ in range(runs + 1):
            start = time.perf_counter()
            result = operation()
            times.append((time.perf_counter() - start) * 1000)
            if name in ("pdf_extract", "ocr") and "Python" not in result["text"]:
                raise RuntimeError("PDF content missing")
            if name == "ocr" and result["methods"] != ["local_ocr"]:
                raise RuntimeError("Scanned page did not use OCR")
            if name == "pdf_export" and not result.startswith(b"%PDF"):
                raise RuntimeError("Invalid PDF")
            if name == "career" and not result.get("roles"):
                raise RuntimeError("Career catalog required")
    finally:
        stop.set()
        monitor.join()
    first = times.pop(0)
    report = dict(operation=name, runs=runs, first_ms=round(first, 2),
                  p50_ms=round(statistics.median(times), 2),
                  p95_ms=round(sorted(times)[math.ceil(.95*runs)-1], 2),
                  peak_tree_rss_mib=round(peak / 2**20, 1))
    if name in ("skills", "requirements", "career", "analysis"):
        report["fixture_digest"] = hashlib.sha256(json.dumps(result, sort_keys=True).encode()).hexdigest()[:16]
    if name == "career":
        report["semantic"] = result["semantic_available"]
    print(json.dumps(report), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runs", type=int, default=20)
    parser.add_argument("--operation", choices=OPERATIONS)
    args = parser.parse_args()
    if args.runs < 1:
        parser.error("runs must be positive")
    if args.operation:
        measure(args.operation, args.runs)
    else:
        for operation in OPERATIONS:
            subprocess.run([sys.executable, __file__, "--runs", str(args.runs), "--operation", operation], check=True)
