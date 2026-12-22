import { notFound } from 'next/navigation';
import { guardStyle, lowestContrast } from '@/domain/contrast';
import { GENNY_PALETTES, PRESETS } from '@/domain/style';
import { playerVars } from '@/ui/player-style';
import { panelThemes } from '@/ui/tokens.css';
import * as css from './page.css';

/** Every preset with panel text and code. Development only, so its text is not in messages/en.ts. */
export default function StylesPage() {
  if (process.env.NODE_ENV === 'production') notFound();
  return (
    <main>
      {Object.entries(PRESETS).map(([name, preset]) => {
        const style = guardStyle(preset);
        return (
          <section key={name} className={`${panelThemes[style.panels]} ${css.sea}`} style={playerVars(style, GENNY_PALETTES.Compiler)}>
            <h2 className={css.heading}>{name}</h2>
            <div className={css.panel}>
              <p>
                Glass {style.glass}%, using {style.usedGlass}%. Lowest contrast {lowestContrast(style, style.usedGlass).toFixed(2)}.
              </p>
              <p className={css.text.soft}>Secondary text</p>
              <p className={css.text.ok}>✓ Passed</p>
              <p className={css.text.bad}>✗ Failed</p>
              <pre className={css.code}>
                <span className={css.text.comment}>{'// halve the list\n'}</span>
                <span className={css.text.keyword}>const</span> middle: <span className={css.text.type}>number</span> ={' '}
                <span className={css.text.number}>42</span>;{'\n'}
                <span className={css.text.keyword}>const</span> name = <span className={css.text.string}>{"'Genny'"}</span>;
              </pre>
              <p>
                <span className={css.button}>Main button</span>
              </p>
            </div>
          </section>
        );
      })}
    </main>
  );
}
