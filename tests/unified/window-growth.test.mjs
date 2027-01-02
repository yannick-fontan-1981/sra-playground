import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/window-growth.mjs';

const dir='docs/unified/evidence/U901b-';
const {comparison,links,extra,inverse}=read(asset);
const matrix=read(dir+'levels.json.gz');
const s=read(dir+'cases.json.gz').report.combined;
const {evidence,effects:{SS18:home,SS08:away},challenge}=s;
test('growth, two common sources and first differences remain separate',()=>{
  assert.equal(comparison.same,38);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,231);
  assert.equal(comparison.totals.steps,5637);
  assert.equal(extra.declarations.length,52);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,3);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,18);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(s.interaction.SS18,{neither:0,only:0,previous:1,combined:2,levels:1});
  const joint=links.filter(t=>t.token==='visibility/accumulate');
  assert.equal(joint.length,2);
  for(const q of joint){
    assert(!q.decomposable);
    assert.deepEqual(q.sources,['LS19','LS20']);
    assert.equal(q.contrasts[0].delta,1);
  }
  assert.deepEqual(comparison.added.map(t=>t.label).sort(),['antecedent/geometry','sequenceOfAccess/windows']);
});
test('projected sequence checked against all receipts, including the exception at rest',()=>{
  assert.deepEqual(evidence.credits,[57,113]);
  const {path,calls}=evidence;
  assert.equal(calls[0].at,65);
  assert.equal(calls[0].evaluations,284);
  assert.equal(path.length,49);
  assert.equal(path.filter(t=>t.agreed).length,48);
  assert.equal(path.filter(t=>t.revalidated).length,48);
  assert.equal(path.at(-1).agreed,null);
  assert(path.at(-1).reached);
  const [kept,lost]=challenge;
  assert.equal(kept.step.immediate[0][1],157);
  assert.equal(kept.step.projected[1],158);
  assert.equal(lost.step.projected[1],157);
  assert.equal(lost.step.actual[1],158);
  assert.deepEqual(kept.step.issued,lost.step.issued);
  assert.equal(kept.spent.walks,0);
  assert.equal(lost.spent.walks,2);
  assert.equal(home.immediate.first,91);
  assert.equal(home.concurrent.first,65);
  assert.equal(home.cheapest.first,73);
  assert(home.combined.edges>home.direct.edges);
});
test('separate deliberation from suggested action and prevent double counting',()=>{
  const rows=matrix.table.filter(t=>t.teaching==='search-guidance');
  assert.deepEqual(rows.map(t=>[t.code,t.level,t.attribution]),
    [['SS18',1,'first-addition'],['SS18',2,'later-enabled']]);
  assert(rows.every(t=>!t.trained.used));
  const [step]=rows[1].trained.ranking;
  assert.equal(step.mechanism,'access');
  assert.equal(step.charged,284);
  assert.equal(step.preferred,null);
  assert.equal(step.queries,2);
  assert.equal(matrix.teaching['explicit-use'],116);
  assert.equal(comparison.addressed.filter(t=>t.invited).length,11);
  assert.deepEqual(comparison.addressed.filter(t=>t.called).map(t=>t.code),['SS18']);
});
test('scope of observation is consequential for the expense of unrelated tasks',()=>{
  for(const [code,n,steps]of [['SS05',6,337],['SS07',7,562]]){
    const row=s.effects[code];
    assert.equal(row.combined.won,8);
    assert.equal(row.previous.first,null);
    assert.equal(row.indiscriminate.won,n);
    assert.equal(row.indiscriminate.n,steps);
    assert.equal(row.indiscriminate.first,steps+1);
    assert(row.indiscriminate.left[0].edges>row.indiscriminate.left[1].edges);
  }
  assert.equal(away.combined.n-away.previous.n,2);
  assert.equal(away.combined.won,away.previous.won);
  assert.equal(away.persistent.priorities.length,2);
  assert.equal(away.combined.priorities.length,0);
});
