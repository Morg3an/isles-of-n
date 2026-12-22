'use client';

import { notFound } from 'next/navigation';
import { Player, type Visual } from '@/features/lesson';
import { GameShell } from '@/features/save';
import { Button } from '@/ui/kit';

/** The smallest visual there can be. It proves that the player knows nothing about searching. */
const COUNTDOWN: Visual<number, number> = {
  start: 2,
  code: 'while (n > 0) {\n  n--;\n}',
  trace: (from) => Array.from({ length: from + 1 }, (_, i) => from - i),
  line: (_, n) => (n > 0 ? 1 : 2),
  describe: (_, n) => `n is ${n}.`,
  cost: (from) => `It took ${from} steps.`,
  Picture: ({ state, choose }) => <Button onClick={() => choose(3)}>{state}, start from 3</Button>,
};

/** Development only, so its text is not in messages/en.ts. */
export default function PlayerPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <GameShell>
      <Player visual={COUNTDOWN} />
    </GameShell>
  );
}
