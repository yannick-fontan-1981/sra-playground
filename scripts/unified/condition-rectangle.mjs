// Complete a two-factor contrast by trying a different path back.
// Triggering the very first contrast and extending what is reachable
// are independent experimental choices.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence} from './harness.mjs';
import {empty} from './condition-questions.mjs';
import {compareQuestions} from './condition-returns.mjs';
import {specimens,signal,casesByKind} from './condition-unfamiliar.mjs';
import {mixed,paired,compareCases} from './condition-pairs.mjs';
import {rectangle} from '../../src/gsa/factors/return-rectangle.mjs';

export function rectangles(k,useBack){
  const base=mixed(k,useBack);
  const advance=(s,[who,n])=>{
    if(s.any+n>k||s[who]+n<0)return;
    return {...s,any:s.any+n,[who]:s[who]+n};
  };
  const reverse=([x,n])=>[x,-n],key=x=>JSON.stringify([x.active,x.material]);
  for(const [a,b]of [['active','material'],['material','active']]){
    for(let i=1;i<k;i++)for(let j=1;j+i<=k;j++){
      const r=rectangle({start:empty,advance,reverse,key,left:Array(i).fill([a,1]),right:Array(j).fill([b,1])});
      assert(r);
      const commands=r.path.slice(0,r.outward).map(t=>t.command);
      const full=r.path.map(t=>t.state);
      base.push({joint:true,commands,input:useBack?full:full.slice(0,r.outward),full,cost:r.outward,restore:r.outward});
    }
  }
  return base;
}
export function firstContrast(choices,rows){
  if(rows.length)return choices;
  const joint=choices.filter(q=>q.joint);
  return joint.length?joint:choices;
}
const add=(t,b)=>{
  for(const [k,n]of Object.entries(b))t[k]=(t[k]??0)+n;
};
export function comparison(arms,choices={}){
  const caches=arms.map(()=>new Map()),records={},fingerprints=[],totals=arms.map(()=>({})),pairs={},free={};
  for(const kind of Object.keys(casesByKind)){
    const results=arms.map(()=>({})),p={};
    for(const k of [2,3,4,5,6]){
      const cases=()=>specimens(kind);
      const batch=arms.map((options,i)=>compareQuestions(k,{op:'all',selector:'coverage',strategy:'decision',
        useBack:true,limit:k+1,...choices},caches[i],{cases,judge:signal,...options}));
      fingerprints.push(digest(batch));
      const changes=compareCases(batch.map(t=>t.proof));
      add(p,changes);add(pairs,changes);
      const prior=batch[0].proof,accessible=batch[1].proof;
      const changed=compareCases([prior,prior,prior,accessible]);
      add(free,{added:changed.gained,lost:changed.lost});
      for(const [i,b]of batch.entries()){
        const offers=(arms[i].actions??rectangles)(k,true);
        const used=b.proof.filter(([, , ,steps])=>steps.some(([index])=>offers[index]?.joint)).length;
        add(results[i],{...b.t,crossed:used});add(totals[i],{...b.t,crossed:used});
      }
    }
    records[kind]={results,changes:p};
  }
  return {totals,pairs,free,records,digest:digest(fingerprints)};
}
export function study(){
  const control={actions:mixed,generate:paired};
  const arms=[control,{actions:rectangles,generate:paired},
    {actions:rectangles,prefer:firstContrast},{actions:rectangles,generate:paired,prefer:firstContrast}];
  const study=comparison(arms);
  const previous=read(evidence+'U388a-pairs.json');
  const {crossed,...old}=study.totals[0];
  assert.equal(crossed,0);assert.deepEqual(old,previous.totals[3]);
  return {scope:'Same constructed challenge. All returns measured and paid. Prefer the first cross only within budget and only if a question has predicted decision value.',
    order:['reverse','alternate','prioritizedWithoutPair','prioritizedWithPair'],...study};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const path=evidence+'U388b-rectangle.json',r=study();
  if(process.argv.includes('--save'))save(path,r);else assert.deepEqual(read(path),r);
  console.log(JSON.stringify({totals:r.totals,changes:r.pairs}));
  for(const [key,t]of Object.entries(r.records))console.log(key,t.results.map(x=>x.right));
}
