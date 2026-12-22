import { style, styleVariants } from '@vanilla-extract/css';
import { colours, glassPanel, player } from './tokens.css';

const rounded = `calc(${player.corners} * 0.7)`;

/** A button that must keep the keyboard's place uses `aria-disabled` instead of `disabled`. */
const off = ':is(:disabled, [aria-disabled=true])';

const speed = '220ms cubic-bezier(0.3, 1.5, 0.5, 1)';

/** `back` undoes `transform` for the area that catches the mouse. If that moved too, the button would shake at its edges. */
const move = (name: string, transform: string, back: string) => {
  const hovered = `[data-hover=${name}]:not([data-calm]) &:hover:not(${off})`;
  return { [hovered]: { transform }, [`${hovered}::after`]: { transform: back } };
};

/** The hover style the player chose. Only transforms and shadows, so nothing beside it moves. */
export const hoverable = style({
  position: 'relative',
  transformStyle: 'preserve-3d',
  transition: `transform ${speed}, filter 200ms`,
  // Reaches over the border, which is up to 4px.
  '::after': { content: '', position: 'absolute', inset: '-1px -1px -4px', transition: `transform ${speed}` },
  '@media': {
    '(hover: hover)': {
      selectors: { [`[data-hover=glow] &:hover:not(${off})`]: { filter: `drop-shadow(0 0 10px ${colours.soft})` } },
    },
    '(hover: hover) and (prefers-reduced-motion: no-preference)': {
      selectors: {
        ...move('lift', 'translateY(-5px)', 'translateY(5px)'),
        ...move('squish', 'scale(1.05, 0.94)', 'scale(calc(1 / 1.05), calc(1 / 0.94))'),
        ...move(
          'tilt',
          'perspective(1000px) rotateX(8deg) rotateY(-9deg) scale(1.03)',
          // The same steps backwards. The matrix is the opposite of perspective(1000px), which CSS has no name for.
          'scale(calc(1 / 1.03)) rotateY(9deg) rotateX(-8deg) matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0.001, 0, 0, 0, 1)',
        ),
      },
    },
  },
});

export const panel = style({
  padding: 20,
  border: `1px solid ${colours.codeBackground}`,
  borderRadius: player.corners,
  background: glassPanel,
  backdropFilter: `blur(${player.blur})`,
  color: colours.ink,
});

const control = style([
  hoverable,
  {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 46,
    padding: '8px 20px',
    borderRadius: rounded,
    fontWeight: 600,
    cursor: 'pointer',
    selectors: {
      [`&${off}`]: { opacity: 0.45, cursor: 'default' },
      // The focus ring fades with the button, and needs a contrast of 3:1.
      [`&${off}:focus-visible`]: { opacity: 0.6 },
    },
  },
]);

// Text stays readable on these backgrounds because the contrast guard checks both.
const quiet = { border: `1px solid ${colours.soft}`, background: colours.codeBackground, color: colours.ink };

export const button = styleVariants({
  main: [control, { border: `1px solid ${colours.sunEdge}`, borderBottomWidth: 4, background: colours.sun, color: colours.sunInk }],
  quiet: [control, quiet],
});

export const option = style([control, quiet, { flexDirection: 'column', gap: 0, width: '100%', minHeight: 60, fontSize: 18 }]);

export const result = styleVariants({ right: colours.ok, wrong: colours.bad }, (color) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  fontSize: 15,
  color,
}));

export const note = style({ padding: '14px 16px', borderRadius: 14, background: colours.codeBackground, color: colours.ink });

/** Marks the current step or page. High contrast mode drops the background, but shows the transparent border. */
export const current = { border: '2px solid transparent', background: colours.ink, color: colours.panel };

export const steps = style({ display: 'flex', flexWrap: 'wrap', gap: 6, margin: 0, padding: 0, listStyle: 'none' });

export const stepItem = style({ flex: '1 1 auto' });

export const step = style([
  hoverable,
  {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    width: '100%',
    minHeight: 44,
    padding: '0 14px',
    border: 0,
    borderRadius: 14,
    background: glassPanel,
    color: colours.soft,
    fontWeight: 500,
    cursor: 'pointer',
    selectors: { '&[aria-current]': current },
  },
]);

export const dialog = style({
  width: 'min(480px, calc(100% - 32px))',
  padding: 20,
  border: `1px solid ${colours.soft}`,
  borderRadius: player.corners,
  // Solid, since the guard does not know what is behind a dialog.
  background: colours.panel,
  color: colours.ink,
  '::backdrop': { background: 'rgb(2 10 31 / 0.6)' },
});

export const dialogHead = style({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 });

export const iconButton = style([control, quiet, { flex: 'none', width: 46, padding: 0 }]);
