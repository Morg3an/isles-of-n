import type { Island } from '../types';
import { lighthousePoint } from './lighthouse-point/island';

/** Everything, drafts included. Pages read `content/published.ts` instead. */
export const allIslands: readonly Island[] = [lighthousePoint];
