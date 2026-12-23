import { style } from '@vanilla-extract/css';
import { button, current } from '@/ui/kit.css';
import { colours, player } from '@/ui/tokens.css';
import { SIZE } from './chart';

/** Scrolls sideways when the screen is narrower than the map. */
export const sea = style({
  overflowX: 'auto',
  borderRadius: player.corners,
  '@media': { '(prefers-reduced-motion: no-preference)': { scrollBehavior: 'smooth' } },
  selectors: { '[data-calm] &': { scrollBehavior: 'auto' } },
});

export const chart = style({ position: 'relative', width: SIZE.width, height: SIZE.height, margin: 'auto' });

export const water = style({ position: 'absolute', inset: 0, fill: 'none', stroke: '#fff', strokeLinecap: 'round' });

export const boat = style({ position: 'absolute', top: 0, left: 0, width: 44, transition: 'transform 1.1s ease-in-out', pointerEvents: 'none' });

export const islands = style({ margin: 0, padding: 0, listStyle: 'none' });

export const island = style({
  position: 'absolute',
  display: 'grid',
  justifyItems: 'center',
  width: 164,
  // The shore of the drawing ends up on the island's place.
  transform: 'translate(-50%, -88px)',
  padding: 0,
  border: 0,
  borderRadius: 14,
  background: 'none',
  color: colours.ink,
  cursor: 'pointer',
});

export const art = style({ width: 148, overflow: 'visible', selectors: { '[data-locked] &': { filter: 'saturate(0.35) brightness(0.8)' } } });

export const plate = style({
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  padding: '2px 10px',
  border: '2px solid transparent',
  borderRadius: 14,
  background: colours.panel,
  fontSize: 15,
  fontWeight: 600,
  whiteSpace: 'nowrap',
  selectors: { '[aria-pressed=true] > &': current },
});

/** For screen readers only. */
export const spoken = style({ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' });

export const stack = style({ display: 'grid', gap: 12 });

export const lessons = style([stack, { margin: 0, padding: 0, listStyle: 'none' }]);

export const lesson = style({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 16px' });

export const go = { main: style([button.main, { textDecoration: 'none' }]), quiet: style([button.quiet, { textDecoration: 'none' }]) };
