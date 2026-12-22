import { notFound } from 'next/navigation';
import { Learn } from '@/features/lesson';
import { GameShell } from '@/features/save';
import { Note } from '@/ui/kit';
import { onSea } from '@/ui/world.css';
import { islands } from '../../../../../content/published';
import { messages } from '../../../../../messages/en';

// Every lesson page is built ahead of time. Any other address is a 404, and so is a draft in production.
export const dynamicParams = false;

export const generateStaticParams = () => islands.flatMap(({ id, lessons }) => lessons.map((lesson) => ({ id, lesson: lesson.id })));

export default async function LessonPage({ params }: { params: Promise<{ id: string; lesson: string }> }) {
  const { id, lesson: lessonId } = await params;
  const lesson = islands.find((island) => island.id === id)?.lessons.find((one) => one.id === lessonId);
  if (!lesson) notFound();
  return (
    <GameShell>
      <h1 className={onSea}>{lesson.title}</h1>
      {lesson.review.status === 'draft' && <Note>{messages.lesson.draft}</Note>}
      {/* Task 010 adds the other kinds. */}
      {lesson.steps.map((step) => step.kind === 'learn' && <Learn key={step.id} id={`${id}/${lessonId}/${step.id}`} step={step} />)}
    </GameShell>
  );
}
