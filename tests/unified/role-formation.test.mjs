import test from 'node:test';
import assert from 'node:assert/strict';
import {read,sum} from '../../scripts/unified/harness.mjs';
const examine=tag=>{
  const data=read('docs/unified/evidence/'+tag+'-roles.json.gz');
  for(const a of data.arms){
    assert.equal(sum(a.rows,r=>r.replay),a.replayed);
    assert.equal(sum(a.rows,r=>r.won),a.won);
    for(const t of a.rows){
      assert.equal(t.decisions.length,t.replay);
      assert(t.maxBranches<=32);
      for(const v of Object.values(t.budget))assert(v>=0);
    }
  }
  const direct=data.pairs.find(r=>r.a==='both'&&r.b==='direct');
  assert.deepEqual(direct.changes,[]);
  assert.deepEqual(direct.interpretations,[]);
  return Object.fromEntries(data.arms.map(t=>[t.key,t]));
};

test('Observation establishes selectable status and leaves the previous assignment open',()=>{
  const x=examine('U645b');
  const r=x.both.rows[0];
  for(const peer of [x.pressure,x.noMatch,x.noSplit])assert.equal(peer.rows[0].hash,x.initial.rows[0].hash);
  assert.equal(r.won,0);
  assert.equal(x.recognition.rows[0].replay,1);
  assert.equal(r.trials[0].status,'reclassified');
  assert.equal(r.trials[0].role.site,r.trials[0].active);
  assert.deepEqual(r.trials.slice(1).map(t=>[t.prior,t.left]),[[5,3],[3,1]]);
  assert.deepEqual(r.laws.map(a=>a.length),[5,5,1]);
  const finish=r.trials[2];
  assert.deepEqual(finish.laws[finish.compatible[0]],{from:[-1,0],to:[0,0]});
  assert.equal(x.noReading.rows[0].trials[0].status,'unresolved-role');
});

test('Changing the projection changes which candidate the observer tries first',()=>{
  const x=examine('U645c');
  const known=x.both.rows.map(r=>r.trials[0].status);
  assert.equal(known.filter(t=>t==='retained').length,5);
  assert.equal(known.filter(t=>t==='reclassified').length,6);
  assert.equal(x.both.won,0);
});

test('Time pressure alone causes a measurable loss on the ten open starts',()=>{
  const x=examine('U645d');
  assert.deepEqual([x.initial,x.recognition,x.pressure,x.both].map(a=>a.won),[41,41,38,38]);
  const changed=x.both.rows.filter((t,i)=>t.won<x.initial.rows[i].won);
  assert.deepEqual(changed.map(t=>t.code),['SS08']);
});
