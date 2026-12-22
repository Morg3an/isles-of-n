import { globalStyle } from '@vanilla-extract/css';
import { PALETTES } from '../domain/style';

const { sun, sunInk } = PALETTES.dark;

globalStyle('*', { boxSizing: 'border-box' });

// Room for the bars, so a focused control never hides behind one.
globalStyle('html', { scrollPaddingBlock: 88, WebkitTextSizeAdjust: '100%' });

// Lessons hold long code names, which must break rather than widen a phone page.
globalStyle('body', { margin: 0, font: '400 16px/1.5 var(--font-text), system-ui, sans-serif', overflowWrap: 'anywhere' });
globalStyle('h1, h2, h3, p', { margin: 0 });
globalStyle('h1, h2, h3', { lineHeight: 1.2, fontWeight: 600 });
globalStyle('button, select, input, textarea', { font: 'inherit' });

// No ligatures: beginners must see the characters they have to type.
globalStyle('code, pre', { fontFamily: 'var(--font-code)', fontVariantLigatures: 'none' });

// Two rings, one light and one dark, so one of them shows on any colour a player can pick.
globalStyle(':focus-visible', { outline: `3px solid ${sun}`, outlineOffset: 3, boxShadow: `0 0 0 3px ${sunInk}` });

const still = { animation: 'none !important', transition: 'none !important' } as const;
const everything = (within: string) => `${within}, ${within}::before, ${within}::after`;
globalStyle(everything('[data-calm] *'), still);
globalStyle(everything('*'), { '@media': { '(prefers-reduced-motion: reduce)': still } });
