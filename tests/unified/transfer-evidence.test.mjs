// Offline release evidence. Names and trajectories stay in the laboratory.
import test from 'node:test';
import assert from 'node:assert/strict';
import {digest,evidence,matchSet,read} from '../../scripts/unified/harness.mjs';
import {verifyArm,verifyBatches} from '../../scripts/unified/transfer-score.mjs';
import {adjudicate} from '../../scripts/unified/terminal-receipts.mjs';
import {follow} from '../../scripts/unified/transfer-access.mjs';
import {interaction} from '../../scripts/unified/factored-results.mjs';

test('Published references identify earlier observations and agree with the native replay',()=>{
  const panel=read(evidence+'U129t-results.json.gz').arms.at(-1);
  const rows=verifyArm(panel);
  const progress=read(evidence+'U129-progress.json').summary;
  const access=read(evidence+'U129-access.json').rows;
  const {manifest,traces}=read(evidence+'U129-decisions.json.gz');
  const terminal=read(evidence+'U129t-terminal.json.gz').at(-1);
  assert.deepEqual(manifest,panel.manifest);
  assert.deepEqual(manifest,terminal.manifest);
  matchSet(traces,progress.all.changed);
  for(const {code,decisions,starts,hash,audit} of traces){
    const row=rows.get(code),record=terminal.rows.find(t=>t.code===code);
    assert.equal(hash,row.hash);
    assert.equal(audit,row.audit);
    assert.equal(digest(decisions),audit);
    assert.deepEqual(follow(row,decisions),access.find(t=>t.code===code)?.records??[]);
    let offset=0;
    assert.equal(starts.length,row.cost.length);
    for(const [i,first] of starts.entries()){
      const t=decisions[offset],q=t.modeling?.question?.course;
      assert.equal(first.level,i+1);
      assert.equal(first.step,offset+1);
      assert.equal(first.relation,q?.law);
      assert.equal(first.cost,row.cost[i]);
      const refs={prior:q?.prior?.ref,recognized:q?.transferred,binding:q?.binding,interrupt:q?.interference?.ref};
      const observed={};
      for(const [name,id] of Object.entries(refs))if(id!=null){
        const k=decisions.findIndex(v=>v.after===id);
        assert(k>=0&&k<offset&&row.steps[k].level<first.level);
        observed[name]=k+1;
      }
      assert.deepEqual(first.receipts,observed);
      offset+=first.cost;
    }
    const events=decisions.flatMap((d,j)=>{
      const advanced=row.reached.includes(j+1),event=adjudicate(d,advanced);
      return advanced||event.signals.length?[{step:j+1,level:row.steps[j].level,...event}]:[];
    });
    assert.deepEqual(events,record.events);
  }
  for(const id of ['U131','U133']){
    const {arms,factorial}=read(evidence+id+'-results.json.gz');
    const codes=id==='U131'?progress.all.changed:[...progress.all.changed,...progress.retained];
    assert.equal(arms.filter(a=>a.manifest.policy===panel.manifest.policy).length,1);
    for(const arm of arms){
      verifyBatches(arm,[codes]);
      for(const key of ['source','fingerprint','view','node'])assert.equal(arm.manifest[key],manifest[key]);
      for(const t of arm.rows){
        const full=rows.get(t.code);
        assert.equal(t.memoryDigest,full.memoryDigest);
        if(t.policy===full.policy)assert.equal(t.hash,full.hash);
      }
    }
    if(id==='U131')assert.deepEqual(factorial,interaction(...arms));
  }
});
