import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/relevance-growth.mjs';

const root='docs/unified/evidence/U913b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(root+'levels.json.gz');
const batch=read(root+'cases.json.gz');
const {evidence,effects,interaction,adverse,cost,terminal}=batch.report.combined;
const home=effects.SS18;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SS18').result;
test('a useful recovery can add levels without another completed game',()=>{
  assert.equal(comparison.same,38);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,240);
  assert.equal(comparison.totals.steps,6002);
  assert.equal(extra.declarations.length,63);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,8);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,105);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label),['usefulness/relevance']);
  assert.deepEqual(links.map(t=>t.id),Array.from({length:105},(_,i)=>'L'+(414+i)));
  for(const c in interaction)assert.equal(interaction[c].levels,c==='SS09'?4:0);
  assert.equal(matrix.table.filter(t=>t.trained.ranking?.some(q=>q.mechanism==='relevance')).length,5);
  assert.equal(inverse.find(t=>t.code==='SS09').at,6);
});
test('one effective measurement survives across the change of view and matters to four levels',()=>{
  const [q]=evidence.calls;
  assert.equal(q.from,14);assert.equal(q.at,60);
  assert.equal(q.support,1);assert.equal(q.area,2);
  assert.equal(q.reason.ordinary,1);assert.equal(q.reason.unmet.length,2);
  assert.equal(q.reason.geometric.length,1);
  assert(!q.demand.some(t=>t.shortfall));
  assert.deepEqual(q.selected,['restrict','temporary','missing-stance','reconsider']);
  assert.deepEqual(evidence.ends,[59,87,136,196,223]);
  assert.equal(evidence.start.common,28);
  assert.equal(evidence.start.counters.search,907);
  assert.equal(terminal.previous.counters.search,36928);
  assert.equal(terminal.previous.gesture,null);
  for(const arm of ['previous','parent','withheld','unpaid','repeat','nomemory'])
    assert.equal(effects.SS09[arm].won,1);
});
test('changing a measured parameter solely in the simulator changes the outcome',()=>{
  const a=effects.SS09;
  for(const [arm,projected,won]of [['contact',0,1],['less',1,1],['combined',2,5],['more',3,3]]){
    const [t]=a[arm].calls;
    assert.equal(t.coverage.measured,2);assert.equal(t.coverage.projected,projected);
    assert.equal(a[arm].won,won);
    assert.deepEqual(t.reason,a.combined.calls[0].reason);
  }
});
test('a hazard is consequential to the search and adds ten commands without a credit',()=>{
  assert.equal(cost.diff,223);
  assert.equal(home.combined.calls[0].at,213);
  assert.equal(home.combined.calls[0].reason.unsafe.length,3);
  assert.equal(home.combined.n-home.geometry.n,10);
  assert.equal(home.combined.won,home.geometry.won);
  assert.deepEqual(run('geometry').steps,run('previous').steps);
  assert.deepEqual(cost.adjustedEnd,[57,113,168,212,253,306,330]);
});
test('the two openings refute both broad recall and the demand for a gain on the first action',()=>{
  assert.equal(home.interest.won,1);
  assert.equal(effects.SS09.interest.won,5);
  assert.equal(home.anywhere.won,3);
  assert.equal(home.differential.won,1);
  assert.equal(effects.SS09.differential.won,3);
  assert.deepEqual(adverse.filter(t=>t.arm==='previous').map(t=>[t.code,t.at,t.delta]),
    [['SS09',60,-4],['SS18',223,0]]);
  for(const k of ['direct','reverse','plain','flat'])assert.deepEqual(run(k).steps,run('combined').steps);
});
