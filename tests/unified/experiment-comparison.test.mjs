import assert from 'node:assert/strict';
import {test} from 'node:test';
import {read} from '../../scripts/unified/harness.mjs';
import {verifyComparison} from '../../scripts/unified/project-comparison.mjs';
const source='538844f64c6e38ff2cc98011fedb3d2a26a65afb';
const study=tag=>{
  const x=read('docs/unified/evidence/'+tag+'-projects.json.gz');
  assert.deepEqual([...new Set(Object.values(x.sources))],[source]);
  const pairs=verifyComparison(x);
  assert(pairs('stock','stockDirect').differences.every(t=>t.equal&&t.review));
  return {x,pairs,metrics:k=>x.arms[k].metrics};
};
test('U677 distinguishes a useful change of position from a possible loss of loose stock',()=>{
  const {x,pairs}=study('U677b'),arms=x.arms;
  const record=k=>arms[k].records.find(r=>r.code==='SS10');
  const baseline=record('stock'),events=x.observations[baseline.trace];
  assert.equal(Object.values(arms).reduce((n,t)=>n+t.metrics.actions,0),26482);
  for(const k of ['relocate','holdStudy','stock','stockDirect','stockSimple','noThreat','quietStock'])
    assert.deepEqual([arms[k].metrics.won,arms[k].metrics.actions],[56,2733]);
  assert(pairs('relocate','stock').differences.every(t=>t.equal));
  assert.equal(arms.earlyRoles.metrics.won,49);
  for(const k of ['removePressure','pricedShift']){
    assert.equal(arms[k].metrics.won,52);
    assert.equal(record(k).won,0);
  }
  const e=events.filter(t=>[3,4].includes(t.i));
  assert.deepEqual(e.map(t=>t.after.receipt.compatible),[[0,1,2],[1]]);
  assert.deepEqual(e.map(t=>t.prior.commitment.status),['preserved','preserved']);
  for(const v of e){
    const rows=v.prior.commitment.loss.rows;
    assert(rows.some(t=>t.moved));
    assert(rows.every(t=>!t.removal));
  }
  const alternative=record('pricedShift');
  assert.deepEqual(x.sequences[alternative.hash],x.sequences[baseline.hash].slice(0,4));
  const spent=alternative.projections.filter(t=>t.commitment?.alternative);
  assert.deepEqual(spent.map(t=>t.commitment.alternative.expanded),[12000,12000]);
  assert.deepEqual(spent.map(t=>t.allowance.edges-t.after.edges),[84000,84000]);
  assert.equal(alternative.projections.at(-1).after.edges,0);
});

test('U677 spends a scarce loose supply on the first step of a plan in two transformed openings',()=>{
  const {x,pairs,metrics}=study('U677d');
  assert.equal(Object.values(x.arms).reduce((n,t)=>n+t.metrics.actions,0),192248);
  const same=(a,b)=>x.arms[a].records.every((r,i)=>x.arms[b].records[i].hash===r.hash);
  for(const [k,n,plus,minus]of [['stock',509,12,0],['removePressure',490,12,19],['pricedShift',495,12,14]]){
    const q=pairs('relocate',k);
    assert.deepEqual([metrics(k).won,q.gained,q.lost],[n,plus,minus]);
  }
  assert.deepEqual([metrics('relocate').won,metrics('stock').actions,metrics('stock').finished],[497,24511,38]);
  assert(same('holdStudy','relocate')&&same('noThreat','relocate'));
  assert(same('stock','stockSimple')&&same('stock','stockDirect'));
  assert.equal(metrics('stock').transitions-metrics('stockSimple').transitions,25);
  for(const [view,d]of [['vertical',4],['halfturn',3]]){
    const record=k=>x.arms[k].records.find(r=>r.code==='SS09'&&r.view===view);
    const a=record('stock'),b=record('relocate');
    const old=x.sequences[b.hash],updated=x.sequences[a.hash];
    assert.deepEqual([a.won,b.won],[6,0]);
    assert.deepEqual(updated.slice(0,2),old.slice(0,2));
    assert.equal(old[2].action,1);
    assert.equal(updated[2].action,d);
    const observation=x.observations[a.trace].find(t=>t.i===3);
    const {loss,link,alternative:v,reuse,selected}=observation.prior.commitment;
    assert.equal(link.id,'reasoning.planning.threats');
    assert.deepEqual(loss.affected,[3]);
    assert.deepEqual([v.status,v.op,v.law,v.matches,v.baseline,v.horizon,v.expanded],
      ['embedded',d,3,[3],[3],50,7878]);
    assert.notEqual(v.planned.bridges,v.displaced.bridges);
    assert.deepEqual([selected,reuse.status,reuse.replace.steps,reuse.prepend.steps,reuse.edges],
      [true,'disrupted',3,4,5]);
    assert.deepEqual(observation.after.receipt.compatible,[3]);
    assert(observation.after.receipt.continued);
    assert.equal(updated.findIndex(t=>t.level===2),52);
  }
});
