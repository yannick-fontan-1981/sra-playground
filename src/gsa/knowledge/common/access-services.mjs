// The demand names a missing effect, never a constructor or a pair.
import {port,publish,derive} from './conditional-effort.mjs';

export const request=port('remaining access','effort','projected');
const demand=port('unserved','obligation','projected');
const complement=port('reachable support','distance','projected');
const incident=port('staging location','cell','before');
const capability=port('adjustment','body','before');
const definitions=[
  ['temporary',request,[demand,complement],['final-coverage','allowed-to-release'],2,
    'order near complements without demanding all activations at once','reversible partial progress',
    'concurrent demand','require the two functions at one instant'],
  ['deficit',demand,[],['distinct-receptors','cut-deficit'],1,
    'count outstanding passages into relaxed components','agents on the receiving side',
    'alternative entrance','open a bypass'],
  ['walk',complement,[],['walk-connected'],1,
    'approach from a connected walkable region','one possible carrier',
    'intervening boundary','isolate the resting place from all participants'],
  ['indirect',complement,[incident,capability],['transmission-available'],2,
    'position the transmitting element and its input','use of the same input in two phases',
    'occluded input','introduce a closer intercept on the input ray'],
  ['conjugate',incident,[],['paired-directions','equal-distance-model','source-location'],1,
    'invert a two-leg displacement','distance in cell units on both legs',
    'unequal legs','move only the endpoint away from the bend'],
  ['approach',capability,[],['mobile-support','appropriate-handler'],1,
    'price the distance to a feasible contact','actor-relative actions',
    'wrong role','allow the input to move but immobilize the transmitter'],
  ['transient',port('reachable support','distance','during'),[],['participant-present'],1,
    'approach a temporary contact','intermediate geometry',
    'no resting support','end on the far side of the desired cell']
];

const parent=['use estimates for search order only','simulate a complete candidate',
  'check the next observation before reusing the continuation'];
function direct(f){
  if(!f['distinct-receptors']||!f['cut-deficit']||!f['final-coverage']||!f['allowed-to-release'])return [];
  if(f['walk-connected'])return ['deficit','walk','temporary'];
  if(f['transmission-available']&&f['paired-directions']&&f['equal-distance-model']&&
    f['source-location']&&f['mobile-support']&&f['appropriate-handler'])
    return ['deficit','conjugate','approach','indirect','temporary'];
  return [];
}

const contract={definitions,request,direct,parent,tag:'assess-access',
  subject:'temporary access',roles:['recipient','carrier','controller','observer'],
  invalidate:['changed geometry','lost control'],
  orderOfProof:'establish deficits and potential reach before estimating each successor',
  conversion:'one unit for a cell step, distance to contact counted separately',
  horizon:'one search on a registered surface, invalidate on contradictory receipt',
  riskOfUse:'mistaking an estimated approach for an executable action'};
export const profiles=opts=>publish(contract,opts);
export function consult(facts,cost,opts={}){
  return derive(contract,facts,cost,{direct:opts.directWindows,reverse:opts.reverseWindows,
    inherited:opts.inheritedWindows,withhold:opts.withholdWindows});
}
