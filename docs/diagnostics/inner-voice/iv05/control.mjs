// No human text, game identity, board coordinate or move index in either decision.
// A contract is made by a family at selection. Only the return sets its witnesses.
import {review} from '../iv03/common.mjs';

export function revise(input) {
  const {verdicts,missing,propose}=review(input);
  const keys=Object.keys(verdicts);
  const selective=propose.keep;
  return {verdicts:Object.fromEntries(keys.map(k=>[k,verdicts[k]==='not-tested'?'untested':verdicts[k]])),
    missing,selective,global:selective.length===keys.length?[...selective]:[],
    retract:keys.filter(k=>verdicts[k]==='contradicted'),suspend:propose.suspend};
}

// The decision is about the information still owed. Equivalence of two goals
// cannot be inferred from equal commands. An execution obligation always stands.
const scope=['session','epoch','subject','view','command','property','conditions'];
const complete=(item,keys)=>keys.every(k=>typeof item[k]==='string'&&item[k].length>0);
export function compareTest(test,history) {
  const result=(decision,reason,sources=[])=>({decision,reason,sources});
  if(!complete(test,[...scope,'goal']) || !Number.isSafeInteger(test.cost)||test.cost<1||
    !Number.isSafeInteger(test.remaining)||test.cost>test.remaining)return result('abstain','incomplete');
  if(test.purpose==='execution')return result('keep','required-effect');
  if(test.purpose!=='information'||!Number.isSafeInteger(test.alternatives)||test.alternatives<2)
    return result('abstain','no-comparison');
  const past=history.filter(r=>scope.every(k=>r[k]===test[k]));
  if(!past.length)return result('keep','unanswered');
  if(past.some(r=>!complete(r,['source','goal'])||r.verified!==true||typeof r.value!=='boolean'))
    return result('abstain','uncertain');
  if(new Set(past.map(r=>r.value)).size>1)return result('abstain','conflict');
  return result('avoid','answered',[...new Set(past.map(r=>r.source))]);
}

export function removeEach(input) {
  const result={};
  for(const key of Object.keys(input.premises)){
    const copy=structuredClone(input);
    delete copy.premises[key];
    result[key]=revise(copy);
  }
  return result;
}

// Infer a sufficient eligibility test from labelled returns by enumeration.
// Prefer the empty conjunction, then one observed condition. A tie between
// equally short explanations is an abstention. No fitted effect without
// both positive and negative examples. This only proposes a scope.
export function inferScope(records) {
  const points=records.filter(r=>typeof r.effect==='boolean');
  if(new Set(points.map(r=>r.effect)).size!==2)return null;
  const keys=Object.keys(points[0].context);
  const compatible=keys.flatMap(key=>[true,false].filter(value=>
    points.every(r=>typeof r.context[key]==='boolean' && (r.context[key]===value)===r.effect))
    .map(value=>({key,value})));
  return compatible.length===1?{...compatible[0],sources:points.map(r=>r.source)}:null;
}
