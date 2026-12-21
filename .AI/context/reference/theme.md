# Glass and Graphite — portable theme

A self-contained design and implementation reference for the current CareerLens look. Copy this one file into another project or give it to a coding assistant. All essential styling, example markup and header behavior are included below; screenshots and files from the original repository are not required.

## 1. Apply this theme

> Apply the visual system in this file to the target project. Preserve its features, routes, data, content order and event handlers. Use the shared card, field and button styles throughout ordinary screens. Keep the animated aurora optional and hero-only. Center the four desktop navigation items independently of the logo and right-side action. Preserve the floating header and compact mobile menu. Replace demonstration content with truthful product content. Verify desktop/mobile layouts, keyboard access and browser zoom before claiming completion.

For an immediate standalone preview, create `theme-preview.html`, paste section 5's HTML, replace its CSS placeholder with the complete section 4 block, and replace its JavaScript placeholder with section 6. Open that HTML file in a browser. No build tool, Tailwind, React, icons package or server is required. The preview demonstrates styling and interactions only; it does not implement CareerLens's backend, document checks or privacy protections.

## 2. Visual rules

- White canvas; charcoal text and primary actions; restrained blue-gray borders and shadows. Avoid applying an animated background to tools, forms or every route.
- Lightly translucent cards have a faint cool tint and a crisp one-pixel border. Keep inputs and document text opaque. Glass should not distort or reduce text readability.
- Expandable rows use one thin right-aligned chevron: down when collapsed, up when expanded. Keep native details/summary keyboard behavior, hide the default triangle and make the icon decorative.
- Metallic pill buttons identify primary actions. Glass pills are secondary. Underlined text is tertiary. Native disabled, loading and focus states must remain meaningful.
- Use a readable sans-serif for body, navigation and controls. Reserve a short italic serif phrase for the hero or a key introductory headline. One clear page title; no repeated category badge above it.
- For paired document inputs, use a single editor surface per document, an integrated mode toolbar, sans-serif text and a word-count footer. Keep secondary experimental settings in an accessible disclosure with their availability and validation explanations.
- Center the hero with generous space. Place the example card below the first screen, not half-visible at its edge. Keep the complete application workspace below it and offer a direct action to reach it.
- Keep success, warning and rejection colors distinct. Never recolor a warning as an ordinary neutral card or hide it to make a screen look cleaner.
- Show only truthful trust statements and metrics. Label fictional previews. Do not carry CareerLens-specific privacy or validation claims into a different product without implementing them.

## 3. Measurements and typography

| Element | Target |
| --- | --- |
| Page canvas / body text | `#ffffff` / `#111111` |
| General panel ink | `#303441` |
| Fine card border | `rgba(207, 213, 229, 0.85)` |
| Inset surface | `#f7f8fc` |
| Primary button | Graphite gradient `#33343b → #17181c → #08090b`, fine metallic rim |
| Panel / field / pill radius | 18 px / 12 px / 999 px |
| Standard panel padding | 20–32 px desktop; 18–20 px narrow layouts |
| Section gaps / related controls | 24–32 px / 8–12 px |
| Content width | 1152 px maximum, 20 px side padding; 32 px from 640 px |
| Hero specimen width | 844 px maximum |
| Header page-space reservation | 80 px, constant in both states |
| Floating header | Max 960 px, 12 px top gap, 22 px radius |
| Collapse / expand thresholds | Scroll ≥64 px / scroll ≤32 px |
| Main header / control transitions | 250 ms / 150–180 ms |
| Mobile menu breakpoint | Below 900 CSS px |
| Click/touch target | At least 44 px high for controls |
| Hero title | `clamp(44px, 6.3vw, 80px)`, line height 1.07, weight 500 |
| Hero serif accent | Georgia/Times, italic, weight 400, 1.055× title size |
| Mobile hero title | `clamp(39px, 10.8vw, 58px)` |
| Body / form text | Usually 14 px, line height 1.6 |
| Product explanation | 15 px desktop / 13 px mobile, line height 1.8 |
| Hero preview / helper copy | 17–18 px / 10–12 px; enlarge helper text if the audience needs it |

The original application uses self-hosted **Noto Sans** for its sans-serif. The portable example falls back to local system fonts, so it works from this file alone. For matching font metrics, supply a licensed Noto Sans font in the target project's normal font pipeline and name it `Noto Sans`. Do not copy a source project's absolute font path or add an unsolicited remote font request. The serif accent uses local Georgia/Times fallbacks. Font availability can affect exact wrapping.

The optional hero palette below freezes the source build's sRGB values so it works without Tailwind color variables. The general light theme is the supported design; do not assume the few dark-background styles in an external component constitute a complete dark theme.

## 4. Complete portable CSS

Load this after the target project's reset/utilities, or integrate these semantic selectors into its normal stylesheet. Keep status classes separate. The small `theme-demo-*` helpers lay out the standalone example; they are not required for existing application screens. Graph selectors can be retained only where relevant. Aurora, hero and specimen selectors are optional when reproducing just the general site theme.

