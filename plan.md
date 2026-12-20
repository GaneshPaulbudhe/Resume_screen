# CareerLens challenge plan

## Goal

Make CareerLens easy to run and demonstrate its strongest feature in 90 seconds. A reviewer loads a fictional résumé and job description, sees the source evidence, compares a supported edit with an exaggerated edit that the app rejects, and exports the approved résumé. The same walkthrough should work on a CPU with no Ollama model installed. Local Gemma adds a second, optional demo path.

The [task register](tasks.md) assigns each work package to the CPU coding machine, the GPU verification machine, or the entrant. The [gap analysis](.AI/reports/2026-12-19-challenge-review.md) records the baseline findings. The [independent validation plan](.AI/tasks/TASK-1-plan.md) covers broader research.

## Delivery order

| Phase | Outcome | Tasks |
| --- | --- | --- |
| 0 | Confirm entry requirements and establish the two machine workflow. | CL-00, CL-01 |
| 1 | Run the baseline easily and show the supported edit and rejected exaggeration. | CL-02, CL-03, CL-04 |
| 2 | Improve the quality and presentation of evidence. | CL-05, CL-06, CL-07 |
| 3 | Measure the results and prepare the entry. | CL-08, CL-09 |
| Later | Explore career roadmaps and interview practice when the core workflow is ready. | CL-10 |

Prioritize the baseline launch and deterministic demo. Keep the recognized skill coverage formula documented. Put qualification evidence next to it and consider a composite score only after comparing candidate methods against independent human judgments. Keep the focus on résumé review for job seekers. Additional model training, salary sources and native mobile can wait.

## Two machine workflow

| Role | Work |
| --- | --- |
| Coding machine (CPU only) | Clone the [challenge repository](https://github.com/GaneshPaulbudhe/Resume_screen). Use a work branch for implementation and debugging. Run CPU checks such as linting, builds, baseline analysis and mocked model tests as applicable. Push the branch and hand off live model checks as pending. |
| Verification machine (GPU computer) | Fetch the branch in a dedicated checkout and verify the exact commit SHA. Run the baseline acceptance steps and any required live checks with Ollama, Gemma, and the local semantic models. For GPU work, record device use, latency and failures against that SHA. |
| Entrant or maintainer | Confirm submission rules and attribution. Review the recorded results and authorize integration and publication. |

Use the full remote URL `https://github.com/GaneshPaulbudhe/Resume_screen.git` for both machines. The earlier working directory tracks a different remote and has local edits. Use the dedicated checkout for this workflow so those edits cannot affect a verification result. The current CPU batch uses `codex/testing` as requested by the maintainer. Record the base SHA for a batch or work package. Dependent tasks can start from accepted changes once integrated, or explicitly record the prerequisite commit if work is stacked. Use the actual contributor identities and keep the genuine commit trail.

## Handoff and acceptance

1. The coding machine supplies the task ID, branch, full commit SHA, base SHA, commands run, results, startup and reproduction steps, fixture details, and any required Node, Python, model, or Docker configuration. Any applicable live model check is marked **Pending on verification machine** even when the mocked path passes.
2. The verification machine checks that the remote is correct, the worktree is clean, and the SHA matches the handoff. It records OS, runtime versions, CPU or GPU mode, model availability, acceptance results, and relevant evidence. Any action on a different SHA gets its own result.
3. Failures go back as a reproducible bug report with the task ID, tested SHA, expected result and observed result. The coding machine pushes a fix and shares the new SHA. Retest the new SHA before accepting. If integration produces a different commit, run the release smoke walkthrough there as well.
4. Mark work **Queued → Coding → Pushed → Verified → Integrated**. Use **Needs fix** or **Blocked** with a reason. A push establishes availability for review. Verification requires a recorded run on the GPU verification machine.

Run the baseline first with fictional fixtures. [Start Ollama and initialize the model separately](README.md#add-local-gemma). Record cold and warm runs for model related changes. [Warm Gemma through a fictional review](README.md#optional-live-ai-segment) before a timed AI segment. Keep credentials, résumé uploads and machine specific environment files local. Upload verification artifacts only through the agreed repository workflow.

## Release criteria

- A clean checkout on this machine runs the baseline without NVIDIA hardware or a model download.
- The scripted example reaches evidence, an edit decision and a PDF export in 90 seconds from a running app.
- An unrelated input prompts a review before displaying headline coverage. Real but unusual résumés have a way to continue.
- The accepted edit keeps the metric and responsibility intact. The exaggerated alternative is explained and excluded from export.
- Record evidence on independent permitted examples and first-time users. Treat the proposed targets as internal goals and publish measured outcomes with limitations.
- Confirm the organizer’s requirements from the entrant materials before submitting. Credit prior CareerLens work and clearly identify the entrant’s challenge work. Add reproducible instructions and proof tied to the final revision.
