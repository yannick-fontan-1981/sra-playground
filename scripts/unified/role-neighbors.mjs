// Remove the target and the complete U28 exclusion component. Never
// pass the symbolic answer, law, origin or title to the retrieval stage.
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {neighbors,signature} from '../../src/gsa/factors/role-neighbors.mjs';
import {lessons} from './directed-census.mjs';
import {read,save,digest} from './harness.mjs';
import {inverseProblem} from './widening-inquiry.mjs';

export const policies={
  exact:{edits:0},
  nearby:{},
  crossed:{compose:true,paired:true},
  combined:{compose:true},
  portable:{compose:true,portable:true},
  broad:{edits:2,compose:true,portable:true}
};
export function retained(cases,cohorts,code){
  const valid=cohorts.filter(c=>c.test.includes(code));
  assert.equal(valid.length,1);
  const {test,train}=valid[0];
  assert(test.every(x=>!train.includes(x)));
  const allowed=cases.filter(t=>train.includes(t.source.code));
  assert(!allowed.some(t=>t.source.code===code));
  return allowed.map(t=>t.contract);
}
const present=(p,c)=>p.formula===c.formula&&p.method===c.method;
export function mark(row,prior,policy,work){
  const {contract:c}=row;
  const {models,principles,proposals}=neighbors(signature(c),prior,policy);
  const hit=proposals.find(p=>present(p,c));
  const correct=proposals.filter(p=>p.formula===c.formula);
  const best=proposals.filter(p=>p.edits===proposals[0].edits);
  const works=p=>{
    // The examiner now discloses the original local operation and
    // evaluates the suggested method in each orientation. This is an
    // upper bound conditional on recognizing the operation correctly.
    if(!work.has(p.method))work.set(p.method,[0,1].every(n=>
      inverseProblem({...row,contract:{...c,method:p.method}},n).solved));
    return work.get(p.method);
  };
  const tested=correct.filter(works);
  const single=new Set(proposals.map(p=>p.formula)).size===1;
  return {possible:+!!proposals.length,options:proposals.length,models:models.length,
    principles:principles.length,recalledM:+models.includes(c.formula),
    recalledP:+principles.includes(c.method),paired:+!!hit,composed:+(hit?.witnesses[0]?.length===2),
    tiedFirst:+!!(hit&&best.includes(hit)),uniqueFirst:+!!(hit&&best.length===1&&best[0]===hit),
    uniqueModel:+(single&&correct.length>0),executable:+!!tested.length,
    alternate:+tested.some(p=>p.method!==c.method),substitution:+(!hit&&tested.length>0)};
}
export function evaluate(cases,cohorts){
  const add=(r,t)=>Object.fromEntries(Object.keys(t).map(k=>[k,(r[k]??0)+t[k]]));
  const rows=cases.map(row=>{
    const prior=retained(cases,cohorts,row.source.code);
    const work=new Map();
    return {id:row.id,prior:prior.length,arms:Object.fromEntries(Object.entries(policies)
      .map(([name,policy])=>[name,mark(row,prior,policy,work)]))};
  });
  const total=Object.fromEntries(Object.keys(policies).map(key=>[key,rows.reduce((a,b)=>add(a,b.arms[key]),{})]));
  const unique=keys=>new Set(cases.map(t=>JSON.stringify(keys.map(k=>t.contract[k])))).size;
  return {measure:'Held-out typed retrieval among approved teachers. The conditional execution uses the actual local transformation after retrieval. No pilot, rollout, action or native credit.',
    count:cases.length,groups:cohorts.length,contexts:unique(['from','to']),formulas:unique(['formula']),
    methods:unique(['method']),models:unique(['from','to','formula']),
    contracts:unique(['from','to','formula','method']),policies,total,rows,digest:digest(rows)};
}
export function sources(){
  const cases=lessons().filter(t=>t.initial),{cohorts}=read('docs/unified/evidence/U28-bank.json.gz');
  assert.equal(cases.length,207);assert.equal(new Set(cases.map(x=>x.source.code)).size,60);
  return {cases,cohorts};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const {cases,cohorts}=sources(),report=evaluate(cases,cohorts);
  save(process.argv[2],report);
  console.log(JSON.stringify(report.total));
}
