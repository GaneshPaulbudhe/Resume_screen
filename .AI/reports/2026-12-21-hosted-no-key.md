# Hosted competition build without an API key

21 December 2026. Local implementation on `codex/testing`, parent `81665ae`. Publication remains pending.

Public deployment mode is supplied from the server environment to the main, alias and guest workspaces. These routes render dynamically so the public mode is determined at runtime. Public views hide local Gemma review, local rewrite/model selection, the three experimental options and historical career-model exploration. The review-training link and page remain available per the user's follow-up. Core career and salary tools remain in the hosted interface.

The backend suppresses experimental and local model flags in public analysis requests and reports corresponding capabilities as unavailable. Private mode retains the existing paths. Public coverage copy uses product language. Gemini retains the existing fixed-topic transport, server-side key, eligibility checks and bounded optional calls. No-key mode disables tips while keeping the core workflow available.

## Verification

Used `compose.guest.yml` with an ignored temporary override that explicitly set Gemini key/model to empty and eligibility flags to false. Docker confirmed `CAREERLENS_PUBLIC=true`, an empty key and unavailable optional tips. Preview runs at `http://localhost:3010`. The private GPU stack remains at port 3000.

- Production builds, lint and TypeScript passed. Full Python suite passed 120 tests, including the new no-key/public-model-flags regression. Existing Gemini tests verify fixed prompts and provider-failure behavior using mocks.
- Hosted smoke passed analysis, quantity/responsibility/combined exaggeration blocks, approved edit, unchanged coverage, reviewed PDF text, rejected invalid export, PDF extraction and private API denial.
- Browser main flow passed sample analysis, graph rendering, exaggerated edit rejection, supported typed edit acceptance, reviewed PDF download, undo and clear. PDF text contains the accepted four-team wording and excludes the invented 40-team wording.
- Public UI has zero local review/rewrite panels and zero advanced analysis sections. Optional Gemini tip action is disabled without a key. The browser observed no external requests during this core workflow.
- Review footer navigation reached the real training-example page. Mobile/desktop widths 320/390/768/1440 had no horizontal overflow.
- Automatic scanned-PDF recognition was checked through the hosted API under the CPU and memory bounds.

All fixtures are fictional. A live Gemini request was outside the no-key verification. Public HTTPS, actual host capacity, external-device acceptance and independent model-quality validation remain pending. These changes are local and unpushed.
