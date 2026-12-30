import assert from 'node:assert/strict';
import {read,evidence,save,digest,sum} from './harness.mjs';
import {separatingInputs} from '../../src/gsa/factors/separating-inputs.mjs';
import {sameEncoding,distinct} from '../../src/gsa/factors/collections.mjs';
import {derive} from '../../src/gsa/factors/finite-relations.mjs';
import {schedules,additions,compareAt,follow,separates} from '../../src/gsa/factors/open-sequence.mjs';

export function probe(f,laws,x,p){
  const plans=schedules(f,laws);
  if(!plans.length)return {applicable:false};
  const {names,inputs}=separatingInputs(f,laws,p);
  // The extra command may mention a previously absent name. Keep one
  // more unnamed role for testing the extended law when this occurs.
  const symbols=distinct([...names,...x]);
  let fresh=0;
  while(symbols.includes(fresh))fresh++;
  const options=additions(f,laws,[...symbols,fresh],x.length);
  const candidates=new Map([[JSON.stringify(x),x],...inputs.map(v=>[JSON.stringify(v),v])]);
  const answers={},counts={inputs:0,attempts:0,comparable:0,contrasts:0};
  if(f==='selection'||f==='order'||f==='retention'||f==='chain')
    for(const v of inputs){const z=[...v,fresh];candidates.set(JSON.stringify(z),z)}
  for(const [index,values]of [...candidates.values()].entries()){
    const before=laws.map(h=>derive(f,values,h));
    assert.deepEqual(...before);if(!before[0])continue;
    counts.inputs++;
    for(const item of options){
      const {origin,op}=item;
      for(const plan of plans){
        counts.attempts++;
        const r=compareAt(f,laws,values,plan,op);
        if(!r[0]||!r[1])continue;
        counts.comparable++;
        if(!separates(r))continue;
        counts.contrasts++;
        const tags=['any',plan.place,origin,index?'alternative':'initial'];
        if(plan.place==='during'){
          tags.push(plan.unequal?'differentLengths':'equalLengths');
          tags.push(plan.boundary?'oneEnded':'bothContinue');
        }
        if(plan.place==='continue'||plan.place==='during'&&!plan.unequal)tags.push('strict');
        if(index===0&&origin==='common')tags.push('reusedInitial');
        if(tags.every(t=>answers[t]))continue;
        const witness={...item,plan,x:values,index,...follow(f,laws,values,plan,op)};
        assert.deepEqual(witness.out,r);
        for(const tag of tags)answers[tag]??=witness;
      }
    }
  }
  for(const a of Object.values(answers))assert(sameEncoding(...a.old)&&separates(a.out));
  return {applicable:true,...counts,possibilities:options.length,answers};
}
export function report(records){
  const list=records.flatMap(t=>t.tests),usable=list.filter(t=>t.applicable);
  const cases=tag=>usable.filter(t=>t.answers[tag]);
  const chosen=cases('any');
  const map=k=>Object.fromEntries(distinct(usable.flatMap(t=>Object.keys(t.answers))).map(t=>[t,k(t)]));
  return {n:list.length,applicable:usable.length,totals:Object.fromEntries(
    ['inputs','possibilities','attempts','comparable','contrasts'].map(k=>[k,sum(usable,t=>t[k])])),
    distinct:new Set(chosen.map(t=>t.key)).size,
    subjects:records.filter(t=>t.tests.some(s=>s.answers?.any)).length,
    methods:new Set(records.filter(t=>t.tests.some(s=>s.answers?.any)).map(t=>t.method)).size,
    cases:map(tag=>cases(tag).length),
    laterOnly:chosen.filter(t=>!t.answers.continue&&!t.answers.first).length,
    when:Object.fromEntries(['prefix','admission','suffix','unavailable'].map(k=>
      [k,chosen.filter(t=>t.answers.any.when===k).length]))};
}
export function main(){
  const p=read(evidence+'U492a-protocol.json'),a=read(evidence+'U491b-readout.json.gz'),b=read(evidence+'U456b-interactions.json.gz');
  for(const d of [a,b])assert.equal(digest(d.records),d.summary.proof);
  assert.equal(a.summary.parents[0],b.summary.proof);
  const records=a.records.map(({id,formula,method,questions},i)=>{
    const tests=questions.filter(t=>t.group==='remaining'&&t.status==='equal').map(({j,rule,key})=>{
      const {values,rules}=b.records[i].anchors[j];
      return {j,rule,key,...probe(formula,[rules[0],rules[rule]],values[0],p)};
    });
    return {id,formula,method,tests};
  });
  const summary={protocol:digest(p),parent:a.summary.proof,proof:digest(records),all:report(records),
    initial:report(records.filter(t=>Number(t.id.slice(1))<=207)),
    byFormula:Object.fromEntries(distinct(records.filter(t=>t.tests.some(z=>z.applicable)).map(t=>t.formula))
      .map(f=>[f,report(records.filter(t=>t.formula===f))]))};
  assert.equal(summary.all.n,a.summary.all.groups.remaining.equal);
  if(process.argv.includes('--save')){
    save(evidence+'U492b-sequences.json',summary);
    save(evidence+'U492b-sequences.json.gz',{summary,records});
  }
  console.log(JSON.stringify(summary.all));
}
if(import.meta.main)main();
