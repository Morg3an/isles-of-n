import { notFound } from 'next/navigation';
import { Workbench } from './workbench';

/** Runs code by hand, until the coding step in task 011. Development only, so its text is not in messages/en.ts. */
export default function RunnerPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <Workbench />;
}
