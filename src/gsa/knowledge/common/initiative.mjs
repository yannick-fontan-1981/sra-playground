// A bounded admission decision on a project K has already computed.
// Disclose neither the proposed commands nor the identity of any actor.
// This is a claim about the projected cast, not about hidden participants.
import {openingWindow,responsibility} from './commitment-window.mjs';

export function conditions(project){
  const prior=responsibility(openingWindow(project),'guarded');
  const {agents,threats,mirrors}=project?.ending??{};
  const measured=[agents,threats,mirrors].every(Array.isArray);
  const independent=measured?agents.length===1&&!threats.length&&!mirrors.length:null;
  const immediate=prior.window.readings?.includes(1)??false;
  return {window:prior.window,reason:prior.reason,contingent:prior.defer,independent,immediate};
}

export function allocate(e,rule){
  if(!['joint','independent','immediate','guarded','late'].includes(rule))
    throw new TypeError('Unknown assignment policy');
  const take=rule==='late'||rule==='joint'&&e.independent===true&&e.immediate||
    rule==='immediate'&&e.immediate||rule==='independent'&&e.independent===true;
  return {...e,defer:e.contingent&&!take};
}
