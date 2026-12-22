import type { CSSProperties } from 'react';
import type { GuardedStyle } from '../domain/contrast';
import { PALETTES, type GENNY_PALETTES } from '../domain/style';

type GennyPalette = (typeof GENNY_PALETTES)[keyof typeof GENNY_PALETTES];

/** The CSS variables behind `player` in tokens.css.ts. */
export function playerVars(style: GuardedStyle, genny: GennyPalette): CSSProperties {
  const vars: Record<`--${string}`, string> = {
    '--start': style.start,
    '--end': style.end,
    '--angle': `${style.angle}deg`,
    '--blur': `${style.blur}px`,
    '--glass': `${style.usedGlass}%`,
    '--corners': `${style.corners}px`,
    // On a strip, headings sit on a panel, so they use its text colour.
    '--heading': style.heading === 'strip' ? PALETTES[style.panels].ink : style.heading,
    '--genny-light': genny.light,
    '--genny-dark': genny.dark,
  };
  return vars as CSSProperties;
}
