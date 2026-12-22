import { createVanillaExtractPlugin } from '@vanilla-extract/next-plugin';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import { pageHeaders } from './security-headers';

const withVanillaExtract = createVanillaExtractPlugin();

export default function config(phase: string): NextConfig {
  return withVanillaExtract({
    // Otherwise `next dev` writes its own instructions into our AGENTS.md.
    agentRules: false,
    experimental: { agentUpgrade: false },
    headers: async () => [
      { source: '/:path*', headers: pageHeaders(phase === PHASE_DEVELOPMENT_SERVER) },
    ],
  });
}
