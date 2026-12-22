// The tables in docs/design-system.md. Colours are #rrggbb, or #rrggbbaa for see-through ones.

export const PALETTES = {
  dark: {
    panel: '#071d49', codeBackground: '#04133380',
    ink: '#ffffff', soft: '#cfe3ff', ok: '#7df0c0', bad: '#ff93a5', sun: '#ffd84d', sunEdge: '#c79a10', sunInk: '#2b2100',
    keyword: '#8fd0ff', type: '#7df0c0', number: '#ffd84d', string: '#ffb38a', comment: '#a9bcdc',
  },
  light: {
    panel: '#ffffff', codeBackground: '#0a23500f',
    ink: '#0a2350', soft: '#33507f', ok: '#0a7a52', bad: '#b81f3d', sun: '#ffd84d', sunEdge: '#8a5a00', sunInk: '#2b2100',
    keyword: '#0b5cb5', type: '#0a7a52', number: '#8a5a00', string: '#a8400c', comment: '#55698c',
  },
} as const;

/** What the player picks. Angle in degrees, blur and corners in px, glass in %. */
export interface PlayerStyle {
  start: string;
  end: string;
  angle: number;
  blur: number;
  glass: number;
  corners: number;
  panels: keyof typeof PALETTES;
}

export const PRESETS = {
  'Compiler blue': { start: '#0a2a66', end: '#3178c6', angle: 165, blur: 14, glass: 62, corners: 20, panels: 'dark' },
  Midnight: { start: '#040a1e', end: '#16376f', angle: 180, blur: 10, glass: 70, corners: 20, panels: 'dark' },
  Daylight: { start: '#cfe8ff', end: '#8ec5f7', angle: 165, blur: 16, glass: 90, corners: 24, panels: 'light' },
  Lagoon: { start: '#063a52', end: '#108189', angle: 150, blur: 18, glass: 60, corners: 28, panels: 'dark' },
  'Coral dusk': { start: '#1b2766', end: '#b8536e', angle: 170, blur: 22, glass: 58, corners: 24, panels: 'dark' },
  Blueprint: { start: '#1546a8', end: '#1546a8', angle: 0, blur: 0, glass: 90, corners: 4, panels: 'dark' },
} as const satisfies Record<string, PlayerStyle>;

export const GENNY_PALETTES = {
  Compiler: { light: '#8fd6ff', dark: '#3178c6' },
  Banana: { light: '#fff0a0', dark: '#f2b705' },
  Coral: { light: '#ffc2b0', dark: '#e8604c' },
  Mint: { light: '#c5ffe3', dark: '#1fa67a' },
  Ink: { light: '#8a9cc8', dark: '#26345f' },
} as const;

export type GennyPalette = (typeof GENNY_PALETTES)[keyof typeof GENNY_PALETTES];

/** `calm` stops only her movement. The `calm` of a `Look` stops everyone's. */
export const GENNY_SETTINGS = ['on', 'calm', 'off'] as const;

export const HOVERS = ['lift', 'glow', 'tilt', 'squish', 'none'] as const;

/** Everything about how the game looks that a player can choose. */
export interface Look {
  style: PlayerStyle;
  genny: keyof typeof GENNY_PALETTES;
  hover: (typeof HOVERS)[number];
  /** Turns off movement. The system's reduced-motion setting does the same. */
  calm: boolean;
}

export const DEFAULT_LOOK: Look = { style: PRESETS['Compiler blue'], genny: 'Compiler', hover: 'lift', calm: false };
