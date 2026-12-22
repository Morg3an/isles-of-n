import { PALETTES, type GennyPalette, type PlayerStyle } from './style';

const MINIMUM = 4.5;
const TEXT = ['ink', 'soft', 'ok', 'bad', 'keyword', 'type', 'number', 'string', 'comment'] as const;

type Rgb = readonly [red: number, green: number, blue: number];

const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
const rgb = (hex: string): Rgb => [channel(hex, 1), channel(hex, 3), channel(hex, 5)];

/** Lays `top` over `bottom`, in sRGB as CSS does. `amount` runs from 0 to 1. */
function mix(bottom: Rgb, top: Rgb, amount: number): Rgb {
  const one = (from: number, to: number) => from + (to - from) * amount;
  return [one(bottom[0], top[0]), one(bottom[1], top[1]), one(bottom[2], top[2])];
}

/** How bright a colour looks, from 0 to 1. */
function luminance(colour: Rgb): number {
  const linear = (value: number) => {
    const v = value / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(colour[0]) + 0.7152 * linear(colour[1]) + 0.0722 * linear(colour[2]);
}

const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** WCAG contrast between two solid colours, from 1 to 21. */
export const contrast = (a: string, b: string) => ratio(luminance(rgb(a)), luminance(rgb(b)));

const gradient = ({ start, end }: PlayerStyle, points: number) =>
  Array.from({ length: points }, (_, i) => mix(rgb(start), rgb(end), i / (points - 1)));

/** The worst contrast of any text or code colour, on a panel or a code background, anywhere on the gradient. */
export function lowestContrast(style: PlayerStyle, glass: number, points = 9): number {
  const palette = PALETTES[style.panels];
  const codeAlpha = channel(palette.codeBackground, 7) / 255;
  const surfaces = gradient(style, points).flatMap((behind) => {
    const panel = mix(behind, rgb(palette.panel), glass / 100);
    return [luminance(panel), luminance(mix(panel, rgb(palette.codeBackground), codeAlpha))];
  });
  return Math.min(
    ...TEXT.flatMap((name) => {
      const text = luminance(rgb(palette[name]));
      return surfaces.map((surface) => ratio(text, surface));
    }),
  );
}

function headingOn(style: PlayerStyle) {
  // More points than for panels, where the glass evens out dips between them.
  const behind = gradient(style, 33).map(luminance);
  const worst = (hex: string) => Math.min(...behind.map((colour) => ratio(luminance(rgb(hex)), colour)));
  const best = worst('#ffffff') >= worst('#0a2350') ? '#ffffff' : '#0a2350';
  return worst(best) >= MINIMUM ? best : 'strip';
}

export interface GuardedStyle extends PlayerStyle {
  /** The glass strength to draw with. `glass` is still what the player chose. */
  usedGlass: number;
  /** Colour for headings straight on the gradient, or 'strip' when they need a panel behind them. */
  heading: '#ffffff' | '#0a2350' | 'strip';
}

/** Makes the glass only as strong as it must be for all text to be readable. Changes nothing else. */
export function guardStyle(style: PlayerStyle): GuardedStyle {
  // A damaged save can hold anything, so a glass strength that is not a number means solid panels.
  let usedGlass = Number.isFinite(style.glass) ? Math.min(100, Math.max(0, style.glass)) : 100;
  // Written as "not enough", so a broken colour (NaN) ends at solid panels instead of slipping through.
  while (usedGlass < 100 && !(lowestContrast(style, usedGlass) >= MINIMUM)) usedGlass = Math.min(100, usedGlass + 1);
  return { ...style, usedGlass, heading: headingOn(style) };
}

/** Whether Genny is hard to see somewhere on the sea. Her body counts as the colour halfway between her two. */
export function needsOutline(style: PlayerStyle, { light, dark }: GennyPalette): boolean {
  const body = luminance(mix(rgb(light), rgb(dark), 0.5));
  return gradient(style, 9).some((behind) => ratio(body, luminance(behind)) < 1.5);
}
