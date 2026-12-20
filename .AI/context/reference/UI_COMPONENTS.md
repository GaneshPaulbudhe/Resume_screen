# UI components and styling

CareerLens uses Next.js App Router, TypeScript and Tailwind CSS 4. The application's global styles are in `app/globals.css`, with existing theme extensions in root `tailwind.config.js`. Route-specific tools remain in `app/`; reusable UI now lives in `components/ui/`.

## Paths and setup

- `components/ui/aurora-background.tsx`: decorative background wrapper. Accepts ordinary div attributes, `className`, `children` and `showRadialGradient` (default true). It renders a div rather than a second main landmark, because the workspace already has a main element.
- `components/ui/metallic-button.tsx`: native button attributes and click handling, with the shared metallic treatment. Existing analysis and PDF actions keep their handlers and disabled states.
- `components/landing-intro.tsx`: product heading, copy and reduced-motion-aware entrance animation.
- `components/landing-preview.tsx`: interactive Original/Refined wording specimen using the existing fictional SQL source; independent of the user's document session.
- `components/ui/demo.tsx`: optional isolated component preview; no application route or core feature is replaced.
- `lib/utils.ts`: standard `cn` class merging using `clsx` and `tailwind-merge`.
- `components.json`: shadcn-compatible component aliases and CSS location. `@/*` resolves to the repository root in `tsconfig.json`.

`components/ui/` gives reusable primitives a stable import path, keeps them separate from application-specific screens and lets shadcn tooling resolve the configured UI alias. The frontend Docker build copies this directory; lint includes it. No existing components need to move.

No Tailwind/TypeScript reinstallation or shadcn initialization is needed for this integration. `npm ci` installs the checked-in versions of `framer-motion`, `clsx` and `tailwind-merge`. Future registry components can use `npx shadcn@latest add <component>` after reviewing their dependencies and style changes; do not reinitialize over the existing workspace or overwrite globals. Components needing extra theme tokens or providers require their own integration review.

## Visual and behavior contract

The main Analyze view opens with a centered hero, serif headline accent and two workspace actions. At the user's request the small top badge is removed, and viewport-aware introductory spacing places the fictional wording specimen below the first screen. Its floor grid and the full original workspace follow. `LandingIntro` accepts optional `onStart` and `onSample` callbacks. In the application these respectively scroll/focus the existing document inputs and load the existing SQL sample before doing so. Neither action runs inference automatically. The original feature controls and privacy explanation remain present. The hero preview changes only its own local display state and never rewrites a visitor's document.

A CSS aurora sits behind the landing content and fades before the detailed controls. Glass is restrained to surfaces and shared chrome; dark metallic buttons mark primary actions. Text fields retain opaque backgrounds for reading. The hero uses system serif fonts and existing Lucide icons; no remote assets or new dependencies are required for this refinement. No ratings, customer counts or outcome statistics are presented as evidence.

The supplied Tailwind 3 private color-flattening helper is unnecessary: this version uses public Tailwind 4 palette variables, scoped aliases and the existing theme animation extension. The reusable wrapper supports `.dark` styling without adding a theme provider or a theme toggle to the light-only application. CSS stops the aurora animation for reduced motion; the heading uses Motion's reduced-motion hook. Overlays ignore pointer events and are hidden from assistive technology. Glass has an opaque fallback for browsers without backdrop filtering.

References: [shadcn manual setup](https://ui.shadcn.com/docs/installation/manual), [Tailwind theme variables](https://tailwindcss.com/docs/theme), [Motion reduced-motion hook](https://motion.dev/docs/react-use-reduced-motion).
