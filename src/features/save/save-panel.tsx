'use client';

import { useRef, useState } from 'react';
import type { SaveV1 } from '@/domain/save';
import { Dialog } from '@/ui/dialog';
import { Button, Panel } from '@/ui/kit';
import { messages } from '../../../messages/en';
import * as css from './save.css';
import { openFile, replaceSave, useSave } from './store';

function download(save: SaveV1) {
  const link = document.createElement('a');
  // Not indented: that could take a big save over the limit for opening it again.
  const text = JSON.stringify({ ...save, updatedAt: new Date().toISOString() });
  link.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  link.download = 'isles-of-n-save.json';
  link.click();
  // Not at once: some browsers start the download a moment later.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

const summary = ({ steps, drafts, daysPlayed }: SaveV1) =>
  messages.save.summary(Object.keys(steps).length, Object.keys(drafts).length, daysPlayed.length);

/** `stepIds` are all the steps there are. The page passes them, since a client component must not import content. */
export function SavePanel({ stepIds }: { stepIds: readonly string[] }) {
  const { save } = useSave();
  const [next, setNext] = useState<SaveV1>();
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState('');
  const picker = useRef<HTMLInputElement>(null);

  async function pick(file: File) {
    setMessage('');
    const found = await openFile(file, stepIds);
    if (typeof found === 'string') return setMessage(messages.save[found]);
    setNext(found);
    setAsking(true);
  }

  function replace() {
    if (next) setMessage(replaceSave(next) ? messages.save.replaced : messages.save.failed);
    setAsking(false);
  }

  return (
    <Panel>
      <div className={css.stack}>
        <h2>{messages.save.title}</h2>
        <p>{summary(save)}</p>
        <p>{messages.save.where}</p>
        <div className={css.row}>
          <Button onClick={() => download(save)}>{messages.save.export}</Button>
          <Button onClick={() => picker.current?.click()}>{messages.save.import}</Button>
          <input
            ref={picker}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={({ target }) => {
              const file = target.files?.[0];
              if (file) void pick(file);
              // Otherwise picking the same file again would do nothing.
              target.value = '';
            }}
          />
        </div>
        <p role="status">{message}</p>
      </div>
      <Dialog open={asking} onClose={() => setAsking(false)} title={messages.save.ask}>
        <div className={css.stack}>
          <p>{messages.save.now(summary(save))}</p>
          <p>{next && messages.save.file(summary(next), new Date(next.updatedAt))}</p>
          <p>{messages.save.warning}</p>
          <div className={css.row}>
            <Button kind="main" onClick={replace}>{messages.save.replace}</Button>
            <Button onClick={() => setAsking(false)}>{messages.save.keep}</Button>
          </div>
        </div>
      </Dialog>
    </Panel>
  );
}
