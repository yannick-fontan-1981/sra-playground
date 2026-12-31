import assert from 'node:assert/strict';
import test from 'node:test';
import {restore} from '../../scripts/unified/pulse-campaign.mjs';
import {digest,draw} from '../../scripts/unified/pulse-draw.mjs';
import {informedPair} from '../../scripts/unified/pulse-limits.mjs';
import {replay} from '../../scripts/unified/pulse-attempt.mjs';

const dir='docs/unified/evidence';
const {scores:s,effects:e,checks}=restore(dir,'review');
const frozen='be76c09165cc46c89a7f1234c8c7c7efbc7e1de5';

test('U695: the partitions and the adverse worlds are reproducible from the frozen seed',()=>{
  const closed=restore(dir,'closed');
  assert.equal(closed.seed,frozen);
  const spec=draw(frozen);
  assert.equal(digest(spec),closed.blueprint);
  assert.equal(spec.rejected.length,7);
  assert.equal(spec.pairs.length,72);
  for(const x of spec.pairs.filter(t=>t.category==='undecidable')){
    const trial=informedPair(x.worlds);
    assert(trial.full.every(t=>t.possible&&t.min===1));
    assert(trial.public.incompatible);
    assert.deepEqual(trial.public.common,[]);
  }
  assert.deepEqual([s.solvable,s.publicPairs,s.incompatible],[123,47,4]);
  assert.equal(e.all.transfer.stops['irreversible-disagreement'],32);
});

test('U695: count paired losses, keep the equal direct control and group the variants',()=>{
  assert.equal(s.seed,frozen);
  assert.deepEqual([s.total.gains,s.total.losses,s.total.changed],[60,16,332]);
  assert.deepEqual([e.classes.improved,e.classes.worse,e.classes.same],[19,5,48]);
  assert.deepEqual([e.classes.byLaw.single.delta,e.classes.byLaw.switched.delta],[50,-10]);
  assert.equal(s.total.solved.transfer,394);
  assert.equal(s.total.solved.cold,350);
  assert.equal(s.total.solved.mixed,346);
  assert.equal(s.difference.single.changed,0);
  assert.deepEqual(s.mismatches,{local:0,observer:0});
  assert.deepEqual([checks.replayed,checks.twinDecisions],[34273,9093]);
  assert(s.admissions.every(t=>t.memory?.limit===1&&!t.donors.includes(t.target)));
  assert.equal(s.forced[0].transfer.wins,0);
  assert.equal(s.forced[1].transfer.wins,4);
  assert.equal(s.forced[1].boundOnly.wins,4);
});

test('One source from a different family can establish the availability of a required carrier',()=>{
  const {rows,bank}=restore(dir,'record'),d=restore(dir,'draw');
  const x=d.pairs.find(t=>t.family==='record'&&t.label==='held-7');
  const u=rows.find(t=>t.label===x.label&&!t.side&&!t.image&&!t.compact);
  const {cold,transfer,mixed,single}=u.outputs;
  for(const run of [transfer,cold,mixed,single])replay({...x.worlds[0],compact:false},x.artwork[0],run,bank);
  const first=r=>bank.read(r.steps[0].pre);
  assert.deepEqual(first(transfer).command.p,[10,53]);
  assert.deepEqual(first(cold).command.p,[10,13]);
  assert.equal(first(transfer).prior.proof.relation.feature,'elongated');
  assert.equal(first(transfer).prior.proof.projection.choices[0].stalled,16);
  assert.deepEqual(bank.read(transfer.steps[0].post).review.reading.slice(0,5),[2,0,1,1,1]);
  assert.equal(transfer.trajectory,single.trajectory);
  assert(transfer.won&&!cold.won&&!mixed.won);
});
