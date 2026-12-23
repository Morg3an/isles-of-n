'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { progress, type Island } from '@/domain/progress';
import { Genny, tellGenny, usePerch } from '@/features/genny';
import { useSave } from '@/features/save';
import { Icon } from '@/ui/icons/icon';
import { Panel, Result } from '@/ui/kit';
import { messages } from '../../../messages/en';
import { IslandArt } from './art';
import { PLACES, ROUTES, SIZE } from './chart';
import * as css from './map.css';

interface LessonInfo { id: string; title: string; minutes: number; draft: boolean; steps: readonly string[] }

const text = messages.map;
const WAVES = Array.from({ length: 26 }, (_, i) => `M${(i * 173) % 1140} ${24 + ((i * 97) % 460)}q9-7 18 0t18 0`).join('');

/** Every island as a button in a list, so the map is the same for a mouse, a keyboard and a screen reader. */
export function MapScreen({ islands: all }: { islands: readonly Island<LessonInfo>[] }) {
  const { steps, settings } = useSave().save;
  const { islands, next } = progress(all, steps);
  const [chosen, setChosen] = useState<string>();
  const sea = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLElement>(null);
  const perch = usePerch(92);

  const selected = islands.find(({ id }) => id === (chosen ?? next));
  const [x, y] = PLACES[selected?.id ?? ''] ?? [0, 0];

  useEffect(() => {
    if (sea.current) sea.current.scrollLeft = x - sea.current.clientWidth / 2;
  }, [x]);

  if (!selected) return null;
  const { id: islandId, name, open, needs, lessons } = selected;
  const missing = islands.filter((one) => needs.includes(one.id) && !one.finished).map((one) => one.name);
  const goOn = lessons.find((lesson) => !lesson.finished);

  function choose({ id, open: canPlay, lessons: { length } }: (typeof islands)[number]) {
    // The card gets its new height first, so the page scrolls far enough to show all of it.
    flushSync(() => setChosen(id));
    if (!canPlay) tellGenny('island:locked');
    // With something to play, the keyboard goes to the card, past the islands in between.
    else if (length > 0) card.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView({ block: 'nearest' });
  }

  return (
    <>
      <div ref={sea} className={css.sea}>
        <div className={css.chart}>
          <svg aria-hidden="true" viewBox={`0 0 ${SIZE.width} ${SIZE.height}`} className={css.water}>
            <path d={WAVES} strokeWidth="3" opacity=".28" />
            <path d={ROUTES.join('')} strokeWidth="4" strokeDasharray="2 13" opacity=".75" />
          </svg>
          <ul aria-label={text.islands} className={css.islands}>
            {islands.map((island) => {
              const [left, top] = PLACES[island.id] ?? [0, 0];
              const [finished, of] = [island.lessons.filter((lesson) => lesson.finished).length, island.lessons.length];
              return (
                <li key={island.id}>
                  <button
                    type="button"
                    className={css.island}
                    style={{ left, top }}
                    data-locked={!island.open || undefined}
                    aria-pressed={island === selected}
                    onClick={() => choose(island)}
                  >
                    <IslandArt id={island.id} className={css.art} />
                    <span className={css.plate}>
                      {island.name}
                      <span className={css.spoken}>{!island.open ? text.locked : of === 0 ? text.empty : text.open(finished, of)}</span>
                      {!island.open && <Icon name="locked" />}
                      {island.finished && <Icon name="right" />}
                      {island.open && of > 0 && !island.finished && <span aria-hidden="true">{text.progress(finished, of)}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <svg aria-hidden="true" viewBox="-24 -40 48 58" className={css.boat} style={{ transform: `translate(${x - 92}px, ${y - 20}px)` }}>
            <path d="M-22 0h44l-9 15h-26z" fill="#fff" />
            <path d="M2 0h20l-9 15H2z" fill="#c9dcf5" />
            <path d="M0-3V-38L20-3z" fill="#ffd84d" />
            <path d="M-4-3V-28L-17-3z" fill="#fff" />
          </svg>
        </div>
      </div>
      <section ref={card} tabIndex={-1} aria-label={name}>
        <Panel ref={perch}>
          <div className={css.stack}>
            <h2>{name}</h2>
            <p role="status" hidden={open && lessons.length > 0}>
              {!open ? text.opensAfter(missing) : lessons.length === 0 && text.noLessons}
            </p>
            {open && lessons.length > 0 && (
              <ul className={css.lessons}>
                {lessons.map((lesson) => {
                  const label = lesson.finished ? text.again : lesson.done > 0 ? text.goOn : text.start;
                  return (
                    <li key={lesson.id} className={css.lesson}>
                      <Link href={`/island/${islandId}/${lesson.id}`} className={css.go[lesson === goOn ? 'main' : 'quiet']}>
                        {label(lesson.title)}
                      </Link>
                      {lesson.finished ? <Result result="right">{text.lessonDone}</Result> : <span>{text.lesson(lesson.minutes, lesson.done, lesson.steps.length)}</span>}
                      {lesson.draft && <span>{messages.lesson.draft}</span>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </Panel>
      </section>
      <Genny setting={settings.genny} />
    </>
  );
}
