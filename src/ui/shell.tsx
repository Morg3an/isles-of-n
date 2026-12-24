'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { messages } from '../../messages/en';
import type { Look } from '../domain/style';
import { Icon } from './icons/icon';
import { hoverable } from './kit.css';
import * as css from './shell.css';
import { panelThemes } from './tokens.css';
import { World } from './world';

// A page gets its link here on the day it exists.
const PLACES = ['map', 'logbook'] as const;

/** The frame around every screen: a bar on top, with the links at the bottom on phones. */
export function Shell({ look, children }: { look: Look; children: ReactNode }) {
  const path = usePathname();
  return (
    <World look={look} className={css.frame}>
      <a href="#content" className={css.skip}>
        {messages.shell.skip}
      </a>
      <header className={`${panelThemes.dark} ${css.bar}`}>
        <Link href="/" className={css.brand}>
          {messages.site.name}
        </Link>
        <nav aria-label={messages.shell.nav} className={css.nav}>
          {PLACES.map((place) => (
            <Link
              key={place}
              href={`/${place}`}
              className={`${hoverable} ${css.link}`}
              aria-current={path === `/${place}` || path.startsWith(`/${place}/`) ? 'page' : undefined}
            >
              <Icon name={place} />
              {messages.shell[place]}
            </Link>
          ))}
        </nav>
      </header>
      <main id="content" tabIndex={-1} className={css.main}>
        {children}
      </main>
    </World>
  );
}
