'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { watchCode } from '@/detect/watch';
import { DEFAULT_LOOK } from '@/domain/style';
import { Genny, tellGenny } from '@/features/genny';
import { useSave } from '@/features/save';
import { cancelRun, runTests } from '@/runner/host';
import { Button, Panel } from '@/ui/kit';
import { Shell } from '@/ui/shell';
import { onSea } from '@/ui/world.css';
import * as css from '../styles/page.css';

const SAMPLE = `function double(n: number): number {
  if (n === 2) while (true) {}
  console.log('doubling', n);
  return n * 2;
}`;

export function Workbench() {
  // Text typed before React is ready would be lost.
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [code, setCode] = useState(SAMPLE);
  const [lines, setLines] = useState<readonly string[]>([]);
  const { drafts } = useSave().save;
  const watch = useRef<ReturnType<typeof watchCode>>(undefined);

  useEffect(() => {
    const started = watchCode((name) => tellGenny(`detect:${name}`));
    watch.current = started;
    return started.stop;
  }, []);

  function edit(text: string) {
    setCode(text);
    watch.current?.changed(text);
  }

  async function run() {
    setLines(['running']);
    const add = (value: unknown) => setLines((before) => [...before, JSON.stringify(value)]);
    add(await runTests(code, 'double', [[1], [2], [3]], (index, result) => add({ index, ...result })));
  }

  return (
    <Shell look={DEFAULT_LOOK}>
      <div className={css.stack}>
        <h1 className={onSea}>Code runner</h1>
        <Panel>
          <label className={css.stack}>
            Code
            <textarea rows={8} cols={36} value={code} disabled={!ready} onChange={(event) => edit(event.target.value)} spellCheck={false} style={{ width: '100%', marginBottom: 12 }} />
          </label>
          <div className={css.row}>
            <Button onClick={() => void run()}>Run double(1), double(2), double(3)</Button>
            <Button onClick={cancelRun}>Cancel</Button>
          </div>
          <div role="log">
            {lines.map((line, i) => (
              <p key={i} style={{ overflowWrap: 'anywhere' }}>{line}</p>
            ))}
          </div>
        </Panel>
        {/* Imported drafts are untrusted, so a test checks that they stay text. */}
        <Panel>
          <h2>Saved drafts</h2>
          {Object.entries(drafts).map(([id, draft]) => (
            <pre key={id}>{draft}</pre>
          ))}
        </Panel>
      </div>
      <Genny setting="on" />
    </Shell>
  );
}
