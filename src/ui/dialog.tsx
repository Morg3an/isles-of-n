'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';
import { messages } from '../../messages/en';
import { Icon } from './icons/icon';
import * as css from './kit.css';

/** The browser's own dialog: it keeps focus inside, closes on Escape and gives focus back. */
export function Dialog({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog ref={ref} className={css.dialog} aria-labelledby={titleId} onClose={onClose}>
      <div className={css.dialogHead}>
        <h2 id={titleId}>{title}</h2>
        <button type="button" className={css.iconButton} aria-label={messages.dialog.close} onClick={() => ref.current?.close()}>
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
