import { messages } from '../../../messages/en';
import * as css from './lesson.css';

/** Code to read. `line` is the one to highlight, counting from 0. */
export function Code({ code, line }: { code: string; line?: number }) {
  return (
    // It can scroll sideways, so the keyboard has to reach it.
    <pre className={css.code} tabIndex={0} aria-label={messages.player.code} role="region">
      {code.split('\n').map((text, i) => (
        <span key={i} className={css.line} aria-current={i === line || undefined}>{text}</span>
      ))}
    </pre>
  );
}
