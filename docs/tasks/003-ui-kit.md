# 003: Shared components, icons and app shell

**Status:** todo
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

- [ ] Works at 1280, 720 and 360 px with no sideways scroll
- [ ] Every part can be used by keyboard with visible focus, under every hover style
- [ ] No visible string sits in a component
- [ ] axe finds no problems on the development page

## Handover

_Filled in by the agent: what changed, how each point was checked, what was not tested._

## Found along the way

_Other work noticed but not done._
