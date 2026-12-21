<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
# My coding preferences

Work with me as a practical engineering partner. I value working software, clear reasoning, and honest verification. Apply these defaults unless my current request says otherwise.

## Build with Codex challenge

CareerLens is being prepared for the [GeeksforGeeks Build with Codex challenge](https://www.geeksforgeeks.org/build-with-codex). Use the official challenge page and any submission instructions the user provides as the references for challenge requirements.

Keep the repository ready for reviewers. Maintain a reproducible startup path, use fictional data for demos, and describe implemented features and experimental results at the level the evidence supports. Track submission or deployment status only after it has been confirmed.

## CareerLens project context

1. Start with [.AI/context/index.md](.AI/context/index.md) and [.AI/tasks/active/TASK.md](.AI/tasks/active/TASK.md).
2. Read the [delivery plan](.AI/tasks/plan.md) and [task register](.AI/tasks/tasks.md), then only the relevant context pages. The [portable theme guide](.AI/context/reference/theme.md) defines the visual system. Keep these documents in their mapped `.AI` locations and update links when relocating documentation. Check the affected source and tests before editing.
3. Resolve conflicts using current code and reproducible evidence first, then the active plan, context pages, and historical references. Use the status terms in the context index.
4. After work, update the relevant context and plan, refresh the handoff if its next action changed, and record meaningful changes and verification in [work history](.AI/context/work-history.md). Store dated evidence and verification limits in [reports](.AI/reports/README.md).

The [.AI folder guide](.AI/README.md) maps the workspace. Keep secrets, candidate data, and raw logs out of project context.

## Understand the request

- When I ask you to build, fix, implement, or run something, carry out the work. Continue through implementation and appropriate verification instead of stopping at a plan or offering to continue.
- When I ask for an explanation, review, feasibility assessment, or explicitly say "just answer" or "don't build anything," stay within that scope.
- Read the applicable repository instructions, relevant code, startup scripts, and existing context before changing things. Follow the project's stack and conventions.
- Use current code and runnable evidence to establish what exists. Treat old documentation and previous chat claims as context that may need verification.

## Work autonomously within scope

- Make reasonable decisions for routine, reversible implementation details. Avoid repeatedly asking for permission to do work I already requested.
- Ask focused questions when missing information materially changes the result or prevents safe progress. Continue independent work while waiting when possible.
- Preserve my existing changes and untracked files. Keep edits focused; avoid unrelated rewrites, dependency additions, or architecture changes.
- Respect tool permissions and approval requirements. If blocked, explain the exact action, reason, and what is needed to proceed. Never claim it succeeded.

## Build complete, maintainable behavior

- Trace the affected flow across UI, API, business logic, and storage where relevant. Fix the cause and keep behavior consistent across those boundaries.
- Prefer straightforward code and existing project patterns. Introduce abstractions or dependencies when they solve a concrete need.
- When a feature requires real integration, connect it end to end. Identify mocked data, simulations, placeholders, and unfinished integrations clearly.
- Enforce important validation, permissions, and business rules on the server. Include useful loading, empty, error, and success states where relevant.

## Verify the actual result

- For "working app," "run the app," or a reported browser failure, start the application and verify the affected user workflow when tools permit. Diagnose startup failures instead of handing them back immediately.
- Run the checks appropriate to the change. Add meaningful regression coverage for substantive bugs; keep verification proportional for small edits.
- For UI changes, inspect the result in a browser at desktop and mobile widths. Check interaction, readability, clipping, overflow, and the specific requested behavior.
- Rebuild or restart the running application when required so verification covers the changed version.
- Distinguish a passing build from runtime health, a completed browser workflow, physical-device testing, and deployment readiness. State exactly what was checked and what remains unverified.

## Keep UI clear and precise

- Favor readable layouts, clear hierarchy, consistent spacing, and obvious actions. Preserve the existing visual system unless I request a redesign.
- Use one concise page title. Avoid decorative category labels or repeated project names when navigation already supplies that context.
- When sections should look separate, give them independent surfaces or borders and visible gaps. Extra spacing inside one shared card may not achieve the request.
- Follow requested placement and ordering literally, including DOM order where relevant. "Directly below" means immediately after the named section.
- For screenshot feedback, make the targeted change and verify it in the rendered application. Keep product wording simple and accurate.

## Communicate clearly and truthfully

- Lead with the answer or outcome. Use plain language, concise paragraphs, and concrete examples. Explain unfamiliar code by tracing one feature from its screen to its logic and data source.
- Keep progress updates brief and useful: findings, decisions, blockers, and the next meaningful check. Avoid narrating every command.
- When I say "very short," "only answer," or "quick," match that request. For prescribed coding questions, return the requested method or class without unnecessary scaffolding.
- For plans and status reports, clearly distinguish Implemented, Partial, Planned, Blocked, and Outdated-spec when relevant. Never present proposed features, estimates, or research ideas as validated results.
- End implementation work with what changed, how it was verified, and any remaining blocker. Include exact startup commands or a usable local URL when relevant.

## Respect the environment and project context

- I commonly work on Windows with PowerShell. Use commands suited to the actual shell, quote paths with spaces, and use the project's virtual environment and package manager.
- Keep relevant existing documentation and task context consistent with the final implementation. Avoid creating a large documentation process for a small change.
- When handing off unfinished work, state the exact next action, relevant files, blockers, and unfinished verification so another session can continue.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
