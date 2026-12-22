import type { ReactNode } from 'react';
import { guardStyle, needsOutline } from '../domain/contrast';
import { GENNY_PALETTES, type Look } from '../domain/style';
import { playerVars } from './player-style';
import { panelThemes } from './tokens.css';
import { world } from './world.css';

/** Applies a player's look to everything inside it. */
export function World({ look, className = '', children }: { look: Look; className?: string; children: ReactNode }) {
  const style = guardStyle(look.style);
  return (
    <div
      className={`${panelThemes[style.panels]} ${world} ${className}`}
      style={{ ...playerVars(style, GENNY_PALETTES[look.genny]), colorScheme: style.panels }}
      data-hover={look.hover}
      data-calm={look.calm || undefined}
      data-genny-outline={needsOutline(style, GENNY_PALETTES[look.genny]) || undefined}
      data-strip={style.heading === 'strip' || undefined}
    >
      {children}
    </div>
  );
}
