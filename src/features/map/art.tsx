import type { ReactNode } from 'react';

// Flat shapes with the light from the top left: a base, a darker side and a light edge. See docs/design-system.md.
type Point = readonly [x: number, y: number];

const land = (w: number, h: number, top = '#7fd6a8', shore = '#e9d3a0') => (
  <>
    <ellipse cy={h * 0.55} rx={w * 0.66} ry={h * 0.72} fill="#fff" opacity=".16" />
    <path d={`M${-w / 2} 4C${-w / 2} ${h * 0.9} ${w / 2} ${h * 0.9} ${w / 2} 4z`} fill="#b48a58" />
    <path d={`M${-w / 2} 0C${-w / 2} ${-h * 0.62} ${w / 2} ${-h * 0.62} ${w / 2} 0S${-w / 2} ${h * 0.8} ${-w / 2} 0z`} fill={shore} />
    <path d={`M${-w * 0.42} ${-h * 0.06}C${-w * 0.4} ${-h * 0.5} ${w * 0.4} ${-h * 0.5} ${w * 0.42} ${-h * 0.04}S${-w * 0.42} ${h * 0.48} ${-w * 0.42} ${-h * 0.06}z`} fill={top} />
  </>
);

const palm = (x: number, y: number, scale = 1) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 0q5-16 2-32" stroke="#8a6238" strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M2-32q-16-8-22 6 12-5 22-4 12-12 22 4-8-14-22-6zM2-32q-8-14-20-9 12 0 20 11 8-12 18-10-10-7-18 8z" fill="#2f9c78" />
  </g>
);

const orb = ([x, y]: Point, r: number, light = '#a8ddff', dark = '#4f9de4') => (
  <>
    <circle cx={x} cy={y} r={r} fill={dark} />
    <circle cx={x - r * 0.12} cy={y - r * 0.14} r={r * 0.82} fill={light} />
  </>
);

const line = (d: string, colour = '#fff', width = 4) => <path d={d} stroke={colour} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" />;

const label = (text: string | number, y: number, size = 14) => (
  <text y={y} textAnchor="middle" fontSize={size} fontWeight="700" fill="#0a2a66">
    {text}
  </text>
);

const each = <Item,>(items: readonly Item[], draw: (item: Item, i: number) => ReactNode) => items.map((item, i) => <g key={i}>{draw(item, i)}</g>);

const lighthouse = (
  <g transform="translate(14 -2)">
    <path d="M-14 0L-9-78H9L14 0z" fill="#fff" />
    <path d="M2 0V-78H9L14 0z" fill="#c9dcf5" />
    <path d="M-12.7-20L-11.2-42H11.2L12.7-20z" fill="#3178c6" />
    <path d="M2-20V-42H11.2L12.7-20z" fill="#205a9e" />
    <rect x="-13" y="-84" width="26" height="7" rx="3" fill="#0a2a66" />
    <rect x="-8" y="-100" width="16" height="17" fill="#ffd84d" />
    <path d="M-13-100L0-114 13-100z" fill="#0a2a66" />
  </g>
);

