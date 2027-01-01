import test from 'node:test';
import assert from 'node:assert/strict';
import {restrict} from '../../src/gsa/knowledge/common/binding-domains.mjs';
import {domains} from '../../src/gsa/knowledge/atlas/contracts.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';

const marks=(n,drop,weight=1)=>({weight,basis:'exclude-'+drop,
  accepts:Array.from({length:n},(_,i)=>i!==drop)});
const account=(direct=false,extra={})=>measure({...initialEffort(),...extra},{direct});

test('neither the atlas nor the direct witness accepts an oversized question in one debit',()=>{
  const fits=Array(512).fill([1]);
  assert(domains.rows(fits)&&!domains.rows([...fits,[1]]));
  assert(!domains.rows([Array(513).fill(0)]));
  for(const n of [511,512,513,1024,1025])for(const direct of [true,false]){
    const meter=account(direct),t=restrict(n,[marks(n,1)],meter);
    assert.deepEqual(t.live,Array.from({length:n},(_,i)=>i).filter(i=>i!==1));
    const r=meter.report();
    assert.equal(r.spent.edges,n);assert.equal(r.branches,Math.ceil(n/512));
    assert.equal(r.calls.length,direct?0:r.branches);
  }
});
test('conditions from distinct pages apply simultaneously to all candidate rows',()=>{
  const n=514,tests=Array.from({length:513},(_,i)=>marks(n,i));
  const meter=account(),t=restrict(n,tests,meter);
  assert.deepEqual(t.live,[513]);
  assert.equal(meter.report().branches,4);
  assert.equal(meter.report().spent.edges,513*514);
  assert.deepEqual(t,restrict(n,tests,account(true)));
  const all=restrict(n,[...tests,marks(n,513)],account());
  assert(all.conflict&&!all.live.length);
});
test('a partial budget cannot silently select from the first block',()=>{
  for(const [n,extra]of [[513,{tests:1}],[513,{edges:512}],[512*32+1,{}]]){
    const meter=account(false,extra),t=restrict(n,[marks(n,1)],meter);
    assert.deepEqual(t,{rounds:[],cut:'restriction-budget',live:[]});
    assert.equal(meter.report().branches,0);assert.equal(meter.report().calls.length,0);
  }
});
test('a missing answer on the last page discards every survivor',()=>{
  const cost=account();
  let seen=0;
  const q={ask(name,args,source){
    if(++seen===2)return {status:'unavailable'};
    return cost.q.ask(name,args,source);
  }};
  const t=restrict(513,[marks(513,0)],{...cost,q});
  assert.equal(t.cut,'missing-restriction');
  assert.deepEqual(t.live,[]);assert.equal(cost.report().branches,2);
});
test('noncontiguous survivors keep their global identities and deduplicated costs',()=>{
  const n=1099,subset=Array.from({length:n},(_,i)=>i%2===0);
  const p={accepts:subset,weight:2,basis:'even'};
  const meter=account(),t=restrict(n,[marks(n,1028),p,p],meter);
  assert.deepEqual(t.live,subset.flatMap((ok,i)=>ok&&i!==1028?[i]:[]));
  assert.equal(meter.report().branches,5);
  assert.equal(meter.report().spent.edges,n+550);
});