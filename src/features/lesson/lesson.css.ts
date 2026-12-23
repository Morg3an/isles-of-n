import { globalStyle, style, styleVariants } from '@vanilla-extract/css';
import { colours } from '@/ui/tokens.css';

export const columns = style({
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  alignItems: 'start',
  gap: 16,
  '@media': { '(min-width: 1100px)': { gridTemplateColumns: 'minmax(0, 1fr) 470px' } },
});

export const stack = style({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 });

export const row = style({ display: 'flex', flexWrap: 'wrap', gap: 10 });

// Room for the longest sentence, so the buttons under it stay where the player's finger is.
export const sentence = style({ minHeight: '2lh', fontSize: 18, '@media': { '(max-width: 799px)': { minHeight: '4lh' } } });

export const code = style({ margin: 0, padding: '12px 0', borderRadius: 14, overflowX: 'auto', background: colours.codeBackground, fontSize: 15 });

export const line = style({
  display: 'block',
  minWidth: 'max-content',
  // An empty line keeps its height.
  minHeight: '1lh',
  padding: '0 14px',
  borderLeft: '4px solid transparent',
  // Solid yellow with its own dark text: the contrast guard does not check a tint.
  selectors: { '&[aria-current]': { borderColor: colours.sunEdge, background: colours.sun, color: colours.sunInk } },
});

const codeFont = { fontFamily: 'var(--font-code)', fontVariantLigatures: 'none' };

export const syntax = styleVariants(
  { keyword: colours.keyword, type: colours.type, number: colours.number, string: colours.string, comment: colours.comment },
  (color) => ({ color }),
);

// Below 16px, an iPhone zooms the page in when the editor gets the keyboard.
export const editor = style({ borderRadius: 14, background: colours.codeBackground, fontSize: 16 });
// CodeMirror puts its own styles first on the page, so these win.
globalStyle(`${editor} .cm-scroller`, { ...codeFont, lineHeight: 1.5 });
globalStyle(`${editor} .cm-content`, { minHeight: 160, padding: '12px 0', caretColor: colours.ink });
globalStyle(`${editor} .cm-line`, { padding: '0 14px' });
globalStyle(`${editor} .cm-focused`, { borderRadius: 14, outline: `3px solid ${colours.sun}`, outlineOffset: 3, boxShadow: `0 0 0 3px ${colours.sunInk}` });

/** The code until the editor has loaded. Laid out the same, so the buttons under it do not move. */
export const waiting = style([editor, { ...codeFont, minHeight: 160, margin: 0, padding: '12px 14px', lineHeight: 1.5, whiteSpace: 'break-spaces', overflowWrap: 'anywhere' }]);

export const question = style({ padding: 0, fontSize: 20, fontWeight: 600 });

export const options = style({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 });

/** A message that is not there yet. It has to be on the page for screen readers, but takes no room in a `stack`. */
export const message = style({});
globalStyle(`${message}:empty + *`, { marginTop: -16 });

export const hints = style({ display: 'grid', gap: 8, margin: 0, paddingLeft: 24 });

export const answer = style({
  width: '100%',
  minHeight: 150,
  padding: 14,
  border: `1px solid ${colours.soft}`,
  borderRadius: 14,
  resize: 'vertical',
  background: colours.codeBackground,
  color: colours.ink,
});

export const plainEditor = style({ ...codeFont, minHeight: 300 });

export const points = style({ minWidth: 0, margin: 0, padding: 0, border: 0 });

export const point = style({ display: 'flex', alignItems: 'center', gap: 12, minHeight: 46, cursor: 'pointer' });

export const tick = style({ flex: 'none', width: 22, height: 22, margin: 0, accentColor: colours.sun });

export const fields = style({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', alignItems: 'start', gap: 10 });

export const field = style({ display: 'grid', gap: 4, fontFamily: 'var(--font-code)' });

export const value = style({
  width: '100%',
  minHeight: 46,
  padding: '0 12px',
  border: `2px solid ${colours.soft}`,
  borderRadius: 14,
  background: colours.codeBackground,
  color: colours.ink,
  // The field that a tapped number goes into.
  selectors: { '&[data-active]': { borderColor: colours.sunEdge, borderStyle: 'dashed' } },
});

export const lines = style({ display: 'grid', gap: 6, margin: 0, padding: 0, listStyle: 'none' });

export const lineRow = style({
  position: 'relative',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr) auto auto',
  alignItems: 'center',
  gap: 6,
  // Only while a line is dragged. After the drop the lines are really in their new places, and must not slide there again.
  selectors: { [`${lines}[data-dragging] &`]: { transition: 'transform 150ms' }, [`${lines}[data-dragging] &[data-held]`]: { zIndex: 1, transition: 'none' } },
});

export const lineButton = style({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr)',
  alignItems: 'center',
  gap: 8,
  width: '100%',
  minHeight: 46,
  padding: '4px 10px 4px 0',
  border: `2px solid ${colours.soft}`,
  borderRadius: 14,
  background: colours.codeBackground,
  color: colours.ink,
  textAlign: 'left',
  cursor: 'grab',
  selectors: { '[data-held] > &': { borderColor: colours.sunEdge, background: colours.sun, color: colours.sunInk } },
});

// A finger on the dots drags. Anywhere else it scrolls the page.
export const grip = style({ display: 'grid', placeItems: 'center', alignSelf: 'stretch', width: 34, touchAction: 'none' });

export const lineText = style({ whiteSpace: 'pre-wrap', fontSize: 15 });

// A dragged line's arrow buttons would cover those of the lines it passes.
globalStyle(`${lines}[data-dragging] [data-held] > ${lineButton} ~ button`, { visibility: 'hidden' });

export const test = style({ display: 'grid', justifyItems: 'start', gap: 4, padding: '10px 14px', borderRadius: 14, background: colours.codeBackground, fontSize: 15 });

export const logs = style({ width: '100%', maxHeight: 160, margin: 0, overflow: 'auto', whiteSpace: 'pre-wrap' });
