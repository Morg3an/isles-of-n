import { NEEDS } from '@/domain/progress';
import { MapScreen } from '@/features/map';
import { GameShell } from '@/features/save';
import { onSea } from '@/ui/world.css';
import { islands } from '../../../content/published';
import { messages } from '../../../messages/en';

// In development, anything with a lesson is open, so a draft can be played before the islands it needs exist.
const alwaysOpen = process.env.NODE_ENV !== 'production';

// Only what the map shows: the lessons themselves would make the page many times bigger.
const map = islands.map(({ id, name, lessons }) => ({
  id,
  name,
  needs: alwaysOpen && lessons.length > 0 ? [] : (NEEDS[id] ?? []),
  lessons: lessons.map(({ id: lessonId, title, minutes, review, steps }) => ({
    id: lessonId,
    title,
    minutes,
    draft: review.status === 'draft',
    steps: steps.map((step) => step.id),
  })),
}));

export default function MapPage() {
  return (
    <GameShell>
      <h1 className={onSea}>{messages.shell.map}</h1>
      <MapScreen islands={map} />
    </GameShell>
  );
}
