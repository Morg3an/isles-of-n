import { style } from '@vanilla-extract/css';

export const stack = style({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 });

export const row = style({ display: 'flex', flexWrap: 'wrap', gap: 12 });

export const notice = style({ display: 'grid', gap: 16, selectors: { '&:not(:empty)': { marginBottom: 16 } } });
