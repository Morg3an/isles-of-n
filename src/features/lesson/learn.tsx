'use client';

import type { ReactNode } from 'react';
import { finishStep } from '@/domain/save';
import { updateSave } from '@/features/save';
import { Panel } from '@/ui/kit';
import type { Step, VisualId } from '../../../content/types';
import * as css from './lesson.css';
import { Player } from './player';
import { binarySearch } from './visuals/binary-search';

const PLAYERS: Record<VisualId, (onEnd: () => void) => ReactNode> = {
  'binary-search': (onEnd) => <Player visual={binarySearch} onEnd={onEnd} />,
};

/** `id` is the step's place in a save, such as "lighthouse-point/halving/learn". */
export function Learn({ id, step }: { id: string; step: Extract<Step, { kind: 'learn' }> }) {
  return (
    <div className={css.stack}>
      <Panel>{step.intro}</Panel>
      {PLAYERS[step.visual](() => updateSave((save) => finishStep(save, id, new Date())))}
    </div>
  );
}
