import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {summarize} from '../../scripts/unified/field-examiner.mjs';
const source='abc86f1ba20c244e7ee315af7535b014d653e288';
const obtain=tag=>{
  const x=read(evidence+tag+'-fields.json.gz');
  assert.equal(x.source,source);
  assert.deepEqual(summarize(x),x.metrics);
  return x;
};

test('U692: prediction before an actual public contact including choices made elsewhere',()=>{
  const {rows,metrics}=obtain('U692b');
  const selected=rows.filter(t=>t.k==='reconstruct');
  const answered=selected.flatMap(t=>t.answered);
  assert.equal(selected.length,30);
  assert.equal(selected.flatMap(t=>t.opening).length,190);
  const f=k=>[k.steps,k.openings,k.offers,k.same,k.predictions,k.measured,k.confirmed];
  assert.deepEqual(f(metrics.reconstruct),[2913,13,150,95,137,125,125]);
  for(const k of ['direct','local','frozen'])assert.deepEqual(f(metrics.reconstruct),f(metrics[k]));
  assert.equal(answered.filter(t=>t.ret.measured&&!t.same).length,42);
  assert.equal(answered.filter(t=>t.ret.measured&&t.same).length,83);
  assert.equal(Math.max(...answered.map(t=>t.prior.belief.project.branches)),23);
  const first=selected.find(t=>t.code==='SYME').answered[0];
  assert.deepEqual(first.prior.belief.command.p,[37,5]);
  assert.deepEqual(first.prior.command.p,[13,23]);
  assert.deepEqual(first.prior.receipt.expected.find(t=>t.scope==='contact').changes,[[28,9]]);
  assert.deepEqual(first.ret.changed,[[28,9]]);
  assert.deepEqual(first.ret.live,['contact']);
  assert(selected.find(t=>t.code==='FT09').answered.every(t=>!t.ret.measured&&!t.same));
});

test('U692: two exposed free starts need different structures and one needs their composition',()=>{
  const {rows,metrics}=obtain('U692c');
  const arm=k=>rows.filter(t=>t.k===k);
  const completed=k=>arm(k).filter(t=>t.row.finished).map(t=>t.code);
  assert.deepEqual(completed('reconstruct'),['DNOI','SYME']);
  assert.deepEqual(completed('noTranslation'),['SYME']);
  assert.deepEqual(completed('noReflection'),['DNOI']);
  assert.deepEqual(completed('noComposition'),['DNOI']);
  assert.equal(metrics.noComposition.won,9);
  assert.equal(metrics.rare.won,3);
  assert.equal(metrics.rare.games,0);
  assert.equal(metrics.noMode.steps,0);
  assert.equal(Object.values(metrics).reduce((n,t)=>n+t.steps,0),870);
  for(const k of ['direct','local','frozen'])
    assert.deepEqual(arm(k).map(t=>t.row.hash),arm('reconstruct').map(t=>t.row.hash));
  for(const [code,cost] of [['DNOI',[3,6,8,12,18,12]],['SYME',[9,12,15,8,14,20]]]){
    const row=arm('reconstruct').find(t=>t.code===code).row;
    assert.deepEqual(row.cost,cost);
    assert.equal(row.challenger.counts.selected,row.steps.length);
    assert.equal(row.decisions.filter(d=>d.replyA.measured).length,row.steps.length-6);
  }
});
