# Shared right-chevron disclosures

21 December 2026. Local changes on published parent `9a61ac1`, preserving the pending Docker-model and Results-note fixes. No commit or push requested.

## Change

Added `components/ui/disclosure-summary.tsx`: a native summary element with the original content/props/classes, a wrapping content span and one decorative Lucide chevron at the right. All **25 summary locations in 11 modules** now use it, covering main/guest/review, qualification and skill evidence, career tools and optional model panels. The only raw summary markup left in application source is inside this primitive.

Shared CSS suppresses the native triangle, reserves space for wrapping text, keeps 44-pixel minimum targets, rotates only the immediate native parent's icon on open, and retains focus, reduced-motion and forced-colors behavior. The sample popup uses its existing `aria-expanded` state for the same rotation. Removed duplicate Advanced analysis/job-search arrow icons while retaining their existing metadata/layout. Mobile navigation and native selection fields keep their existing interaction patterns.

No new dependencies, state manager or manual disclosure event handling were added. Original content, surfaces, colors, typography, source data and controls remain. `.AI/context/reference/theme.md` includes complete framework-neutral CSS and native HTML for the pattern.

## Verification

| Check | Evidence |
| --- | --- |
| ESLint / TypeScript / Docker frontend production build | Passed |
| Existing handlers | AST source comparison confirmed **97 event callbacks unchanged** across all 11 affected modules |
| Real Results sections | Actual analysis with MiniLM/BERT/GAT and career matches rendered **36 summaries**; every rendered summary used the primitive and was opened/closed via browser clicks |
| Icon alignment/semantics | Exactly one direct decorative chevron per summary; right alignment, hidden native marker and `aria-hidden=true` checked |
| Nested disclosures | Closed nested Optional skills retained a down icon while its open career parent retained an up icon; checked after state/paint settled |
| Main responsive and keyboard | 320/390/768/1440 widths without horizontal overflow; Enter and Space toggle the focused native summary; measured skill target height 44 pixels |
| Advanced analysis / job search | Native keyboard toggle and existing search-field disclosure passed; 320-pixel advanced header wraps without clipping, with chevron inside its right boundary |
| Sample popup | Existing menu opens/closes; chevron rotates with the actual expanded state |
| Motion / high contrast | Normal rotation transition 0.18 s; reduced-motion transition 0.00001 s; forced-colors icon retains visible system color/stroke; preferences restored afterward |
| Guest and review | Real guest sample analysis HTTP 200, four disclosures checked at 320/390/1440; review help disclosure passed Enter/Space at the same widths, without creating reviewer decisions |
| Alias and preserved export | `/local` renders the shared controls; reviewed PDF download retained the fictional source text; session clear passed |

Only the frontend was rebuilt/refreshed. The existing backend/Ollama and read-only model/cache setup remain intact. Functional disclosure and live analysis checks do not constitute new model-quality, physical-device, cross-browser or deployment certification. Conditional sections not populated by the fictional test inputs share the same converted source primitive; no live Gemma request was needed for this visual change.

Screenshots: [expanded skill evidence](media/right-chevron-evidence-desktop.png), [mobile evidence](media/right-chevron-evidence-mobile.png), [review disclosure](media/right-chevron-review.png). Main app: `http://localhost:3000`.
