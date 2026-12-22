import { style } from '@vanilla-extract/css';
import { glassPanel, player, sea } from './tokens.css';

export const world = style({ background: sea, color: player.heading });

/** Text straight on the sea. When no colour is readable there, it gets a panel strip. */
export const onSea = style({
  color: player.heading,
  selectors: { '[data-strip] &': { width: 'fit-content', padding: '8px 16px', borderRadius: player.corners, background: glassPanel } },
});
