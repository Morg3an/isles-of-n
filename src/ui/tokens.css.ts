import { createGlobalThemeContract, createTheme, createThemeContract } from '@vanilla-extract/css';
import { PALETTES } from '../domain/style';
import { PLAYER_VARS } from './player-style';

/** Colours that depend on dark or light panels. Put one of `panelThemes` on a parent. */
export const colours = createThemeContract(
  // The names only: the values come from the two themes.
  PALETTES.dark,
);

export const panelThemes = {
  dark: createTheme(colours, PALETTES.dark),
  light: createTheme(colours, PALETTES.light),
};

/** What the player picked, set on an element by `playerVars` in player-style.ts. */
export const player = createGlobalThemeContract(PLAYER_VARS);

export const sea = `linear-gradient(${player.angle}, ${player.start}, ${player.end})`;
export const glassPanel = `color-mix(in srgb, ${colours.panel} ${player.glass}, transparent)`;
