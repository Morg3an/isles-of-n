import { useId, type ReactNode } from 'react';
import type { Mood } from './brain';
import * as css from './face.css';

interface Face {
  eye: 'open' | 'wide' | 'up' | 'half' | 'arc' | 'closed' | 'star' | 'heart' | 'spiral';
  /** An SVG path, or an open mouth when left out. */
  mouth?: string;
  brow?: 'sad' | 'mad';
  /** How far the brows move down, in drawing units. */
  browDown?: number;
  /** One brow higher than the other. */
  tilt?: boolean;
  /** How far the ears droop, in degrees. */
  ear: number;
  extra?: keyof typeof EXTRAS;
}

const EXTRAS = {
  spark: (
    <g className={css.twinkle} fill="#ffe066">
      <path d="M22 26l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" />
      <path d="M98 20l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
    </g>
  ),
  tear: <path className={css.drip} d="M42 69q-5 7 0 9 5-2 0-9z" fill="#bfe8ff" />,
  sweat: <path className={css.drip} d="M86 40q-5 7 0 9 5-2 0-9z" fill="#bfe8ff" />,
  steam: (
    <g className={css.puff} fill="#fff">
      <circle cx="38" cy="22" r="6" />
      <circle cx="31" cy="16" r="4" />
      <circle cx="82" cy="22" r="6" />
      <circle cx="89" cy="16" r="4" />
    </g>
  ),
  zzz: <path className={css.puff} d="M84 25h8l-8 9h8M96 12h6l-6 7h6" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
};

const FACES: Record<Mood, Face> = {
  happy: { eye: 'open', mouth: 'M50 74Q60 84 70 74', ear: 0 },
  excited: { eye: 'star', browDown: -4, ear: -14, extra: 'spark' },
  proud: { eye: 'arc', mouth: 'M48 72Q60 88 72 72', browDown: -2, ear: -8 },
  love: { eye: 'heart', mouth: 'M50 74Q60 84 70 74', ear: -8, extra: 'spark' },
  curious: { eye: 'open', mouth: 'M54 77Q60 74 66 77', browDown: 1, tilt: true, ear: 8 },
  thinking: { eye: 'up', mouth: 'M52 77L66 75', browDown: 1, tilt: true, ear: 4 },
  smug: { eye: 'half', mouth: 'M52 76Q64 82 70 71', browDown: -2, tilt: true, ear: 0 },
  worried: { eye: 'open', mouth: 'M50 78Q55 73 60 78T70 78', brow: 'sad', ear: 14, extra: 'sweat' },
  sad: { eye: 'open', mouth: 'M51 80Q60 71 69 80', brow: 'sad', ear: 24, extra: 'tear' },
  shocked: { eye: 'wide', browDown: -7, ear: -20 },
  angry: { eye: 'open', mouth: 'M51 79Q60 72 69 79', brow: 'mad', ear: 18, extra: 'steam' },
  dizzy: { eye: 'spiral', mouth: 'M48 77Q53 72 58 77T68 77T74 77', ear: 20 },
  sleepy: { eye: 'closed', mouth: 'M56 77Q60 80 64 77', ear: 26, extra: 'zzz' },
};

const DARK = '#0a1f4a';

function Pupil({ r = 4.6 }: { r?: number }) {
  return (
    <g className={css.pupil}>
      <circle r={r} fill={DARK} />
      <circle cx="1.7" cy="-1.8" r="1.6" fill="#fff" />
    </g>
  );
}

/** One eye, drawn around 0,0. */
const EYES: Record<Face['eye'], ReactNode> = {
  open: (<><ellipse rx="8" ry="9" fill="#fff" /><Pupil /></>),
  wide: (<><circle r="10.5" fill="#fff" /><Pupil r={3} /></>),
  up: (<><ellipse rx="8" ry="9" fill="#fff" /><g transform="translate(2 -4)"><Pupil /></g></>),
  half: (<><path d="M-8-1h16a8 8 0 0 1-16 0z" fill="#fff" /><circle cx="2" cy="2" r="3.4" fill={DARK} /></>),
  arc: <path className={css.line} d="M-7 2q7-10 14 0" />,
  closed: <path className={css.line} d="M-7 0q7 6 14 0" />,
  star: <path d="M0-10l2.9 6.5 7.1.7-5.3 4.8 1.5 7L0 5.4-6.2 9l1.5-7L-10-2.8l7.1-.7z" fill="#ffe066" />,
  heart: <path d="M0 8C-14-1-8-10 0-4 8-10 14-1 0 8z" fill="#ff5d7a" />,
  spiral: (<><circle r="9" fill="#fff" /><path className={css.spin} d="M0 0q3-3 4 1t-5 4-6-6 7-6 7 7" fill="none" stroke={DARK} strokeWidth="1.8" /></>),
};

/** Genny. Her ears are the angle brackets of a generic, `<T>`. Decoration only: put words beside her. */
export function GennyFace({ mood }: { mood: Mood }) {
  const id = useId();
  const { eye, mouth, brow, browDown = 0, tilt, ear, extra } = FACES[mood];
  const slope = brow === 'sad' ? 2.8 : brow === 'mad' ? -3.5 : 0;
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" className={css.svg}>
      <defs>
        <linearGradient id={`${id}body`} x1="0" y1="0" x2=".6" y2="1">
          <stop className={css.light} />
          <stop className={css.dark} offset="1" />
        </linearGradient>
        <linearGradient id={`${id}ear`} gradientUnits="userSpaceOnUse" x1="10" y1="30" x2="110" y2="90">
          <stop className={css.light} />
          <stop className={css.dark} offset="1" />
        </linearGradient>
      </defs>
      <g className={css.bob}>
        <g className={css.outline}>
          <g fill="none" stroke={`url(#${id}ear)`} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
            <path transform={`rotate(${-ear} 32 58)`} d="M27 42L11 57l16 15" />
            <path transform={`rotate(${ear} 88 58)`} d="M93 42l16 15-16 15" />
          </g>
          <g className={css.body}>
            <path className={css.legs} d="M44 100v8M76 100v8" />
            <path d="M60 30c25 0 31 14 31 38s-7 36-31 36-31-12-31-36 6-38 31-38z" fill={`url(#${id}body)`} />
          </g>
        </g>
        <g className={css.body}>
          <path className={css.shade} d="M91 68c0 24-7 36-31 36-11 0-18-2.5-23-7 30 3 44-10 45-55 7 6 9 15 9 26z" />
          <path d="M38 47c3-8 9-11 17-12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".65" />
          {[48, 72].map((x, right) => (
            <g key={x}>
              <ellipse cx={right ? 82 : 38} cy="72" rx="5" ry="3" fill="#ff8fa3" opacity=".7" />
              <g transform={`translate(${x} 58)`}>{EYES[eye]}</g>
              <path
                className={css.line}
                transform={`translate(${x} ${43 + browDown - (tilt && right ? 5 : 0)})`}
                d={right ? `M-6 ${-slope}L6 ${slope}` : `M-6 ${slope}L6 ${-slope}`}
              />
            </g>
          ))}
          {mouth ? (
            <path className={css.line} d={mouth} />
          ) : (
            <>
              <ellipse cx="60" cy="78" rx="6.5" ry="7.5" fill={DARK} />
              <ellipse cx="60" cy="82" rx="4" ry="3" fill="#ff7d92" />
            </>
          )}
        </g>
        {extra && EXTRAS[extra]}
      </g>
    </svg>
  );
}
