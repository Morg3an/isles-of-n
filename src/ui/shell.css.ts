import { style } from '@vanilla-extract/css';
import { current } from './kit.css';
import { colours } from './tokens.css';

const phone = '(max-width: 799px)';

export const frame = style({ minHeight: '100dvh' });

export const skip = style({
  position: 'fixed',
  top: 8,
  left: 8,
  zIndex: 2,
  padding: '12px 16px',
  borderRadius: 14,
  background: colours.ink,
  color: colours.panel,
  selectors: { '&:not(:focus)': { transform: 'translateY(-200%)' } },
});

// Always solid dark, so it is readable whatever gradient the player picks.
export const bar = style({
  position: 'sticky',
  top: 0,
  zIndex: 1,
  display: 'flex',
  alignItems: 'center',
  gap: 16,
  minHeight: 64,
  padding: '8px 24px',
  background: colours.panel,
  color: colours.ink,
  '@media': { [phone]: { minHeight: 56, padding: '4px 16px' } },
});

export const brand = style({ display: 'flex', alignItems: 'center', minHeight: 44, color: 'inherit', fontSize: 22, fontWeight: 700, textDecoration: 'none', whiteSpace: 'nowrap' });

export const nav = style({
  display: 'flex',
  gap: 4,
  margin: 'auto',
  '@media': {
    [phone]: {
      position: 'fixed',
      inset: 'auto 0 0',
      justifyContent: 'space-around',
      padding: '6px 6px calc(6px + env(safe-area-inset-bottom))',
      background: colours.panel,
    },
  },
});

export const link = style({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  minHeight: 44,
  padding: '0 15px',
  borderRadius: 14,
  color: colours.soft,
  fontWeight: 500,
  textDecoration: 'none',
  selectors: { '&[aria-current]': current },
  '@media': { [phone]: { flex: '1 1 0', flexDirection: 'column', justifyContent: 'center', gap: 0, minWidth: 0, minHeight: 52, padding: '4px 2px', fontSize: 13 } },
});

export const main = style({
  maxWidth: 1228,
  margin: 'auto',
  padding: '24px 24px 60px',
  '@media': { [phone]: { padding: '16px 16px calc(96px + env(safe-area-inset-bottom))' } },
});
