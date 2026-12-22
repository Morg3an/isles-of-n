'use client';

import { useState } from 'react';
import { guardStyle, lowestContrast } from '@/domain/contrast';
import { DEFAULT_LOOK, GENNY_PALETTES, GENNY_SETTINGS, HOVERS, PRESETS, type Look, type PlayerStyle } from '@/domain/style';
import { Genny, GennyFace, MOODS, tellGenny, useGennyHint, usePerch } from '@/features/genny';
import { Dialog } from '@/ui/dialog';
import { Button, Note, OptionButton, Panel, Steps } from '@/ui/kit';
import { Shell } from '@/ui/shell';
import { World } from '@/ui/world';
import { onSea } from '@/ui/world.css';
import * as css from './page.css';

const LOOKS: Record<string, PlayerStyle> = {
  ...PRESETS,
  'Black to white, so headings need a strip': { ...DEFAULT_LOOK.style, start: '#000000', end: '#ffffff' },
};

const STEPS = ['Learn', 'Estimate', 'Predict', 'Order', 'Explain', 'Fix'].map((label, i) => ({ id: label, label, done: i < 2 }));

const LONG = 'Collections.binarySearchInsertionPoint(values)';

const COLOURS = Object.keys(GENNY_PALETTES) as Look['genny'][];

export function Gallery() {
  const [hover, setHover] = useState<Look['hover']>('lift');
  const [calm, setCalm] = useState(false);
  const [genny, setGenny] = useState<Look['genny']>('Compiler');
  const [helper, setHelper] = useState<(typeof GENNY_SETTINGS)[number]>('on');
  const look = (style: PlayerStyle): Look => ({ style, genny, hover, calm });
  return (
    <Shell look={look(DEFAULT_LOOK.style)}>
      <div className={css.stack}>
        <h1 className={onSea}>Shared parts</h1>
        <Panel>
          <div className={css.row}>
            <label className={css.field}>
              Hover
              <select value={hover} onChange={(event) => setHover(HOVERS.find((name) => name === event.target.value) ?? 'none')}>
                {HOVERS.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className={css.field}>
              <input type="checkbox" checked={calm} onChange={(event) => setCalm(event.target.checked)} />
              Calm
            </label>
            <label className={css.field}>
              Genny
              <select value={helper} onChange={(event) => setHelper(GENNY_SETTINGS.find((name) => name === event.target.value) ?? 'on')}>
                {GENNY_SETTINGS.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className={css.field}>
              Her colours
              <select value={genny} onChange={(event) => setGenny(COLOURS.find((name) => name === event.target.value) ?? 'Compiler')}>
                {COLOURS.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
          </div>
        </Panel>
        <Moods />
        {Object.entries(LOOKS).map(([name, style]) => (
          <World key={name} look={look(style)} className={css.preset}>
            <Parts name={name} style={style} />
          </World>
        ))}
        <LongWords />
      </div>
      <Genny setting={helper} />
    </Shell>
  );
}

/** Genny's faces, and the ways to make her react. */
function Moods() {
  const [redraws, setRedraws] = useState(0);
  const [hint, setHint] = useState(false);
  const sayHint = useGennyHint('Look at the middle one first.');
  const perch = usePerch(30);
  return (
    <section className={css.moods}>
      <Panel key={redraws} ref={perch}>
        <div className={css.stack}>
          <div className={css.row}>
            <Button onClick={() => tellGenny('run:all-passed')}>Tests pass</Button>
            <Button onClick={() => tellGenny('run:some-failed', 2)}>Two fail</Button>
            <Button onClick={() => tellGenny('detect:any')}>Type any</Button>
            <Button onClick={() => setRedraws(redraws + 1)}>Redraw this panel</Button>
            <Button onClick={() => { setHint(true); sayHint(); }}>Hint</Button>
          </div>
          {hint && <Note>Look at the middle one first.</Note>}
        </div>
      </Panel>
      <Panel ref={usePerch(70)}>
        <ul className={css.faces}>
          {MOODS.map((mood) => (
            <li key={mood}>
              <GennyFace mood={mood} />
              {mood}
            </li>
          ))}
        </ul>
      </Panel>
    </section>
  );
}

function Parts({ name, style }: { name: string; style: PlayerStyle }) {
  const [step, setStep] = useState('Predict');
  const [chosen, setChosen] = useState(false);
  const [open, setOpen] = useState(false);
  const { usedGlass } = guardStyle(style);
  return (
    <section aria-label={name} className={css.stack}>
      <h2 className={onSea}>{name}</h2>
      <Steps lesson={name} steps={STEPS} current={step} onSelect={setStep} />
      <Panel>
        <div className={css.stack}>
          <p>
            Glass {style.glass}%, using {usedGlass}%. Lowest contrast {lowestContrast(style, usedGlass).toFixed(2)}.
          </p>
          <p className={css.text.soft}>Secondary text</p>
          <p className={css.text.ok}>✓ Passed</p>
          <p className={css.text.bad}>✗ Failed</p>
          {/* It scrolls on narrow screens, so the keyboard has to reach it. */}
          <pre className={css.code} tabIndex={0}>
            <span className={css.text.comment}>{'// halve the list\n'}</span>
            <span className={css.text.keyword}>const</span> middle: <span className={css.text.type}>number</span> ={' '}
            <span className={css.text.number}>42</span>;{'\n'}
            <span className={css.text.keyword}>const</span> name = <span className={css.text.string}>{"'Genny'"}</span>;
          </pre>
          <div className={css.options}>
            <OptionButton result={chosen ? 'right' : undefined} onClick={() => setChosen(true)}>
              O(log n)
            </OptionButton>
            <OptionButton result={chosen ? 'wrong' : undefined} onClick={() => setChosen(true)}>
              O(n)
            </OptionButton>
            <OptionButton>{LONG}</OptionButton>
          </div>
          <Note>Each check drops half of what is left.</Note>
          <div className={css.row}>
            <Button kind="main" icon="play" onClick={() => setOpen(true)}>
              Open the dialog
            </Button>
            <Button onClick={() => setChosen(false)}>Reset</Button>
            <Button disabled>Switched off</Button>
          </div>
        </div>
      </Panel>
      <Dialog open={open} onClose={() => setOpen(false)} title={name}>
        <p>Press Escape or the button to close it.</p>
      </Dialog>
    </section>
  );
}

/** Lessons hold long code names. They must break onto a new line, not make a phone page scroll sideways. */
function LongWords() {
  const [open, setOpen] = useState(false);
  return (
    <section aria-label={LONG} className={css.stack}>
      <h2 className={onSea}>{LONG}</h2>
      <Steps lesson="Long words" steps={[{ id: LONG, label: LONG, done: true }]} current={LONG} onSelect={() => undefined} />
      <Panel>
        <div className={css.stack}>
          <p>{LONG}</p>
          <Note>{LONG}</Note>
          <div className={css.row}>
            <Button onClick={() => setOpen(true)}>Open the dialog {LONG}</Button>
          </div>
        </div>
      </Panel>
      <Dialog open={open} onClose={() => setOpen(false)} title={LONG}>
        <p>{LONG}</p>
      </Dialog>
    </section>
  );
}
