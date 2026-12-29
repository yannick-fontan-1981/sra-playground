// Synthetic control experiment. The 207 source contrasts stay outside
// the live pilot. The outcome key is used by the examiner only.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {digest,save,evidence} from './harness.mjs';
import {exercises} from './widening-examples.mjs';
import {investigate} from './widening-inquiry.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {methods} from '../../src/gsa/factors/inquiry-methods.mjs';
import {ConditionalWorlds,contexts,worlds} from '../../src/gsa/factors/conditional-worlds.mjs';

const same=(a,b)=>methods.verify({predicted:a,observed:b})===true;
const controls=contexts.map(context=>({context,cost:1,reserve:1}));
const fact=(bits,i)=>Math.floor(bits/(2**i))%2;
// Independent interpreter of the hidden task. Do not give this
// function, its response table, the source identifier or the answer
// key to a probe, method or relation.
function execute({a,b,op},input){
  const i=fact(input,a)+2*fact(input,b);
  return Math.floor(op/(2**i))%2;
}

export function challenge({contract,samples,expected},hidden,seed=0){
  const response=samples.map(t=>derive(contract.formula,t.values,t.law));
  const space=new ConditionalWorlds(),path=[];
  if(response.some(t=>t==null)||same(...response))return {notBound:true};
  const choices=controls.slice(seed%64).concat(controls.slice(0,seed%64));
  while(space.hypotheses.length>1){
    const q=space.probe(choices,12-path.length);
    if(!q)break;
    const x=q.choice.context;
    const result=expected[execute(hidden,x)];
    const index=response.findIndex(t=>same(t,result));
    if(index<0)return {notBound:true};
    space.learn(x,index);path.push(x);
  }
  if(space.hypotheses.length!==1)return {unknown:true};
  const remaining=choices.filter(t=>!space.records.has(t.context));
  let checked=0,correct=0;
  for(const c of remaining){
    const actual=execute(hidden,c.context);
    const prediction=space.hypotheses[0].output[c.context];
    checked++;correct+=Number(prediction===actual&&same(response[prediction],expected[actual]));
  }
  // The principle sees only equivalence classes of available
  // interventions. The two branches are no longer tied to their
  // original indices, and none of the calibration inputs is reused.
  const groups=space.classify(remaining,2);
  const options=groups.map(t=>response[Number(t.key)]);
  let passed=0,abstained=0,missed=0,choicesTested=0;
  for(const target of [0,1]){
    const reachable=remaining.some(c=>execute(hidden,c.context)===target);
    if(!options.some(x=>same(x,response[target]))){
      if(!reachable)abstained++;else missed++;
      continue;
    }
    if(options.length<2){
      // No contrast is left. A constant effect is not an informative
      // experiment, even when the desired result would be attainable.
      continue;
    }
    choicesTested++;
    const j=investigate(contract.method,options,response[1-target],response[target],seed+target);
    const action=groups[j]?.choice;
    if(action&&execute(hidden,action.context)===target&&
      same(expected[target],options[j]))passed++;
    else missed++;
  }
  return {path,checked,correct,choicesTested,passed,abstained,missed};
}

export function measure(rows=exercises()){
  const truth=worlds.map(h=>contexts.map(x=>execute(h,x)).join(''));
  const distinct=new Set(truth).size;
  const actions=new Set(contexts.map(x=>truth.map(t=>t[x]).join(''))).size;
  const sizes=worlds.reduce((r,h)=>(r[h.factors.length]++,r),[0,0,0]);
  const all=rows.map(({origin,contract,samples,expected},i)=>{
    const r={origin,contract,models:0,actions,queries:0,maxQueries:0,checked:0,correct:0,
      choicesTested:0,passed:0,abstained:0,missed:0,unbound:0,unknown:0};
    for(const [j,h] of worlds.entries()){
      const t=challenge({contract,samples,expected},h,(i*13+j*7)%64);
      if(t.notBound){r.unbound++;continue}
      if(t.unknown){r.unknown++;continue}
      r.models++;r.queries+=t.path.length;r.maxQueries=Math.max(r.maxQueries,t.path.length);
      for(const k of ['checked','correct','choicesTested','passed','abstained','missed'])r[k]+=t[k];
    }
    return r;
  });
  const totals={};
  for(const key of ['models','actions','queries','checked','correct','choicesTested','passed','abstained','missed','unbound','unknown'])
    totals[key]=all.reduce((s,r)=>s+r[key],0);
  const complete=all.filter(r=>r.models===distinct&&r.checked===r.correct&&r.choicesTested>0&&
    r.choicesTested===r.passed&&!r.missed).length;
  return {scope:'conditional applicability of a typed contrast, synthetic interventions only',
    inputs:digest(rows),laws:digest(truth),distinct,sizes,actions,complete,
    maxQueries:Math.max(...all.map(t=>t.maxQueries)),totals,rows:all};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=measure();
  console.log(JSON.stringify({...result,rows:result.rows.length}));
  assert.equal(result.rows.length,207);
  if(process.argv[2]==='--save'){
    assert.match(process.argv[3],/^U\d+[a-z]+$/);
    save(evidence+process.argv[3]+'-conditional.json',result);
  }
}
