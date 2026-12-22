import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/ui/global.css';
import { fredoka, jetbrainsMono } from '@/ui/fonts/fonts';
import { messages } from '../../messages/en';

export const metadata: Metadata = {
  title: messages.site.name,
  description: messages.site.description,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${fredoka.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
