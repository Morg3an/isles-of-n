import { DEFAULT_LOOK } from '@/domain/style';
import { frame, main } from '@/ui/shell.css';
import { World } from '@/ui/world';
import { messages } from '../../messages/en';

export default function Home() {
  return (
    <World look={DEFAULT_LOOK} className={frame}>
      <main className={main}>
        <h1>{messages.site.name}</h1>
      </main>
    </World>
  );
}
