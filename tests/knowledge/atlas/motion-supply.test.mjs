import test from 'node:test';
import assert from 'node:assert/strict';
import {compileAtlas} from '../../../src/gsa/knowledge/atlas/catalogue.mjs';
import {account} from '../../../src/gsa/knowledge/atlas/consult.mjs';
import {directAccount} from '../../../src/gsa/knowledge/atlas/direct.mjs';
import {reasoning} from '../../../src/gsa/knowledge/atlas/function-relations.mjs';
import {inaccessible,enableApproach,traceSupply} from '../../../src/gsa/knowledge/atlas/motion-supply.mjs';
import {createLearner} from '../../../src/gsa/knowledge/atlas/learner.mjs';

const book=compileAtlas();
const budget=()=>({tests:1024,edges:1024,probes:2});
const law=x=>({translation:true,from:[x,0],to:[1+x,0]});
function sample(len=8,reverse=false){
  const n=len+1,all=Array.from({length:n},(_,i)=>i);
  const at=x=>reverse?len-x:x;
  const water=all.map(x=>x===at(len-2));
  const g={w:n,h:1,count:n,water,wall:all.map(()=>0),conditions:[],barrier:[],
    step:[all,all.map(()=>-1),all.map(()=>-1),all.map(x=>x-1),all.map(x=>x===len?-1:x+1)]};
  const agents=[at(1),at(3)],choices=[law(-1),law(1)];
  const state={agents,turn:0,crates:[at(0)],bridges:[],mirrors:[],threats:[]};
  const live=agents.map(()=>choices);
  const open=[{i:0,sites:[at(len)],receivers:[],from:false}];
  return {m:{g,state,live,candidates:live},open,at};
}

test('The contact chain is inferred in either direction and for different travel distances',()=>{
  for(const reverse of [false,true])for(const len of [6,7,11]){
    const {m,open,at}=sample(len,reverse);
    const query=inaccessible(m,open);
    assert.deepEqual(query.explanation.choices,[at(len-2)]);
    const {proof}=enableApproach(m,query,open[0],account(book),budget(),{});
    const other=enableApproach(m,query,open[0],directAccount({limit:32}),budget(),{});
    assert.deepEqual(proof,other.proof);
    assert.equal(proof.obligations.length,len-2);
    assert.deepEqual(proof.obligations.at(0).answers.map(t=>t.j),[0]);
    assert.deepEqual(proof.obligations.at(-1).answers.map(t=>t.j),[1]);
    assert.equal(proof.coverage.picked.length,2);
    assert.deepEqual(proof.options,[[0],[1]]);
  }
});

test('An already connected site, no remote consumer or no material removes the demand',()=>{
  const {m,open,at}=sample();
  assert.equal(inaccessible(m,[]),undefined);
  assert.equal(inaccessible(m,[{sites:[at(2)]}]),undefined);
  m.state.bridges.push(at(6));
  assert.equal(inaccessible(m,open),undefined);
  m.state.bridges.length=0;m.state.crates.length=0;
  assert.equal(inaccessible(m,open),undefined);
});

test('A positionally eligible but exhausted resource cannot be promised twice',()=>{
  const {m}=sample();
  const trace=traceSupply(m,[2,4],n=>n>=0&&n<6,()=>false,reasoning(account(book)),budget());
  assert.equal(trace.status,'missing');
  assert.equal(trace.evidence.cover.deficit,1);
  const more=sample();
  more.m.state.crates.push(2);
  const result=traceSupply(more.m,[2,4],n=>n>=0&&n<6,()=>false,reasoning(account(book)),budget());
  assert.equal(result.status,'possible');
  assert.equal(new Set(result.evidence.cover.chosen).size,2);
});

test('Projection charges only actual checks and disagreement never bypasses the remaining budget',()=>{
  const {m,open}=sample();
  const q=inaccessible(m,open);
  const a=budget(),b=budget();
  const first=enableApproach(m,q,open[0],account(book),a,{});
  const all=enableApproach(m,q,open[0],account(book),b,{eagerSources:true});
  assert.deepEqual(first.live,all.live);
  assert.equal(1024-a.edges,first.proof.projections);
  assert.equal(1024-a.tests,first.proof.checks);
  assert(a.edges>b.edges);
  const empty={...budget(),edges:1};
  assert.equal(enableApproach(m,q,open[0],account(book),empty,{}),undefined);
  assert.equal(empty.edges,0);
  assert.equal(enableApproach(m,q,open[0],account(book),budget(),{detach:['samePlacement']}),undefined);
  assert.throws(()=>createLearner({deriveSources:true,recruit:true,supports:true}));
  assert.throws(()=>createLearner({inferNeed:true,deriveSources:true,supports:true}));
});
