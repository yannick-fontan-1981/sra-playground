import assert from 'node:assert/strict';
import test from 'node:test';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {assign} from '../../src/gsa/knowledge/common/source-allocation.mjs';
import {maintain} from '../../src/gsa/knowledge/common/service-window.mjs';
import {specialize} from '../../src/gsa/knowledge/common/service-domains.mjs';
import {plansFor,answerFor} from '../../scripts/unified/relational/service-cases.mjs';
import {keyFor,signatures} from '../../scripts/unified/relational/service-contrasts.mjs';

const ledger=()=>measure(initialEffort(),{direct:true});
const terms={count:'origins',quota:'exact',distribution:'joint',sharing:'free'};
const proof={interval:'bounded',identity:'any',strength:'single',handover:'overlap'};

test('raw multiplicity cannot prune a valid common-origin plan',()=>{
  const p={offers:[[0],[0],[]],required:[0,1],need:[1,0],origins:[0,0,1],budget:2};
  assert.deepEqual(assign(p,terms,ledger()).plans,[[1,1,0]]);
  assert.equal(assign(p,{...terms,count:'offers'},ledger()).state,'no');
  assert.equal(assign({...p,origins:null},terms,ledger()).state,'unknown');
  assert.equal(assign({...p,origins:[5,5,0]},terms,ledger()).state,'yes');
  assert.equal(assign({...p,origins:[5,4,0]},terms,ledger()).state,'no');
  assert.equal(assign({...p,required:[2]},terms,ledger()).state,'no');
});
test('two names cannot spend one restricted source for different obligations',()=>{
  const p={offers:[[0],[1],[0,0,1]],required:[0,1],need:[1,1],origins:[0,0,1],budget:3};
  assert.equal(assign(p,terms,ledger()).state,'yes');
  assert.equal(assign(p,{...terms,sharing:'single'},ledger()).state,'no');
  for(const c of specialize('allocate').candidates){
    const actual=assign(p,c,ledger());
    assert.equal(keyFor(actual.plans),plansFor(p,c));
    const r=assign({...p,origins:[7,7,3]},c,ledger());
    assert.deepEqual(actual,r);
  }
});
test('a visible interruption can be safer than an unauthorized intermediate service',()=>{
  const observation={frames:[[1,0,0],[0,-1,0],[1,0,0],[1,0,0]],original:0,authority:[]};
  const r=maintain(observation,proof,ledger());
  assert.equal(r.state,'unknown');assert.equal(r.reason,'indistinguishable');
  assert.equal(answerFor(observation,proof,0),'yes');
  assert.equal(answerFor(observation,proof,1),'no');
  for(const c of specialize('maintain').candidates)
    assert.equal(maintain(observation,c,ledger()).state,answerFor(observation,c));
});
test('authorization is directional and makes no inference between ticks',()=>{
  const p={frames:[[1,0,0],[1,0,0],[0,1,0],[0,1,0]],original:0,authority:[[0,1]]};
  const t={...proof,handover:'delegated',interval:'continuous'};
  assert.equal(maintain(p,t,ledger()).state,'yes');
  assert.equal(maintain({...p,authority:[[1,0]]},t,ledger()).state,'no');
  assert.equal(maintain({...p,authority:[[0,2],[2,1]]},t,ledger()).state,'no');
  assert.equal(maintain(p,{...t,identity:'initial'},ledger()).state,'no');
  assert.equal(maintain({...p,authority:null},t,ledger()).state,'unknown');
});
test('a budget cut never passes as absence or a unique assignment',()=>{
  const p={offers:[[0],[1],[0,0,1]],required:[],need:[1,1],origins:[0,0,1],budget:3};
  const q={frames:[[1,0,0],[0,-1,0],[1,0,0],[1,0,0]],original:0,authority:[]};
  for(const [f,input,rule]of [[assign,p,terms],[maintain,q,proof]]){
    const c=ledger();f(input,rule,c);
    const full=c.report();
    for(const k of ['edges','search','walks','tests']){
      const low=ledger();
      low.budget[k]=full.spent[k]-1;
      const r=f(input,rule,low);
      assert.equal(r.reason,'limit');assert(!r.plans);
    }
  }
});
test('row and column signatures answer different questions',()=>{
  const z=signatures([[0,0,1],[0,0,1],[1,1,0],[1,1,1]],3);
  assert.deepEqual(z.groups,[[0,1],[2]]);
  assert.equal(z.situations,3);
});