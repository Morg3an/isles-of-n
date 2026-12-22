import { notFound } from 'next/navigation';
import { Gallery } from './gallery';

/** Every shared part in every preset. Development only, so its text is not in messages/en.ts. */
export default function StylesPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return <Gallery />;
}
