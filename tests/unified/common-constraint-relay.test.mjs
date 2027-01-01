import test from 'node:test';
import assert from 'node:assert/strict';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {asset,results} from '../../scripts/unified/constraint-relay-verdict.mjs';
import {rows} from '../../scripts/unified/distillation-register.mjs';

const archive=read(asset),{report:r}=archive;
test('replayed histories and isolated decisions yield disjoint credits on this panel',()=>{
  assert.equal(archive.items.length,80);
  assert.equal(digest(results(archive)),digest(r));
  for(const [arm,n,w,g]of [['model',8,52,852],['prior',7,46,777]]){
    const t=r.stats[arm].all;
    assert.deepEqual([t.modelStarts,t.modelLevels,t.modelSteps],[n,w,g]);
    assert.deepEqual([t.full,t.won,t.steps,t.undo,t.reset],[40,270,7096,3,0]);
    assert.equal(t.modelSteps+t.tailSteps,t.steps);
    assert.equal(t.tailLevels,270-w);
    assert(!t.released&&!t.used&&!t.afterSteps&&!t.lost&&!t.added);
    for(const {result:v}of archive.items.filter(p=>p.arm===arm)){
      assert.equal(v.modelSteps?v.delegatedCredits:v.modelCredits,0);
      assert(v.decisions.every(actor=>actor===(v.modelSteps?'model':'history')));
      if(!v.modelSteps)assert.equal(v.hand.at,1);
    }
  }
});
test('the first different authorship, first different command and score have distinct witnesses',()=>{
  assert.deepEqual(Object.keys(r.audit).filter(c=>!r.audit[c].sameActions||
    r.audit[c].credits||Object.keys(r.audit[c].prior).length),['FT09']);
  const x=r.audit.FT09;
  assert.deepEqual([x.credits,x.balance,x.prior.model.at,x.prior.model.changeInHelp],[6,0,50,-6]);
  const f=archive.items.filter(p=>p.origin.code==='FT09').map(p=>p.result);
  assert.deepEqual(f.map(t=>t.decisions[0]).sort(),['history','model']);
  const records=rows().filter(t=>t.mode==='F3');
  assert.deepEqual(records.map(t=>[t.code,t.agency,t.trajectory]),[['FT09','6 K + 0 H','K3']]);
  assert(records[0].page&&records[0].up!=='Absence de preuve'&&records[0].down!=='Absence de preuve');
});
