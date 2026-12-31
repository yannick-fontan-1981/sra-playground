// Autonomous entry. No host nomination, schedule or choice provider.
import {decisionCycle} from './decision-cycle.mjs';
import {construct} from './alternatives.mjs';

export function createCommon(settings={}){
  return decisionCycle(settings,(needs,context)=>construct(needs,context));
}
