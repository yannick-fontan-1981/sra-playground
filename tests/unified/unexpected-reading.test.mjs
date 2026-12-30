import test from 'node:test';
import assert from 'node:assert/strict';
import {readings,reviseAtTest} from '../../src/gsa/factors/unexpected-reading.mjs';
import {split,form,repeatAudit} from '../../scripts/unified/separate-probe.mjs';

const intent={left:'gain/member/2/1',mode:'single'};
const read=x=>readings('intersection',[],x);
test('a probe cannot be a commitment, in either direction of the partition',()=>{
  assert.deepEqual(split(1,false),[]);
  const s=split(4,true);
  assert.deepEqual(s,[{probes:[0,2],moves:[1,3]},{probes:[1,3],moves:[0,2]}]);
  for(const {probes,moves}of split(6,false)){
    assert.equal(probes.length,1);assert.equal(moves.length,5);
    assert(!moves.includes(probes[0]));
  }
  const f=(p,k)=>form('intersection','probe',[],k,p);
  const known=[[[2],[2],[],[]],[[],[],[2],[2]]];
  assert.throws(()=>f({probes:[0],moves:[0,2,3]},known));
  assert.throws(()=>f({probes:[0],moves:[1,2]},known));
  const withheld=t=>f(s[0],[...known,t].slice(0,-1));
  const a=withheld([[4],[],[],[]]),b=withheld([[],[5],[6],[]]);
  assert.deepEqual(a,b);
  const q=a.tasks.find(t=>t.masks);
  assert(q);assert.deepEqual(q.masks,[2,4]);
  assert(Object.values(q.choices).every(j=>j>=0&&j<2));
});
test('an unforeseen reading may preserve the permission without confirming a prediction',()=>{
  const r=reviseAtTest([2,4,4],[read([2,4,5,6]),read([3]),read([])],read([2,3]),intent);
  assert(r.unknown);assert(!r.changedPermission);assert.equal(r.shared,0);
  assert.equal(r.similar,4);assert.equal(r.vote,4);assert.equal(r.permission,2);
  assert.equal(r.combined,2);
  assert(reviseAtTest([1,4],[read([2]),read([2,3])],read([4]),intent).changedPermission);
  assert.equal(reviseAtTest([2,4],[read([2]),read([])],read([]),intent).shared,4);
  assert.equal(reviseAtTest([2,4],[read([2]),read([])],read(null),intent),undefined);
  assert.throws(()=>reviseAtTest([2],[read([]),read([1])],read([]),intent));
});
test('successful reuse and correct predictions about other moves are distinct',()=>{
  const t=repeatAudit([{cases:[{items:[{truth:6,probes:{
    ordinary:{action:2,j:0},pair:{action:4,j:0},decision:{action:1,j:1}}}]}]}]);
  assert.equal(t.ordinary.reuse,1);assert.equal(t.ordinary.correct,1);
  assert.equal(t.pair.correctDifferent,1);assert.equal(t.decision.positive,0);
});
import {alternativeReadings} from '../../scripts/unified/permission-controls.mjs';

test('changing the question for revision never changes the available actions or the objective',()=>{
  const other={left:'gain/member/3/1',mode:'single'};
  const a=alternativeReadings([2,4],[read([2]),read([3])],read([2,4]),intent,[intent,other]);
  assert.deepEqual(a.correct,[2]);assert.deepEqual(a.shifted,[4]);
  assert.deepEqual(a.reverse,[4]);assert.deepEqual(a.other,[2]);
  assert.deepEqual(a.other,a.matched);
  const b=alternativeReadings([2,4],[read([2]),read([3])],read([2,3]),intent,[intent,other]);
  assert.deepEqual(b.correct,[2]);assert.deepEqual(b.other,[4]);
  const c=alternativeReadings([2,4],[read([2]),read([3])],read([2,3]),intent,[intent]);
  assert.deepEqual(c.other,[]);
  assert.throws(()=>alternativeReadings([2,4],[read([2]),read([3])],read([2]),intent,[intent]));
});
