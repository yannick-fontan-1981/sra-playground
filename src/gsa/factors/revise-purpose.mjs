// Opportunity and assignment are separate propositions. A reading can
// revise one without changing the grounds for the other.
import {positiveChoices} from './remaining-options.mjs';
import {popular} from './continuation-conflicts.mjs';
import {evaluateReadings} from './unexpected-reading.mjs';

export function separateVotes(masks,fallback=[]){
  if(!masks.length)throw Error('No voters');
  const direct=popular(masks),positives=positiveChoices(masks);
  const supports=positives.length?positives:fallback;
  if(!supports.length)throw Error('No prior opportunity');
  const available=masks.filter(m=>m!==1).length;
  const backed=masks.filter(m=>m&supports[0]).length;
  return {yes:direct!==1,existence:available*2>=masks.length,where:supports[0],ties:supports.length,
    tied:supports,coverage:available/masks.length,weight:backed/masks.length};
}
export function separateAt(q,expected,seen){
  const {need,masks}=q;
  const before=separateVotes(masks);
  const all=evaluateReadings(expected,seen,{left:need,mode:'single'});
  const matching=all.filter(t=>t.fits),agreed=all.filter(t=>t.agrees);
  const functional=agreed.length?agreed:all;
  const permission=matching.length?matching:functional;
  const min=Math.min(...permission.map(t=>t.distance));
  const compatible=permission.filter(t=>t.distance===min);
  const read=a=>separateVotes(a.map(t=>masks[t.i]),before.tied);
  const states={before,permission:read(permission),pure:read(functional),residual:read(compatible)};
  const gates={always:true,never:false,same:seen.facts.has(need)};
  for(const [k,v]of Object.entries(states)){
    gates[k]=v.yes;
    gates[k+'Existence']=v.existence;
    gates[k+'Support']=v.weight>=.5;
  }
  return {gates,states,unknown:!matching.length};
}
export function separateDecision({gates,states},gate='permission',mapping='before'){
  if(!Object.hasOwn(gates,gate)||!Object.hasOwn(states,mapping))throw Error('Unknown revision');
  return gates[gate]?states[mapping].where:1;
}
