import { createVanillaExtractPlugin } from '@vanilla-extract/next-plugin';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';
import { pageHeaders, RUNNER_HEADERS } from './security-headers';

const withVanillaExtract = createVanillaExtractPlugin();

export default function config(phase: string): NextConfig {
  return withVanillaExtract({
    // Otherwise `next dev` writes its own instructions into our AGENTS.md.
    agentRules: false,
    experimental: { agentUpgrade: false },
    headers: async () => [
      // Every page but /runner: two policies on one page would both apply.
      { source: '/:path((?!runner$).*)', headers: pageHeaders(phase === PHASE_DEVELOPMENT_SERVER) },
      { source: '/runner', headers: RUNNER_HEADERS },
    ],
  });
}
