'use client';

import type { ReactNode } from 'react';
import { Panel } from '@/ui/kit';
import { Shell } from '@/ui/shell';
import { messages } from '../../../messages/en';
import * as css from './save.css';
import { useSave } from './store';

/** The `Shell`, with the look the player saved, and a warning when progress is damaged or cannot be kept. */
export function GameShell({ children }: { children: ReactNode }) {
  const { save, kept, damaged } = useSave();
  return (
    <Shell look={save.settings.look}>
      <div role="status" className={css.notice}>
        {damaged && <Panel>{messages.save.damaged}</Panel>}
        {!kept && <Panel>{messages.save.notKept}</Panel>}
      </div>
      <div className={css.stack}>{children}</div>
    </Shell>
  );
}
