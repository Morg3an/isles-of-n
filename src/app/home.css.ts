import { style } from '@vanilla-extract/css';
import { button } from '@/ui/kit.css';
import { frame } from '@/ui/shell.css';

export const page = style([frame, { display: 'grid', placeItems: 'center' }]);

export const main = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))',
  alignItems: 'center',
  gap: 24,
  width: 'min(1100px, 100%)',
  padding: 24,
});

export const words = style({ display: 'grid', justifyItems: 'start', gap: 20, fontSize: 20 });

export const title = style({ fontSize: 'clamp(48px, 9vw, 88px)' });

export const start = style([button.main, { minHeight: 56, padding: '8px 32px', textDecoration: 'none' }]);

export const art = style({ width: '100%', overflow: 'visible' });
