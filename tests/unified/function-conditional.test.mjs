import test from 'node:test';
import assert from 'node:assert/strict';
import {read,sum} from '../../scripts/unified/harness.mjs';
import {commonPlaces} from '../../scripts/unified/access-baseline.mjs';

const a=read('docs/unified/evidence/C7h-access.json.gz');
const b=read('docs/unified/evidence/C7i-access.json.gz');
const layers=Object.fromEntries(a.arms.map(t=>[t.key,t.rows[0]]));
const reference=layers.reconstructed;

test('The strict arm has no joint fallback, goal order, or supplied requirement',()=>{
  const arm=a.arms.find(x=>x.key==='reconstructed');
  assert.deepEqual(arm.config,{functional:true,projectFunctions:true,staticSchedule:true});
  assert.equal(reference.won,8);
  assert.equal(reference.replay,277);
  assert.equal(reference.plans.length,10);
  assert.equal(reference.maxBranches,22);
  assert.equal(reference.profile.spent.search,6006);
  assert.equal(reference.profile.spent.edges,24258);
  for(const t of reference.plans){
    const {conditional:c}=t.protocol.report;
    assert(t.decomposition);
    assert.equal(c.status,'verified');
    assert.deepEqual(t.protocol.schedule.map(x=>x.kind),c.order.map(i=>c.model.operators[i].task.kind));
    assert(Object.values(t.effort).every(n=>n>=0));
    assert(c.events.some(e=>e.id==='reasoning.planning.strips'&&e.status==='used'));
  }
  const {changes:[first]}=a.pairs.find(t=>t.a==='dynamic'&&t.b==='reconstructed');
  assert.equal(first.step,69);
  assert.equal(first.control.prior,first.treatment.prior);
  assert.deepEqual([first.control.step,first.treatment.step],[4,2]);
  assert.equal(first.delta,0);
  assert.equal(first.commands,-6);
});
test('Missing and coupled effects, changes of context, and abstentions are explicit',()=>{
  const p=reference.plans[2];
  assert.deepEqual(p.protocol.schedule.map(t=>[t.kind,t.i,...t.requirements.map(x=>x.site)]),
    [['prepare',0,41],['provide',1,23,48],['finish',0]]);
  assert.deepEqual(p.protocol.schedule[1].requirements.map(t=>t.holder),['agent','cargo']);
  assert(reference.plans[4].protocol.report.conditional.deficits.some(x=>x.site===56&&x.load));
  assert(reference.uses.some(t=>t.i===139&&t.measurements.some(x=>x.load&&x.status==='released')));
  assert.deepEqual(reference.changes.map(t=>t.i),[248,272]);
  assert.deepEqual(reference.plans.slice(-2).map(p=>p.protocol.report.conditional.used.walks),[1,1]);
  assert.deepEqual(reference.plans.at(-1).protocol.report.conditional.local.map(x=>x.expanded),[0,0,0,3,0]);
  assert.equal(layers.noResidual.won,7);
  assert.equal(layers.noResidual.last.walks,0);
  assert(layers.noResidual.last.search>59000);
  for(const arm of ['formerOnly','only','noCombinedSearch'])assert.equal(layers[arm].won,2);
  assert.equal(layers.noCombinedEffect.won,1);
  for(const arm of ['noCargo','noTemporary','noReconnect','noLoad','noSolver','noWithdrawal'])
    assert.equal(layers[arm].won,0);
  for(const arm of ['jointReserve','noConditionalTiming','noProtection','directConditional',
    'noConditionalExports','recovery'])assert.equal(layers[arm].hash,reference.hash);
  for(const arm of ['directConditional','noConditionalExports'])
    assert.equal(layers[arm].interpretation,reference.interpretation);
  assert.equal(layers.recovery.profile.spent.search,3767);
});
test('Ten authorized starts. No claim of external improvement or benefit of the registry',()=>{
  assert.equal(a.arms.length,19);
  assert.equal(sum(a.arms,t=>t.steps),2738);
  assert.equal(b.arms.length,4);
  for(const x of b.arms){
    assert.deepEqual(x.rows.map(r=>r.code),commonPlaces);
    assert.equal(x.won,41);
    assert.equal(x.steps,x.key==='dynamic'?1883:1877);
    for(const r of x.rows){
      assert.equal(r.replay,r.decisions.length);
      assert(r.maxBranches<=32);
      if(r.code!==reference.code){
        assert.equal(r.hash,b.arms[0].rows.find(t=>t.code===r.code).hash);
        assert.equal(r.plans.length,0);
      }
    }
  }
  const pair=b.pairs.find(t=>t.a==='reconstructed'&&t.b==='directConditional');
  assert.deepEqual(pair.changes,[]);
  assert.deepEqual(pair.interpretations,[]);
});
