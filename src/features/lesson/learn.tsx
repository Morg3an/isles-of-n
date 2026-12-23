import type { ReactNode } from 'react';
import { Panel } from '@/ui/kit';
import type { VisualId } from '../../../content/types';
import type { StepProps } from './lesson-screen';
import * as css from './lesson.css';
import { Player } from './player';
import { binarySearch, firstMatch } from './visuals/binary-search';

export const PLAYERS: Record<VisualId, (onEnd?: () => void) => ReactNode> = {
  'binary-search': (onEnd) => <Player visual={binarySearch} onEnd={onEnd} />,
  'first-match': (onEnd) => <Player visual={firstMatch} onEnd={onEnd} />,
};

export function Learn({ step, onDone }: StepProps<'learn'>) {
  return (
    <div className={css.stack}>
      <Panel>{step.intro}</Panel>
      {PLAYERS[step.visual](onDone)}
    </div>
  );
}
