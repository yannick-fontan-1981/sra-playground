import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/discretion-growth.mjs';
import {trajectory,mark} from '../../scripts/unified/transmission/discretion-results.mjs';

const base='docs/unified/evidence/U924b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(base+'levels.json.gz'),batch=read(base+'cases.json.gz');
const {diagnostic,links:rows,interaction}=batch.report.combined;
const home=rows.SS10;
const run=(k,c='SS10')=>batch.items.find(q=>q.arm===k&&q.result.code===c).result;


test('only one new credit relative to the retained reference, with both losses to the interim build restored',()=>{
  assert.equal(comparison.same,38);
  assert.equal(comparison.totals.complete,35);
  assert.equal(comparison.totals.reached,249);
  assert.equal(comparison.totals.steps,6319);
  assert.equal(extra.declarations.length,71);
  assert.equal(inverse.filter(t=>!t.closed).length,5);
  for(const name of ['SS05','SS18'])assert(inverse.find(t=>t.code===name).closed);
  assert.equal(inverse.find(t=>t.code==='SS10').at,7);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,121);
  assert.equal(links.at(-1).id,'L1147');
  const g=read(base+'general.json.gz');
  assert.deepEqual(g.report.active.departures,[{code:'SS10',from:5,to:6,first:316,counts:[340,363]}]);
  assert.equal(g.report.active.branches,32);
  for(const t of g.items.filter(t=>t.arm==='active')){
    const other=g.items.find(x=>x.arm==='restart'&&x.result.code===t.result.code);
    assert.deepEqual(t.result.steps,other.result.steps);
  }
});
test('without spare capacity a later credit still needs the reservation',()=>{
  const x=run('combined');
  assert.deepEqual(trajectory(x).first.charges,[228,229,132]);
  assert.equal(diagnostic.first,316);
  assert.deepEqual(mark(x).credits,[71,137,198,242,264,361]);
  assert.equal(home.combined.margins.find(t=>t.at===268).spare,0);
  assert.equal(home.observe.won,5);
  assert.equal(home.combined.won,6);
  assert.equal(home.baseline.won,5);
});
test('a needless inquiry can prevent the next action before a credit',()=>{
  const group=rows.SS05,ok=run('combined','SS05'),weak=run('inspect','SS05');
  assert.equal(group.previous.firstBill,282);
  assert.equal(group.previous.first,343);
  assert.equal(group.combined.margins.find(t=>t.at===324).spare,1);
  assert.deepEqual(weak.steps,ok.steps.slice(0,323));
  assert.equal(weak.events.at(-1).proof.cost.left.edges,0);
  assert.deepEqual([group.previous.won,group.defer.won,group.retain.won,group.combined.won],[6,8,6,8]);
  assert.equal(interaction.SS05.levels,0);
});
test('two repairs can substitute for each other without an additive gain',()=>{
  const group=rows.SS18,t=group.retain.coexistence[0];
  assert.deepEqual([t.at,t.checks,t.first,t.second,t.both],[307,787,206,0,0]);
  assert.equal(group.muted.first,311);
  assert.deepEqual([group.previous.won,group.defer.won,group.retain.won,group.combined.won],[6,8,8,8]);
  assert.equal(interaction.SS18.levels,-2);
  assert.equal(group.muted.coexistence[1].both,177);
  for(const c of Object.keys(rows)){
    assert.equal(rows[c].combined.coexistence.length,0);
    for(const k of ['defer','direct','flat'])
      assert.deepEqual(run('combined',c).steps,run(k,c).steps);
  }
});