```css
/* Framework-neutral baseline; load once, after any reset/framework utilities. */
* { box-sizing: border-box; }
body { margin: 0; font-family: "Noto Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 14px; }
button, input, textarea, select { font: inherit; }
button { border: 0; padding: 0; background: transparent; color: inherit; }
h1, h2, h3, h4, p, ul { margin: 0; }
a { color: inherit; text-decoration: none; }
[hidden] { display: none !important; }
.aurora-background { position: relative; isolation: isolate; }
.aurora-decoration { position: absolute; inset: 0; overflow: hidden; z-index: 0; pointer-events: none; }
.aurora-content { position: relative; z-index: 1; }
.metallic-button { display: inline-flex; align-items: center; justify-content: center; gap: 12px; padding: 14px 28px; font-size: 14px; font-weight: 500; }
.theme-field { display: block; padding: 12px; width: 100%; }
.theme-panel { padding: 24px; }
.theme-demo-container { width: 100%; max-width: 1152px; margin: auto; padding: 40px 20px 56px; }
.theme-demo-stack { display: grid; gap: 24px; }
.theme-demo-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.hero-preview-wrap { scroll-margin-top: 110px; }
.theme-demo-section { margin-top: 64px; scroll-margin-top: 110px; }
.theme-demo-section h2 { margin-bottom: 18px; font-size: 26px; }
.theme-demo-section label { display: grid; gap: 8px; font-size: 13px; }
.theme-demo-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 20px; }
.theme-demo-muted { color: #666b77; line-height: 1.8; }
.theme-demo-note { font-size: 12px; color: #666b77; margin-top: 16px; }
.theme-demo-feedback { min-height: 24px; margin-top: 16px; }
.workspace-brand-symbol { font-size: 11px; }
@media (min-width: 640px) { .theme-demo-container { padding: 56px 32px; } }
@media (max-width: 639px) { .theme-demo-grid { grid-template-columns: minmax(0, 1fr); } .theme-panel { padding: 18px; } }
@keyframes aurora { from { background-position: 50% 50%, 50% 50%; } to { background-position: 350% 50%, 350% 50%; } }

/* One right-aligned, decorative chevron; native summary owns open/focus state. */
.disclosure-summary {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  max-width: 100%;
  min-height: 44px;
  padding-block: 8px;
  list-style: none;
  cursor: pointer;
}
.disclosure-summary::-webkit-details-marker { display: none; }
.disclosure-summary::marker { content: ''; }
.disclosure-summary-content { display: block; flex: 1; min-width: 0; overflow-wrap: anywhere; }
.disclosure-chevron { flex-shrink: 0; color: #737d93; transition: transform 180ms ease; }
details[open] > .disclosure-summary > .disclosure-chevron,
.disclosure-trigger[aria-expanded='true'] > .disclosure-chevron { transform: rotate(180deg); }
.disclosure-summary:focus-visible { outline: 2px solid #454b7f; outline-offset: 3px; border-radius: 6px; }
@media (forced-colors: active) { .disclosure-chevron { color: ButtonText; } }

.theme-form-field { display: grid; align-content: start; min-width: 0; gap: 8px; font-size: 12px; line-height: 1.6; color: #626b7c; }
.theme-form-field .theme-select-trigger { margin: 0; }
.theme-form-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: end; gap: 16px; margin-top: 20px; }
.theme-form-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding-top: 4px; }
.theme-select-trigger { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; max-width: 100%; min-width: 0; min-height: 46px; padding: 11px 14px; border: 1px solid var(--ui-border); border-radius: 12px; background: #fff; color: #343a48; text-align: left; font-size: 13px; line-height: 1.65; box-shadow: inset 0 1px 0 #fff, 0 3px 12px -12px #525f80; transition: border-color 150ms ease, box-shadow 150ms ease; }
.theme-select-trigger:hover:not(:disabled) { border-color: #b6c1d9; }
.theme-select-trigger:focus-visible, .theme-select-trigger[data-state='open'] { border-color: #a1abc8; outline: 2px solid #e0e5f2; outline-offset: 2px; box-shadow: 0 0 0 3px #f5f7fc; }
.theme-select-trigger:disabled { opacity: 0.45; cursor: not-allowed; }
.theme-select-value { min-width: 0; overflow-wrap: anywhere; }
.theme-select-chevron { flex-shrink: 0; color: #747e95; transition: transform 180ms ease; }
.theme-select-trigger[data-state='open'] .theme-select-chevron { transform: rotate(180deg); }
.theme-select-content { z-index: 100; display: flex; flex-direction: column; width: var(--radix-select-trigger-width); max-width: calc(100vw - 24px); max-height: min(320px, var(--radix-select-content-available-height)); overflow: hidden; border: 1px solid var(--ui-border); border-radius: 14px; background: #fff; color: #343a48; box-shadow: inset 0 1px 0 #fff, 0 16px 42px -18px rgba(47, 58, 91, 0.3), 0 3px 9px rgba(47, 58, 91, 0.06); }
.theme-select-viewport { min-height: 0; padding: 6px; }
.theme-select-item { position: relative; display: flex; align-items: center; min-height: 44px; padding: 10px 36px 10px 12px; border-radius: 8px; outline: none; font-size: 13px; line-height: 1.65; white-space: normal; overflow-wrap: anywhere; cursor: pointer; user-select: none; }
.theme-select-item[data-state='checked'] { background: #f3f5fb; color: #303746; }
.theme-select-item[data-highlighted] { background: #e9edf7; color: #242a38; }
.theme-select-item:focus-visible { outline: none; box-shadow: inset 0 0 0 1px #c4cde2; }
.theme-select-item[data-disabled] { opacity: 0.45; pointer-events: none; }
.theme-select-check { position: absolute; right: 12px; display: inline-flex; align-items: center; color: #5c6e67; }
.theme-select-scroll { display: flex; align-items: center; justify-content: center; min-height: 24px; background: #f8f9fd; color: #77829b; }
@supports (backdrop-filter: blur(10px)) {
  .theme-select-content { background: rgba(252, 253, 255, 0.98); backdrop-filter: blur(14px) saturate(1.1); }
}
@media (max-width: 639px) {
  .theme-form-row { grid-template-columns: minmax(0, 1fr); }
  .theme-form-row > button, .theme-form-row > .theme-form-actions > button { width: 100%; }
}
@media (prefers-reduced-transparency: reduce) { .theme-select-content { background: #fff; backdrop-filter: none; } }
@media (forced-colors: active) {
  .theme-select-trigger, .theme-select-content { border-color: ButtonText; background: Canvas; color: CanvasText; box-shadow: none; }
  .theme-select-item[data-highlighted] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
  .theme-select-chevron, .theme-select-check { color: currentColor; }
}

:root {
  --ui-border: rgba(207, 213, 229, 0.85);
  --ui-panel: linear-gradient(135deg, rgba(255, 255, 255, 0.96), rgba(248, 249, 255, 0.82));
  --ui-inset: #f7f8fc;
  --ui-ink: #303441;
  --ui-shadow: inset 0 1px 0 #fff, 0 12px 34px -26px rgba(49, 59, 96, 0.28);
}



/* Shared surfaces and controls. Animated aurora remains limited to the hero. */
.theme-panel {
  min-width: 0;
  border: 1px solid var(--ui-border);
  border-radius: 18px;
  background: var(--ui-panel);
  box-shadow: var(--ui-shadow);
}
.theme-panel :is(h2, h3, h4) { font-weight: 500; letter-spacing: -0.025em; color: var(--ui-ink); }
.theme-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 44px;
  padding: 9px 16px;
  border: 1px solid var(--ui-border);
  border-radius: 999px;
  color: #343946;
  background: rgba(255, 255, 255, 0.85);
  box-shadow: inset 0 1px 0 #fff, 0 4px 14px -12px rgba(49, 59, 96, 0.26);
  transition: background 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
}
.theme-secondary:hover:not(:disabled) { background: #fff; border-color: #bdc6dd; box-shadow: inset 0 1px 0 #fff, 0 6px 18px -13px rgba(49, 59, 96, 0.36); }
.theme-secondary:disabled { opacity: 0.45; cursor: not-allowed; }
.theme-field {
  min-width: 0;
  max-width: 100%;
  min-height: 44px;
  border: 1px solid var(--ui-border);
  border-radius: 12px;
  background: #fff;
  color: #303441;
  transition: border-color 150ms ease, box-shadow 150ms ease;
}
.theme-field:focus-visible { border-color: #a1abc8; outline: 2px solid #dce1f0; outline-offset: 2px; box-shadow: 0 0 0 3px #f3f5fb; }
.theme-inset { border: 1px solid #e4e8f2; border-radius: 12px; background: var(--ui-inset); }
.theme-evidence { padding: 10px 14px; border-left: 2px solid #cbd2e6; border-radius: 0 10px 10px 0; background: var(--ui-inset); }
.theme-chip { border-color: #e0e5f1; border-radius: 8px; background: #f4f6fc; }
.theme-page-title { color: #242733; font-weight: 500; letter-spacing: -0.045em; line-height: 1.2; }
.theme-section-title { color: #303441; font-weight: 500; letter-spacing: -0.04em; }
.theme-page-intro { padding-bottom: 24px; border-bottom: 1px solid #e8ecf5; }
.theme-backlink { display: inline-flex; align-items: center; min-height: 40px; padding: 8px 14px; border: 1px solid var(--ui-border); border-radius: 999px; background: #fff; box-shadow: var(--ui-shadow); }
.theme-switch { min-height: 44px; padding: 9px 17px; border-radius: 999px; border-color: var(--ui-border); color: #565c69; background: #fff; }
.theme-switch[aria-pressed='true'] { color: #fff; background: #17181d; border-color: #6f7482; box-shadow: inset 0 1px 0 #6f7482, 0 7px 16px -12px #252939; }
.theme-workspace-content { padding-top: 4px; }
.theme-panel :where(select, textarea) { max-width: 100%; }
.site-workspace .entity-graph-canvas { border-color: #e1e6f2; border-radius: 14px; background: #fafbff; }

/* The supplied aurora palette uses Tailwind 4's public color variables. */
.aurora-background {
  --white: #fff;
  --black: #09090b;
  --transparent: transparent;
  --blue-500: #3080ff;
  --indigo-300: #a4b3ff;
  --blue-300: #90c5ff;
  --violet-200: #ddd6ff;
  --blue-400: #54a2ff;
  background: #fafbff;
}

.aurora-decoration {
  mask-image: linear-gradient(to bottom, transparent, #000 12%, #000 55%, transparent 100%);
}

.aurora-light-field {
  --white-gradient: repeating-linear-gradient(100deg, var(--white) 0%, var(--white) 7%, var(--transparent) 10%, var(--transparent) 12%, var(--white) 16%);
  --dark-gradient: repeating-linear-gradient(100deg, var(--black) 0%, var(--black) 7%, var(--transparent) 10%, var(--transparent) 12%, var(--black) 16%);
  --aurora: repeating-linear-gradient(100deg, var(--blue-500) 10%, var(--indigo-300) 15%, var(--blue-300) 20%, var(--violet-200) 25%, var(--blue-400) 30%);
  position: absolute;
  inset: -10px;
  background-image: var(--white-gradient), var(--aurora);
  background-size: 300%, 200%;
  background-position: 50% 50%, 50% 50%;
  filter: blur(10px) invert(1);
  opacity: 0.28;
  pointer-events: none;
}

.aurora-light-field::after {
  content: '';
  position: absolute;
  inset: 0;
  background-image: var(--white-gradient), var(--aurora);
  background-size: 200%, 100%;
  animation: aurora 60s linear infinite;
  mix-blend-mode: difference;
}

.aurora-radial-mask {
  mask-image: radial-gradient(ellipse at 85% 0%, #000 10%, transparent 78%);
}


.landing-aurora { background: transparent; }
.landing-aurora > .aurora-decoration {
  top: -56px;
  right: -32px;
  left: -32px;
  height: 1020px;
  mask-image: linear-gradient(to bottom, transparent, #000 12%, #000 55%, transparent 100%),
    linear-gradient(to right, transparent, #000 6%, #000 94%, transparent);
  mask-composite: intersect;
}

.landing-hero { position: relative; padding: 15px 0 28px; }
.hero-introduction {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: calc(100svh - 160px);
  padding: 32px 0 72px;
  text-align: center;
}
.hero-headline {
  margin: 23px auto 20px;
  font-size: clamp(44px, 6.3vw, 80px);
  line-height: 1.07;
  letter-spacing: -0.065em;
  font-weight: 500;
  color: #16171b;
}
.hero-headline > span {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.055em;
  font-style: italic;
  font-weight: 400;
  letter-spacing: -0.055em;
  color: #343746;
}
.hero-description { max-width: 520px; margin: 0 auto; color: #5e626c; font-size: 15px; line-height: 1.8; }
.hero-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-top: 27px; }
.hero-primary { min-height: 47px; }
.hero-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 9px; border-radius: 999px; padding: 12px 19px; font-size: 13px; color: #34363e; }
.hero-trust { display: flex; justify-content: center; align-items: center; gap: 7px; margin: 20px auto 0; font-size: 10px; color: #666b77; }
.hero-preview-wrap { position: relative; max-width: 844px; margin: 42px auto 0; }
.hero-grid-frame { position: absolute; inset: 0 0 -68px; overflow: hidden; pointer-events: none; }
.hero-grid {
  position: absolute;
  left: -6%;
  right: -6%;
  bottom: 0;
  height: 230px;
  background-image: linear-gradient(rgba(149, 157, 183, 0.17) 1px, transparent 1px), linear-gradient(90deg, rgba(149, 157, 183, 0.17) 1px, transparent 1px);
  background-size: 52px 40px;
  transform: perspective(450px) rotateX(56deg);
  mask-image: radial-gradient(ellipse, #000 3%, transparent 72%);
  pointer-events: none;
}
.hero-proof {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 220px;
  text-align: left;
  border: 1px solid rgba(204, 209, 224, 0.78);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.81);
  box-shadow: inset 0 1px 0 #fff, 0 25px 60px -45px rgba(55, 64, 106, 0.48), 0 5px 16px -12px rgba(55, 64, 106, 0.16);
  backdrop-filter: blur(16px);
  overflow: hidden;
}
.hero-proof-main { padding: 22px 27px 20px; min-width: 0; }
.hero-proof-topline { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.hero-proof-label { display: flex; align-items: center; gap: 9px; font-size: 11px; color: #444853; }
.hero-proof-icon { display: inline-flex; padding: 6px; border: 1px solid #e4e7ef; border-radius: 8px; background: #fff; color: #626a84; }
.hero-specimen-label { font-size: 9px; color: #727681; white-space: nowrap; }
.hero-version-switch { display: flex; align-items: center; gap: 8px; margin-top: 18px; color: #a2a5af; }
.hero-version-switch button { display: flex; align-items: center; gap: 7px; font-size: 10px; padding: 3px 9px; border-radius: 6px; border: 1px solid transparent; color: #686e7d; }
.hero-version-switch button[aria-pressed='true'] { color: #435c53; border-color: #dde8e2; background: #f2f7f4; }
.hero-proof-sentence { margin: 13px 0 14px; font-size: 18px; line-height: 1.65; letter-spacing: -0.035em; color: #30323b; }
.hero-proof-sentence mark { color: inherit; background: #eef0fa; padding: 2px 4px; border-radius: 4px; box-decoration-break: clone; }
.hero-proof-footnote { display: flex; align-items: center; gap: 6px; color: #737883; font-size: 10px; }
.hero-proof-aside { display: flex; flex-direction: column; justify-content: center; padding: 24px; border-left: 1px solid rgba(213, 218, 231, 0.65); background: linear-gradient(135deg, rgba(241, 243, 252, 0.9), rgba(251, 252, 255, 0.6)); }
.hero-aside-icon { color: #68718d; margin-bottom: 12px; }
.hero-aside-heading { font-size: 16px; font-weight: 500; line-height: 1.5; letter-spacing: -0.03em; color: #424656; }
.hero-proof-aside ul { display: grid; gap: 7px; padding: 0; margin: 14px 0 0; list-style: none; }
.hero-proof-aside li { display: flex; align-items: center; gap: 7px; font-size: 10px; color: #6a7180; }
.hero-proof-aside li svg { color: #647e72; }
.hero-steps { display: flex; justify-content: center; align-items: center; flex-wrap: wrap; gap: 22px; margin-top: 32px; color: #6a6e7a; font-size: 11px; }
.hero-steps span { display: inline-flex; align-items: center; gap: 7px; }
.hero-steps i { width: 3px; height: 3px; border-radius: 50%; background: #c5c9d6; }
.workspace-anchor { scroll-margin-top: 112px; padding-top: 35px; border-top: 1px solid #edf0f6; }
.workspace-start { display: grid; justify-items: center; gap: 24px; max-width: 800px; margin-inline: auto; padding: 8px 0 12px; text-align: center; }
.workspace-introduction h2 { font-size: clamp(26px, 3vw, 34px); font-weight: 500; letter-spacing: -0.045em; line-height: 1.25; color: #242733; text-wrap: balance; }
.workspace-introduction h2 span { font-family: Georgia, 'Times New Roman', serif; font-style: italic; font-weight: 400; color: #363a4b; white-space: nowrap; }
.workspace-introduction p { font-size: 14px; color: #6a6e77; margin-top: 12px; line-height: 1.7; }
.workspace-capabilities { display: flex; justify-content: center; flex-wrap: wrap; gap: 10px; }
.workspace-capability { display: inline-flex; align-items: center; gap: 7px; padding: 8px 12px; border: 1px solid var(--ui-border); border-radius: 999px; background: var(--ui-panel); box-shadow: inset 0 1px 0 #fff; font-size: 11px; }
.workspace-capability svg { flex-shrink: 0; }
.workspace-privacy { max-width: 680px; font-size: 12px; color: #626774; line-height: 1.85; text-wrap: pretty; }
.workspace-samples { display: flex; justify-content: center; min-width: 0; max-width: 100%; }
.workspace-sample-anchor { position: relative; min-width: 0; max-width: 100%; }
.workspace-sample-trigger { min-height: 44px; padding-inline: 22px; font-size: 13px; }
.workspace-sample-trigger svg { flex-shrink: 0; }
.workspace-sample-options { position: absolute; top: 100%; left: 50%; transform: translateX(-50%); z-index: 10; width: 290px; max-width: calc(100vw - 48px); margin-top: 10px; overflow: hidden; text-align: left; }

.premium-header {
  background: rgba(255, 255, 255, 0.9);
  border-bottom: 1px solid rgba(212, 216, 227, 0.7);
  box-shadow: 0 1px 16px rgba(33, 41, 67, 0.025);
}

/* The fixed header animates independently of its permanent page-space slot. */
.workspace-header-slot { height: 80px; }
.workspace-header { position: fixed; inset: 0 0 auto; z-index: 60; padding-top: 0; pointer-events: none; transition: padding-top 250ms ease; }
.workspace-header-surface.premium-header {
  width: 100%;
  max-width: 100%;
  margin-inline: auto;
  border: 1px solid transparent;
  border-bottom-color: rgba(212, 216, 227, 0.7);
  border-radius: 0;
  pointer-events: auto;
  transition: width 250ms ease, max-width 250ms ease, border-radius 250ms ease, box-shadow 250ms ease, border-color 250ms ease;
}
.workspace-header-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 24px;
  width: 100%;
  max-width: 1152px;
  min-height: 78px;
  margin-inline: auto;
  padding: 16px 32px;
  transition: min-height 250ms ease, padding 250ms ease, gap 250ms ease;
}
.workspace-brand { display: flex; align-items: center; flex-shrink: 0; gap: 10px; font-size: 18px; font-weight: 700; letter-spacing: -0.025em; color: #171717; }
.workspace-brand-symbol { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 6px; background: #171717; color: #fff; transition: width 250ms ease, height 250ms ease; }
.workspace-brand-symbol svg { width: 16px; height: 16px; transition: width 250ms ease, height 250ms ease; }
.workspace-header-actions { display: flex; align-items: center; justify-content: flex-end; gap: 24px; margin-left: auto; min-width: 0; transition: gap 250ms ease; }
.workspace-desktop-nav { display: flex; align-items: center; justify-content: center; justify-self: center; gap: 24px; transition: gap 250ms ease; }
.workspace-nav-item { display: inline-flex; align-items: center; justify-content: flex-end; flex-shrink: 0; gap: 6px; min-height: 44px; padding: 8px 4px; border-bottom: 2px solid transparent; color: #737373; font-size: 14px; font-weight: 500; white-space: nowrap; transition: color 150ms ease, border-color 150ms ease; }
.workspace-nav-item:hover { color: #000; }
.workspace-nav-item.is-active { color: #000; border-bottom-color: #000; }
.workspace-clear { flex-shrink: 0; min-height: 44px; padding: 8px 16px; border-radius: 999px; font-size: 14px; white-space: nowrap; }
.workspace-menu-toggle { display: none; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 999px; }
.workspace-header[data-collapsed='true'] { padding-top: 12px; }
.workspace-header[data-collapsed='true'] .workspace-header-surface {
  width: calc(100% - 32px);
  max-width: 960px;
  border-color: rgba(212, 216, 227, 0.8);
  border-radius: 22px;
  box-shadow: 0 8px 28px -16px rgba(33, 41, 67, 0.28), 0 2px 5px rgba(33, 41, 67, 0.035);
}
.workspace-header[data-collapsed='true'] .workspace-header-row { min-height: 62px; padding: 8px 20px; gap: 18px; }
.workspace-header[data-collapsed='true'] .workspace-brand-symbol { width: 28px; height: 28px; }
.workspace-header[data-collapsed='true'] .workspace-brand-symbol svg { width: 14px; height: 14px; }
.workspace-header[data-collapsed='true'] .workspace-desktop-nav,
.workspace-header[data-collapsed='true'] .workspace-header-actions { gap: 18px; }
.workspace-mobile-menu { display: none; }

@media (max-width: 899px) {
  .workspace-header-row { display: flex; padding-inline: 20px; }
  .workspace-desktop-nav, .workspace-desktop-clear { display: none; }
  .workspace-menu-toggle { display: inline-flex; }
  .workspace-header[data-collapsed='true'] .workspace-header-surface { width: calc(100% - 24px); }
  .workspace-header[data-collapsed='true'] .workspace-header-row { padding-inline: 12px; }
  .workspace-mobile-menu { display: grid; gap: 12px; max-height: calc(100svh - 100px); padding: 8px 16px 16px; border-top: 1px solid #edf0f6; overflow-y: auto; }
  .workspace-mobile-menu nav { display: flex; flex-direction: column; align-items: stretch; gap: 3px; }
  .workspace-mobile-menu .workspace-nav-item { align-self: stretch; padding-inline: 12px; }
  .workspace-mobile-menu .workspace-nav-item { border-bottom-color: transparent; border-radius: 8px; }
  .workspace-mobile-menu .workspace-nav-item.is-active { background: #171717; color: #fff; }
  .workspace-mobile-menu .workspace-clear { justify-self: end; }
}

.glass-panel, .glass-button {
  background: rgba(255, 255, 255, 0.94);
  border: 1px solid rgba(213, 218, 230, 0.85);
  box-shadow: inset 0 1px 0 #fff, 0 8px 28px -20px rgba(40, 48, 83, 0.24);
}

.glass-button { transition: background 160ms ease, box-shadow 160ms ease; }
.glass-button:hover { background: #fff; box-shadow: inset 0 1px 0 #fff, 0 5px 16px -10px rgba(40, 48, 83, 0.3); }

@supports (backdrop-filter: blur(12px)) {
  .premium-header { background: rgba(255, 255, 255, 0.76); backdrop-filter: blur(18px) saturate(1.3); }
  .glass-panel { background: rgba(255, 255, 255, 0.72); backdrop-filter: blur(14px) saturate(1.2); }
  .glass-button { background: rgba(255, 255, 255, 0.67); backdrop-filter: blur(12px) saturate(1.25); }
  .theme-panel { backdrop-filter: blur(10px) saturate(1.1); }
}

.metallic-button {
  position: relative;
  isolation: isolate;
  color: #fff;
  min-height: 44px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: linear-gradient(175deg, #33343b 0%, #17181c 42%, #08090b 100%) padding-box,
    linear-gradient(125deg, #fff 0%, #969aa7 22%, #e7e9f1 36%, #6b6d78 59%, #f2e9df 77%, #8a91a0 100%) border-box;
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.3), inset 0 -1px 1px rgba(0, 0, 0, 0.9),
    0 2px 3px rgba(16, 18, 27, 0.14), 0 12px 24px -15px rgba(16, 18, 27, 0.65);
  transition: box-shadow 180ms ease, transform 180ms ease;
}

.metallic-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.45), 0 3px 5px rgba(16, 18, 27, 0.15), 0 14px 28px -14px rgba(16, 18, 27, 0.7);
}
.metallic-button:active:not(:disabled) { transform: translateY(0); }
.metallic-button:disabled { opacity: 0.48; cursor: not-allowed; }
.metallic-button:focus-visible { outline: 2px solid #454b7f; outline-offset: 4px; border-radius: 999px; }

@media (prefers-reduced-transparency: reduce) {
  .glass-panel, .glass-button, .premium-header, .hero-proof, .theme-panel, .theme-secondary { background: #fff; backdrop-filter: none; }
}

@media (forced-colors: active) {
  .aurora-decoration, .hero-grid { display: none; }
  .metallic-button { background: ButtonFace; color: ButtonText; border-color: ButtonText; box-shadow: none; }
}

@media (max-width: 639px) {
  .landing-aurora > .aurora-decoration { left: -20px; right: -20px; top: -40px; height: 860px; }
  .aurora-light-field { opacity: 0.22; }
  .landing-hero { padding-top: 10px; }
  .hero-introduction { padding: 24px 0 48px; }
  .hero-headline { font-size: clamp(39px, 10.8vw, 58px); margin-top: 25px; letter-spacing: -0.06em; }
  .hero-description { font-size: 13px; max-width: 320px; }
  .hero-trust { font-size: 9px; max-width: 300px; line-height: 1.7; align-items: flex-start; }
  .hero-trust svg { flex-shrink: 0; margin-top: 2px; }
  .hero-preview-wrap { margin-top: 34px; }
  .hero-proof { grid-template-columns: minmax(0, 1fr); border-radius: 16px; }
  .hero-proof-main { padding: 18px; }
  .hero-proof-topline { flex-wrap: wrap; gap: 8px; }
  .hero-proof-sentence { font-size: 17px; }
  .hero-proof-aside { padding: 14px 18px; border-left: 0; border-top: 1px solid #e7eaf2; flex-direction: row; align-items: center; gap: 12px; justify-content: flex-start; }
  .hero-aside-icon { display: none; }
  .hero-aside-heading { font-size: 12px; flex-shrink: 0; }
  .hero-proof-aside ul { margin: 0 0 0 auto; gap: 4px; }
  .hero-proof-aside li { font-size: 9px; }
  .hero-steps { gap: 12px; font-size: 9px; margin-top: 24px; }
  .hero-steps span { gap: 4px; }
  .hero-steps svg { width: 12px; height: 12px; }
  .hero-steps i { display: none; }
  .workspace-start { gap: 20px; }
  .workspace-introduction h2 { font-size: 26px; }
  .workspace-introduction p { font-size: 13px; }
  .workspace-capabilities { gap: 8px; }
}

.entity-graph { min-width: 0; display: grid; gap: 16px; }
.entity-graph-canvas {
  display: block;
  width: 100%;
  height: auto;
  max-height: 350px;
  background: #fafafa;
  border: 1px solid #f0f0f0;
  border-radius: 8px;
}
.entity-graph-key {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.entity-graph-key-item { display: flex; align-items: flex-start; gap: 8px; min-width: 0; }
.entity-graph-number {
  flex: 0 0 26px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1.5px solid;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
}
.entity-graph-name { min-width: 0; font-size: 13px; line-height: 1.4; overflow-wrap: anywhere; }
.entity-graph-type { display: block; margin-top: 2px; color: #737373; font-size: 11px; text-transform: capitalize; }

@media (max-width: 479px) {
  .entity-graph-key { grid-template-columns: minmax(0, 1fr); }
}



html {
  color-scheme: light;
  scroll-behavior: smooth;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  background: #ffffff;
  color: #111111;
  min-height: 100vh;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

button, input, textarea, summary {
  accent-color: #111111;
}

button:not(:disabled), summary {
  cursor: pointer;
}

::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: #ffffff; }
::-webkit-scrollbar-thumb { background: #d4d4d4; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #737373; }

::selection { background: #171717; color: #ffffff; }

:focus-visible { outline: 2px solid #111; outline-offset: 2px; border-radius: 4px; }

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .aurora-light-field::after { animation: none !important; }
  .landing-intro { opacity: 1 !important; transform: none !important; }
  .metallic-button { transform: none !important; }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## 5. Standalone example markup

Use the CSS above and the script below in the marked locations. Replace the monogram/product name with your own brand; the monogram avoids an external image dependency. Original CareerLens icons are thin Lucide icons, normally 12–18 px, with a 32 px logo tile shrinking to 28 px in the floating state.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Glass and Graphite — theme preview</title>
  <style>/* Paste the complete CSS block here. */</style>
</head>
<body>
  <div class="workspace-header-slot">
    <header class="workspace-header" data-collapsed="false">
      <div class="workspace-header-surface premium-header" id="header-surface">
        <div class="workspace-header-row">
          <div class="workspace-brand"><span class="workspace-brand-symbol" aria-hidden="true">CL</span><span>Your product</span></div>
          <nav class="workspace-desktop-nav" aria-label="Sections">
            <button class="workspace-nav-item is-active" type="button" data-target="workspace" aria-current="page">Workspace</button>
            <button class="workspace-nav-item" type="button" data-target="surfaces">Surfaces</button>
            <button class="workspace-nav-item" type="button" data-target="typography">Type</button>
            <button class="workspace-nav-item" type="button" data-target="examples">Example</button>
          </nav>
          <div class="workspace-header-actions">
            <button class="workspace-desktop-clear glass-button workspace-clear" type="button" data-reset>Reset preview</button>
            <button class="workspace-menu-toggle glass-button" type="button" id="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-menu">☰</button>
          </div>
        </div>
        <div class="workspace-mobile-menu" id="mobile-menu" hidden>
          <nav aria-label="Sections">
            <button class="workspace-nav-item is-active" type="button" data-target="workspace" aria-current="page">Workspace</button>
            <button class="workspace-nav-item" type="button" data-target="surfaces">Surfaces</button>
            <button class="workspace-nav-item" type="button" data-target="typography">Type</button>
            <button class="workspace-nav-item" type="button" data-target="examples">Example</button>
          </nav>
          <button class="glass-button workspace-clear" type="button" data-reset>Reset preview</button>
        </div>
      </div>
    </header>
  </div>
  <main class="theme-demo-container">
    <div class="aurora-background landing-aurora">
      <div class="aurora-decoration" aria-hidden="true"><div class="aurora-light-field aurora-radial-mask"></div></div>
      <div class="aurora-content landing-hero">
        <div class="hero-introduction">
          <h1 class="hero-headline">Your best work.<br><span>A clearer story.</span></h1>
          <p class="hero-description">A quiet canvas for something worth showing.<br>Clear typography, thoughtful details, and room to breathe.</p>
          <div class="hero-actions">
            <button class="metallic-button hero-primary" type="button" data-scroll="workspace">Explore the workspace <span aria-hidden="true">↗</span></button>
            <button class="glass-button hero-secondary" type="button" data-scroll="sample-preview">View a sample</button>
          </div>
          <p class="hero-trust">A visual preview. Connect your own product behavior.</p>
        </div>
        <div class="hero-preview-wrap" id="sample-preview">
          <div class="hero-grid-frame" aria-hidden="true"><div class="hero-grid"></div></div>
          <section class="hero-proof" aria-label="Fictional wording example">
            <div class="hero-proof-main">
              <div class="hero-proof-topline"><span class="hero-proof-label">Small edit. Same experience.</span><span class="hero-specimen-label">Fictional example</span></div>
              <div class="hero-version-switch" role="group" aria-label="Preview wording">
                <button type="button" data-version="original" aria-pressed="false">Original</button><span aria-hidden="true">→</span>
                <button type="button" data-version="refined" aria-pressed="true">Refined ✓</button>
              </div>
              <p class="hero-proof-sentence" id="sample-sentence" aria-live="polite">Supported <mark>SQL</mark> reporting for <mark>4 internal teams</mark>.</p>
              <p class="hero-proof-footnote">Your contribution and numbers stay intact.</p>
            </div>
            <div class="hero-proof-aside"><p class="hero-aside-heading">Every detail,<br>with a purpose.</p><ul><li>✓ Clear hierarchy</li><li>✓ Calm surfaces</li><li>✓ Useful controls</li></ul></div>
          </section>
        </div>
      </div>
    </div>
    <section id="workspace" class="theme-demo-section" tabindex="-1">
      <h2 class="theme-section-title">Make room for the work.</h2>
      <div class="theme-demo-grid">
        <article class="theme-panel theme-demo-stack"><h3>Readable inputs</h3><label>Project name<input class="theme-field" placeholder="Your next idea"></label><label>Notes<textarea class="theme-field" rows="4" placeholder="Start with what matters."></textarea></label><div class="theme-demo-actions"><button class="metallic-button" type="button" id="preview-action">Preview action ↗</button><button class="theme-secondary" type="button" data-reset>Reset</button></div><p class="theme-demo-feedback" role="status" id="preview-feedback"></p></article>
        <article class="theme-panel theme-demo-stack"><h3>Source and context</h3><p class="theme-demo-muted">Cards use a faint cool tint, a fine border, and a soft shadow. Text remains the most important layer.</p><blockquote class="theme-evidence">A source excerpt can be distinct without becoming visually loud.</blockquote><pre class="theme-inset" style="padding:16px;white-space:pre-wrap;overflow-wrap:anywhere">Document previews stay readable and separate from decoration.</pre><div><span class="theme-chip" style="display:inline-block;padding:5px 10px;border:1px solid #e0e5f1">Supporting detail</span></div></article>
      </div>
    </section>
    <section id="surfaces" class="theme-demo-section"><h2 class="theme-section-title">Surfaces and states.</h2><div class="theme-panel"><p class="theme-demo-muted">Use metallic for primary actions, glass for secondary actions, and text for tertiary actions.</p><div class="theme-demo-actions"><button class="metallic-button" type="button" disabled>Unavailable</button><button class="theme-secondary" type="button" disabled>Unavailable</button><a href="#typography" style="text-decoration:underline">Typography details</a></div></div></section>
    <section id="typography" class="theme-demo-section"><h2 class="theme-section-title">A restrained type system.</h2><div class="theme-panel theme-demo-stack"><h3>Sans-serif for everyday work.</h3><p class="theme-demo-muted">Use a serif accent for a short hero or introduction phrase, not for labels, controls, or entire paragraphs.</p><p style="font:italic 36px Georgia,serif;letter-spacing:-.045em">A little character.</p></div></section>
    <section id="examples" class="theme-demo-section"><h2 class="theme-section-title">Keep the distinction.</h2><div class="theme-panel"><p class="theme-demo-muted">Aurora is an optional hero treatment. This section and ordinary tools use the shared theme without animated backgrounds.</p><p class="theme-demo-note">This is a theme demonstration, not document analysis or a privacy guarantee.</p></div></section>
  </main>
  <script>/* Paste the JavaScript block here. */</script>
</body>
</html>
```

