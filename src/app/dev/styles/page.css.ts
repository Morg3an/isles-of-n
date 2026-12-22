import { style, styleVariants } from '@vanilla-extract/css';
import { colours, glassPanel, player, sea as seaGradient } from '@/ui/tokens.css';

export const sea = style({ padding: 24, background: seaGradient, color: colours.ink, fontFamily: 'system-ui, sans-serif' });

export const heading = style({ margin: '0 0 16px', color: player.heading });

export const panel = style({
  padding: 20,
  borderRadius: player.corners,
  background: glassPanel,
  backdropFilter: `blur(${player.blur})`,
});

export const code = style({ padding: 16, overflowX: 'auto', background: colours.codeBackground });

export const button = style({ padding: '12px 20px', background: colours.sun, color: colours.sunInk });

const { soft, ok, bad, keyword, type, number, string, comment } = colours;
export const text = styleVariants({ soft, ok, bad, keyword, type, number, string, comment }, (color) => ({ color }));
