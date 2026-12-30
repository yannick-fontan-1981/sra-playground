import assert from 'node:assert/strict';
import {read,evidence,digest,save,sum} from './harness.mjs';
import {subjects} from './variation-book.mjs';
import {wire,anchor} from '../../src/gsa/factors/possible-intermediaries.mjs';
import {demand,mediate,conditions,effect} from '../../src/gsa/factors/role-mediators.mjs';
import {sameEncoding as same,encoded,distinct} from '../../src/gsa/factors/collections.mjs';
import {chooseInvestigation} from '../../src/gsa/factors/relational-staging.mjs';
import {reconsider} from '../../src/gsa/factors/contrast-experiments.mjs';
const byCost=(a,b)=>a.binding.cost-b.binding.cost||encoded([a.inputs,a.binding.entries,a.binding.background])
  .localeCompare(encoded([b.inputs,b.binding.entries,b.binding.background]),'en');
const products=(a,inputs)=>inputs.map(x=>a.permits(x)?a.run(x):undefined);
const list=a=>a.values.slice(1).map(x=>[a.values[0],x]);
const log=items=>Object.fromEntries([...Map.groupBy(items,x=>x)].map(([k,v])=>[k,v.length]));
const kind=b=>!b.renamed?'context':!b.background.length?'rename':'joint';
const strict=c=>c.literal==='same'&&c.names==='same'&&c.context==='same'&&c.joint==='distinct';
function verify(b,outputs,binding){
  const v=effect(b,outputs,binding);
  assert.equal(v.result,'distinct');
  const [before,after]=v.end;
  const cost=binding.cost+2,option={before,after,cost};
  const q=chooseInvestigation([option],b.method,cost+Number(b.method==='restore'));
  if(!q)return false;
  assert(!chooseInvestigation([option],b.method,cost-1));
  assert.equal(reconsider(q,before),'stationary');
  assert.equal(reconsider(q,after),'changed');assert.equal(reconsider(q,undefined),'unknown');
  return true;
}
function reuse(a,b,test){
  let any=false,repaired=false,changed=false;
  for(const inputs of list(a)){
    const outputs=products(a,inputs);
    const c=conditions(b,outputs,test.binding);
    if(c.joint==='distinct'){
      any=true;
      if(c.literal==='same')repaired=true;
      if(!same(test.inputs,inputs))changed=true;
    }
  }
  const exact=conditions(b,products(a,test.inputs),test.binding);
  return {exact,any,repaired,changed};
}
export function bridge(a,b,aa,bb,index,base){
  const alternatives=[];
  let tests=0;
  for(const inputs of list(a)){
    const outputs=products(a,inputs);
    if(!outputs.every(Boolean)||same(...outputs))continue;
    for(const binding of mediate(index,outputs)){
      assert(binding);
      const c=conditions(b,outputs,binding);tests++;
      assert.equal(c.joint,'distinct');
      if(c.literal==='distinct'){assert.equal(base,'distinct');continue}
      if(!binding.cost)throw Error('No intervention needed');
      alternatives.push({inputs,binding,c,outputs});
    }
  }
  const material=alternatives.filter(t=>t.c.literal==='same');
  const eligible=material.length?material:alternatives;
  eligible.sort(byCost);
  const best=eligible[0];
  const summary={tests,available:alternatives.length,material:material.length};
  if(!best)return summary;
  const {binding,inputs,outputs}=best;
  const peers=eligible.filter(t=>t.binding.cost===binding.cost);
  const outcome=effect(b,outputs,binding);
  const tied=peers.filter(t=>same(inputs,t.inputs));
  const answerPairs=distinct(tied.map(t=>encoded(effect(b,t.outputs,t.binding).end))).length;
  return {...summary,best,kind:kind(binding),oneTerm:binding.cost===1,
    forms:distinct(eligible.map(t=>kind(t.binding))),strict:eligible.some(t=>strict(t.c)),
    anyJointOnly:eligible.every(t=>kind(t.binding)==='joint'),
    accepted:verify(b,outputs,binding),outcome,peers:sum(peers,t=>t.binding.multiplicity),
    answers:answerPairs,differentLaws:!same(a.law,aa.law)||!same(b.law,bb.law),
    reuse:reuse(aa,bb,best)};
}
export function stats(rows){
  const total=cases=>{
    const found=cases.filter(t=>t.best);
    const m=found.filter(t=>t.material);
    const later=m.filter(t=>t.reuse.exact.joint==='distinct');
    return {cases:cases.length,tests:sum(cases,t=>t.tests),found:found.length,
      material:m.length,accepted:found.filter(t=>t.accepted).length,
      hard:found.filter(t=>t.anyJointOnly).length,strict:found.filter(t=>t.strict).length,
      choice:log(found.map(t=>t.kind)),possible:log(found.flatMap(t=>t.forms)),
      single:found.filter(t=>t.oneTerm).length,
      singleBest:found.filter(t=>t.peers===1).length,
      differentAnswers:found.filter(t=>t.answers>1).length,
      sameExact:found.filter(t=>t.reuse.exact.joint==='distinct').length,
      next:found.filter(t=>t.reuse.any).length,notSame:found.filter(t=>t.reuse.changed).length,
      materialNext:later.length,changedLaws:later.filter(t=>t.differentLaws).length,
      repairedExact:later.filter(t=>t.reuse.exact.literal==='same').length,
      repairedNext:m.filter(t=>t.reuse.repaired).length};
  };
  return {all:total(rows),...Object.fromEntries(['outside','same','distinct'].map(k=>[k,total(rows.filter(t=>t.base===k))]))};
}
export function main(){
  const p=read(evidence+'U495a-protocol.json'),data=read(evidence+'U456b-interactions.json.gz');
  const old=read(evidence+'U494b-intermediaries.json.gz'),book=subjects();
  assert.equal(digest(data.records),old.summary.parent);assert.equal(old.summary.proof,digest({initial:old.initial,all:old.all}));
  assert.equal(data.summary.source,digest(book.map(t=>[t.id,t.contract,t.samples])));
  const [first,next]=[0,1].map(j=>book.map((t,i)=>anchor(wire(t.contract,t.source.code),data.records[i].anchors[j])));
  const used=new Map(),rows=[];
  for(const {path,a:base} of old.all.records){
    if(path.length!==2||first[path[0]].output!=='set')continue;
    const [i,j]=path;
    assert.notEqual(first[i].family,first[j].family);
    if(!used.has(j))used.set(j,demand(first[j],p.maxSymbols));
    const r=base==='distinct'?{tests:0}:bridge(first[i],first[j],next[i],next[j],used.get(j),base);
    rows.push({path,base,...r});
  }
  const summary={protocol:digest(p),parent:old.summary.proof,proof:digest(rows),all:stats(rows),
    initial:stats(rows.filter(t=>t.path.every(i=>i<207))),library:{size:used.size,calls:sum([...used.values()],t=>t.calls),
      pairs:sum([...used.values()],t=>t.total)}};
  if(process.argv.includes('--save')){
    save(evidence+'U495b-contexts.json',summary);save(evidence+'U495b-contexts.json.gz',{summary,rows});
  }
  console.log(JSON.stringify(summary.all.same));
}
if(import.meta.main)main();