## 6. Standalone behavior

Place this at the end of the example HTML. All dynamic sample wording is fixed demonstration text; do not insert untrusted visitor content with `innerHTML`.

```js
(() => {
  const header = document.querySelector('.workspace-header');
  const surface = document.getElementById('header-surface');
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const desktop = matchMedia('(min-width: 900px)');
  let collapsed = false, frame = 0;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setMenu(open, restoreFocus = false) {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    toggle.textContent = open ? '×' : '☰';
    if (restoreFocus) toggle.focus();
  }
  function updateScroll() {
    frame = 0;
    const next = collapsed ? scrollY > 32 : scrollY >= 64;
    if (next !== collapsed) {
      collapsed = next;
      header.dataset.collapsed = String(next);
    }
  }
  addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(updateScroll); }, { passive: true });
  updateScroll();
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  desktop.addEventListener('change', () => { if (desktop.matches) setMenu(false); });
  document.addEventListener('pointerdown', event => { if (!menu.hidden && !surface.contains(event.target)) setMenu(false); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && !menu.hidden) setMenu(false, true); });
  function scrollToSection(id) {
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    const focus = target.querySelector('input,textarea,button') || target;
    if (!focus.hasAttribute('tabindex') && !focus.matches('input,textarea,button,a')) focus.tabIndex = -1;
    focus.focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-target]').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.target;
    const mobile = menu.contains(button);
    document.querySelectorAll('[data-target]').forEach(item => {
      const active = item.dataset.target === id;
      item.classList.toggle('is-active', active);
      if (active) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current');
    });
    setMenu(false, mobile);
    scrollToSection(id);
  }));
  document.querySelectorAll('[data-scroll]').forEach(button => button.addEventListener('click', () => scrollToSection(button.dataset.scroll)));
  document.querySelectorAll('[data-version]').forEach(button => button.addEventListener('click', () => {
    const refined = button.dataset.version === 'refined';
    document.querySelectorAll('[data-version]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.getElementById('sample-sentence').innerHTML = (refined ? 'Supported ' : 'Helped with ') + '<mark>SQL</mark> reporting for <mark>4 internal teams</mark>.';
  }));
  document.getElementById('preview-action').addEventListener('click', () => {
    document.getElementById('preview-feedback').textContent = 'Preview action works. Connect this button to your application.';
  });
  document.querySelectorAll('[data-reset]').forEach(button => button.addEventListener('click', () => {
    document.querySelectorAll('main input, main textarea').forEach(input => { input.value = ''; });
    document.getElementById('preview-feedback').textContent = 'Preview fields reset.';
    setMenu(false, menu.contains(button));
  }));
  // For SPA frameworks, register these listeners in an effect and remove them
  // (and cancel any queued frame) in its cleanup rather than running this twice.
})();
```

