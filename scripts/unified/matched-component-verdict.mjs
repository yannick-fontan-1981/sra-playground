import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {arms,profiles,settings,codes} from './matched-components.mjs';
import {asset as live,results} from './matched-relay-verdict.mjs';
import {frozenBatch} from './open-batches.mjs';
import {read,save,digest} from './harness.mjs';

export const source='013011e7a63eca0b7479fe7e31cffd7a35de0107';
export const asset='docs/unified/evidence/U789d-components.json.gz';
const specification={arms,profiles,settings,codes,source};

export function effects(scores){
  const {keep:k,erase:n,inference:i,evidence:e,union:u,neither:r,rest:v,other:w,original:p,counters:q}=scores;
  return {inferences:[i-n,u-e,w-r,k-v],evidence:[e-n,u-i,v-r,k-w],other:[r-n,w-i,v-e,k-u],
    inferencesByEvidence:[u-i-e+n,k-w-v+r],threeWay:k-w-v+r-u+i+e-n,
    counters:[q-n,p-k],stateByCounters:p-k-q+n};
}
export function firstDifference(left,right,field){
  const j=left.history.notes.findIndex((note,i)=>{
    const t=right.history.notes[i];
    return !t||digest(field?note[field]:note)!==digest(field?t[field]:t);
  });
  return j<0?null:j+1+left.modelSteps;
}
export function analyze(data){
  const base=read(live);
  assert.deepEqual(codes,Object.keys(base.report.cases).filter(k=>base.report.cases[k].keep.conflict===null));
  const report=results(data,specification);
  const [code]=codes;
  const get=(set,a)=>set.items.find(t=>t.arm===a&&t.origin.code===code).result;
  const erased=get(base,'erase'),kept=get(base,'keep');
  const cases=report.cases[code],scores={};
  for(const a of arms){
    const q=get(data,a),x=cases[a];
    assert.deepEqual(q.history.preparation.observations,kept.history.preparation.observations);
    if(['keep','erase'].includes(a)){
      const v=get(base,a);
      assert.deepEqual(q.steps,v.steps);
      assert.equal(q.history.questions,v.history.questions);
      assert.equal(q.history.decisions,v.history.decisions);
    }
    x.sameRecord=q.history.decisions===kept.history.decisions;
    x.sameQuestions=q.history.questions===kept.history.questions;
    x.firstRecord=firstDifference(q,erased);
    x.firstQuestion=firstDifference(q,erased,'question');
    x.firstGesture=firstDifference(q,erased,'request');
    assert.equal(x.firstGesture,x.changes?.at??null);
    scores[a]=q.won;
  }
  return {...report,effects:effects(scores)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const data=root?frozenBatch(root,arms,codes):read(out);
  const report=analyze(data);
  if(root)save(out,{...data,report});
  assert.deepEqual(read(out).report,report);
  for(const [a,x]of Object.entries(report.cases[codes[0]]))
    console.log(a,x.won,x.steps,x.firstRecord,x.firstQuestion,x.firstGesture,x.sameQuestions,x.sameRecord);
  console.log(report.effects);
}
