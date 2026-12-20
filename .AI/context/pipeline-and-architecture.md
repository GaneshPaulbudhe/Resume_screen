# Pipeline and architecture

## Integrated interface and guest workflow

The [home route](../../app/page.tsx) renders the restored [tabbed interface](../../app/local-workspace.tsx). Its existing analysis, graph, job, career, salary, OCR and experimental model controls remain in place. The new [claim editor](../../app/claim-editor.tsx) lives in the Resume tab. [Reviewed reconstruction](../../ml/reviewed_revision.py) combines original constrained or signed local proposals with checked typed edits, then validates both preview and PDF export through the same path. The [auditor](../../ml/claim_auditor.py) explains changes separately; unknown paraphrases need review. The earlier [simplified workspace](../../app/guest-workspace.tsx) and its stateless API remain at `/guest`.

The browser retains work in memory and cancels/discards responses after source or revision changes, including the restored child tools. Status metadata requests are independent of source cancellation. [Public mode](../../compose.guest.yml) allows the complete CPU feature APIs while blocking private model operations and arbitrary export. All PDF upload routes share a bounded worker slot. [Generic tips](../../integrations/writing_tips.py) exclude visitor content. Local Gemma review is separate and does not block editing or export; all detailed report panels remain available. See the [privacy boundary](../../deploy/GUEST-APP.md).

## Private local tools

1. The [Next.js UI](../../app/page.tsx) sends text or PDF requests through the [proxy configuration](../../next.config.js) to the [FastAPI entry point](../../main.py). PDF uploads go through [local text extraction and optional OCR](../../ml/pdf_processing.py).
2. The [baseline engine](../../ml/careerlens_engine.py) extracts canonical skills, checks qualifications and context, and returns source excerpts, coverage, and evidence linked reviewer rubrics.
3. The [Ollama transport](../../integrations/local_llm.py) runs Gemma locally for optional review and writing assistance. [MiniLM passage retrieval](../../ml/evidence_matching.py) and the [entity graph experiment](../../ml/semantic_matching.py) are separate paths with their own availability checks.
4. The [rewrite workflow](../../ml/rewrite_workflow.py) and [local proposal validator](../../ml/local_rewriter.py) check edits before accepted changes are applied. The API reanalyzes the result and supports [local PDF export](../../ml/pdf_export.py).
5. [Career matching](../../ml/career_matching.py) compares skills with occupation profiles. [Salary comparison](../../ml/salary.py) uses sourced reference ranges. Public job imports are a separate request flow that carries job search terms.

The Compose network connects the frontend, backend, and optional Ollama service. The frontend and backend publish loopback ports. See [runtime paths](codebase-and-runtime.md) and the [detailed module map](reference/PROJECT_STRUCTURE.md).
