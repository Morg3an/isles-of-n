import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { HighlightStyle, indentOnInput, LRLanguage, syntaxHighlighting } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import { parser } from '@lezer/javascript';
import * as css from './lesson.css';

// Everything here loads only when a coding step opens. Import it with `import()`.

const language = LRLanguage.define({
  parser: parser.configure({ dialect: 'ts' }),
  // A closing bracket moves back under the line that opened it.
  languageData: { indentOnInput: /^\s*[})\]]$/ },
});

const colours = HighlightStyle.define([
  { tag: [tags.keyword, tags.bool, tags.null], class: css.syntax.keyword },
  { tag: tags.typeName, class: css.syntax.type },
  { tag: tags.number, class: css.syntax.number },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], class: css.syntax.string },
  { tag: tags.comment, class: css.syntax.comment },
]);

interface Options {
  parent: HTMLElement;
  code: string;
  /** Characters. A change that goes over this is refused, and `onFull` is called. */
  longest: number;
  label: string;
  /** The id of the text that says how to leave the editor. */
  describedBy: string;
  onChange: (code: string) => void;
  onFull: () => void;
}

export function createEditor({ parent, code, longest, label, describedBy, onChange, onFull }: Options) {
  const view: EditorView = new EditorView({
    parent,
    doc: code,
    extensions: [
      language,
      syntaxHighlighting(colours),
      history(),
      indentOnInput(),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({ 'aria-label': label, 'aria-describedby': describedBy }),
      // The bars at the top and bottom of the page, as in global.css.ts.
      EditorView.scrollMargins.of(() => ({ top: 88, bottom: 88 })),
      EditorState.changeFilter.of(({ newDoc, startState }) => {
        const fits = newDoc.length <= longest || newDoc.length < startState.doc.length;
        if (!fits) onFull();
        return fits;
      }),
      EditorView.updateListener.of((update) => {
        if (!update.docChanged) return;
        view.setTabFocusMode(false);
        onChange(update.state.doc.toString());
      }),
      EditorView.domEventHandlers({ blur: () => view.setTabFocusMode(false) }),
      keymap.of([
        // CodeMirror gives two seconds for the Tab after an Escape. Not everyone is that fast, so wait until they type.
        { key: 'Escape', run: () => (view.setTabFocusMode(true), false) },
        indentWithTab,
        ...historyKeymap,
        ...defaultKeymap,
      ]),
    ],
  });

  return {
    /** For a change from outside, such as a reset. The player can undo it. */
    show(next: string) {
      const { doc } = view.state;
      if (next !== doc.toString()) view.dispatch({ changes: { from: 0, to: doc.length, insert: next } });
    },
    destroy: () => view.destroy(),
  };
}
