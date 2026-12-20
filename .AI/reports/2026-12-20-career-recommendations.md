# Career recommendations: implementation and local validation

Date: 20 December 2026. Branch: `codex/testing`. Base: `da81746b28f42275db9601cf3e6b5bed60350615`, with an uncommitted working tree. This batch has not been committed, pushed or publicly deployed.

**Later cache recovery:** the final inspection originally found Gemma unavailable because a rebuild dropped a shared-volume override. After the user resumed the task, the main Ollama service was reconnected to the intact `resume-screen_ollama_data` cache through persistent local configuration. `ollama list` and API health again confirm the cached model. No data was deleted or model downloaded. See the [recovery report](2026-12-20-ollama-cache-recovery.md) for the subsequent live verification; it supersedes the paused runtime state without changing the career evaluation below.

## Implementation

- Retained the complete Analyze/Results/Graphs/Resume interface, current and target occupation selectors, sourced ESCO profiles, and the separate historical GraphSAGE experiment. No model retraining or external AI requests were introduced.
- Replaced cosine-only career ordering with full-catalog IDF-weighted text retrieval, optional pinned local MiniLM retrieval, and a bounded essential-skill evidence component. Hybrid weights are 0.65 semantic relatedness, 0.27 normalized lexical relatedness and 0.08 essential support; fallback weights are 0.92 lexical and 0.08 support. These are development heuristics, not independently calibrated probabilities.
- Added activity/mention/learning evidence levels. Direct aliases and matching activity terms preserve exact source excerpts. Activity matching requires all meaningful requirement terms in the same short clause; a tool alone cannot establish a broader responsibility. Negation and learning goals are excluded from positive retrieval evidence. Activities lead the bounded semantic query; an explicitly chosen current role supplies context.
- Show applied versus mentioned essential counts, reasons, missing requirements, learning-only excerpts and explicitly reported tenure. Activity descriptions, experience and credentials remain unverified. Role selectors stay fixed while a request is running; starting another current-role search clears the previous result.
- Added a standard-library CPU fallback requiring only checksum-verified public profiles. The optional read-only `compose.career.yml` mount enables it in the stock Docker image. Native `.venv` checks exercise the existing local encoder/index. The source profile hash, index hash and ordering remain checked.
- Removed expanded India salary coverage from active scope. Existing salary normalization, comparison, all 28 references and local benchmark import are retained.

## Development comparison

The [12 fictional cases](../../evaluation/career_cases.json) span software, data, accounting, nursing, teaching, design, mechanical/civil engineering, cooking, electrical work, HR and databases. Expected ISCO families and target occupations are developer labels. They are not independent reviewer judgments or held-out data. All methods use the same checked local ESCO v1.1.2 catalog of 3,007 occupations.

The [machine-readable result](../../evaluation/career_validation.json) records the base revision, dirty status, implementation/fixture hashes, public profile checksum, per-case ranks and latency. The baseline reproduces the original `da81746` skill-summary query and cosine-only ordering for these cases. No historical GraphSAGE result is presented as a baseline for personalized matching.

| Measure, 12 cases | Original MiniLM | Hybrid | CPU lexical fallback |
| --- | --- | --- | --- |
| Expected occupation family first | 6 | 10 | 9 |
| Expected family in top five | 11 | 12 | 11 |
| Family reciprocal-rank average, top five | 0.6694 | 0.9167 | 0.8333 |
| Exact target occupation first | 4 | 5 | 2 |
| Exact target occupation in top five | 10 | 10 | 9 |

Broad family retrieval improved on this development set; exact target retrieval in the top five stayed at 10/12 for the hybrid. These counts must not be described as real-world accuracy. The fallback is less precise: its nursing case returns a hospital porter first and misses the labeled nursing families in the top five. Hybrid nursing and mechanical cases still place the expected family second. Taxonomy roles can be related without matching the person's qualifications.

Recorded medians are around 0.02 seconds for the cached baseline and 0.2–0.3 seconds for the hybrid/fallback on this laptop. Baseline runs first and initializes the encoder; candidate calls reuse it and cache the lexical catalog. These timings are not controlled cold-start, GPU or public-host benchmarks. Both native semantic methods intentionally run MiniLM on CPU. Fallback evaluation disables semantic ranking; the real stock Docker image separately verifies operation without the ML packages.

## Verification

- **108 Python tests passed**, including 11 new career tests covering activity versus mention versus learning, negation, aliases, inflections, quote boundaries, goals, current/target handling, API output, explicit tenure, CPU fallback and catalog integrity.
- **39/39 model-backed invariants passed:** adding a fictional contact header or an unrelated learning goal preserved rankings across all 12 cases; all cited positive evidence occurred in its source; three learning/negative-only inputs withheld recommendations. These are narrow invariants, not a fairness or robustness certification.
- ESLint, TypeScript, native production build, Docker production builds and existing PDF export checks passed.
- Rebuilt and started only `careerlens-testing` frontend, backend and Ollama. The same three services report healthy; no extra verification containers, model downloads, dataset changes or volume deletions were needed. Main app: `http://localhost:3000`.
- Browser checks covered a real CPU career request, keyboard expansion, supporting activity quotes, explicit software/accountant target comparisons, learning-only Python without positive skill credit, and desktop 1440/mobile 390 layouts without horizontal overflow. A deliberately delayed request kept the target selector disabled until completion, then enabled it again; no page errors occurred. Existing salary reference loading still returned 28 options. Resume PDF downloaded and its extracted text preserved the fictional source and learning statement. Graphs navigation and session clear remained functional.
- Existing Docker smoke passed analysis, accepted edits, unchanged skill coverage, PDF font availability and uploaded PDF extraction through the frontend proxy. A first sandboxed smoke attempt could not connect to loopback; the permitted local-network retry passed. This was an execution boundary, not an application fix.
- All 12 fictional cases also passed through the actual Docker API, with rankings identical to the recorded CPU fallback and every supporting quote present in its source. Two negative-only requests withheld recommendations. This confirms runtime consistency, not the correctness of every recommendation; the nursing relevance failure above remains.

Screenshots: [desktop](media/career-evidence-desktop.png), [mobile](media/career-evidence-mobile.png).

## Reproduction and remaining limits

After following the Python setup in the README and acquiring the public profiles, run:

```powershell
npm test
npm run lint
npx tsc --noEmit
npm run build
npm run test:pdf
.\.venv\Scripts\python.exe scripts/evaluate_careers.py --output tmp/career-validation.json
docker compose -p careerlens-testing -f docker-compose.yml -f compose.career.yml --profile ai up -d --build --wait
.\.venv\Scripts\python.exe scripts/docker_smoke.py
```

The three-way comparison needs the already installed local MiniLM encoder and matching index; the production CPU fallback does not. Other machines must acquire their public catalog explicitly. The override refuses to create a missing host directory. Existing native installation/research instructions remain applicable.

Independent, permitted held-out examples and reviewers are still required to assess career usefulness, missed evidence, occupation-specific credentials, seniority and India-specific employer requirements. The phrase matcher remains conservative on unfamiliar paraphrases. No qualification or regulatory eligibility inference, career-outcome prediction or retraining of the weaker historical GraphSAGE experiment is claimed. No new Gemma inference benchmark was run for this career-only change. Public HTTPS acceptance and the competition package retain their separate pending tasks.
