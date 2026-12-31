import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest,sum} from '../../scripts/unified/harness.mjs';

const fixture=id=>read('docs/unified/evidence/'+id+'-projects.json.gz');
function check(x){
  const {arms:a,pairs,sequences,observations}=x;
  for(const [hash,v]of Object.entries(sequences))assert.equal(digest(v),hash);
  for(const [h,traces] of Object.entries(observations)){
    assert.equal(h,digest(traces));
    for(const t of traces)assert.equal(t.seal,digest(t.prior));
  }
  for(const {metrics:m,records} of Object.values(a)){
    assert.equal(m.won,sum(records,r=>r.won));
    assert.equal(m.actions,sum(records,r=>r.proof.count));
    assert(m.maxBranches<=32);
    assert(m.expanded<=60000*m.episodes);
    assert(m.transitions<=300000*m.episodes);
    assert.equal(m.clock.total.n,m.opportunities);
    assert(m.memoryKiB.max>0);
    for(const [i,r]of records.entries()){
      const seq=sequences[r.hash];
      assert.equal(r.proof.hash,r.hash);
      assert.equal(r.proof.count,seq.length);
      assert.equal(r.opening,a.T1.records[i].opening);
      for(const t of observations[r.trace]){
        assert.equal(t.id,t.i===1?r.opening:seq[t.i-2].after);
        assert.deepEqual(t.after.action,seq[t.i-1]);
      }
    }
  }
  const contrast=(p,q)=>pairs.find(t=>t.a===p&&t.b===q);
  assert.deepEqual(contrast('T1','T2').differences,[]);
  assert(contrast('T4','T5').differences.every(t=>t.equal&&t.review));
  assert.equal(contrast('T0','T4').lost,0);
  return contrast;
}

test('The admission controls preserve every passive forecast and expose the embedded observation',()=>{
  const x=fixture('U650b'),a=x.arms,contrast=check(x);
  assert.deepEqual([0,1,2,3,4,5].map(k=>a['T'+k].metrics.won),[41,40,40,41,42,42]);
  const t=contrast('T1','T3').differences.filter(o=>!o.equal);
  assert.deepEqual(t.map(r=>[r.code,r.first.at,r.delta]),[['SS08',103,1]]);
  const r=a.T3.records.find(t=>t.code==='SS08');
  const [start,retained,result]=x.observations[r.trace];
  const [cue,control]=start.prior.prepared.windows;
  assert.deepEqual([cue.first,cue.lastBefore,control.observation],[10,7,2]);
  assert.equal(retained.prior.response.choice.status,'embedded');
  assert.equal(retained.prior.proposed.d,4);
  assert.deepEqual(result.after.receipt.observation.options,[2]);
  assert.equal(result.after.receipt.observation.position,143);
  assert.equal(a.noSchedule.metrics.won,41);
  assert.equal(a.noTransfer.metrics.won,41);
  assert.equal(a.U648.metrics.won,42);
  assert.equal(a.T4.metrics.learnedOnPath.occurrences,1);
  assert.equal(contrast('T3','T4').gained,1);
});

test('The paired opening study separates an aligned measurement from motion-only evidence',()=>{
  const x=fixture('U650c'),a=x.arms;
  check(x);
  assert.equal(a.T4.metrics.won,46);
  assert.equal(a.noRecovery.metrics.won,41);
  assert.equal(a.noBundle.metrics.won,46);
  const t=a.T4.records.find(r=>r.code==='SS10'&&r.view==='vertical');
  const {offers,status}=x.observations[t.trace][0].prior.response.choice;
  assert.equal(status,'measure');
  assert(offers[0].readings[0].some(v=>offers[0].readings[1].includes(v)));
  assert.equal(t.proof.count,66);
});

test('One hundred transformed openings remain ten exposed sources with no independent score',()=>{
  const x=fixture('U650d'),a=x.arms,c=check(x);
  const m=a.T4.metrics;
  assert.deepEqual([m.attempts,m.codes,m.levels,m.finished,m.won],[100,10,800,23,362]);
  assert.deepEqual([0,1,2,3,4,5].map(k=>a['T'+k].metrics.won),[346,343,343,349,362,362]);
  assert.equal(c('T0','T4').gained,16);
  assert.equal(c('T4','noTransfer').lost,13);
  assert.equal(c('T4','noSchedule').lost,6);
  const gains={};
  for(const t of c('T0','T4').differences)if(t.delta)gains[t.code]=(gains[t.code]??0)+t.delta;
  assert.deepEqual(gains,{SS06:3,SS09:3,SS10:10});
  assert.equal(m.stops['unrecognized-scene'],3);
});
