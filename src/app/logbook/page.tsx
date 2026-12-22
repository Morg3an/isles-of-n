import { GameShell, SavePanel } from '@/features/save';
import { onSea } from '@/ui/world.css';
import { allIslands } from '../../../content/en/islands';
import { messages } from '../../../messages/en';

// Drafts too: a lesson can go back to draft for a while, and its progress must survive an import. Only the ids reach the browser.
const stepIds = allIslands.flatMap((island) => island.lessons.flatMap((lesson) => lesson.steps.map((step) => `${island.id}/${lesson.id}/${step.id}`)));

export default function LogbookPage() {
  return (
    <GameShell>
      <h1 className={onSea}>{messages.shell.logbook}</h1>
      <SavePanel stepIds={stepIds} />
    </GameShell>
  );
}
