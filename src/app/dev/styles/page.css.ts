import { style, styleVariants } from '@vanilla-extract/css';
import { colours } from '@/ui/tokens.css';

export const stack = style({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 });

export const preset = style({ padding: 16, borderRadius: 20 });

export const row = style({ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 });

export const options = style({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 });

export const field = style({ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 });

export const code = style({ margin: 0, padding: 16, borderRadius: 14, overflowX: 'auto', background: colours.codeBackground });

const { soft, ok, bad, keyword, type, number, string, comment } = colours;
export const text = styleVariants({ soft, ok, bad, keyword, type, number, string, comment }, (color) => ({ color }));

// Genny needs this much room above a panel.
export const moods = style({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 90, paddingTop: 74 });

export const faces = style({ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 16, margin: 0, padding: 0, listStyle: 'none', textAlign: 'center' });
