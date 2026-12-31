import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {stocks} from '../../scripts/unified/endowment-study.mjs';
import {watched} from '../../scripts/unified/inquiry-study.mjs';
import {variants} from '../../scripts/unified/lineage-comparison.mjs';

const enrollment=Array.from(stocks());
const source=enrollment.find(e=>e.base===3&&e.truth.law==='refusal'&&e.truth.remaining===7);
async function run(arm){
  const {createCommon}=await detached('inherited');
  return watched(source.create,()=>createCommon(variants[arm]),new Map(),true);
}
test('the gap triggers a constraint before choice without introducing a specialist choice',async()=>{
  const ordinary=await detached('inquiry'),linked=await detached('inherited');
  const name='gsa/knowledge/atlas/protect-schedule.mjs';
  assert(!ordinary.receipt[name]);
  assert.deepEqual(linked.receipt[name].parts,[[1,37],[39,41]]);
  assert(!Object.keys(linked.receipt).some(t=>/inventory-reader/.test(t)));
  const a=await run('model');
  const e=a.events[0];
  const measurement=e.details.at(-1);
  assert.equal(measurement.affordability,3);
  assert.equal(measurement.compatible,2);
  assert.equal(measurement.calls,1);
  assert.deepEqual(measurement.result.retained.slice().sort(),['dependent','exclude-linked','spent']);
  assert.deepEqual(measurement.common.eligible,[0,2,4]);
  assert(!JSON.stringify(measurement.result).includes('command'));
  assert.equal(measurement.certificates,3);
  assert.equal(e.proof.project.conditioned,true);
  assert.equal(a.credit,true);
  assert.equal(a.commands,7);
});
test('withdrawing only decision rights preserves calculations, reinstating them restores behavior',async()=>{
  const a=await run('model'),b=await run('right'),c=await run('model');
  const [x,y]=[a,b].map(r=>r.events[0]);
  assert.equal(a.history,c.history);
  assert.equal(b.credit,false);
  assert.deepEqual(x.proof.candidates,y.proof.candidates);
  assert.deepEqual(x.proof.cost,y.proof.cost);
  assert.deepEqual(x.preferred,y.preferred);
  assert.notDeepEqual(x.command,y.command);
  assert.equal(y.updates[0].refused,true);
  assert.equal(y.updates[0].withdrawn,true);
});
test('a typed effect is required, linkage alone is not authority',async()=>{
  for(const arm of ['broken','misbound','parent','blocked']){
    const a=await run(arm);
    assert.equal(a.events[0].details.at(-1).calls,0);
    assert(!a.credit);
  }
  const a=await run('model');
  for(const name of ['permuted','direct','flat'])assert.equal((await run(name)).history,a.history);
});
