# Backend timings and aggregate monitoring

28 December 2026 | Task 6, T6-04 and T6-09 | Base `617bbe3` plus the local backend changes

## Method

Windows 11 build 26300, 16 logical Intel CPUs, native Python 3.13.6, psutil 7.2.2. Run `.venv\Scripts\python.exe scripts/backend_perf.py` at repository root. Use the development, OCR and model dependencies and the indexed ESCO and MiniLM assets. For individual timings add `--operation career` or another operation listed by `--help`. The benchmark uses fictional inputs only. It does not call web or AI providers.

Each operation runs in a fresh process. After fixture construction, one first invocation is reported separately. The next 20 successful serial calls supply the median and nearest-rank p95. Peak memory is the highest sampled resident set size of the Python process and its children, sampled approximately every 10 ms through the first and timed calls. It includes imported libraries, can double-count shared pages and can miss brief peaks. Other work ran on the same laptop. These measurements exclude HTTP, concurrent traffic and browser rendering.

The fixed input has 16 fictional dashboard activities plus a skills list and education. The job requires Python, SQL, Docker, AWS and experience. The career benchmark uses CPU MiniLM and ESCO. The long semantic input exercises the existing truncation path. PDF export uses the same text. Native extraction reads that export. The OCR fixture contains a single 600 by 800 raster page. Both PDF imports use the real disposable worker on each invocation.

## Measurements

All times in milliseconds. Each measured series completed 20 of 20 timed calls with no failures. PDF paths were unchanged, so each has one measurement series.

| Operation | Before p50 / p95 | Final p50 / p95 | Final first call | Peak MiB before / final |
| --- | ---: | ---: | ---: | ---: |
| Skills and quotes | 4.58 / 5.91 | 0.98 / 1.04 | 1.38 | 21.7 / 22.1 |
| Requirements | 4.85 / 5.85 | 1.95 / 2.16 | 3.01 | 21.7 / 22.4 |
| Core analysis | 34.22 / 46.46 | 9.26 / 27.77 | 10.93 | 22.9 / 22.6 |
| Career retrieval | 744.99 / 876.09 | 349.88 / 553.40 | 17009.32 | 642.7 / 642.0 |
| PDF rendering | unchanged | 13.05 / 14.19 | 33.81 | 50.8 |
| Isolated native extraction | unchanged | 569.21 / 675.18 | 772.34 | 116.9 |
| Isolated RapidOCR | unchanged | 2608.79 / 2999.79 | 2447.35 | 357.6 |

The skill matcher skips absent vocabulary entries before running the original boundary regex. Career matching builds a vocabulary lookup once and a per-request index of passage terms. No candidate text enters a shared cache. The final fixture digests matched the original output for skills (`0f94ce1c23e91cb8`), requirements (`4ff166c4aa7ba487`), analysis (`52da3d638b0b57dd`) and careers (`0483f449847cd9d3`). The first career request still pays a substantial startup cost. The first observation went from 13.91 s to 17.01 s. One observation per revision does not establish a cold-start trend. The 2 s analysis and 3 s reviewed export service targets require separate load tests.

## Monitoring and privacy

The API records per-worker totals, maximum and cumulative duration, client and server errors, interruptions, 429 rejections, current and peak concurrent requests, last GET health status, CPU time, threads and Linux process RSS. RSS is null when unavailable. Unknown paths share one bucket. A capacity or server error sets an alert for 60 seconds after its last occurrence. Counts and timings exist in memory only until process restart. There is no event list, persistence, analytics upload or notification destination.

Access is disabled by default. To inspect a local worker, set an independent random `CAREERLENS_METRICS_TOKEN` of at least 32 characters in the backend environment. Run the following from inside the backend container or local backend process environment. Never expose the endpoint through ingress.

```python
import os, requests
response = requests.get("http://127.0.0.1:8001/internal/metrics",
                        headers={"Authorization": "Bearer " + os.environ["CAREERLENS_METRICS_TOKEN"]},
                        timeout=5)
response.raise_for_status()
print(response.json())
```

Only loopback GET with the dedicated secret and no query is accepted. The endpoint is outside the Next.js proxy routes. The ASGI response wrapper also forces no-store on API responses, including health and early guard denials.

The focused tests exercised a successful hosted-mode analysis with permission, an unknown path, a search, a real guest quota rejection and an injected server failure. They verified both alerts, expiry, request cleanup, response cache headers, blocked access and absence of fictional content, search strings, client IP, receipt and access tokens from metrics. Alias coverage includes overlapping aliases, special Unicode equivalents, case-sensitive Go and R, clause evidence and offsets. The native suite ran with `.venv\Scripts\python.exe -m unittest discover -s tests`. All 168 tests passed. External alert delivery, host logs and deployment acceptance belong to Task 10.
