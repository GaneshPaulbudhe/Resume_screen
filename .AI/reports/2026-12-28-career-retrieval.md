# TASK-5 career retrieval and development paths, 28 December 2026

Local Windows CPU evaluation on the working tree based on `927db95`. The [fictional fixture](../../evaluation/career_cases.json) retains the original twelve profiles in order and adds 38 occupation examples. All labels are development judgments. No independent or India-specific accuracy, licence validity or employment outcome follows from these results.

## Reproduction

Run `.venv\Scripts\python.exe scripts/evaluate_careers.py --output tmp/task5-career-final.json` with the local ESCO v1.1.2 catalog of 3,007 occupations, checked index and pinned MiniLM encoder. The JSON includes per-case results, source fingerprints and revision. For v1, use the same expanded fixture with the matching and evaluation code from `927db95`. The [earlier frozen twelve-case results](../../evaluation/career_validation.json) remain separate. The MiniLM comparison uses the original cosine-only query. The lexical run disables semantic scoring. GraphSAGE is excluded.

- Profiles SHA-256 `e3018266a8d5857a2e62ba95fd0c752d917a135d9516a35a66582cea99169944`
- Index SHA-256 `d45fe8c88f468fbaa5e25bde4c6932c3de215c694f8c95cbf4207a3576fcc3c2`
- Fixture SHA-256 `042ef60a267fbb76ee7bf8526ae48fce7c381b65fc4db0c6149ea50ecdc6c2f1`
- Ranking implementation SHA-256 `376b2cd27d2a3569edec8368a884328be1e9413beb99c42e50dfb8dea6ee12f7`

## Results

Each hit count uses the stated number of cases. Mean reciprocal rank (MRR) uses zero for misses outside the first five. The 50-case cohort includes the original 12.

| Method | Cases | Family first | Family top 5 | Family MRR@5 | Exact first | Exact top 5 | Exact MRR@5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniLM only | 12 | 6 | 11 | 0.6694 | 4 | 10 | 0.5097 |
| Hybrid v1 | 12 | 10 | 12 | 0.9167 | 5 | 10 | 0.5972 |
| Hybrid v2 | 12 | 11 | 12 | 0.9583 | 6 | 11 | 0.6806 |
| Lexical v1 | 12 | 9 | 11 | 0.8333 | 2 | 9 | 0.3639 |
| Lexical v2 | 12 | 9 | 12 | 0.875 | 2 | 10 | 0.4056 |
| MiniLM only | 50 | 31 | 46 | 0.726 | 23 | 39 | 0.5743 |
| Hybrid v1 | 50 | 33 | 48 | 0.778 | 16 | 37 | 0.4923 |
| Hybrid v2 | 50 | 34 | 47 | 0.7807 | 17 | 38 | 0.509 |
| Lexical v1 | 50 | 24 | 46 | 0.641 | 8 | 32 | 0.3363 |
| Lexical v2 | 50 | 24 | 47 | 0.6493 | 8 | 33 | 0.3463 |

## Findings and tradeoffs

- The prior lexical method over-weighted the word hospital, putting hospital porter first and excluding the nursing family. An initial bonus for any two title terms in one applied clause promoted unrelated roles such as electrical equipment assembler. It dropped the original family-first counts to 9 hybrid and 7 lexical. That variant was rejected.
- The retained v2 adds 0.15 for the first and last distinct normalized title terms in the same applied clause. This affects retrieval only. The nursing target moved to first in hybrid and second in lexical, where porter still leads. The civil engineer target moved from outside the first five to first for hybrid.
- Tradeoffs remain. Accounting assistant and accountant exchanged first and second place in hybrid, within the accepted family set. In the finance example, corporate and financial terms co-occur with portfolio managers. Management roles displaced the fifth-place securities analyst. The exact financial analyst was outside both lists. The hybrid improves first-place family hits and both MRR measures over v1 but loses one family top-five hit. MiniLM alone leads exact occupation retrieval on the expanded set. Explicit target comparison is preferable when users already know their desired occupation. Further tuning requires fresh independent examples.
- All 153 invariants passed across contact lines, learning goals, source quotation integrity and negative cases. All 14 focused career tests passed. A real catalog request targeting software developer returned three ESCO-linked practice exercises. The role card shows future exercises and evidence to prepare, orders essential gaps before optional ones and excludes applied requirements. No model-generated claims enter the resume.
