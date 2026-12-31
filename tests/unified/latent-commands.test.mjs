import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {evaluate,readings} from '../../scripts/unified/latent-commands.mjs';

const verdict=JSON.parse(gunzipSync(readFileSync(new URL(
  '../../docs/unified/evidence/U684b-effects.json.gz',import.meta.url))));
test('The U684 reserve is bound to its source seed and controls',()=>{
  const {rows,source,seed,summary}=verdict;
  assert.equal(source,'ebf85a43d013d58f33f1343f3884304ba6df1743');
  assert.equal(parseInt(source.slice(0,8),16),seed);
  assert.equal(rows.length,144);
  assert.equal(new Set(rows.map(t=>JSON.stringify([t.world.count,t.world.n,
    t.world.front,t.world.click,t.world.shared,t.world.noise]))).size,144);
  assert.deepEqual(Object.values(summary).map(s=>s.wins),[0,57,0,7,0,0,21,48,80,80]);
  assert.equal(Object.values(summary).reduce((n,s)=>n+s.gestures,0),3693);
  for(const {arms} of rows){
    const {active:a,direct:b}=arms;
    for(const id of ['trace','word','images','budget','credit','loss'])assert.deepEqual(a[id],b[id]);
    if(arms.common.credit||arms.visible.credit)assert(a.credit);
    if(!a.credit&&!a.loss)assert.equal(a.trace.at(-1).stop,'unrecognized-scene');
    if(a.loss)assert(a.loss.probe&&a.loss.preserving.length&&!a.loss.preserving.includes(a.loss.key));
    assert(a.branches<=32);
  }
  const a=summary.active;
  assert.deepEqual([a.gestures,a.optimum,a.nodes,a.edges,a.lostToChoice,a.stoppedWithKnownRoute],
    [591,49,2456,4615,28,0]);
  assert.equal(rows.filter(t=>t.arms.active.loss?.key<0).length,9);
  assert.equal(rows.filter(t=>t.arms.active.loss?.ordinal===0).length,18);
});
test('U684: a plan is projected jointly before the next move, arithmetic and positive silhouettes agree',()=>{
  const {witness:w,rows}=verdict;
  assert.equal(w.id,2);
  const run=evaluate(rows[w.id].world,readings.active,true);
  assert.deepEqual(JSON.parse(JSON.stringify(run.trace)),w.trace);
  const [a,b,c]=w.evidence;
  assert.deepEqual([a.answer.change,b.answer.change],
    [[[0,-5],[0,3],[0,-1]],[[0,-5],[0,0],[0,3]]]);
  const {search}=c.proposal.proof.displacement;
  assert.deepEqual(search.path.map(t=>t.command.d),[1,2,2,2]);
  assert.deepEqual([search.expanded,search.edges],[10,18]);
  assert.deepEqual(w.evidence.slice(2).map(t=>t.proposal.command),search.path.map(t=>t.command));
  assert.equal(rows[w.id].arms.common.trace[2].stop,'no-measured-operator');
});
test('U684: one refusal invalidates the global law but a route still exists before the destructive test',()=>{
  const {arms,world}=verdict.rows[47];
  const a=evaluate(world,readings.active);
  assert.deepEqual(JSON.parse(JSON.stringify(a.trace)),arms.active.trace);
  assert.equal(a.trace.filter(t=>t.goalPlan&&!t.succeeds).length,3);
  assert.equal(a.trace[4].status,'withdrawn');
  assert.equal(a.trace[5].distanceSeen,2);
  assert.equal(a.loss.ordinal,5);
  assert(!a.credit);
});
