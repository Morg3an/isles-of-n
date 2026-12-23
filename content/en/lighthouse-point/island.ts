import type { Island } from '../../types';
import { halving } from './halving.lesson';
import { sample } from './sample.lesson';

export const lighthousePoint: Island = { id: 'lighthouse-point', name: 'Lighthouse Point', lessons: [halving, sample], links: [] };
