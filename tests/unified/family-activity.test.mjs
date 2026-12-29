import assert from 'node:assert/strict';
import test from 'node:test';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
import {spans,check,bindings} from '../../scripts/unified/compile-family-spans.mjs';
import {withCounters,intervals} from '../../scripts/unified/family-meter.mjs';
import {meterTotals} from '../../scripts/unified/family-activity.mjs';

test('all shared declarations, nested functions and constructors have exactly one counted address',()=>{
  const registry=bindings(),built=check();
  const keys=Object.values(built.records).flatMap(t=>t.edits.map(e=>e[1]));
  assert.deepEqual(keys.sort((a,b)=>a-b),registry.functions.map((_,i)=>i));
  assert.equal(new Set(keys).size,built.count);assert(registry.pairs.length>=207);
  assert(!JSON.stringify(built).includes('W001'));
});
test('probes preserve arrows, recursion, generators and constructors and cannot follow a stale offset',()=>{
  const source='class Trace {constructor(x){this.x=x} f(){return this.x}}\n'+
    'const twice=x=>x+x; function* feed(x){function prior(i){return i?prior(i-1)+1:0} yield twice(prior(x))}\n'+
    'new Trace([...feed(3)][0]).f()';
  const names=new Map(['Trace','f','twice','prior','feed'].map((k,i)=>[k,i]));
  const record=spans(source,'unit',names);
  const counts=[0,0,0,0,0],ctx={uFamilySeen:i=>counts[i]++};
  assert.equal(new Script(withCounters(source.replaceAll('\n','\r\n'),record)).runInNewContext(ctx),6);
  assert.deepEqual(counts,[1,1,1,4,1]);assert.throws(()=>withCounters(source+' ',record));
  assert.throws(()=>spans(source,'unit',new Map([['other',0]])));
});
const functions=['a','b','c','d','e'];
const schema=createHash('sha256').update(JSON.stringify(functions)).digest('hex');
const link=slot=>({slot,axes:['comparison']});
const pairs=[{id:'W001',M:link(0),P:link(1)},{id:'W002',M:link(1),P:link(2)},
  {id:'W003',M:link(3),P:link(4)}];
const binding={functions,pairs};
function packet(steps){
  const c=intervals(functions.length);
  c.hit(4);c.start();
  for(const [a,b]of steps){
    for(const v of a)c.hit(v);
    c.event('pilot');for(const v of b)c.hit(v);c.event('result');
  }
  return {steps:steps.length,measurement:{loaded:[0,1,2,3,4],schema,...c.close()}};
}
test('aggregate distinguishes both roles, one game, one decision and one decision with feedback',()=>{
  const a=packet([[[0,0],[1]],[[2],[]],[[3],[]]]),b=packet([[[4],[]],[[],[]]]);
  const r=meterTotals(binding,[a,b],2);
  assert.equal(r.actions,5);assert.equal(r.active,4);assert.equal(r.paired,1);
  assert.equal(r.initial.both,3);assert.equal(r.initial.sameGame,2);assert.equal(r.initial.together,1);
  assert.equal(r.initial.decision,0);assert.equal(r.initial.receipt,0);assert.equal(r.initial.split,1);
  assert.equal(r.initial.unshared,1);assert.equal(r.initial.unsharedTogether,0);
  assert.deepEqual(r.byAxis.comparison,r.initial);
  assert(!JSON.stringify(r).includes('W001'));
  assert(!JSON.stringify(r).includes('windows'));
  assert.deepEqual(meterTotals(binding,[b,a],2),r);
});
test('missing intervals, mismatched schema, uncovered addresses and partial results cannot be reported',()=>{
  const a=packet([[[0],[1]]]),b=packet([[[],[]]]);
  assert.throws(()=>meterTotals(binding,[a],2));
  assert.throws(()=>meterTotals(binding,[a,{...b,steps:2}],2));
  for(const bad of [{loaded:[0]},{schema:'wrong'},{totals:[1,0,0,0,0]},{windows:[[[0],[1],0]]}]){
    assert.throws(()=>meterTotals(binding,[{steps:1,measurement:{...a.measurement,...bad}},b],2));
  }
  const c=intervals(2);c.start();assert.throws(()=>c.event('result'));c.event('pilot');assert.throws(()=>c.close());
});

test('a single shared address is not two distinct calls or an independent paired attribution',()=>{
  const data={functions,pairs:[{id:'W001',M:link(0),P:link(0)}]};
  const t=meterTotals(data,[packet([[[0],[]]]),packet([[[],[]]])],2).initial;
  assert.equal(t.sameAddress,1);assert.equal(t.together,1);assert.equal(t.twoAddressesTogether,0);
  assert.equal(t.twoAddressesDecision,0);assert.equal(t.unsharedTogether,0);
});

test('per-question denominators and unique steps separate shared roles from simultaneous distinct calls',()=>{
  const entry=(slot,...axes)=>({slot,axes});
  const links={functions,pairs:[
    {id:'W001',M:entry(0,'a'),P:entry(1,'b')},
    {id:'W002',M:entry(1,'a'),P:entry(1,'a')},
    {id:'W003',M:entry(2,'b'),P:entry(3,'b')},
    {id:'W004',M:entry(0,'a'),P:entry(0,'a')},
    {id:'W208',M:entry(4,'b'),P:entry(4,'b')}
  ]};
  const first=packet([[[0,1,2],[3]],[[1],[]],[[4],[]]]),second=packet([[[0,1],[]],[[2,3],[]]]);
  const r=meterTotals(links,[first,second],2);
  assert.equal(r.actions,5);assert.equal(r.paired,5);
  assert.deepEqual(r.stepsWith,{initial:4,distinct:3,before:3,dedicated:2});
  assert.equal(r.byAxis.a.pairs,2);
  assert.equal(r.byAxis.b.pairs,1);
  assert.deepEqual(r.sidesByAxis.a.M,{contracts:3,called:3,before:3,after:0,distinct:2,distinctCalled:2});
  assert.equal(r.sidesByAxis.b.P.contracts,2);assert.equal(r.sidesByAxis.b.P.after,1);
  const sparse=meterTotals(links,[packet([[[1],[]]]),packet([[[],[]]])],2);
  assert.equal(sparse.sidesByAxis.a.M.called,1);
  assert.equal(sparse.sidesByAxis.b.M.called,0);
  assert.equal(sparse.sidesByAxis.b.P.called,1);
  assert.equal(sparse.byAxis.b.together,0);
  assert.equal(sparse.stepsWith.distinct,0);
});
