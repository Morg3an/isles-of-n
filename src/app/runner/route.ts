import { RUNNER_PAGE } from '@/runner/frame';

export const dynamic = 'force-static';

// Plain HTML, not a page.tsx: the policy for /runner blocks the scripts Next.js adds. next.config.ts sets the headers.
export const GET = () => new Response(RUNNER_PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
