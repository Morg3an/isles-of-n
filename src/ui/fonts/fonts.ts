import localFont from 'next/font/local';

// Latin letters only, from the @fontsource-variable packages, version 5.3.1.
export const fredoka = localFont({ src: './fredoka.woff2', weight: '300 700', variable: '--font-text' });

export const jetbrainsMono = localFont({
  src: './jetbrains-mono.woff2',
  weight: '100 800',
  variable: '--font-code',
  fallback: ['ui-monospace', 'monospace'],
  // Only pages with code need it, so it should not compete with the first paint.
  preload: false,
});
