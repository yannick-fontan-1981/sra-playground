import {createResourceChainReading} from '../src/sic/resource-chain-reading.ts';
import {createEvidenceScopeReading} from '../src/sic/evidence-scope-reading.ts';
import {createDecisionLinkReading} from '../src/sic/decision-link-reading.ts';

export function createReaders(){
  return [createResourceChainReading(),createEvidenceScopeReading(),createDecisionLinkReading()];
}
