import assert from 'node:assert/strict';
import test from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {allowance,projectTerms} from '../../src/gsa/knowledge/common/term-relations.mjs';
import {begin,emptyMemory,attribute,forecastChange,closure,sites,compareEffect,
  advance,orders,reading} from '../../src/gsa/knowledge/common/term-effects.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';

import {plain} from '../../src/gsa/knowledge/common/knowledge.mjs';
import {proposeTerms} from '../../src/gsa/knowledge/common/term-projects.mjs';
const account=(direct=false,override={})=>allowance(measure({...initialEffort(),...override},{direct}));
const alternatives=(...words)=>words.map(word=>({word}));
function request(kinds,links,free,fixed,word=free[1]){
  return {relation:{words:kinds.map(kind=>({kind})),links,focus:{word}},
    law:{fixed,free,missing:fixed?links.flat():[word]}};
}
test('a relation can operate on a sequence of blocks and an intermediate alphabet',()=>{
  const q=request([0,1,1,2,0,2],[[0,1],[2,3]],[4,5],false);
  const terms=[[3,1],[4],[4],[8,9],[3,1,3,1],[5,5,5,5]];
  const solution=projectTerms(q,terms,null,account());
  assert.equal(solution.length,2);
  assert.deepEqual(solution.rows[0].target[5],[8,9,8,9]);
  assert.deepEqual(solution.rows[0].trace.map(x=>x.length),[2,2]);
  assert.equal(projectTerms(q,terms,null,account(),{oneHop:true}).rows.length,0);
  q.relation.focus.word=4;
  terms[5]=[8,9,8,9];terms[4]=[0,0,0,0];
  assert.deepEqual(projectTerms(q,terms,null,account()).rows[0].target[4],[3,1,3,1]);
});
test('different consequences of the same input do not select the first interpretation',()=>{
  const q=request([0,1,0,1,0,1],[[0,1],[2,3]],[4,5],false);
  const r=projectTerms(q,[[0],[2],[0],[3],[0],[4]],null,account());
  assert(r.ambiguous&&r.admissible===2&&!r.rows.length);
});
test('a correlated adjustment is an indivisible domain',()=>{
  const q=request([1,2,1,2],[[0,1]],[2,3],true);
  const d=[alternatives([9,3],[2,6]),alternatives([4]),alternatives([9,6]),alternatives([4])];
  const run=bill=>projectTerms(q,null,d,bill);
  assert.equal(run(account()).rows.length,0);
  d[0].push({word:[9,6]});
  const result=run(account());
  assert.equal(result.rows.length,1);
  assert.deepEqual(result.rows[0].target[0],[9,6]);
  assert(result.rows[0].reversible);
  assert.deepEqual(run(account(true)),result);
  const short=account(false,{search:1});
  assert.equal(run(short).rows.length,0);
  assert(short.used.cut);
});
test('a refreshed obligation can invalidate a locally usable previous valuation',()=>{
  const q=request([1,2,1,2],[[0,1]],[2,3],true);
  const d=[alternatives([3]),alternatives([4],[5]),alternatives([3]),alternatives([4])];
  const run=(witness,options={})=>projectTerms(q,null,d,account(),options,new Set(),witness);
  const first=run().rows[0];
  assert(run(first).resumed);
  assert(!run(first,{rebuild:true}).resumed);
  d[3]=alternatives([5]);
  const checked=run(first),blind=run(first,{cacheOnly:true});
  assert(!checked.resumed&&blind.cached);
  assert.deepEqual(checked.rows[0].target[1],[5]);
  assert.deepEqual(blind.rows[0].target[1],[4]);
  const refused=new Set([JSON.stringify(checked.rows[0].target)]);
  assert(!projectTerms(q,null,d,account(),{},refused,checked.rows[0]).rows.length);
});
test('a conflicting effect replaces an inherited local law without editing the source',()=>{
  const s=begin(emptyMemory());
  assert.equal(attribute(s,4,8,1,['a'],['b']).added,1);
  const t=begin(s),p={word:0,affected:[0]};
  const read=(z,d,v,opts={})=>forecastChange(z,d,p,[[v]],8,4,opts);
  assert(read(t,1,'a').prior);
  assert(read(t,2,'b').inverse);
  assert(read(t,2,'b',{noInverse:true}).partial);
  assert.equal(attribute(t,4,8,1,['a'],['z']).status,'replacement');
  assert.equal(read(t,1,'a').predictions[0],'z');
  assert(!read(t,1,'a').prior);
  assert.equal(read(s,1,'a').predictions[0],'b');
  const domain=closure(t,4,8,['a'],[1,2],account());
  assert.deepEqual(domain.active.map(z=>z.word),[['a'],['z']]);
  assert(closure(t,4,9,['a'],[1,2],account()).active.length===1);
});
test('rotation is a revisable equivalence, unrelated changes are not learned as a local law',()=>{
  const x={forms:[{patch:{a:2,b:1,tokens:[1,0]}},{patch:{a:1,b:2,tokens:[0,1]}}],
    words:[{symbols:[0,1]}]};
  const cache=new Map(),r=n=>new Set(reading(x,n,cache).flat()).size;
  assert.equal(r(1),2);
  assert.equal(r(4),1);
  const diff=compareEffect([[1,4],[2]],[[3,4],[8]],{word:0,affected:[0]});
  assert.deepEqual(diff.changed,[0]);assert.deepEqual(diff.others,[[1,0]]);
});
test('focus motion generalizes to the other axis and wraps in the model',()=>{
  const q=request([1,2,1,2],[[0,1]],[2,3],false);
  Object.assign(q.relation,{axes:[1],places:[[2,4],[2,9],[7,4],[7,9]],
    focus:{word:3,affected:[1]}});
  q.relation.words[3].symbols=[1,2,3];
  const all=sites(q),a=orders(q.relation,all);
  assert.equal(all.length,3);
  assert.equal(advance(a[0],2,2,1),0);
  assert.equal(advance(a[0],0,1,1),2);
});
test('a controllable premise without a known target still has a recordable exploration',()=>{
  const q=request([1,2,1,2],[[0,1]],[2,3],true);
  q.id='role';q.law.assumption='relation';
  Object.assign(q.relation,{axes:[0],places:[[1,1],[2,1],[1,2],[2,2]],
    focus:{word:0,affected:[0]},forms:[[1],[1,1],[1,1,1]].map(tokens=>({patch:{a:tokens.length,b:1,tokens}}))});
  [0,1,0,2].forEach((n,i)=>q.relation.words[i].symbols=[n]);
  const current={terms:begin(emptyMemory())};
  const {offers}=proposeTerms([q],{cost:account().cost,menu:[1,2,3,4],remaining:10},{forget:true},current);
  assert(offers.length>0);
  for(const p of offers){
    assert.equal(p.constraint,'term-examine');
    assert.equal(p.basis[0].condition,null);
    plain(p.basis);
  }
});
test('the control graph exposes domain kernels without an answer or steering procedure',async()=>{
  const {createCommon,receipt}=await detached('term-inquiry');
  assert.deepEqual(receipt['gsa/factors/synthesis.mjs'].parts,[[9,29]]);
  assert.deepEqual(receipt['gsa/factors/operators.mjs'].parts,[[4,4],[7,11],[17,48]]);
  assert.deepEqual(receipt['gsa/factors/equations.mjs'].parts,[[1,1],[3,57]]);
  assert(!Object.keys(receipt).some(k=>/\/(?:missing|table-trials|reconstruction)\.mjs$/.test(k)));
  for(const terms of [{target:[1,2]},{firstAction:3},{name:'admission'},{forget:1}])
    assert.throws(()=>createCommon({terms}));
});