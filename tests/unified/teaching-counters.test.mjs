import assert from 'node:assert/strict';
import test from 'node:test';
import {read,evidence} from '../../scripts/unified/harness.mjs';
const witness=c=>read(evidence+'U211c/decisions/'+c+'.json.gz').events;
test('the active half can change while either press on a button gives the same response',()=>{
  const sides=[];
  for(const code of ['RLAI','RSRV']){
    const rows=witness(code),a=rows.flatMap(t=>t.observation.detail.paired??[]);
    assert.equal(a.length,6);
    assert.equal(a.flatMap(t=>t.sameInput).length,48);
    assert(a.flatMap(t=>t.sameInput).every(Boolean));
    assert.equal(a.flatMap(t=>t.order).length,168);
    assert(a.flatMap(t=>t.order).every(Boolean));
    assert(a.every(t=>t.after.every(k=>k.endsWith('/cycle/count'))));
    sides.push(a.map(t=>t.after.map(k=>k[0]).join('')));
    for(const t of rows.filter(t=>t.observation.credit)){
      assert(t.assessment.pending.includes('elements'));
      assert.equal(t.observation.detail.now,undefined);
    }
  }
  assert.deepEqual(sides,[['01','1','1','1','0','1'],['01','1','1','0','0','0']]);
});
test('a third-order test can discriminate two explanations while all pairs agree',()=>{
  const t=witness('RSRV').flatMap(v=>v.observation.detail.paired??[]);
  for(const z of [t[3],t[4]]){
    assert.equal(z.prior.length,2);
    assert.equal(z.probe.length,3);
    assert.equal(z.after.length,1);
  }
});
test('the visible meter predicts loss before the historical failure, and a reset preserves the bound',()=>{
  const a=witness('RSRV');
  const loss=a[34],recovery=a[35];
  assert.equal(loss.proposal.facts.allowance.remaining,1);
  assert(loss.proposal.proposals.filter(t=>t.id.startsWith('exhausted/')).length);
  assert(loss.proposal.proposals.filter(t=>t.id.startsWith('exhausted/')).every(t=>t.expected));
  assert.equal(loss.observation.state,'GAME_OVER');
  assert.equal(recovery.observation.after,a[31].proposal.before);
  assert.equal(recovery.observation.detail.limit,4);
  assert.deepEqual(a[36].proposal.facts.models,recovery.observation.detail.preserved);
  assert.deepEqual(a.slice(36,40).map(t=>t.proposal.facts.allowance.remaining),[4,3,2,1]);
  assert(a[39].observation.credit);
});
