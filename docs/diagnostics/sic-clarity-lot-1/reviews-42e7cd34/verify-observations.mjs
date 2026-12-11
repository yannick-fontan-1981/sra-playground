// Run from the repository root. Only reads the three archived native proofs.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

const root = 'docs/diagnostics/sic-clarity-lot-1/native-42e7cd34/';
const index = JSON.parse(readFileSync(root + 'artifact-index.json'));
assert.equal(index.sourceSha, '42e7cd34789dd5807f255b8952930dd635c1bd3d');
function actions(game) {
  const path = game + '-source-proof.json.gz';
  const raw = readFileSync(root + path);
  assert.equal(createHash('sha256').update(raw).digest('hex'), index.files.find(f => f.path === path).sha256);
  const proof = JSON.parse(gunzipSync(raw));
  assert.equal(proof.sourceSha, index.sourceSha);
  return n => {
    const a = proof.examples[n - 1];
    assert.equal(a.sequence, n);
    assert.ok(a.choice.capturedAt.sequence < n);
    return a;
  };
}
const crop = (frame, [x,y,r,b]) => frame.slice(y,b+1).flatMap(row => row.slice(x,r+1));
const diff = (a,b) => a.filter((v,i) => v !== b[i]).length;

// A21. Distinguish alternatives known before Space from the copy in the animation.
const mark = actions('CD82')(21);
const {workBox,referenceBox,predictions,current,goal} = mark.choice.facts;
assert.equal(mark.command.id, 5);
assert.deepEqual(crop(mark.publicBefore.frame, workBox), current[2]);
assert.deepEqual(crop(mark.publicBefore.frame, referenceBox), goal);
const counts = work => [diff(work,current[2]), diff(work,goal)];
const projections = predictions.map(p => counts(p[2]));
assert.deepEqual(projections, [[45,10],[55,0]]);
const firstMatch = mark.publicAfter.frames.findIndex(frame =>
  diff(crop(frame,referenceBox),goal) === 0 && diff(crop(frame,workBox),goal) === 0) + 1;
assert.equal(firstMatch, 9);
assert.deepEqual(counts(crop(mark.publicAfter.frames[firstMatch-1],workBox)), [55,0]);

// A569 supplies the previous return for A570. Both clicks translate both visible masks.
const panel = actions('DC22');
const prev = panel(569), next = panel(570);
assert.equal(prev.receipt.nativeCheck.observationRef, next.choice.capturedAt.observationRef);
assert.ok(next.choice.evidence.includes(prev.receipt.nativeCheck.observationRef));
assert.deepEqual(prev.publicAfter.frame, next.publicBefore.frame);
const mask = frame => frame.slice(5,23).flatMap((row,y) =>
  row.flatMap((ink,x) => x >= 12 && x <= 31 && [8,12].includes(ink) ? [[x,y+5,ink]] : []));
for (const a of [prev,next]) {
  assert.deepEqual(a.command, {id:6, data:{x:50,y:32}});
  assert.equal(a.receipt.nativeCheck.reason, 'support_transport_confirmed');
  const before = mask(a.publicBefore.frame);
  assert.deepEqual([8,12].map(c => before.filter(p => p[2] === c).length), [32,72]);
  assert.deepEqual(mask(a.publicAfter.frame), before.map(([x,y,c]) => [x,y-4,c]));
}
const bridge = next.choice.facts.source.transport.bridge;
assert.equal(bridge.cost, 1);
assert.deepEqual(bridge.first.move.delta, [0,-4]);
assert.deepEqual(bridge.goal.placement.support, [12,8,31,11]);

// A131. One witness in context, one immediate move and a distinct crossing at A135.
const surface = actions('ETAG');
const step = surface(131), facts = step.choice.facts;
const relevant = facts.preferenceEvidence.filter(e => e.onward && e.throughSupport === facts.preferredContext);
assert.deepEqual(relevant.map(e => e.refs), [[surface(8).choice.capturedAt.observationRef,
  surface(8).receipt.nativeCheck.observationRef]]);
assert.equal(step.command.id, 4);
assert.equal(facts.from.floor, facts.expected.floor);
assert.deepEqual([facts.from.cell,facts.expected.cell,facts.probe.focus.cell], [[2,4],[3,4],[4,3]]);
const cyan = frame => frame.slice(0,60).flatMap((row,y) => row.flatMap((v,x) => v === 10 ? [[x,y]] : []));
assert.deepEqual(cyan(step.publicBefore.frame), [[12,22],[13,22],[12,23],[13,23]]);
assert.deepEqual(cyan(step.publicAfter.frame), [[17,22],[18,22],[17,23],[18,23]]);
assert.equal(step.receipt.nativeCheck.reason, 'observed_surface_step');
assert.equal(facts.remaining, 5);
assert.deepEqual(surface(135).choice.facts.probe.focus, facts.probe.focus);
assert.equal(surface(135).receipt.nativeCheck.reason, 'passage_and_arrival_surface_observed');

console.log(JSON.stringify({sourceSha:index.sourceSha, CD82:{projections,firstMatch},
  DC22:{clicks:[569,570],delta:bridge.first.move.delta}, ETAG:{witness:8,step:131,crossing:135}},null,2));
