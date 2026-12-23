import type { ComponentProps, ReactNode, Ref } from 'react';
import { messages } from '../../messages/en';
import { Icon, type IconName } from './icons/icon';
import * as css from './kit.css';

/** A glass panel. `ref` is there for `usePerch`. */
export function Panel({ ref, children }: { ref?: Ref<HTMLDivElement>; children: ReactNode }) {
  return <div ref={ref} className={css.panel}>{children}</div>;
}

type NativeButton = Omit<ComponentProps<'button'>, 'className' | 'style' | 'type'>;

/** Belongs on a panel. Use one `main` button per panel at most. */
export function Button({ kind = 'quiet', icon, children, ...rest }: NativeButton & { kind?: keyof typeof css.button; icon?: IconName }) {
  return (
    <button type="button" className={css.button[kind]} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}

/** A button with only a picture, so it needs a `label`. */
export function IconButton({ icon, label, ...rest }: Omit<NativeButton, 'children'> & { icon: IconName; label: string }) {
  return (
    <button type="button" className={css.iconButton} aria-label={label} {...rest}>
      <Icon name={icon} />
    </button>
  );
}

/** Right or wrong, as an icon, a word and a colour. */
export function Result({ result, children = messages.option[result] }: { result: 'right' | 'wrong'; children?: ReactNode }) {
  return (
    <span className={css.result[result]}>
      <Icon name={result} />
      {children}
    </span>
  );
}

/** One answer to a question. `result` appears once the player has chosen. */
export function OptionButton({ result, children, ...rest }: NativeButton & { result?: 'right' | 'wrong' }) {
  return (
    <button type="button" className={css.option} {...rest}>
      {children}
      {result && <Result result={result} />}
    </button>
  );
}

/** A short explanation inside a panel. */
export function Note({ children }: { children: ReactNode }) {
  return <div className={css.note}>{children}</div>;
}

interface StepsProps<Id extends string> {
  lesson: string;
  steps: readonly { id: Id; label: string; done: boolean }[];
  current: Id;
  onSelect: (id: Id) => void;
}

/** Where the player is in a lesson. Every step can be opened. */
export function Steps<Id extends string>({ lesson, steps, current, onSelect }: StepsProps<Id>) {
  return (
    <nav aria-label={messages.steps.label(lesson)}>
      <ol className={css.steps}>
        {steps.map(({ id, label, done }) => (
          <li key={id} className={css.stepItem}>
            <button
              type="button"
              className={css.step}
              aria-current={id === current ? 'step' : undefined}
              aria-label={done ? messages.steps.done(label) : undefined}
              onClick={() => onSelect(id)}
            >
              {done && <Icon name="right" />}
              {label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
