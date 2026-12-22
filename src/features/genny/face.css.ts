import { keyframes, style } from '@vanilla-extract/css';
import { player } from '@/ui/tokens.css';

const bobbing = keyframes({ to: { transform: 'scale(1.025, 0.96) translateY(2px)' } });
const turning = keyframes({ to: { transform: 'rotate(360deg)' } });
const twinkling = keyframes({ from: { opacity: 0.4 } });
const puffing = keyframes({ from: { transform: 'translateY(6px)' }, to: { opacity: 0, transform: 'translateY(-8px)' } });
const dripping = keyframes({ to: { opacity: 0, transform: 'translateY(16px)' } });

export const svg = style({ display: 'block', width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' });
export const light = style({ stopColor: player.gennyLight });
export const dark = style({ stopColor: player.gennyDark });
export const legs = style({ stroke: player.gennyDark, strokeWidth: 9, strokeLinecap: 'round' });
export const shade = style({ fill: player.gennyDark, opacity: 0.55 });
export const line = style({ fill: 'none', stroke: '#0a1f4a', strokeWidth: 3.4, strokeLinecap: 'round', strokeLinejoin: 'round' });

/** All but her ears, which are the only part to show while she sulks. */
export const body = style({ selectors: { '[data-pose=ears] &': { visibility: 'hidden' } } });

/** `World` asks for it when her colours are too close to the sea. */
export const outline = style({
  selectors: {
    '[data-genny-outline] &': {
      filter: ['1px 0', '-1px 0', '0 1px', '0 -1px'].map((side) => `drop-shadow(${side} ${player.heading})`).join(' '),
    },
  },
});

export const pupil = style({
  transform: 'translate(var(--look-x, 0), var(--look-y, 0))',
  selectors: { '[data-calm] &': { transform: 'none' } },
  '@media': { '(prefers-reduced-motion: reduce)': { transform: 'none' } },
});
export const bob = style({ transformOrigin: '60px 105px', animation: `${bobbing} 2.4s ease-in-out infinite alternate` });
export const spin = style({ animation: `${turning} 1.2s linear infinite` });
export const twinkle = style({ animation: `${twinkling} 0.7s ease-in-out infinite alternate` });
export const puff = style({ animation: `${puffing} 1.2s ease-out infinite` });
export const drip = style({ animation: `${dripping} 1.5s ease-in infinite` });
