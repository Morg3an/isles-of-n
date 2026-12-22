import { GameShell, SavePanel } from '@/features/save';
import { onSea } from '@/ui/world.css';
import { islands } from '../../../content/published';
import { messages } from '../../../messages/en';

const stepIds = islands.flatMap((island) => island.lessons.flatMap((lesson) => lesson.steps.map((step) => `${island.id}/${lesson.id}/${step.id}`)));

export default function LogbookPage() {
  return (
    <GameShell>
      <h1 className={onSea}>{messages.shell.logbook}</h1>
      <SavePanel stepIds={stepIds} />
    </GameShell>
  );
}
