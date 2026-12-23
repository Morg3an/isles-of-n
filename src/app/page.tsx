import Link from 'next/link';
import { DEFAULT_LOOK } from '@/domain/style';
import { IslandArt } from '@/features/map';
import { World } from '@/ui/world';
import { messages } from '../../messages/en';
import * as css from './home.css';

export default function Home() {
  return (
    <World look={DEFAULT_LOOK} className={css.page}>
      <main className={css.main}>
        <div className={css.words}>
          <h1 className={css.title}>{messages.site.name}</h1>
          <p>{messages.site.description}</p>
          <Link href="/map" className={css.start}>
            {messages.site.start}
          </Link>
        </div>
        <IslandArt id="lighthouse-point" className={css.art} />
      </main>
    </World>
  );
}
