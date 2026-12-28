import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {obligations,imagine,patterns,readPossibility,governed,contrasting} from '../../src/gsa/factors/possibilities.mjs';
import {typed,closure,repertoire,modal,hypothetical,propose,assess,predicates,regulatory} from '../../src/gsa/factors/prior-possibilities.mjs';
import {compile,compare,prior,projection,limits} from '../../scripts/unified/widening-prior.mjs';
const {contracts,patterns:coherences}=prior();

test('only anonymous law signatures, invariant to ordering, titles, descriptions and outcomes',()=>{
  const extra=contracts.map(t=>({...t,goal:1,observation:[4],hint:true}));
  assert.deepEqual(projection(extra.reverse()),contracts);
  assert.throws(()=>typed(extra[0]));
  assert.throws(()=>typed({...contracts[0],formula:'unknown'}));
  const v=closure(contracts);
  assert.deepEqual(closure([...contracts].reverse()),v);
  const short=closure(contracts,{limit:17});
  assert(short.cut);assert.deepEqual(short.paths,v.paths.slice(0,17));
  const oneMore=closure(contracts,{limit:v.edges.length+4});
  assert(oneMore.cut);assert.deepEqual(oneMore.paths,v.paths.slice(0,v.edges.length+4));
  for(const path of v.paths){
    const steps=path.route.map(k=>v.edges[k]);
    assert.equal(path.a,steps[0].a);assert.equal(path.b,steps.at(-1).b);
    assert(steps.every((t,i)=>!i||steps[i-1].b===t.a));
  }
});
test('partial histories, denied, empty, unobservable and changing feasibility are distinct',()=>{
  assert.equal(modal([]).some,null);
  assert.deepEqual(modal([],{complete:true}),{some:false,all:null,depends:null});
  assert.deepEqual(modal([true,false]),{some:true,all:false,depends:true});
  assert.deepEqual(modal([true,null],{complete:true}),{some:true,all:null,depends:null});
  assert.equal(modal([false],{complete:true}).some,false);
  assert.throws(()=>modal([1]));
  const t=imagine({width:1,memory:1,weight:2}).book.find(x=>x.t.op==='before').t;
  assert.equal(readPossibility(t,[[true]]),null);
  let calls=0;
  const f=[v=>{calls++;return v},v=>{calls++;return -v}];
  assert.equal(governed(t,[[false]],f,3),undefined);assert.equal(calls,0);
  assert.equal(governed(t,[[false],[true]],f,3),-3);
  assert.equal(governed(t,[[false],[false]],f,3),3);
  assert.equal(contrasting([t,t],patterns(1,1)),undefined);
});
test('each coherence is a question with unfilled premises, never labelled a fact',()=>{
  assert.equal(coherences.length,28);
  for(const c of coherences){
    const h=hypothetical(c);
    assert.equal(h.status,'conjecture');assert(h.open.length);assert(h.assumptions.length);
    assert(h.different.every(([u,v])=>u!==v));
  }
  const joint=coherences.find(t=>t.id==='C14');
  assert.equal(hypothetical(joint,{A:'x',B:'x'}),undefined);
  assert.throws(()=>hypothetical(joint,{extra:'x'}));
  for(const c of contracts){
    for(const gate of predicates(c)){
      const q=regulatory(c,gate,coherences);
      assert.deepEqual(q.order.map(v=>v.schema),['C21','C28']);
      assert(q.order.every(v=>v.status==='conjecture'));
    }
  }
});
test('each regressed clause really suffices and has no dispensable literal in its logic',()=>{
  const {book,cut}=imagine(limits);
  assert(!cut);
  const domain=patterns(limits.width,limits.memory);
  const full=(1n<<BigInt(domain.length))-1n;
  const masks=new Map();
  function literal(t){
    const name=JSON.stringify(t);
    if(!masks.has(name)){
      const flag=domain.map(h=>Number(h[t.ago][t.letter]===t.holds)).join('');
      masks.set(name,BigInt('0b'+flag));
    }
    return masks.get(name);
  }
  function intersection(row,except=-1){
    return row.reduce((v,a,j)=>j===except?v:v&a,full);
  }
  for(const q of book){
    const truth=BigInt('0b'+q.truth);
    for(const positive of [true,false]){
      const target=positive?truth:full^truth;
      const proof=obligations(q.t,limits.width,{positive});
      let result=0n;
      for(const clause of proof.options){
        const masks=clause.map(literal);
        result|=intersection(masks);
        for(let j=0;j<masks.length;j++)assert((intersection(masks,j)&(full^target))!==0n);
      }
      assert.equal(result,target);
    }
  }
});
test('an undefined observation never entails credit and a limit never implies impossibility',()=>{
  const options={width:2,weight:5,memory:2,limit:3000,depth:2};
  const r=repertoire(contracts,options);
  const t=r.conditions.find(q=>q.t.lag===1);
  const g=propose(r,t.id,[0,1],coherences);
  assert.equal(assess(g.result,[]),null);
  assert(g.ends.every(v=>v.status==='possible'));
  assert.throws(()=>assess(g.result,[[true]]));
  assert.throws(()=>propose(r,t.id,[-1,1],coherences));
  assert(imagine({...options,limit:1}).cut);
  assert.throws(()=>compile(contracts,coherences,{...options,limit:1}));
  assert.throws(()=>imagine({width:7,memory:3}));
});
test('reproduce the prior, including the same temporal invention with every explicit goal port withheld',()=>{
  const r=compare(contracts,coherences);
  assert.deepEqual(r,JSON.parse(gunzipSync(readFileSync('docs/unified/evidence/U243a-prior.json.gz'))));
  assert.equal(r.full.entries.length,207);
  assert(r.withoutGoalPorts.entries.every(t=>!t.contract.split('/').includes('goal')));
  assert(r.illustration.steps.options[0].length>=5);
  assert(r.illustration.research.gaps.length);
  assert(r.illustration.research.aims.some(t=>t.schema==='C27'));
});

import {methods} from '../../src/gsa/factors/inquiry-methods.mjs';
import {formulas} from '../../src/gsa/factors/finite-relations.mjs';
import {convention} from '../../src/gsa/factors/relation-signatures.mjs';
test('projected signatures retain all the actual method and operator names',()=>{
  assert.deepEqual([...new Set(contracts.map(t=>t.method))].sort(),Object.keys(methods).sort());
  assert.deepEqual([...new Set(contracts.map(t=>t.formula))].sort(),Object.keys(formulas).sort());
  for(const k of Object.keys(formulas))assert(convention(k).output);
});
