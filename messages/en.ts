// Every interface string. Text with values in it is a function, never pieces joined in a component.
export const messages = {
  site: {
    name: 'Isles of N',
    description: 'Learn data structures and algorithms in TypeScript, one island at a time.',
  },
  shell: {
    skip: 'Skip to content',
    nav: 'Main',
    map: 'Map',
    arcade: 'Arcade',
    logbook: 'Logbook',
    library: 'Library',
    style: 'Style',
  },
  option: { right: 'Right', wrong: 'Not this one' },
  steps: {
    label: (lesson: string) => `Steps in ${lesson}`,
    done: (step: string) => `${step}, done`,
  },
  dialog: { close: 'Close' },
};
