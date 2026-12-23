import { style } from '@vanilla-extract/css';
import { colours } from '@/ui/tokens.css';

const wide = '(min-width: 700px)';

export const buoys = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(6, minmax(44px, 1fr))',
  gap: 4,
  margin: '12px 0 0',
  padding: 0,
  listStyle: 'none',
  '@media': { [wide]: { gridTemplateColumns: 'repeat(12, minmax(44px, 1fr))' } },
});

export const buoy = style({
  display: 'block',
  width: '100%',
  height: 52,
  padding: 0,
  border: `2px solid ${colours.ink}`,
  borderRadius: 16,
  background: colours.ink,
  color: colours.panel,
  fontSize: 18,
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'transform 300ms cubic-bezier(0.3, 1.5, 0.5, 1)',
  selectors: {
    '&:disabled': { cursor: 'default' },
    '&[data-out]': { borderStyle: 'dashed', borderColor: colours.soft, background: 'transparent', color: colours.soft },
    '&[data-mid]': { borderColor: colours.sunEdge, background: colours.sun, color: colours.sunInk, transform: 'translateY(-8px)' },
  },
});

/** `lo`, `mid`, `hi` and `first` can all be on one number, each on its own line. */
export const tags = style({ minHeight: '4lh', fontFamily: 'var(--font-code)', fontSize: 13, lineHeight: 1.2, textAlign: 'center', whiteSpace: 'pre' });
