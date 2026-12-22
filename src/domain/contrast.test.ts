import { expect, test } from 'vitest';
import { contrast, guardStyle, lowestContrast, needsOutline } from './contrast';
import { GENNY_PALETTES, PALETTES, PRESETS, type PlayerStyle } from './style';

const custom = (start: string, end: string, glass: number, panels: PlayerStyle['panels']): PlayerStyle => ({
  start, end, glass, panels, angle: 165, blur: 14, corners: 20,
});

function expectGuarded(style: PlayerStyle) {
  const guarded = guardStyle(style);
  // Everything the player chose comes back as it was.
  expect(guarded).toMatchObject(style);
  // Checked at 101 points, so a dip between the guard's own 9 would show.
  expect(lowestContrast(style, guarded.usedGlass, 101)).toBeGreaterThanOrEqual(4.5);
  // Never stronger than it has to be.
  if (guarded.usedGlass > style.glass) expect(lowestContrast(style, guarded.usedGlass - 1)).toBeLessThan(4.5);
  return guarded;
}

test('matches known WCAG ratios', () => {
  expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
  expect(contrast('#ffffff', '#ffffff')).toBe(1);
  expect(contrast('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
});

test.each(Object.entries(PRESETS))('%s is readable exactly as designed', (_name, preset) => {
  const guarded = expectGuarded(preset);
  expect(guarded.usedGlass).toBe(preset.glass);
  expect(guarded.heading).not.toBe('strip');
});

test.each([
  ['white', '#ffffff', '#ffffff'],
  ['black', '#000000', '#000000'],
  ['yellow', '#ffff00', '#ffff00'],
  ['black to white', '#000000', '#ffffff'],
])('%s stays readable on the thinnest glass', (_name, start, end) => {
  expectGuarded(custom(start, end, 35, 'dark'));
  expectGuarded(custom(start, end, 35, 'light'));
});

test('yellow at 62% gets stronger glass, and reports both numbers', () => {
  const guarded = guardStyle(custom('#ffff00', '#ffff00', 62, 'dark'));
  expect(guarded.glass).toBe(62);
  expect(guarded.usedGlass).toBeGreaterThan(62);
});

// Worked out separately, not with lowestContrast. The other tests use it, so they cannot notice if it forgets a colour.
test.each([
  ['error text on a panel', '#117711', 'dark', 43],
  ['green text on a code background', '#44ee44', 'light', 89],
] as const)('%s decides how strong the glass must be', (_name, colour, panels, needed) => {
  expect(guardStyle(custom(colour, colour, 35, panels)).usedGlass).toBe(needed);
});

test('1,000 random gradients stay readable', () => {
  let seed = 1;
  const random = (below: number) => {
    seed = (seed * 48271) % 2147483647;
    return seed % below;
  };
  const colour = () => `#${random(0x1000000).toString(16).padStart(6, '0')}`;
  for (let i = 0; i < 1000; i++) {
    expectGuarded(custom(colour(), colour(), 35 + random(66), random(2) ? 'dark' : 'light'));
  }
  // About a second alone, but much longer on a busy computer.
}, 20_000);

// This is why the guard never has to switch between dark and light panels.
test('solid panels are readable over anything', () => {
  expect(lowestContrast(custom('#ffffff', '#000000', 100, 'dark'), 100)).toBeGreaterThanOrEqual(4.5);
  expect(lowestContrast(custom('#ffffff', '#000000', 100, 'light'), 100)).toBeGreaterThanOrEqual(4.5);
});

test('a broken colour gives solid panels, not unreadable text', () => {
  expect(guardStyle(custom('nonsense', '#ffffff', 35, 'dark'))).toMatchObject({ usedGlass: 100, heading: 'strip' });
});

test.each([NaN, undefined, -5000, 150])('a broken glass strength of %s still ends readable', (glass) => {
  const broken = { ...custom('#ffffff', '#ffffff', 0, 'dark'), glass } as PlayerStyle;
  const { usedGlass } = guardStyle(broken);
  expect(usedGlass).toBeGreaterThanOrEqual(0);
  expect(usedGlass).toBeLessThanOrEqual(100);
  expect(lowestContrast(broken, usedGlass)).toBeGreaterThanOrEqual(4.5);
});

test('headings on the bare gradient are white, navy, or moved to a strip', () => {
  expect(guardStyle(custom('#000000', '#000000', 62, 'dark')).heading).toBe('#ffffff');
  expect(guardStyle(custom('#ffffff', '#ffffff', 62, 'dark')).heading).toBe('#0a2350');
  expect(guardStyle(custom('#000000', '#ffffff', 62, 'dark')).heading).toBe('strip');
  // Navy passes at 9 points here, but drops to 4.48 between them.
  expect(guardStyle(custom('#f94c73', '#72c26f', 62, 'dark')).heading).toBe('strip');
});

test('Genny gets an outline only where her body would blend into the sea', () => {
  expect(needsOutline(PRESETS['Compiler blue'], GENNY_PALETTES.Compiler)).toBe(false);
  expect(needsOutline(PRESETS['Compiler blue'], GENNY_PALETTES.Ink)).toBe(true);
  expect(needsOutline(PRESETS.Daylight, GENNY_PALETTES.Banana)).toBe(true);
});

// The two focus rings touch, so whatever is behind them, at least one differs from it by the square root of this.
test('one of the two focus rings always shows', () => {
  expect(Math.sqrt(contrast(PALETTES.dark.sun, PALETTES.dark.sunInk))).toBeGreaterThanOrEqual(3);
});

// The yellow is hard to see on white, so the button's edge has to show instead.
test('the main button has a visible edge on light panels', () => {
  expect(contrast(PALETTES.light.sunEdge, PALETTES.light.panel)).toBeGreaterThanOrEqual(3);
});

test('button text is readable on the yellow', () => {
  expect(contrast(PALETTES.dark.sunInk, PALETTES.dark.sun)).toBeGreaterThanOrEqual(4.5);
});
