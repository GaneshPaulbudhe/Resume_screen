# Themed option menus and form spacing

21 December 2026. Implemented and verified locally on published parent `9a61ac1`. No commit or push requested. Earlier pending model-runtime, Results-note and disclosure changes are preserved.

## Change

All **13 select controls across seven modules** use `components/ui/themed-select.tsx`, backed by pinned `@radix-ui/react-select@2.5.1`. Both the trigger and open option list now use the existing white/graphite theme: fine cool borders, rounded surfaces, subtle shadow, a rotating right-side chevron, selected checkmark and visible keyboard focus. The popup is portaled with viewport collision handling and scrolling for long lists.

Writing-topic and proposal-model controls have consistent label gaps and a **16-pixel field/action gap**. They sit alongside their actions on desktop and stack on mobile. The original Analyze button and action handlers remain. Application values, empty choices, numeric source-line IDs, option order, resets and disabled gates are retained; internal popup IDs are decoded before application callbacks.

Updated `.AI/context/reference/theme.md` with the reusable CSS, complete React component and dependency setup. Run `npm ci` on the other machine after these changes are published and pulled.

## Verification

| Check | Result |
| --- | --- |
| Static checks and production | ESLint, TypeScript, Docker frontend production build and `git diff --check` passed; npm install audit reported zero vulnerabilities |
| Preserved source behavior | AST comparison confirmed all 13 option lists and selection callback bodies retain their original values/logic, plus 80 other event handlers unchanged |
| Main keyboard and pointer | Enter opens; arrows, Home/End, typeahead and Enter select; Escape and outside click dismiss; focus returns to trigger |
| Responsive popups | Writing topic, proposal model and claim source checked at 1440/768/390/320 pixels; popups fit the viewport without horizontal overflow; mobile field/action gap is 16 pixels |
| Presentation | Popup radius 14 pixels, themed background/shadow/selected rows, thin focus indicator and z-index 100 confirmed; opening a menu did not move the document or trigger |
| Accessibility preferences | Forced-colors popup retained system foreground/background; reduced-motion behavior checked and browser preferences restored |
| Resume workflow | Real sample analysis HTTP 200; numeric source selection correct; invented 40-team edit blocked, supported four-team edit accepted, reanalysis HTTP 200; PDF text checked and undo passed |
| Section order | All seven options retained; Engineering applied successfully with raw `template: engineering`, without an internal popup ID prefix |
| Career and market tools | Current-role selection/empty clear and target-role selection passed; career request HTTP 200 retained original codes; all 28 salary references retained, final option selected, comparison HTTP 200 retained original reference and base-pay value |
| Job and historical controls | Arbeitnow selection and real job request HTTP 200; original source choices retained; occupation selection enabled Explore without starting new historical-model inference |
| Guest workspace | Real example analysis HTTP 200; source, template and writing-topic selections passed at 390/320 pixels without overflow or page errors |

Only the existing frontend was rebuilt/refreshed in `careerlens-testing`, retaining the model/career compose overrides. Backend, Ollama, model artifacts and data were not changed by this UI task. The main app is available at `http://localhost:3000`.

These checks cover Chromium UI behavior and existing API integrations, not independent model accuracy, new Gemma/T5 generation, physical-device testing, cross-browser certification or public deployment acceptance.

Screenshots: [writing topic on desktop](media/themed-select-writing-desktop.png), [proposal model on desktop](media/themed-select-model-desktop.png), [proposal model on mobile](media/themed-select-model-mobile.png).
