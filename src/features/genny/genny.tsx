'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { GENNY_SETTINGS } from '@/domain/style';
import { Button } from '@/ui/kit';
import { panelThemes } from '@/ui/tokens.css';
import { messages } from '../../../messages/en';
import { createBrain, type Brain, type GennyEvent, type View } from './brain';
import { GennyFace } from './face';
import * as css from './genny.css';
import { createStage } from './places';

// There is one Genny per page, so any feature can reach her without a provider. Without her, these do nothing.
let brain: Brain | undefined;
let pageHint: string | undefined;

/** Tells Genny something happened. `count` fills in lines such as "2 still red". */
export const tellGenny = (event: GennyEvent, count?: number) => brain?.react(event, count);

/** Puts a hint in Genny's menu while this is on the page, and returns a way to make her say it, even while she sulks. */
export function useGennyHint(hint: string) {
  useEffect(() => {
    pageHint = hint;
    return () => {
      // Another part of the page may have set its own since.
      if (pageHint === hint) pageHint = undefined;
    };
  }, [hint]);
  return () => brain?.hint(hint);
}

/** Put one on the page, last inside the `World`. Everything has to work without her. */
export function Genny({ setting }: { setting: (typeof GENNY_SETTINGS)[number] }) {
  return setting === 'off' ? null : <Body calm={setting === 'calm'} />;
}

function Body({ calm }: { calm: boolean }) {
  const [view, setView] = useState<View>({ mood: 'happy', pose: 'hidden', text: '', menu: false });
  const own = useRef<HTMLDivElement>(null);
  const genny = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const stage = useRef<ReturnType<typeof createStage>>(undefined);

  useEffect(() => {
    const [root, body, speech] = [own.current, genny.current, bubble.current];
    if (!root || !body || !speech) return;
    const place = createStage(root, body, speech);
    const mind = createBrain({ show: setView, move: place.move, mayRoam: () => !root.querySelector(':focus-visible') });
    stage.current = place;
    brain = mind;

    const listening = new AbortController();
    const { signal } = listening;
    for (const event of ['focusin', 'scrollend', 'resize']) addEventListener(event, place.check, { signal });
    addEventListener(
      'keydown',
      ({ key }) => {
        if (key !== 'Escape' || !mind.menuOpen()) return;
        if (root.contains(document.activeElement)) button.current?.focus({ preventScroll: true });
        mind.hush();
      },
      { signal },
    );
    // An open menu makes her ignore events, so it must not stay behind when the player goes elsewhere.
    for (const event of ['pointerdown', 'focusin']) {
      addEventListener(event, ({ target }) => mind.menuOpen() && !(target instanceof Node && root.contains(target)) && mind.hush(), { signal });
    }
    addEventListener(
      'pointermove',
      ({ clientX, clientY }) => {
        // Her eyes follow the pointer.
        const box = body.getBoundingClientRect();
        const [x, y] = [clientX - (box.left + box.right) / 2, clientY - (box.top + box.bottom) / 2];
        const far = Math.max(40, Math.hypot(x, y));
        body.style.setProperty('--look-x', `${(x / far) * 3.4}px`);
        body.style.setProperty('--look-y', `${(y / far) * 3.4}px`);
      },
      { signal },
    );

    // Panels can move or be redrawn at any time, and no event tells us.
    let frame = requestAnimationFrame(function follow() {
      place.draw();
      frame = requestAnimationFrame(follow);
    });
    const checking = setInterval(place.check, 500);
    place.move('another');
    mind.start();

    return () => {
      listening.abort();
      cancelAnimationFrame(frame);
      clearInterval(checking);
      mind.stop();
      brain = undefined;
    };
  }, []);

  useLayoutEffect(() => stage.current?.placeBubble(), [view.text, view.menu]);

  /** The menu goes away, so the keyboard needs somewhere to be. */
  const choose = (action: () => void) => () => {
    button.current?.focus({ preventScroll: true });
    action();
  };

  return (
    // Focusable, so a click between her buttons does not count as leaving her menu.
    <div ref={own} tabIndex={-1} data-calm={calm || undefined}>
      <div ref={genny} className={css.genny} data-pose={view.pose} data-away>
        <button ref={button} type="button" className={css.button} aria-label={messages.genny.button} aria-expanded={view.menu} onClick={() => brain?.poke()}>
          <span className={css.edge}>
            <span className={css.art}>
              <GennyFace mood={view.mood} />
            </span>
          </span>
        </button>
      </div>
      <div ref={bubble} className={`${panelThemes.light} ${css.bubble}`} data-empty={!view.text || undefined}>
        <span role="status">{view.text}</span>
        {view.menu && (
          <>
            <Button onClick={choose(() => brain?.hint(pageHint ?? messages.genny.noHint))}>{messages.genny.askHint}</Button>
            <Button onClick={choose(() => brain?.hide())}>{messages.genny.hide}</Button>
          </>
        )}
      </div>
    </div>
  );
}
