import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read} from '../../scripts/unified/harness.mjs';
import {asset} from '../../scripts/unified/transmission/release-growth.mjs';

const root='docs/unified/evidence/U914b-';
const {links,comparison,extra,inverse}=read(asset);
const matrix=read(root+'levels.json.gz');
const batch=read(root+'cases.json.gz');
const {evidence,effects,interaction,adverse,late,terminal}=batch.report.combined;
const home=effects.SS18;
const run=k=>batch.items.find(q=>q.arm===k&&q.result.code==='SS18').result;
test('one new completion for the isolated student, retained in the inverse audit',()=>{
  assert.equal(comparison.same,39);
  assert.equal(comparison.totals.complete,34);
  assert.equal(comparison.totals.reached,241);
  assert.equal(comparison.totals.steps,6082);
  assert.equal(extra.declarations.length,64);
  assert.equal(extra.proofs.length,22);
  assert.equal(inverse.filter(x=>!x.closed).length,6);
  assert.equal(inverse.find(x=>x.code==='SS18').at,null);
  assert.equal(matrix.table.length,270);
  assert.equal(links.length,133);
  assert(links.every(t=>!t.independent&&t.provided==='explicit'));
  assert.deepEqual(comparison.added.map(t=>t.label),['cooperation/release']);
  assert.deepEqual(links.map(t=>t.id),Array.from({length:133},(_,i)=>'L'+(519+i)));
  for(const c in interaction)assert.equal(interaction[c].levels,c==='SS18'?1:0);
  assert.deepEqual(matrix.table.filter(t=>t.trained.ranking?.some(q=>q.mechanism==='release')).map(t=>t.code),['SS18']);
});
test('the plan is constructed before the first action and preserved after each report',()=>{
  const [v]=evidence.calls;
  assert.equal(v.at,331);
  assert.equal(v.selected.at(-1),'delegate');
  assert.equal(v.far.length,1);assert.equal(v.stock.length,4);
  assert.equal(v.posts.length,4);
  assert.equal(v.assignment.groups.length,3);
  assert.equal(v.preference[0].find(t=>t.selected).ready,false);
  assert.equal(v.preference[1].find(t=>t.people[0]===v.preference[0].find(j=>j.selected).people[0]).ready,true);
  assert.deepEqual(v.stages.map(t=>t.length??v.assignment.recovery),[5,8,7,31,29]);
  assert.equal(evidence.proposal.branches,31);
  assert.equal(evidence.proposal.common,80);
  assert.equal(evidence.spent.edges,207648);
  assert.equal(evidence.spent.search,4023);
  assert.deepEqual(evidence.credits,[57,113,168,212,253,306,330,410]);
  const tail=run('combined').events.slice(330);
  assert.equal(tail.filter(t=>t.proof.project.revalidated).length,79);
  assert.equal(evidence.replay.state,'WIN');
});
test('opening fewer alternatives, screening contradictions and delaying assignment are jointly necessary in the indexed path',()=>{
  const {cube,third,interactions}=interaction.SS18.economies;
  assert.deepEqual(cube.map(t=>t.won),[7,7,7,7,7,7,7,8]);
  assert.deepEqual(cube.map(t=>t.available),[2,2,6,5,2,6,6,9]);
  assert.equal(third,1);
  assert.deepEqual(interactions.map(t=>t.interaction),[0,1,0,1,0,1]);
  assert.deepEqual(evidence.calls[0].work,{opened:10,screened:4,deferred:3,queries:10});
  assert.equal(home.previous.first,331);
  for(const k of ['order','freedom','release','first','parent','unpaid','withheld','stranded'])
    assert.equal(home[k].won,7);
});
test('there can be too little verification capacity for a complete project',()=>{
  assert.equal(late.first.proposed,80);
  assert(!late.same);
  assert.equal(late.spent,299341);
  assert.equal(late.remaining.edges,659);
  assert.equal(late.last.cut,'surface-budget');
  assert.equal(home.walk.n,390);
  assert.equal(home.walk.won,7);
  assert.equal(home.combined.n,410);
});
test('a more expensive route to the same decisions is not another breakthrough',()=>{
  for(const k of ['unit','arrival','direct','plain','flat','reverse','revise'])
    assert.deepEqual(run(k).steps,run('combined').steps);
  assert(terminal.unit.counters.search>terminal.combined.counters.search);
  assert(terminal.arrival.counters.search>terminal.combined.counters.search);
  assert.equal(home.direct.won,8);
});
