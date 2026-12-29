// Cross two independent changes to the experiment. Give the sampler
// access to mixed interventions, and independently allow a two-role law.
// All arms pay for the return. Success is scored on each same case.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {save,digest,evidence,read} from './harness.mjs';
import {trace} from './condition-questions.mjs';
import {compareQuestions,excursions} from './condition-returns.mjs';
import {casesByKind,signal,specimens} from './condition-unfamiliar.mjs';
import {conditionFamily} from '../../src/gsa/factors/condition-branches.mjs';
import {couple} from '../../src/gsa/factors/condition-pairs.mjs';

export function mixed(k,useBack){
  const choices=excursions(k,useBack);
  for(const [a,b]of [['active','material'],['material','active']]){
    const run=[[a,1]];
    for(let j=1;j<k;j++){
      run.push([b,1]);
      const q=trace([...run]),back=run.slice().reverse().map(([key,n])=>[key,-n]);
      const full=trace(run.concat(back)).input;
      assert.equal(full.at(-1).any,0);
      choices.push({commands:q.commands,input:useBack?full:q.input,full,cost:run.length,restore:back.length});
    }
  }
  return choices;
}
export const paired=(k,settings)=>couple(conditionFamily(k,settings),settings.subjects.slice(1));
function summary(rows){
  const result={};
  for(const data of rows)for(const [k,n]of Object.entries(data))result[k]=(result[k]??0)+n;
  return result;
}
export function effects(a,b,c,d){
  const diff=(key)=>d[key]-c[key]-b[key]+a[key];
  return {right:diff('right'),best:diff('best'),wrong:diff('wrong'),spent:diff('spent')};
}
export function compareCases(rows){
  const flags={unique:0,inherited:0,cost:0,gained:0,lost:0,shared:0,better:0,worse:0};
  for(const index of rows[0].keys()){
    const [a,b,c,d]=rows.map(r=>r[index]);
    for(const t of [b,c,d]){
      assert.deepEqual([a[0],a[1],a[2],a[4]],[t[0],t[1],t[2],t[4]]);
    }
    const win=t=>t.at(-1);
    flags.unique+=+(!win(a)&&!win(b)&&!win(c)&&win(d));
    flags.inherited+=+(win(a)&&win(d));
    flags.cost+=+(win(a)&&win(b)&&win(c)&&!win(d));
    flags.gained+=+(!win(a)&&win(d));
    flags.lost+=+(win(a)&&!win(d));
    flags.shared+=+(win(a)&&win(b)&&win(c)&&win(d));
    flags.better+=+(!win(b)&&!win(c)&&win(d));
    flags.worse+=+((win(b)||win(c))&&!win(d));
  }
  return flags;
}
export function study(){
  const kinds={},signatures=[],all=[];
  const arms=[{}, {generate:paired},{actions:mixed},{actions:mixed,generate:paired}];
  const caches=arms.map(()=>new Map());
  const original=read(evidence+'U387f-unfamiliar.json');
  for(const kind of Object.keys(casesByKind)){
    const blocks=[],pairs=[];
    for(const k of [2,3,4,5,6]){
      const local=arms.map((options,i)=>compareQuestions(k,
        {op:'all',selector:'coverage',strategy:'decision',useBack:true,limit:k+1},
        caches[i],{cases:()=>specimens(kind),judge:signal,...options}));
      signatures.push(digest(local));
      blocks.push(local.map(t=>t.t));
      pairs.push(compareCases(local.map(t=>t.proof)));
    }
    const totals=arms.map((_,i)=>summary(blocks.map(t=>t[i])));
    assert.deepEqual(totals[0],original.groups[kind]['decision/both']);
    kinds[kind]={totals,interaction:effects(...totals),comparisons:summary(pairs)};
    all.push(totals);
  }
  const totals=arms.map((_,i)=>summary(all.map(t=>t[i])));
  return {scope:'Previously examined synthetic challenges only. Repeated behaviours. Independent interventions on the hypothesis set and physically reachable mixed trials. No ARC scores.',
    order:['unary','laws','actions','both'],totals,interaction:effects(...totals),
    comparisons:summary(Object.values(kinds).map(t=>t.comparisons)),kinds,digest:digest(signatures)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const r=study(),path=evidence+'U388a-pairs.json';
  if(process.argv.includes('--save'))save(path,r);else assert.deepEqual(read(path),r);
  console.log(JSON.stringify({totals:r.totals,interaction:r.interaction,comparisons:r.comparisons}));
  for(const [key,t]of Object.entries(r.kinds))console.log(key,t.totals.map(x=>x.right));
}
