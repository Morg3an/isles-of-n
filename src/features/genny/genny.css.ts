import { style } from '@vanilla-extract/css';
import { colours } from '@/ui/tokens.css';
import { SHOWS } from './places';

const percent = (part: number) => `${part * 100}%`;

// `places.ts` sets the real position. Until she has a place, she must not take up room on the page.
export const genny = style({
  position: 'fixed',
  top: 0,
  left: 0,
  width: 104,
  height: 104,
  pointerEvents: 'none',
  selectors: { '&[data-away]': { visibility: 'hidden' } },
  '@media': { '(max-width: 799px)': { width: 88, height: 88 } },
});

/** Only as tall as the part of her that shows, so it never catches a click meant for something else. */
export const button = style({
  position: 'absolute',
  inset: 'auto 0 0',
  padding: 0,
  border: 0,
  borderRadius: 24,
  background: 'none',
  cursor: 'pointer',
  pointerEvents: 'auto',
  height: percent(SHOWS.up),
  selectors: {
    '[data-pose=peek] &': { height: `max(44px, ${percent(SHOWS.peek)})` },
    '[data-pose=ears] &': { height: `max(24px, ${percent(SHOWS.ears)})`, borderRadius: 8 },
    '[data-pose=hidden] &': { pointerEvents: 'none' },
    '[data-side] &': { height: '100%' },
  },
});

/** Cuts her off at the bottom, which is the top edge of the panel she sits behind. */
export const edge = style({
  position: 'absolute',
  inset: 'auto 0 0',
  aspectRatio: '1',
  clipPath: 'inset(-60px -40px 0)',
  selectors: { '[data-side] &': { clipPath: 'none' } },
});

export const art = style({
  display: 'block',
  height: '100%',
  transition: 'transform 500ms cubic-bezier(0.3, 1.5, 0.5, 1)',
  selectors: {
    // Her feet are at 112 of the 120 units in the drawing, her eyes end at 72 and her ear tips at 57.
    '[data-pose=up] &': { transform: 'translateY(6.7%)' },
    '[data-pose=peek] &': { transform: 'translateY(40%)' },
    '[data-pose=ears] &': { transform: 'translateY(49%)' },
    '[data-pose=hidden] &': { transform: 'translateY(115%)', transition: 'transform 300ms ease-in' },
    '[data-side]:is([data-pose=up], [data-pose=peek]) &': { transform: 'translateX(22%) rotate(-24deg)' },
    '[data-side][data-pose=hidden] &': { transform: 'translateX(115%) rotate(20deg)' },
  },
});

export const bubble = style({
  position: 'fixed',
  top: 0,
  left: 0,
  zIndex: 1,
  display: 'grid',
  gap: 10,
  width: 'max-content',
  maxWidth: 'min(290px, 80vw)',
  padding: '12px 16px',
  borderRadius: 18,
  background: colours.panel,
  color: colours.ink,
  fontWeight: 500,
  lineHeight: 1.35,
  boxShadow: '0 6px 0 rgb(4 19 51 / 0.25)',
  // Clicks go through it, unless there is something to press.
  pointerEvents: 'none',
  selectors: {
    '&:has(button)': { pointerEvents: 'auto' },
    // Not `visibility`: screen readers have to know the live region before she speaks.
    '&[data-empty]': { opacity: 0 },
  },
});
