// Qualification happens after the public comparison. Exposure information
// belongs to the examiner alone. Neither scores nor enrollment are changed.
import {read,evidence} from './harness.mjs';
import assert from 'node:assert/strict';

export function auditAdditions(baseline,opened=[read(evidence+'U423d-comparison.json').code]){
  const exclude=new Set(opened);
  const direct=baseline.incumbent??baseline;
  const additions=direct.additions;
  assert(Array.isArray(additions)&&new Set(additions).size===additions.length);
  const diagnostic=additions.filter(x=>exclude.has(x));
  const eligible=additions.filter(x=>!exclude.has(x));
  const accepted=baseline.accepted===true&&direct.accepted===true&&direct.losses===0;
  return {scope:'New completed trajectories relative to the incumbent, excluding deliberate development disclosures since U423. The historical panel is not an independent test set.',
    against:direct.key??'U340z',diagnostic,eligible,accepted,retained:accepted?eligible.length:0};
}
