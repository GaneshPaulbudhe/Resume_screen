# Landing hero refinement

20 December 2026. Branch `codex/testing`, local working tree on base `da81746b28f42275db9601cf3e6b5bed60350615`. No commit, push or deployment performed. This refines the earlier [aurora treatment](2026-12-20-aurora-interface.md).

## Result

The Analyze landing view now opens with a centered two-line headline, a system-serif accent, concise product copy, metallic primary action and glass secondary action. The existing aurora remains behind it. A subtle perspective grid and an interactive fictional source-preserving edit specimen add a product preview. The full original workspace, tools and four-tab navigation remain below the hero.

- **Refine my résumé:** scrolls to the existing workspace and focuses the résumé field without changing its content. Scroll behavior honors reduced motion.
- **Explore a sample:** loads the existing fictional SQL sample into the existing résumé/job fields, then focuses the workspace. It does not automatically analyze or invoke local AI. The original four-choice example menu remains available.
- **Original / Refined specimen:** switches between the existing fictional source and its constrained `Helped with` → `Supported` transformation. It changes only its own display state, independent of visitor documents. The example is labeled fictional; no testimonial, usage count or accuracy statistic is invented.
- The privacy explanation and actual capability indicators remain next to the workspace. Existing job import, PDF/OCR inputs, optional research/model controls, career/salary panels, graphs and export actions are retained.

No new dependencies, remote images, font downloads or backend/model configuration changes were needed. The example preview lives in `components/landing-preview.tsx`; the hero callbacks and wording live in `components/landing-intro.tsx` and the existing workspace.

## Verification

Native lint, TypeScript and production build passed. The first frontend Docker build encountered a Docker Hub TLS handshake timeout; retry succeeded without application changes. Only the frontend was rebuilt/recreated; the backend and restored model cache were left in place.

Browser verification covered both hero actions, input preservation and focus, accurate sample loading, Original/Refined switching with keyboard activation, explicit analysis, two graph views, PDF download and session clearing. No review/rewrite inference requests were triggered by the hero interactions. Extracted PDF text exactly matched the fictional source. No browser page errors occurred.

Responsive checks initially found the perspective grid overflowing narrow viewports. The decorative grid now has its own clipped frame, preserving the card shadow and text. Final checks passed at 320, 390, 768 and 1440 pixels: no horizontal overflow, one main landmark, accessible hero actions and one labeled specimen. Reduced-motion emulation stops the aurora; normal motion retains it.

The preview's proposed wording was additionally submitted to the actual `/api/workspace/audit` endpoint and received `approved`, `can_apply: true`. The rebuilt application's downloaded PDF again preserved the source exactly. These are narrow functional checks, not an independent evaluation of rewriting quality.

Screenshots: [desktop](media/hero-refinement-desktop.png), [mobile](media/hero-refinement-mobile.png). This is a local visual/workflow check, not a new model benchmark or independent usability study.

## Screenshot follow-up: badge and first-screen spacing

Removed the small top pill at the user's request. The introductory text/actions now occupy a viewport-aware first section, and the specimen begins below the first screen. Its full card is available on scroll; no fixed-height clipping was added. The aurora, metallic buttons and existing features remain.

Lint, TypeScript and the frontend Docker production build passed. Browser checks at 1440×900, 1280×720, 768×1024, 390×844 and 320×568 confirmed the badge is absent, preview starts below the viewport, the whole card fits after scrolling and there is no horizontal overflow. Both primary workspace focus and sample loading still work. Refreshed the desktop/mobile images and added the [scrolled preview](media/hero-preview-section.png). Only the frontend was refreshed; changes remain local and unpushed.