## 7. Integrate into React, Next.js or Tailwind

1. Reuse the host project's stack and routing. The general appearance needs only CSS. Do not reinstall the framework or replace its existing app with this demonstration.
2. Put shared primitives in `components/ui/`, application-specific pieces in `components/`, and the CSS in the target's existing global stylesheet. Set `@/*` to the source root only if using these aliases. Existing projects can keep their equivalent paths.
3. Carry these class contracts into the real components:

   | Role | Class |
   | --- | --- |
   | Content/evidence card | `theme-panel` |
   | Primary action | `metallic-button` |
   | Secondary action | `theme-secondary` |
   | Text/select input | `theme-field` |
   | Document preview / quote | `theme-inset` / `theme-evidence` |
   | Page/section title | `theme-page-title` / `theme-section-title` |
   | Header | `workspace-header-*`, `workspace-desktop-nav` |

4. JSX uses `className`, and style objects replace inline CSS strings. Keep existing event handlers, API calls, validation and accessibility names. Apply classes explicitly; do not rewrite every black element or every bordered element with a global selector.
5. For a React header, store collapsed/menu state with hooks and put scroll, Escape, outside-pointer and media-query listeners inside effects. Remove listeners and cancel queued animation frames on unmount. Use a ref to avoid stale collapsed state; do not install listeners during rendering. Use a stable ID for `aria-controls`. This standalone script is intended for a single ordinary HTML page, not repeated SPA mounting.
6. Use native buttons for in-page actions and anchors for routes. Keep the nav in the middle grid column, with equally sized outer columns; placing it inside a right-aligned actions group breaks centering. For a real secondary navigation row, place it directly beneath the main row within the same floating surface and reserve its expanded height as well. The sample's mobile menu is the primary navigation disclosed below the brand row, not a second set of unrelated links.
7. If using Tailwind, retain your existing installation. The CSS is independent of Tailwind 3/4 and already includes literal colors and `@keyframes aurora`. Do not paste a private `flattenColorPalette` import or also generate a conflicting aurora keyframe. Preserve semantic warning/success classes in the host application.
8. shadcn is optional. Its useful convention here is `components/ui/` and a shared `cn` utility. With React and Tailwind, install `clsx` and `tailwind-merge` only if needed, then use the helper below. If aliases are used, configure `components.json` to point `ui` to `@/components/ui`, `utils` to `@/lib/utils`, and its stylesheet to the actual global CSS location. Additional shadcn components may require their own theme tokens/dependencies.

