# 003: Shared components, icons and app shell

**Status:** review
**Depends on:** 002
**Read first:** `docs/design-system.md`, `docs/content-guide.md` (writing style, translation)

## Goal

The frame every screen sits in, and the parts they share.

## Build

- Panel, button, option button, note, progress steps and dialog
- Material Symbols Rounded as typed inline SVG, only the icons in use
- Self-hosted fonts, with their licence files
- Top bar on desktop, bottom bar on phones
- `messages/en.ts` and a typed way to read it
- The five hover styles, and the Calm setting

## Accepted when

- [x] Works at 1280, 720 and 360 px with no sideways scroll
- [x] Every part can be used by keyboard with visible focus, under every hover style
- [x] No visible string sits in a component
- [x] axe finds no problems on the development page

## Handover

**What changed.** Parts in `src/ui/kit.tsx` and `dialog.tsx`, icons in `src/ui/icons/`, fonts in `src/ui/fonts/`. `World` applies a player's look, and `Shell` adds the bar. All text is in `messages/en.ts`, a plain typed object. `/dev/styles` shows every part in every preset, with switches for hover and Calm.

**How each point was checked**

- Widths: a browser test at 1280, 720 and 360 px checks for sideways scroll, also with a long code name in every part that holds text, 44 px targets and where the bar sits. Screenshots looked at for 1280, 720 and 390 px.
- Keyboard: a browser test per hover style goes through a step, an answer, the dialog and a reset with Tab, Enter and Escape, and checks both focus rings each time.
- Hover: a browser test holds the mouse on each edge of a wide answer and checks that it does not shake.
- Text: lint refuses text in components, also inside `? :` and `&&`, and text in `aria-label`, `alt`, `title` and `placeholder`. The development pages are exempt.
- axe: no problems at all three widths, with the dialog open and closed.
- High contrast mode: a screenshot shows a border around the current step and page.
- Firefox: the development page tests passed once by hand, before long words could break. One check needed other wording there, because Firefox lists an outline's colour first. Task 006 adds Firefox to the automatic tests.

**Not tested.** Safari, real phones and screen readers. The bar's links lead to a 404 until their pages exist, so only `/dev/styles` shows the bar.

**Differs from the prototype.** The bar has Library and no Lesson, to match the routes in `docs/architecture.md`. Tilt has a longer perspective, because wide answers bent too much. The page can still scroll behind an open dialog, since stopping it made the page jump.

## Found along the way

- The bar still needs the streak, XP and mute button. They belong to the tasks that build them.
