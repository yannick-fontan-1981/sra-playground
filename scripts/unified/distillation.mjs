// Link acquired attributes to the preceding hypotheses and only then
// to their future uses. This runs offline on immutable autonomous receipts.
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { compare, casesFor } from './contrasts.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const codes=['TRCP'];
const factors=[
  ['directonly','nohint','nofill','distilled'],
  ['unobserved','noformula','nofill','distilled'],
];
const modes=[...new Set([...factors.flat(),'noassembly','nocut','nocountertest','revised'])];
const views=['native','combined'];
export function diagnose(r) {
  const {decisions,knowledge:{journal}}=r.unified;
  const k=new Knowledge(journal);
  const returns=new Map(decisions.map((x,i)=>[x.receipt.after,i+1]));
  const records=[],teaching={},routes=[],uses=[],restored=[];
  for(const {claim,source,id}of k.beliefs.proofs.values()){
    if(!['coalescence','distilled','derived-test'].includes(source.kind))continue;
    const n=returns.get(source.ref);
    assert(n);
    const d=decisions[n-1];
    const v=d.exchange.inference?.forecast;
    assert(v);
    assert.equal(v.source,source.source);
    assert.equal(v.source,d.exchange.source);
    const notification=d.receipt.subscribers.world.network;
    const base=claim.replace('against/','');
    const agrees=claim===base;
    if(source.kind!=='coalescence'){
      assert.equal(source.kind==='derived-test',source.origin==='inferred');
      assert(v.trials.some(t=>t.id===base&&t.origin===source.origin));
      assert(notification.tests.some(t=>t.proof===id&&t.yes===agrees));
      if(source.origin==='human')assert(v.complete);
      const name=source.origin+(agrees?'+':'-');
      teaching[name]=(teaching[name]??0)+1;
      continue;
    }
    assert(v.joining);
    const {inputs,participants,p}=v.expected;
    assert(!d.receipt.credit);
    assert.equal(source.gate,p);
    assert.deepEqual(source.sites,participants);
    assert.deepEqual(source.other,v.expected.others);
    assert.equal(source.output,notification.result);
    const fact=k.meaning(base);
    assert.deepEqual(fact.subject.inputs,inputs.slice().sort((a,b)=>a-b));
    assert.equal(fact.object===source.output,agrees);
    records.push({n,claim:base,inputs,output:source.output,expected:v.expected.expected,
      agrees,scope:r.steps[n-1].level,ref:source.ref});
  }
  for(const [i,d]of decisions.entries()){
    const n=i+1;
    const v=d.exchange.inference;
    if(v?.from!==d.exchange.source)continue;
    if(v.method==='reversal'){
      assert.equal(v.trigger,decisions[i-1].receipt.after);
      assert(records.some(t=>!t.agrees&&t.n===i));
      assert(d.receipt.subscribers.world.network.restored);
      restored.push(n);
      continue;
    }
    if(v.method!=='partition')continue;
    const {tests,assignments,masked,pitch,examine,tried,feasible}=v;
    const cost=tests[0].cost;
    assert.equal(cost,v.paths.flat().length);
    const level=r.steps[i].level;
    for(const a of assignments){
      if(!a.proof)continue;
      const earlier=records.find(t=>t.claim===a.proof&&t.agrees&&t.n<n);
      assert(earlier);
      assert.equal(earlier.output,a.result);
      assert.deepEqual([...earlier.inputs].sort(),[...a.inputs].sort());
      uses.push({n,level,proof:a.proof,at:earlier.n,from:earlier.scope});
    }
    let end=n;
    while(end<decisions.length&&decisions[end].exchange.inference?.from===v.from)end++;
    const outcome=decisions[end-1].outcome;
    if(outcome==='credit')assert.equal(end-i,cost);
    routes.push({n,level,end,outcome,masked,pitch,examine,tried,feasible,cost,assignments});
  }
  return {records,teaching,routes,uses,restored};
}

if(process.argv[1]===fileURLToPath(import.meta.url))await compare('U51-controls',views.flatMap(v=>casesFor(codes,modes,v)),'distilled',
  views.flatMap(v=>factors.map(q=>['TRCP',v,q])),diagnose);
