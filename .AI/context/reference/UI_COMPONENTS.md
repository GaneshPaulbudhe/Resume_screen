# UI components and styling

The root [theme.md](../../../theme.md) packages the visual system for use outside this repository. It contains literal color values, complete standalone CSS/HTML/JavaScript, layout/interaction rules, optional font guidance and framework integration notes. No source-repository assets are required for its system-font preview. It is a portable reference, not a second stylesheet imported by the application.

CareerLens uses Next.js App Router, TypeScript and Tailwind CSS 4. The application's global styles are in `app/globals.css`, with existing theme extensions in root `tailwind.config.js`. Route-specific tools remain in `app/`; reusable UI now lives in `components/ui/`.

## Paths and setup

- `components/ui/themed-select.tsx`: controlled accessible option picker backed by pinned Radix Select. All 13 former native selects use it, retaining option content, original values (including empty choices), disabled guards and selection side effects. Portaled menus share the site theme and escape card clipping. `theme-form-field`, `theme-form-row` and `theme-form-actions` define consistent field/action spacing.

- `components/ui/disclosure-summary.tsx`: shared native summary with one decorative right chevron. Accepts native summary props and existing classes; children keep their content/handlers. All 25 summary locations in 11 modules use it. Native open state rotates only its own direct-child SVG; button popups use `disclosure-trigger` plus `aria-expanded`.

- `components/ui/aurora-background.tsx`: decorative background wrapper. Accepts ordinary div attributes, `className`, `children` and `showRadialGradient` (default true). It renders a div rather than a second main landmark, because the workspace already has a main element.
- `components/ui/metallic-button.tsx`: native button attributes and click handling, with the shared metallic treatment. Existing analysis and PDF actions keep their handlers and disabled states.
- `components/landing-intro.tsx`: product heading, copy and reduced-motion-aware entrance animation.
- `components/landing-preview.tsx`: interactive Original/Refined wording specimen using the existing fictional SQL source; independent of the user's document session.
- `components/workspace-header.tsx`: full-width/floating workspace navigation, scroll hysteresis and accessible compact disclosure menu. Receives the existing item list, active section and navigation/reset callbacks.
- `components/ui/demo.tsx`: optional isolated component preview; no application route or core feature is replaced.
- `lib/utils.ts`: standard `cn` class merging using `clsx` and `tailwind-merge`.
- `components.json`: shadcn-compatible component aliases and CSS location. `@/*` resolves to the repository root in `tsconfig.json`.

`components/ui/` gives reusable primitives a stable import path, keeps them separate from application-specific screens and lets shadcn tooling resolve the configured UI alias. The frontend Docker build copies this directory; lint includes it. No existing components need to move.

No Tailwind/TypeScript reinstallation or shadcn initialization is needed for this integration. `npm ci` installs the checked-in versions of `framer-motion`, `clsx` and `tailwind-merge`. Future registry components can use `npx shadcn@latest add <component>` after reviewing their dependencies and style changes; do not reinitialize over the existing workspace or overwrite globals. Components needing extra theme tokens or providers require their own integration review.

## Visual and behavior contract

Option-picker triggers and popups use shared cool borders, 12/14-pixel corner radii, padded 44-pixel option rows, neutral selection/highlight and a decorative rotating chevron. Popups follow trigger width and viewport collision limits. Labels have an 8-pixel gap; model/topic field-action rows have 16-pixel separation and stack below 640 pixels. See [selection-menu verification](../../reports/2026-12-21-themed-selects.md). `npm ci` is needed after pulling the dependency update. No provider eligibility, model availability or edit-validation gate is changed.

Expandable sections use the approved option-one right chevron throughout main, guest, review, career and optional model panels. Down means collapsed; up means expanded. Native triangles are suppressed, targets remain at least 44 pixels high, keyboard/focus stays native, and reduced motion/forced colors are respected. Advanced analysis and job-search wrappers keep their existing content alignment without duplicate arrows. See [verification](../../reports/2026-12-21-right-chevrons.md).

