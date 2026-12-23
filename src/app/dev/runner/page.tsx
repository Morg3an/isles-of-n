import { notFound } from 'next/navigation';
import { Workbench } from './workbench';

/** Shows exactly what the runner sends back, for its browser tests. Development only, so its text is not in messages/en.ts. */
export default function RunnerPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <Workbench />;
}
