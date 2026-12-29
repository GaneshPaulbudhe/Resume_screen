# TASK-6 — Performance, scalability and deployment readiness

**Current active task · Partial** · Follows [TASK-5](TASK-5-plan.md) · Estimated 3–5 focused development days excluding external dependencies.

Measure the complete workflow locally using production settings. [TASK-10](TASK-10-plan.md) owns all real-host measurements, external HTTPS, provider alerts and staging rollback. Extend UX-07 and CL-15 using [local performance results](../reports/2026-12-21-performance-implementation.md) and the [guest runbook](../../deploy/GUEST-APP.md). Task 3 establishes hosting safeguards. This task verifies capacity and reproducibility after reliability and matching changes.

**Main components** — Next.js rendering and request clients, FastAPI analysis and workers, requirements, Docker Compose and deployment scripts.

[Local evidence](../reports/2026-12-28-task6.md) · [Cloud feasibility tests](../reports/2026-12-28-cloud-feasibility.md) · Budget fixed at ₹0. T6-08 needs a verified [cloud-only option](TASK-10-plan.md#zero-cost-hosting-decision). No deployment approved.

## Work and acceptance checks

- [x] **T6-01 · Performance baseline (P0)** — Run identical fictional fixtures on desktop, mobile and simulated slow 4G with 4× CPU slowdown, 1.6 Mbps down, 0.75 Mbps up and 150 ms added latency.
  - **Verify** — At least five cold and five warm runs per profile. Record medians, ranges, failures and transferred bytes.

- [x] **T6-02 · Rendering (P1)** — Profile large graphs, long documents, typing, hidden tabs and navigation. Address measured unnecessary renders and preserve focus and scroll.
  - **Verify** — Measure 20 loaded tab transitions and check for jumps, dropped drafts and duplicate requests.

- [x] **T6-03 · Network efficiency (P1)** — Inspect repeated baseline analysis, response sizes and bundles. Reuse existing results only within the current revision. Cache versioned static assets.
  - **Verify** — Record cold and repeat transfers. Verify build rollover and isolation of private responses.

- [x] **T6-04 · Backend latency (P0)** — Measure extraction, requirements, career retrieval, PDF and OCR independently. Optimize measured hot paths against identical fixtures.
  - **Verify** — Report per-operation p50 and p95 with sample sizes and peak memory.

- [x] **T6-05 · AI workload (P0)** — Measure bounded inference, queue waits, timeout handling and overload feedback. Account for server work after client cancellation.
  - **Verify** — Record live cold and warm latency, resource use and baseline responsiveness during inference.

- [x] **T6-06 · Concurrent workflows (P0)** — Run the load matrix below in a controlled local environment with synthetic documents and independent sessions.
  - **Verify** — Report capacity, saturation, recovery and resource cleanup. Confirm session isolation.

- [x] **T6-07 · Reproducible dependencies (P0)** — Lock tested Python dependency sets by supported runtime and CPU/model variant. Retain npm lockfile and verify fresh Docker builds.
  - **Verify** — Clean checkout runs core analysis, edit and export without credentials or model downloads. Verify optional overlays separately.

- [ ] **T6-08 · Host suitability (P0)** — Check Task 3’s selected host against the complete workload, regional processing, HTTPS, runtime support, quotas and costs. Compare Amplify with a separate backend, Mumbai containers and eligible alternatives if capacity falls short.
  - **Verify** — Record host decision, published costs, quotas and assumptions. Escalate any budget or provider change for owner review.

- [x] **T6-09 · Monitoring (P0)** — Capture approved aggregate operation timings, health, errors, resource use and capacity alerts. Follow Task 3 retention rules.
  - **Verify** — Trigger local test alerts and inspect local telemetry for fictional markers, document text, search terms and credentials.

- [x] **T6-10 · Local deployment rehearsal (P0)** — Use the local Docker build. Rehearse restart, health checks, network isolation, worker cleanup, failure recovery and rollback to retained images.
  - **Verify** — Record revision and image identifiers, local health and successful smoke tests before and after rollback.

## Measurement and acceptance

| Metric | Project target |
| --- | --- |
| Slow mobile headline and first successful sample interaction | Median ≤ 1.5 s and ≤ 2.5 s respectively |
| Loaded tabs | Median under 100 ms and routine transitions ≤ 200 ms |
| Repeat static transfer | At least 80% reduction |
| Baseline text analysis and reviewed PDF generation | p95 ≤ 2 s and ≤ 3 s respectively at supported load |
| LCP, INP and CLS | Field p75 ≤ 2.5 s, ≤ 200 ms and ≤ 0.1 when sufficient measurements exist |
| Session leakage and lost drafts | Zero observed cases |

Use 1, 5, 10, 25 and 50 concurrent users in ascending order. Exercise text analysis first, then mixed editing, OCR, export and bounded optional AI. Warm each level for one minute and measure for five. Stop escalation on resource exhaustion, failed health checks, isolation failures or budget limits. Verify recovery before resuming. Report intentional capacity rejections separately from unexpected errors. Publish the highest sustained level meeting the targets without capacity rejections or unexpected failures.

Record local device and simulated runs separately. Supply the repeatable matrix to Task 10 for actual host cold starts, cellular tests and field observations.

## Handoff

Follow the [sequential delivery rules](plan.md#sequential-delivery) and [task register](tasks.md). Record the tested revision, fixtures, environment, pass and failure counts, unresolved dependencies and retests in a dated [report](../reports/README.md). Use fictional or permitted de-identified cases. Keep private inputs out of Git.

After completion, update the [active handoff](active/TASK.md) for [TASK-7](TASK-7-plan.md).
