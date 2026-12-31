// Separate entry for the O control. Unavailable to the detached K graph.
import {decisionCycle} from './decision-cycle.mjs';
import {supply,captureOutputs} from './legacy-schedules.mjs';
import {inspectSchedules} from './inspect-schedules.mjs';
export function createSupplied({single=false,permute=false,paired=true,connect=true,...parameters}={}){
  if(![single,permute,paired,connect].every(t=>typeof t==='boolean')||single&&paired)throw Error('Unknown schedule source');
  return decisionCycle(parameters,(requests,context,state)=>{
    const contracts=supply(state,context,single,paired);
    const inputs=permute?contracts.toReversed().concat(contracts):contracts;
    return inspectSchedules(requests,context,inputs,connect);
  },captureOutputs);
}