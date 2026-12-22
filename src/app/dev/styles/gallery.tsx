'use client';

import { useState } from 'react';
import { guardStyle, lowestContrast } from '@/domain/contrast';
import { DEFAULT_LOOK, HOVERS, PRESETS, type Look, type PlayerStyle } from '@/domain/style';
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

export function Gallery() {
  const [hover, setHover] = useState<Look['hover']>('lift');
  const [calm, setCalm] = useState(false);
  const look = (style: PlayerStyle): Look => ({ style, genny: 'Compiler', hover, calm });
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
          </div>
        </Panel>
        {Object.entries(LOOKS).map(([name, style]) => (
          <World key={name} look={look(style)} className={css.preset}>
            <Parts name={name} style={style} />
          </World>
        ))}
        <LongWords />
      </div>
    </Shell>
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
