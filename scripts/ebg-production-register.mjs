import { productionExperiment } from '../src/sic/production-experiment.ts';
const mode = process.env.EBG_MODE ?? 'candidate';
const fallback = process.env.EBG_FALLBACK ?? 'coupled';
if (!['candidate','reference','deprived'].includes(mode) || !['coupled','withdraw-only','priority-only'].includes(fallback))
  throw Error('Unknown EBG experimental cell');
productionExperiment.mode = mode;
productionExperiment.fallback = fallback;
