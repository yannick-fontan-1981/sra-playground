import test from 'node:test';
import assert from 'node:assert/strict';
import {asset,evidence} from '../../scripts/unified/material-projects-verdict.mjs';
import {read} from '../../scripts/unified/harness.mjs';
const b=read(asset),r=b.report;
const get=(code,a='model')=>b.items.find(t=>t.arm===a&&t.result.code===code).result;
test('the duration of an interruption is recovered from observations, independently of the winning score',()=>{
  assert.equal(b.items.length,600);
  assert.equal(r.total,29814);
  assert(r.audit.every(t=>t.direct&&t.stable));
  const q=r.material.model.SS04.prefixes.find(t=>t.used);
  assert(q.offered);
  assert.deepEqual([q.at,q.length],[219,15]);
  const h=q.occupation[0];
  assert.equal(h.first,233);
  assert.deepEqual(h.readings.slice(0,14),['agents',...Array(11).fill('vacant'),'agents','crates']);
  assert.equal(h.readings.at(-1),'credit');
  assert.equal(r.deltas.SS04.refuse.delta,1);
});
test('a terrain assignment needs public past transformations, and local readings have their own forecast',()=>{
  const a=r.material.model.SS07,m=get('SS07');
  assert.equal(a.acquired.length,9);
  assert.equal(new Set(a.acquired.map(t=>t.domain)).size,6);
  assert.equal(a.uses.length,1);
  assert.deepEqual([a.uses[0].at,a.uses[0].from,a.uses[0].support],[432,344,6]);
  assert(!a.local.length);
  const x=structuredClone(m);
  x.events[431].material.source=911;
  assert.throws(()=>evidence(x,{substrates:true,materials:true,interim:true}));
  assert.deepEqual(r.material.current.SS07.local.map(t=>[t.at,t.adopted]),
    Array.from({length:3},()=>[445,true]));
  assert.equal(get('SS07','current').hash,m.hash);
  assert.equal(get('SS07','history').hash,m.hash);
  assert.equal(get('SS07','paint').hash,get('SS07','prior').hash);
  assert.deepEqual(r.joint[0].levels,[7,7,7,7]);
});