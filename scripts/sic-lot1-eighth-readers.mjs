import {createReaders as planReaders} from './sic-lot1-eighth-plan.mjs';
import {createChoiceEvidenceReading} from './sic-lot1-eighth-choice.mjs';
import {createImpactReading} from '../src/sic/impact-reading.ts';
export function createReaders(){
  return [createImpactReading(),...planReaders(),createChoiceEvidenceReading()];
}
