// Outside the library of predicted readings, preserve the question.
// Only the tested input is observed. No other truth is supplied.
import {common,firstBit,popular} from './continuation-conflicts.mjs';
import {allowed} from './imagined-permissions.mjs';
import {possibleNeeds} from './next-requirements.mjs';
import {convention} from './relation-signatures.mjs';
import {encoded} from './collections.mjs';

export function readings(formula,initial,value){
  if(value==null)return;
  const changes=possibleNeeds(convention(formula).output,initial,value);
  return {value:encoded(value),facts:new Map(changes.map(p=>[p.direction+'/'+p.test,2]))};
}
export function evaluateReadings(expected,observed,intent){
  const permission=q=>allowed(q.facts,intent)!==1;
  const yes=permission(observed);
  const compare=t=>{
    let changes=0;
    for(const k of t.facts.keys())if(!observed.facts.has(k))changes++;
    for(const k of observed.facts.keys())if(!t.facts.has(k))changes++;
    return changes;
  };
  const all=expected.map((q,i)=>({i,fits:q.value===observed.value,agrees:permission(q)===yes,distance:compare(q)}));
  return all;
}
export function reviseAtTest(masks,expected,observed,intent){
  if(!observed)return;
  if(masks.length!==expected.length||!expected.length)throw Error('Missing prediction');
  const all=evaluateReadings(expected,observed,intent);
  const compatible=all.filter(t=>t.fits),partial=all.filter(t=>t.agrees);
  const keep=compatible.length?compatible:partial.length?partial:all;
  const actions=q=>q.map(t=>masks[t.i]);
  const near=q=>{
    const d=Math.min(...q.map(t=>t.distance));
    return q.filter(t=>t.distance===d);
  };
  const prior=popular(masks);
  const shared=compatible.length?firstBit(common(actions(compatible))):0;
  return {unknown:!compatible.length,changedPermission:!partial.length,
    prior,shared,backed:shared||prior,
    vote:compatible.length?popular(actions(compatible)):prior,
    permission:popular(actions(keep)),similar:popular(actions(near(compatible.length?compatible:all))),
    combined:popular(actions(near(keep)))};
}
