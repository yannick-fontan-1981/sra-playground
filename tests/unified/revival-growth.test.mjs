import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/revival-growth.mjs';

const root='docs/unified/evidence/U912b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(root+'levels.json.gz');
const batch=read(root+'cases.json.gz');
const {evidence,effects,interaction,adverse,harmful,transfer,terminal}=batch.report.combined;
const home=effects.SS18;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SS18').result;
test('renewed consideration without any credit under the strict condition',()=>{
  assert.equal(comparison.same,40);
  assert.equal(comparison.totals.complete,33);
  assert.equal(comparison.totals.reached,236);
  assert.equal(comparison.totals.steps,5822);
  assert.equal(extra.declarations.length,62);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,7);
  assert.equal(inverse.find(x=>x.code==='SS18').at,8);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,65);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label),['revival/propose']);
  assert.deepEqual(links.map(t=>t.id),Array.from({length:65},(_,i)=>'L'+(349+i)));
  for(const c in interaction)assert.equal(interaction[c].levels,0);
  assert.equal(matrix.table.filter(t=>t.trained.ranking?.some(q=>q.mechanism==='revival')).length,1);
});
test('the previously measured property is offered under four uncovered simultaneous duties',()=>{
  const [q]=evidence.calls;
  assert.equal(q.from,222);
  assert.equal(q.at,321);
  assert.equal(q.area,2);
  assert.equal(q.support,4);
  assert.equal(q.prior,5);
  assert.deepEqual(q.selected,['restrict','temporary','extend']);
  assert.deepEqual(q.demand[0].sites,[113,235,289,303]);
  assert.equal(q.demand[0].shortfall,4);
  assert.equal(terminal.combined.counters.search,28225);
  assert.equal(terminal.direct.counters.search,28218);
  for(const k of ['previous','parent','withheld'])assert.equal(terminal[k].cut,'search-budget');
  for(const k of ['direct','reverse','plain','flat','previous'])
    assert.deepEqual(run(k).steps,run('combined').steps);
});
test('the same initial complete plan can become unaffordable before its end',()=>{
  assert.equal(harmful.loss,'measurement-budget');
  assert.equal(harmful.remaining.edges,398);
  assert.equal(harmful.always.proposed,44);assert.equal(harmful.always.common,36);
  assert.equal(harmful.original.counters.search,219);assert.equal(harmful.always.counters.search,23850);
  assert.equal(home.early.first,205);assert.equal(home.early.won,3);
  assert.equal(home.earlydirect.won,3);
});
test('a wider transfer is constructive and harmful on different admissions',()=>{
  assert.deepEqual(transfer.ends,[59,87,136,196,223]);
  assert.equal(transfer.original.counters.search,36928);
  assert.equal(transfer.unrestricted.counters.search,907);
  assert.equal(transfer.unrestricted.common,28);
  assert.deepEqual(adverse.filter(t=>t.arm==='earlysimple').map(t=>[t.code,t.at,t.delta]),
    [['SS09',60,4],['SS18',58,-4]]);
  assert.deepEqual(comparison.interaction.SS09.relaxation,{strict:1,one:1,always:1,both:5,levels:4});
  assert.deepEqual(comparison.interaction.SS18.relaxation,{strict:7,one:7,always:3,both:3,levels:0});
  assert.equal(effects.SS09.earlysimple.confirmed.length,217);
  assert.equal(effects.SS09.earlysimple.contradictions.length,1);
  assert.equal(transfer.stopped.at,224);
});