/** One drawing per island, after "Looks like" in docs/world.md. The shore is around 0, 0. */
export const ART: Readonly<Record<string, ReactNode>> = {
  'type-cove': (
    <>
      {land(160, 60)}
      {palm(54, -2, 0.9)}
      {each([[-38, -4, 'n'], [8, -4, 's'], [-15, -34, 'b']] as const, ([x, y, type]) => (
        <g transform={`translate(${x} ${y})`}>
          <path d="M-18-22h36v24h-36z" fill="#c08a50" />
          <path d="M8-22h10v24H8z" fill="#8a6238" />
          <rect x="-21" y="-29" width="42" height="9" rx="3" fill="#ffd84d" />
          {label(type, -4)}
        </g>
      ))}
    </>
  ),
  'array-row': (
    <>
      {land(170, 62)}
      {each([0, 1, 2, 3], (i) => (
        <g transform={`translate(${-51 + i * 34} -4)`}>
          {line('M-9 0V8M9 0V8', '#8a6238')}
          <path d="M-13-30h26V0h-26z" fill="#fff" />
          <path d="M5-30h8V0H5z" fill="#c9dcf5" />
          <path d="M-17-28L0-46 17-28z" fill="#3178c6" />
          <path d="M0-46L17-28H3z" fill="#205a9e" />
          {label(i, -9)}
        </g>
      ))}
    </>
  ),
  'stack-tower': (
    <>
      {land(130, 54)}
      {each([0, 1, 2, 3, 4], (i) => (
        <g transform={`translate(${i % 2 ? 3 : -3} ${-6 - i * 17})`}>
          <rect x="-32" y="-14" width="64" height="16" rx="7" fill={i === 4 ? '#e0a800' : '#4f9de4'} />
          <rect x="-32" y="-14" width="64" height="10" rx="5" fill={i === 4 ? '#ffe885' : '#a8ddff'} />
        </g>
      ))}
    </>
  ),
  'lighthouse-point': (
    <>
      {land(150, 60)}
      {palm(-46, 2, 0.9)}
      {lighthouse}
    </>
  ),
  'bucket-bay': (
    <>
      {land(170, 60)}
      {each([0, 1, 2], (i) => (
        <g transform={`translate(${-48 + i * 48} -2)`}>
          {line('M-15-28Q0-56 15-28', '#c9dcf5', 3)}
          <path d="M-18-28h36L13 4h-26z" fill="#4f9de4" />
          <path d="M6-28h12L13 4H6z" fill="#3178c6" />
          <ellipse cy="-28" rx="18" ry="5" fill="#a8ddff" />
          <rect x="-9" y="-19" width="18" height="17" rx="4" fill="#fff" />
          {label(i, -6)}
        </g>
      ))}
    </>
  ),
  'queue-harbour': (
    <>
      {land(130, 50)}
      {palm(-36, -4)}
      <rect x="-10" y="4" width="98" height="8" rx="3" fill="#8a6238" />
      {each([0, 1, 2], (i) => (
        <g transform={`translate(${14 + i * 32} 26)`}>
          <path d="M-13 0h26l-5 9H-8z" fill={i ? '#fff' : '#ffd84d'} />
          <path d="M0-3V-22L10-3z" fill="#fff" />
          <path d="M-2-3V-17L-9-3z" fill="#c9dcf5" />
        </g>
      ))}
    </>
  ),
  'linked-lagoon': (
    <>
      {each([[-58, 6], [0, -30], [56, 8]] as const, ([x, y]) => (
        <g transform={`translate(${x} ${y})`}>{land(58, 34)}</g>
      ))}
      {line('M-44-10Q-34-30-20-34M20-34Q38-32 46-12', '#8a6238', 5)}
      <path d="M-26-44L-12-35-26-27zM36-14L50-4 52-22z" fill="#ffd84d" />
    </>
  ),
  'twin-piers': (
    <>
      {land(170, 56)}
      {each([-62, 62], (x) => (
        <g transform={`translate(${x} 0)`}>
          <path d="M-12-52h24V22h-24z" fill="#c08a50" />
          <path d="M5-52h7V22H5z" fill="#8a6238" />
          {line('M-12-32H12M-12-12H12M-12 8H12', '#8a6238', 2)}
        </g>
      ))}
      <rect x="-50" y="-32" width="100" height="16" rx="5" fill="#4f9de4" />
      <rect x="-50" y="-32" width="100" height="10" rx="5" fill="#a8ddff" />
      <path d="M-26-46L-40-39-26-32zM26-46L40-39 26-32z" fill="#ffd84d" />
    </>
  ),
  'sorting-sands': (
    <>
      {land(180, 56, '#f3e2b5')}
      {each([18, 30, 44, 60], (h, i) => (
        <g transform={`translate(${-60 + i * 38} 0)`}>
          <path d={`M-24 2Q-8 0 0 ${-h}Q10 0 26 2z`} fill="#ffe885" />
          <path d={`M0 ${-h}Q10 0 26 2H4Q8 ${-h / 2} 0 ${-h}z`} fill="#e0a800" />
        </g>
      ))}
    </>
  ),
  'echo-caves': (
    <>
      {land(170, 60)}
      <path d="M-66 4C-70-60-30-92 4-88 50-86 72-40 66 4z" fill="#8fa9c9" />
      <path d="M4-88C50-86 72-40 66 4H40C48-40 34-74 4-88z" fill="#5f7da3" />
      {each([[40, '#205a9e'], [27, '#123f86'], [14, '#ffd84d']] as const, ([r, colour]) => <path d={`M${-r} 4V${-r * 0.7}A${r} ${r} 0 0 1 ${r} ${-r * 0.7}V4z`} fill={colour} />)}
    </>
  ),
  'binary-canopy': (
    <>
      {land(170, 58)}
      {line('M0 0V-28', '#8a6238', 10)}
      {line('M-38-58L0-26 38-58', '#8a6238', 6)}
      {each([[0, -40], [-42, -68], [42, -68]] as const, (at) => orb(at, 17, '#9beac0', '#2f9c78'))}
      {each([[-62, -36], [62, -36]] as const, (at) => orb(at, 11, '#ffe885', '#e0a800'))}
    </>
  ),
  'heap-peak': (
    <>
      {land(170, 60)}
      <path d="M-68 0L0-108 68 0z" fill="#7fb4ea" />
      <path d="M0-108L68 0H10z" fill="#4a86c9" />
      {each([[0, -84, 1], [-20, -48, 3], [22, -48, 5], [-40, -14, 8], [0, -14, 4], [42, -14, 9]] as const, ([x, y, n]) => (
        <>
          {orb([x, y], 12, n === 1 ? '#ffe885' : '#fff', n === 1 ? '#e0a800' : '#c9dcf5')}
          <g transform={`translate(${x} ${y})`}>{label(n, 4, 13)}</g>
        </>
      ))}
    </>
  ),
  'trie-thicket': (
    <>
      {land(170, 58)}
      {line('M0 0V-84M0-20Q-40-24-44-52M0-20Q40-24 44-52M-44-52V-84M44-52V-84', '#2f9c78', 6)}
      {each([[0, -20, 't'], [0, -52, 'r'], [-44, -52, 'o'], [44, -52, 'e'], [0, -86, 'y'], [-44, -86, 'p'], [44, -86, 'n']] as const, ([x, y, letter]) => (
        <>
          {orb([x, y], 13, '#d5f7e3', '#2f9c78')}
          <g transform={`translate(${x} ${y})`}>{label(letter, 4)}</g>
        </>
      ))}
    </>
  ),
  'graph-city': (
    <>
      {land(180, 60)}
      {each([[-60, 38], [-20, 74], [22, 54], [62, 84]] as const, ([x, h]) => (
        <g transform={`translate(${x} 0)`}>
          <path d={`M-13 2V${-h}h26V2z`} fill="#fff" />
          <path d={`M4 2V${-h}h9V2z`} fill="#c9dcf5" />
          {line(`M-6 ${-h + 14}h5M-6 ${-h + 26}h5`, '#3178c6')}
        </g>
      ))}
      {line('M-60-38L-20-74 22-54 62-84M-60-38L22-54', '#ffd84d', 3)}
      {each([[-60, -38], [-20, -74], [22, -54], [62, -84]] as const, (at) => orb(at, 7))}
    </>
  ),
  'compass-rock': (
    <>
      {land(150, 60, '#a9bcd6', '#8fa9c9')}
      {orb([0, -46], 42, '#fff', '#205a9e')}
      <path d="M0-84L9-55H-9zM0-8L9-37H-9zM-38-46L-9-55V-37zM38-46L9-55V-37z" fill="#4f9de4" />
      <path d="M0-84L9-55H0zM38-46L9-46V-37zM0-8L-9-37H0zM-38-46L-9-46V-55z" fill="#205a9e" />
      <path d="M-20-20L-7-53 7-39z" fill="#fff" stroke="#0a2a66" strokeWidth="2" />
      <path d="M20-72L-7-53 7-39z" fill="#ffc820" stroke="#0a2a66" strokeWidth="2" />
    </>
  ),
  'union-atoll': (
    <>
      <ellipse rx="100" ry="46" fill="#fff" opacity=".16" />
      {each([-32, 32], (x) => <ellipse cx={x} cy="3" rx="48" ry="30" fill="none" stroke="#b48a58" strokeWidth="15" />)}
      {each([-32, 32], (x) => <ellipse cx={x} rx="48" ry="30" fill="none" stroke="#e9d3a0" strokeWidth="14" />)}
      {each([-32, 32], (x) => <ellipse cx={x} rx="38" ry="21" fill="#6fd3dc" />)}
      {palm(-70, -2, 0.9)}
      {palm(72, -2, 0.9)}
      {palm(0, -16, 0.8)}
    </>
  ),
  'maze-of-returns': (
    <>
      {land(180, 64)}
      <path d="M-66-4L0-34 66-4 0 24z" fill="#e9d3a0" />
      {line('M-66 0L0-30 66 0 0 28-44 9M-22-10L0 0 26-12M-24 8L0 18 38 2', '#1f7a5c', 11)}
      {line('M-66-7L0-37 66-7 0 21-44 2M-22-17L0-7 26-19M-24 1L0 11 38-5', '#4fbd8f', 8)}
      {line('M-60 16l9 9m0-9l-9 9M44 17l9 9m0-9l-9 9', '#fff', 3)}
    </>
  ),
  'greedy-gulch': (
    <>
      {land(180, 60, '#e9b07a', '#d79a62')}
      <path d="M-76 2L-64-78H-28L-14 2zM76 2L64-62H30L14 2z" fill="#d97b4f" />
      <path d="M-40-78h12L-14 2H-32zM76 2L64-62H52L60 2z" fill="#a9553a" />
      {line('M-68-50H-26M-72-24H-20M32-38H66M24-16H72', '#f0a877', 4)}
      {each([[-8, 8], [9, 9], [0, -2], [-4, 20], [14, 21]] as const, (at) => orb(at, 9, '#ffe885', '#e0a800'))}
    </>
  ),
  'memo-reef': (
    <>
      <ellipse cy="6" rx="100" ry="44" fill="#fff" opacity=".16" />
      {each([0, 1, 2, 3].flatMap((row) => [0, 1, 2, 3].map((column) => [row, column] as const)), ([row, column]) => {
        const lit = row + column < 4;
        const [x, y, h] = [(column - row) * 23, (column + row) * 12 - 40, lit ? 12 : 4];
        return (
          <>
            <path d={`M${x - 22} ${y}l22 11 22-11v${h}l-22 11-22-11z`} fill={lit ? '#3a7cc4' : '#2a5f9e'} />
            <path d={`M${x - 22} ${y}l22-11 22 11-22 11z`} fill={row + column === 3 ? '#ffd84d' : lit ? '#a8ddff' : '#6ba6de'} />
          </>
        );
      })}
    </>
  ),
  'bit-shoals': (
    <>
      <ellipse cy="4" rx="100" ry="40" fill="#fff" opacity=".16" />
      {each([1, 0, 1, 1], (bit, i) => (
        <g transform={`translate(${-60 + i * 40} ${i % 2 ? 6 : -4})`}>
          {bit === 1 && <path d="M-17 6C-20-34-8-44 2-44S20-30 17 6z" fill="#8fa9c9" />}
          {bit === 1 && <path d="M2-44C12-44 20-30 17 6H7C12-20 10-36 2-44z" fill="#5f7da3" />}
          <ellipse cy="6" rx="18" ry="7" fill={bit ? '#5f7da3' : '#3a7cc4'} />
          {line('M-22 9q11 6 22 0t22 0', '#fff', 3)}
          <g transform="translate(-2 0)">{bit === 1 && label(1, -10, 16)}</g>
        </g>
      ))}
    </>
  ),
};

/** An island on its own. Decoration only, so put its name beside it. */
export function IslandArt({ id, className }: { id: string; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-100 -120 200 165" className={className}>
      {ART[id]}
    </svg>
  );
}
