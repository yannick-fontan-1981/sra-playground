import test from 'node:test';
import assert from 'node:assert/strict';
import { digest,evidence,read } from '../../scripts/unified/harness.mjs';
import { inspectStudy } from '../../scripts/unified/contact-audit.mjs';
import { contrast } from '../../scripts/unified/reaction-matrix.mjs';

const row=(i,pattern)=>({case:[i,'x'],values:pattern.split('').map(c=>({won:+c,path:c,
  optimal:0,length:2,cpuUs:1,ms:3,mistaken:0,forecasts:0,matched:0,witness:0,refused:0,
  anticipated:0,changed:0,verified:0}))});
test('cancellation inside a layout remains visible in the causal cells',()=>{
  const d=contrast([row(0,'0001'),row(0,'1110'),row(1,'0110'),row(2,'1011')]);
  assert.deepEqual(d.totals.map(x=>x.won),[2,2,3,2]);
  assert.equal(d.interaction,-1);
  assert.equal(d.joint.length,1);
  assert.equal(d.interference.length,1);
  assert.deepEqual(d.deltas,[0,0,0]);
  assert.equal(d.gain.length,1);
  assert.equal(d.loss.length,1);
  assert.equal(d.layout.tied,3);
  assert.equal(d.layout.signTwoSided,1);
});
test('paired signs use only non-tied distinct layouts',()=>{
  const d=contrast([row(0,'01'),row(0,'01'),row(1,'00'),row(2,'01'),row(3,'01')]);
  assert.equal(d.interaction,null);
  assert.equal(d.layout.positive,3);
  assert.equal(d.layout.signTwoSided,0.25);
  assert.deepEqual(d.joint,[]);
});
test('forecast dates start at the proposal, with prior physical contacts counted separately',()=>{
  const {reg,packets}=read(evidence+'U59l-dev.json.gz');
  const record=packets.find(p=>p.run.unified.decisions.findIndex(d=>d.contactChoice)>0);
  const r=inspectStudy(reg,record);
  assert.equal(r.firstContact,r.proposed+r.approach-1);
  assert.equal(r.touchedBefore,false);
  assert.equal(r.movedBefore,false);
  const choice=record.run.unified.decisions[r.proposed-1].contactChoice;
  choice.selected.approach++;
  choice.prior.approach++;
  record.hash=digest(record.run);
  assert.throws(()=>inspectStudy(reg,record));
});
