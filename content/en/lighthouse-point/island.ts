import type { Island } from '../../types';
import { firstMatch } from './first-match.lesson';
import { halving } from './halving.lesson';
import { sample } from './sample.lesson';

export const lighthousePoint: Island = { id: 'lighthouse-point', name: 'Lighthouse Point', lessons: [halving, firstMatch, sample], links: [] };
