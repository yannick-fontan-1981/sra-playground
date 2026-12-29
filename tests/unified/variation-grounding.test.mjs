import test from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {scope} from '../../scripts/unified/variation-grounding.mjs';
const load=()=>read(evidence+'U303b-grounded.json.gz');
test('The masked comparison separates forecasts for the original action from choices of another input',()=>{
  const {activity:a,signalTests:c,totals,cost}=read(evidence+'U300z-verdict.json');
  assert.equal(a.called+cost.undo+cost.reset,totals.gestures);
  assert.equal(a.prior+a.first,a.called);
  const chain=keys=>keys.split(' ').map(k=>a[k]).every((n,i,all)=>!i||n<=all[i-1]);
  assert(chain('prior gap ready stable original protectedMatch protectedMeasured protectedCorrect'));
  assert(chain('prior eligible room menu aligned alternative fresh cheap nominated valuable allowed chosen'));
  assert.equal(a.protected+a.eligible,a.prior);
  assert.equal(a.chosen,c.changed);assert.equal(a.presented,c.issued);
  assert.equal(a.observedVarying,c.novel);assert.equal(a.couldExplain+a.outside,c.novel);
  assert.equal(a.correct-a.repeat,a.rightMore-a.lostMore);
  assert.equal(a.tested+a.unmeasured,a.recovered);
});
test('Two observed controls and the crossed memory intervention reconcile every replay',()=>{
  const {rows,results}=load();
  assert.deepEqual(scope(rows),results);
  assert.equal(rows.length,36);assert.equal(results.gestures,2863);
  const [c,p]=results.summary;
  assert.deepEqual(c.cells.slice(0,3).map(t=>t.won),[6,6,3]);
  assert.deepEqual(p.cells.slice(5,8).map(t=>t.won),[2,2,0]);
  assert.deepEqual(p.cells.slice(5,7).map(t=>t.cost[0]),[16,18]);
  assert.deepEqual(p.cells.slice(11,15).map(t=>t.won),[3,3,2,2]);
  assert.equal(c.interaction,0);assert.equal(p.interaction,0);
});
test('A rewritten prospective address is detected against the two observed subjects',()=>{
  const {rows}=load();
  const run=rows.find(t=>t.visitCopies?.agreed);
  const claim=run.decisions.find(t=>t.revision?.explanation?.transfer);
  assert.equal(claim.extrapolation[0].index,0);
  claim.extrapolation[0].entry=[900,900];
  assert.throws(()=>scope(rows));
});
const current=()=>read(evidence+'U305b-grounded.json.gz');
test('The joint effect of local exit selection and refreshing the graph survives the replay check',()=>{
  const {rows,results}=current();
  assert.deepEqual(scope(rows),results);
  assert.equal(rows.length,56);
  const [c,p]=results.summary;
  assert.deepEqual([c.combined,p.combined],[0,3]);
  assert.deepEqual([22,21,19,18].map(j=>p.cells[j].won),[2,2,3,6]);
  const r=rows.filter(t=>t.code===p.code)[18];
  const {issued,verified,one,none}=r.rechecks;
  assert.deepEqual([issued,verified,one,none],[6,6,4,2]);
  assert.equal(p.cells[18].count,114);
  assert.equal(p.cells[26].count,117);
  assert.equal(c.cells[18].count,86);
  assert.equal(c.cells[26].count,84);
});
test('A fabricated arrival or a credited unit on an already counted pair fails attestation',()=>{
  for(const edit of [q=>q.increment++,q=>q.landing[0]++]){
    const {rows}=current();
    const decision=rows.find(t=>t.rechecks?.none)?.decisions.find(d=>d.extrapolation?.some(x=>x.index===0&&x.status==='rebound'&&!x.increment));
    edit(decision.extrapolation[0]);
    assert.throws(()=>scope(rows));
  }
});
