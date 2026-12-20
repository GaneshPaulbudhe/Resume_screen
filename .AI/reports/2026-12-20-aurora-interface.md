# Aurora, glass and metallic interface integration

Date: 20 December 2026. Branch: `codex/testing`; working tree based on `da81746b28f42275db9601cf3e6b5bed60350615`. Changes remain local and unpushed, alongside the earlier career and cache-recovery work.

## Visual result

The main Analyze landing view now has a restrained blue/violet aurora behind its existing content. The gradient fades at its edges and before the detailed controls. A light glass treatment is used for the shared sticky header, secondary controls, document cards and local-AI card. Primary Analyze and PDF actions use a dark metallic finish that keeps the application's monochrome hierarchy. Input text surfaces remain opaque and readable.

The original heading, privacy explanation, four examples, document inputs, job import, optional model controls, tabs, results, career/salary tools, graphs and export handlers remain. No separate marketing page or simplified workflow replaces the application. `/guest`, `/local` and `/review` retain their existing roles. Model/cache settings and backend code were not changed by this UI batch.

## Component integration

- Added `components/ui/aurora-background.tsx` and an isolated `demo.tsx`, plus a shared `metallic-button.tsx`. The decorative wrapper uses a div rather than nesting another main landmark.
- Added `components/landing-intro.tsx` with Motion's reduced-motion-aware entrance. No context provider or shared application state is required.
- Added the standard `cn` helper, root `@/` alias and `components.json` for shadcn-compatible source paths. Existing application tools remain in `app/`; styles remain in `app/globals.css`.
- Installed `framer-motion`, `clsx` and `tailwind-merge`; retained existing package versions and platform metadata. The install and final container install reported zero dependency vulnerabilities.
- Extended the existing Tailwind configuration for aurora animation and adapted the supplied gradients to Tailwind 4's public palette variables. The Tailwind 3 private `flattenColorPalette` import is omitted. Only required color aliases are scoped to the background.
- Updated frontend Docker COPY inputs and lint coverage to include `components/`. No stock imagery, remote fonts or image services are needed for this CSS effect.

See [UI setup and props](../context/reference/UI_COMPONENTS.md) for integration details and the official framework references.

## Verification

| Check | Result |
| --- | --- |
| ESLint including shared components | Passed |
| TypeScript | Passed |
| Native production build | Passed |
| Final Docker clean dependency install/build | Passed; frontend healthy after replacement |
| Existing PDF checks | Passed, including the four-page regression artifact |
| Desktop 1440, tablet 768, mobile 390 | Heading readable, one main landmark, no horizontal overflow |
| Normal motion | Aurora animation present and running |
| Reduced-motion emulation | Aurora animation none; heading visible without translation |
| Forced-colors emulation | Decorative background hidden |
| Keyboard | Example menu opens with Enter; PDF action reachable with Tab and has a visible solid focus outline; Enter downloads PDF |
| Existing workflow | Load SQL sample, analyze, open two entity graphs, switch to Resume, download PDF, return to Analyze with source intact, clear session |
| PDF content | Downloaded PDF text exactly matches the fictional source, including the final rebuilt UI |
| Browser page errors | None during the checked workflows |

Glass provides a near-opaque fallback without backdrop-filter support and an explicit reduced-transparency fallback. The latter is implemented in CSS but was not separately tested on a physical device. Dark styling exists on the reusable background; the application remains light-only and no dark-mode end-to-end claim is made. Print/export content does not include the decoration. No new model inference benchmark or backend accuracy study was necessary for this presentation-only change.

Only the frontend service was rebuilt/recreated. The existing main API and Ollama services and original model-cache configuration remain in use. No new verification containers were started. Refresh `http://localhost:3000` to inspect the result.

Screenshots: [desktop](media/aurora-landing-desktop.png), [mobile](media/aurora-landing-mobile.png), [primary action](media/aurora-primary-action.png).
