# Responsive floating header verification

**Delivery follow-up:** included with the centered header, shared theme and portable `.AI/context/reference/theme.md` in the current testing-branch delivery on parent `f2cef86`. Lint and TypeScript passed again during packaging. Local/unpushed wording below records the original verification time; use the active handoff to resolve the delivery commit and verify the remote. No fresh model benchmark or deployment claim is added.

20 December 2026. Branch `codex/testing`, working tree based on published commit `f2cef86e561c9e492e69e3f5df2abac55d7fb7bd`. This header change is local, uncommitted and unpushed.

## Behavior

The main workspace now uses `components/workspace-header.tsx`. At the top, its full-width glass header retains the logo on the left and centers the four section tabs while keeping Clear session on the right, following the latest user correction. Analyze, Results, Graphs and Resume retain their order, handlers, typography and active colors.

At 64 CSS pixels of downward scroll it becomes a centered floating surface with a 12-pixel top gap, 22-pixel corner radius, subtle shadow and maximum width of 960 pixels. Vertical padding, logo dimensions and link gaps reduce over 250 ms; the four desktop tabs remain centered through an equal-sided three-column grid. It stays visible in both scroll directions and expands again at 32 pixels or less. Separate thresholds prevent repeated state changes around the collapse point.

An 80-pixel page-space slot remains constant while the fixed header changes shape. The menu and header never change normal document flow. Width is based on the fixed host rather than `100vw`, keeping margins equal with a scrollbar. Scroll events are passive and state changes are scheduled through one animation frame, with cleanup on unmount.

Below 900 pixels the duplicate mobile navigation row is consolidated into a disclosure menu. Its links appear beneath the logo row inside the same surface in expanded and floating states. Clear session remains available in the menu. All controls are at least 44 pixels high. The menu closes on selection, clear, Escape, outside pointer interaction or desktop resize. Escape and selection return focus to the toggle. Its ARIA disclosure/current-section state is exposed. The existing reduced-motion CSS removes visible transitions.

## Checks

- ESLint, TypeScript, native production build and final Docker frontend production build passed. Only the existing frontend service was refreshed; API, Ollama and model cache were not changed.
- Viewports **320, 390, 768, 900, 1024, 1440 and 1920**: centered floating surface, no horizontal overflow, correct compact-menu breakpoint, stable main-content position and stable document height after fonts and transitions settled. Centering error was below 0.001 CSS pixels in settled checks, within rounding precision.
- Animation sampling over the transition recorded **zero main-content displacement and zero document-height change**. Surface centering deviation stayed below 0.013 CSS pixels. Computed normal transition duration was 0.25 seconds; reduced-motion duration was 0.00001 seconds.
- Threshold trace: 0/40/63 expanded; 64 collapsed; 60/65/45/33 stayed collapsed; 32 expanded; 40 stayed expanded; 64 collapsed. Returning toward the top at 100 remained floating; reaching 0 restored the full header.
- Mobile checks preserved section order and the black/white active state, verified 44-pixel targets, Escape focus return, outside dismissal, menu containment, closure after selection and closure on desktop resize.
- Complete fictional flow through the mobile menu passed: load sample, analyze, select Graphs (two graphs), select Resume, download PDF, return to Analyze with source unchanged, clear the session. Extracted PDF text exactly matched the source. No page errors occurred.

## Actual Chrome zoom

Zoom was changed through Chrome's `chrome://settings/appearance` Page zoom selector in the controlled browser, not through CSS zoom. `devicePixelRatio` and the reduced layout viewport confirmed the changes. The original 100% setting was restored in a `finally` block and subsequently rechecked.

| Browser zoom | Layout width for a 1440-pixel test viewport | Floating width | Centering / overflow |
| --- | --- | --- | --- |
| 100% | 1440 | 960 | Centered, no overflow |
| 125% | 1152 | 960 | Centered, no overflow |
| 150% | 960 | about 922 | Centered, no overflow |
| 200% | 720 | 690 | Centered, no overflow; compact menu available |

The selected browser's Ctrl-minus shortcuts did not change its zoom; that attempt was not counted as verification. The settings-based checks above establish actual browser zoom. This is Chromium verification, not a physical-device or cross-browser certification.

Screenshots: [expanded](media/floating-header-expanded.png), [floating](media/floating-header-compact.png), [mobile menu](media/floating-header-mobile.png). Main app remains at `http://localhost:3000`. No new dependencies, model inference benchmark or deployment changes are part of this task.

## Follow-up: centered desktop tabs

The user's latest instruction supersedes the original right-alignment requirement. The desktop row now uses equal outer grid columns with the four-tab navigation in the middle, independent of differing logo and Clear session widths. Both the full-width and floating states keep the tabs centered; the compact mobile menu and scroll behavior remain unchanged.

Lint, TypeScript and the frontend production build passed. Browser checks at 900/1024/1440/1920 pixels verified tab centering in both states, no logo/control overlap and no overflow. Actual Chrome 100/125/150/200% zoom was rechecked and restored afterward; visible-tab centering deviation stayed below 0.006 CSS pixels. At 200% the compact menu remains available. Mobile section order, selecting Results and automatic menu closure also passed. Updated the expanded/floating screenshots. Changes remain local and unpushed.