Analysis warning paragraphs belong to the Results branch of `app/local-workspace.tsx`, not the shared page wrapper. They retain their state when switching tabs and reappear on return to Results; session clear removes them.

The three Advanced analysis checkboxes are driven by `/health`: `semantic_evidence_retrieval`, `job_wording_experiment` and `semantic_model.available`. With `compose.models.yml` and the existing checked local assets, all three are enabled on this laptop and produce real reports. Availability means the runtime/artifact is installed; individual inputs can still hit BERT's token bound or the GAT's supported-role guard. Existing explanations and baseline fallback remain. See [Docker acceptance](../../reports/2026-12-21-docker-advanced-models.md).

The main workspace uses `.workspace-start` for its centered heading and three capability pills. The approved paired-editor design uses `.document-editors` with one integrated surface per document, readable sans-serif text, word counts, input-mode controls and job-search footer. Four sample choices sit in the documents toolbar; their dropdown is right-aligned and width-constrained. The three optional controls remain under native Advanced analysis, including availability/experimental explanations and Refresh connection. Privacy copy appears below the unchanged Analyze button. The Analyze-screen Gemma opt-in and automatic review dispatch are removed; manually requested Results review and Resume suggestions remain. See [document workspace acceptance](../../reports/2026-12-21-document-workspace.md).

The site's general theme is shared through `app/globals.css`: `theme-panel` supplies lightly tinted glass surfaces, cool borders, rounded corners and soft shadows; `metallic-button` marks primary actions; `theme-secondary` and `theme-field` style secondary controls and opaque inputs. Evidence excerpts and document previews use inset surfaces. These styles are explicitly applied across the Results/Graphs/Resume tools, guest view, review workflow and supporting model/career/salary widgets. Status colors remain semantic. The animated aurora is hero-specific and is not added to other pages or tabs. See the [site theme report](../../reports/2026-12-20-site-theme.md).

The main Analyze view opens with a centered hero, serif headline accent and two workspace actions. At the user's request the small top badge is removed, and viewport-aware introductory spacing places the fictional wording specimen below the first screen. Its floor grid and the full original workspace follow. `LandingIntro` accepts optional `onStart` and `onSample` callbacks. In the application these respectively scroll/focus the existing document inputs and load the existing SQL sample before doing so. Neither action runs inference automatically. The original feature controls and privacy explanation remain present. The hero preview changes only its own local display state and never rewrites a visitor's document.

A CSS aurora sits behind the landing content and fades before the detailed controls. Glass is restrained to surfaces and shared chrome; dark metallic buttons mark primary actions. Text fields retain opaque backgrounds for reading. The hero uses system serif fonts and existing Lucide icons; no remote assets or new dependencies are required for this refinement. No ratings, customer counts or outcome statistics are presented as evidence.

The shared header reserves 80 pixels in page flow and fixes its animated surface to the viewport. It collapses at 64 pixels of scroll and expands at 32, using 250 ms transitions and the existing reduced-motion rule. The four desktop tabs remain centered in both expanded and floating states, with the logo left and Clear session right. Below 900 pixels a compact disclosure replaces the duplicate mobile row, with the same navigation and Clear session inside one surface. Browser checks include actual Chrome 100/125/150/200% zoom; see the [header report](../../reports/2026-12-20-floating-header.md).

The supplied Tailwind 3 private color-flattening helper is unnecessary: this version uses public Tailwind 4 palette variables, scoped aliases and the existing theme animation extension. The reusable wrapper supports `.dark` styling without adding a theme provider or a theme toggle to the light-only application. CSS stops the aurora animation for reduced motion; the heading uses Motion's reduced-motion hook. Overlays ignore pointer events and are hidden from assistive technology. Glass has an opaque fallback for browsers without backdrop filtering.

References: [shadcn manual setup](https://ui.shadcn.com/docs/installation/manual), [Tailwind theme variables](https://tailwindcss.com/docs/theme), [Motion reduced-motion hook](https://motion.dev/docs/react-use-reduced-motion).