```ts
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

A primary React primitive can preserve native attributes without new state:

```tsx
import type { ButtonHTMLAttributes } from 'react'
export function PrimaryButton({ className = '', type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={`metallic-button ${className}`} {...props} />
}
```

For the original optional hero entrance, `framer-motion` used a single 650 ms ease-out opacity/y transition (14 px) and its reduced-motion hook. It is not needed for the appearance or standalone example. Do not hide important content behind an initial opacity of zero without a usable reduced-motion/no-JavaScript fallback. No animation library is required for the floating header.

### Expandable sections

The shared chevron styles above work without JavaScript for native disclosures. Use this markup for each section; nested disclosure icons follow their own immediate parent, and the global reduced-motion rule removes visible rotation animation. Disclosure rows and option pickers are separate controls. Native summaries retain their keyboard/open state; the application uses the themed combobox below for option selection. The compact navigation menu keeps its own behavior.

```html
<details>
  <summary class="disclosure-summary">
    <span class="disclosure-summary-content">Evidence for a matched skill</span>
    <svg class="disclosure-chevron" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
      stroke-linejoin="round" aria-hidden="true" focusable="false">
      <path d="m6 9 6 6 6-6"></path>
    </svg>
  </summary>
  <p>Show the existing section content here.</p>
</details>
```

For an existing button-driven popup, retain its `aria-expanded`, `aria-controls` and handlers, add `disclosure-trigger` to the button and `disclosure-chevron` to its trailing decorative SVG. The same CSS rotates the icon from that button's real expanded state. Do not add a second icon or a button inside a summary just to draw an indicator.

### Themed option-picker menus

A native browser/OS select popup cannot reliably reproduce these surfaces with CSS alone. In React, use the complete accessible component below with the shared select/form CSS from section 4. It supplies rounded, padded option rows, a selected checkmark, neutral focus treatment, viewport-aware scrolling and a body portal that escapes card clipping. Radix manages focus, dismissal, keyboard navigation and typeahead. Use the package's documented API rather than constructing fake DOM change events.

```bash
npm install --save-exact @radix-ui/react-select@2.5.1 lucide-react@1.57.0
```

Save this as `components/ui/themed-select.tsx` (or the target project's equivalent). Its class helper is included; it does not import a utility from the original repository. Supply the existing option children and controlled values. `onValueChange` receives the original string, including an empty choice; convert numeric fields explicitly with `Number(value)` when appropriate. Keep the input's existing disabled guards and action handlers. This React enhancement is separate from the dependency-free HTML preview above.

```tsx
'use client'

import { Children, Fragment, isValidElement, type ComponentPropsWithoutRef, type OptionHTMLAttributes, type ReactNode } from 'react'
import * as Select from '@radix-ui/react-select'
import { Check, ChevronDown, ChevronUp } from 'lucide-react'
const cn = (...classes: (string | undefined)[]) => classes.filter(Boolean).join(' ')

type Choice = { value: string; text: string; children: ReactNode; disabled?: boolean }
type ThemedSelectProps = Pick<ComponentPropsWithoutRef<'button'>, 'id' | 'aria-label' | 'aria-labelledby' | 'aria-describedby' | 'aria-invalid' | 'title'> & {
  value: string | number
  onValueChange: (value: string) => void
  children: ReactNode
  className?: string
  disabled?: boolean
}

const textContent = (children: ReactNode): string => Children.toArray(children).map(child =>
  typeof child === 'string' || typeof child === 'number' ? String(child)
    : isValidElement<{ children?: ReactNode }>(child) ? textContent(child.props.children) : '').join('')

function choices(children: ReactNode): Choice[] {
  return Children.toArray(children).flatMap(child => {
    if (!isValidElement<OptionHTMLAttributes<HTMLOptionElement>>(child)) return []
    if (child.type === Fragment) return choices(child.props.children)
    if (child.type !== 'option') return []
    const text = child.props.label ?? textContent(child.props.children)
    return [{ value: String(child.props.value ?? text), text, children: child.props.children, disabled: child.props.disabled }]
  })
}

/** Keep application values (including empty choices) separate from Radix IDs. */
const itemValue = (value: string | number) => `item:${value}`

export function ThemedSelect({ value, onValueChange, children, className, disabled, ...labelProps }: ThemedSelectProps) {
  const items = choices(children)
  return <Select.Root value={itemValue(value)} onValueChange={selected => onValueChange(selected.slice(5))} disabled={disabled}>
    <Select.Trigger {...labelProps} className={cn('theme-select-trigger', className)}>
      <span className="theme-select-value"><Select.Value placeholder="Select an option" /></span>
      <Select.Icon asChild><ChevronDown size={16} className="theme-select-chevron" aria-hidden="true" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content className="theme-select-content" position="popper" sideOffset={7} collisionPadding={12}>
        <Select.ScrollUpButton className="theme-select-scroll"><ChevronUp size={14} aria-hidden="true" /></Select.ScrollUpButton>
        <Select.Viewport className="theme-select-viewport">
          {items.map(item => <Select.Item key={itemValue(item.value)} value={itemValue(item.value)} textValue={item.text} disabled={item.disabled} className="theme-select-item">
            <Select.ItemText>{item.children}</Select.ItemText>
            <Select.ItemIndicator className="theme-select-check"><Check size={15} aria-hidden="true" /></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className="theme-select-scroll"><ChevronDown size={14} aria-hidden="true" /></Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>
}
```

Wrap each label/control in `theme-form-field` for an 8 px label gap. Use `theme-form-row` for a field/action pair: 16 px horizontal separation on desktop and a 16 px vertical gap below 640 px. Use `theme-form-actions` for related actions. Do not reuse native `onChange` handlers unchanged: replace `e.target.value` with the string argument while retaining the original state-reset and validation logic. Set a meaningful `aria-label` or associated label on every combobox.

Reference: [Radix Select accessibility and component API](https://www.radix-ui.com/primitives/docs/components/select). The provided integration preserves its own model/provider eligibility gates; menu styling is not authorization to enable a service.

## 8. Responsiveness and accessibility contract

- The layout and form backgrounds stay white/light. At narrow widths, stack cards and wrap action groups; never shrink navigation labels until they clip.
- Keep exactly one main landmark per page. Decorative gradients/grid are `aria-hidden` and ignore pointer events. Avoid wrapping a component in a second `main` element.
- Maintain the header's page-space slot while the fixed surface changes height. Keep it visible while scrolling in either direction. Use 64/32 px hysteresis and compare against document scroll, not changing header bounds.
- Mobile disclosure exposes `aria-expanded` and `aria-controls`; Escape closes and returns focus. Selection closes the menu. In a framework implementation, also handle focus appropriately when content replaces the selected section.
- Respect reduced motion and transparency preferences. The CSS has forced-color fallbacks for metallic controls and hides hero decoration. Test warnings, secondary controls and fields in the target's high-contrast environment before claiming full accessibility compliance.
- Keep blur modest, keep long documents opaque, and clip only the decorative grid layer. Clipping the entire card can hide dropdowns, focus rings or shadows.
- Support loading, disabled, empty, success and error states without changing their meaning. Do not make every control look like a primary action.
- Keep printed/exported documents independent of decorative UI. The portable stylesheet deliberately excludes CareerLens's application-specific print/export rules: preserve the target's own print and export implementation.

## 9. Acceptance checklist and reuse notes

- Check 320/390/768/900/1024/1440/1920 px widths, using the target's real content.
- Check top, 63 px, 64 px, then 60/45/33 px, then 32 px. The header should change once at 64, stay collapsed in the middle band and expand at 32.
- Confirm desktop navigation is centered in both states, with no overlap with the brand or trailing action. Compare the nav midpoint against the actual header surface midpoint, not the screen's rounded `clientWidth` alone.
- Test actual browser zoom at 100/125/150/200%. Device scaling alone is not browser zoom. Restore the original setting after testing.
- Confirm zero horizontal overflow and no content movement caused by header collapse. Wait for fonts before measuring document height.
- Verify keyboard Tab/Enter/Escape, visible focus, menu dismissal, reduced motion, form legibility and disabled controls.
- Confirm there is no aurora element on ordinary tool/review screens. The optional hero preview should begin below the first screen and be fully readable after scrolling.
- Retest real interactions, permissions, warnings and downloads after applying the theme. A visual preview cannot establish functional correctness or privacy.

This file packages the current light visual language, not the source application's data, backend or brand identity. Its dependency-free example uses generic demonstration interactions. The original implementation was tested in Chromium at the widths and browser zoom levels above; a new target still needs its own verification, particularly for fonts, short viewports, browsers and real content. Do not infer a cross-browser or accessibility certification from these design rules.
