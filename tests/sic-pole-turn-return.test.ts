import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { createSicObservedPolePair } from '../src/sic/observed-pole-pair.ts';
import { observedPoleAdjustment, composePoleTurnReturn, readPoleTurnReturn, type PoleTurnEvidence } from '../src/sic/pole-turn-return.ts';
import { networkEndpointChoice } from '../src/sic/choice-pole-orientation-clarity.ts';
import { coupledPiecesKey } from '../src/sic/coupled-piece-settling.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
async function sample(n: number) {
  const file = new URL('../docs/diagnostics/sic-clarity-lot-3/evidence-b6a4e4/POLA/action-' + n + '.json.gz', import.meta.url);
  const r = JSON.parse(gunzipSync(readFileSync(file)).toString());
  assert.equal(hash(r.before), r.proof.beforeSha256);
  assert.equal(hash(r.after), r.proof.afterSha256);
  const family = createSicObservedPolePair();
  const beforeRef = r.decisionRef, afterRef = r.receipt.nativeCheck.observationRef;
  const observation = (s: typeof r.before, ref: string, revision: number) => measureNativeObservation({
    level: s.level, levels_completed: s.levelsCompleted, frame_rows: s.frame, frame_hash: ref.split(':frame:')[1],
    state: s.state, available_action_refs: s.availableActionIds.map((id: number) => 'ACTION' + id)
  }, revision, ref.split(':epoch:')[0]);
  const before = await observation(r.before, beforeRef, n), after = await observation(r.after, afterRef, n + 1);
  assert.equal(before.observation_ref, beforeRef); assert.equal(after.observation_ref, afterRef);
  const action = { action_ref: 'ACTION' + r.command.id, data: r.command.data };
  // The native reader obtains the grid, orientation palette and goal from
  // the public board. No search, action issue or previous receipt is reused.
  family.observePublicOutcome!(before, after, action, r.before.frame, r.after.frame, r.after.frames);
  const { layout } = family.state().training as { layout: unknown };
  const proposal = { network: { layout }, step: { focus: r.facts.focus, expected: r.facts.expected, action }, needId: 'test' };
  const apply = (frames: number[][][]) => family.after(proposal as never, 0, before, after, r.before.frame, r.after.frame, frames);
  const result = await apply(r.after.frames);
  assert.equal(result.reason, r.receipt.nativeCheck.reason);
  assert.equal(result.observed, r.receipt.nativeCheck.observed);
  return { r, lay: layout, proposal, apply, result, beforeRef, afterRef };
}
async function measure(n: number) {
  const { r, lay: layout, proposal, apply, result, beforeRef, afterRef } = await sample(n);
  const data = result.resolutionObservation as PoleTurnEvidence;
  assert.ok(data); splitNativeState(data, 'pole-turn-return');
  const facts = readPoleTurnReturn(data, beforeRef, afterRef);
  assert.ok(facts);
  const text = resolutionSentence(composePoleTurnReturn(facts), r.palette);
  assert.ok(text);
  const projection = { ...r.facts, step: proposal.step, layout, arrangement: coupledPiecesKey(r.facts.pieces) };
  return { data, facts, apply, frames: r.after.frames, text, projection, evidence: r.evidence };
}

test('the selected piece crosses the mark and stops one cell beyond it', async () => {
  const { facts, text, frames, apply } = await measure(23);
  assert.equal(facts.selected, true);
  assert.match(text, /row 5, column 5 rotated clockwise by a quarter turn.*marked cell at row 5, column 6 in frame 2/);
  assert.match(text, /stopped at row 5, column 7.*empty in frame 4.*2 new cells/);
  assert.equal((await apply([frames[0], ...frames.slice(2)])).resolutionObservation, undefined);
});

test('a different piece crosses the same mark that the selected piece will later occupy', async () => {
  const { facts, text } = await measure(38);
  assert.equal(facts.selected, false);
  assert.match(text, /row 2, column 8 rotated clockwise.*different piece.*marked cell at row 6, column 8 in frame 3/);
  assert.match(text, /stopped at row 5, column 8.*empty in frame 5.*2 new cells/);
  assert.doesNotMatch(text, /completed|stays empty/);
});

test('the selected piece stays from frame 3 through frame 5, independently of the official boundary', async () => {
  const { facts, text, apply, frames } = await measure(40);
  assert.equal(facts.selected, true);
  assert.match(text, /row 8, column 8 rotated clockwise.*marked cell at row 6, column 8 from frame 3 through frame 5/);
  assert.match(text, /shared the same orientation.*kept their positions.*completed level 6/);
  for (const incomplete of [[], frames.slice(0, 3), [frames[0], frames[1], [], frames.at(-1)]]) {
    const outcome = await apply(incomplete);
    assert.equal(outcome.reason, 'official_boundary');
    assert.equal(outcome.resolutionObservation, undefined);
  }
});

test('a wrong orientation, replaced occupant, interrupted contact or unrelated receipt is rejected', async () => {
  const { data } = await measure(40);
  assert.equal(readPoleTurnReturn(data, 'other', data.afterRef), undefined);
  assert.equal(readPoleTurnReturn(data, data.beforeRef, 'other'), undefined);
  const wrong = structuredClone(data);
  wrong.frames[0]!.find(p => p.selected)!.direction = wrong.before.find(p => p.selected)!.direction;
  const replaced = structuredClone(data);
  replaced.frames[2]!.find(p => !p.selected)!.selected = true;
  const interrupted = structuredClone(data);
  interrupted.frames[3] = interrupted.frames[1]!;
  const stale = structuredClone(data);
  stale.completion!.frameIndex++;
  for (const bad of [wrong, replaced, interrupted, stale, { ...data, expected: data.before }, { ...data, completion: undefined }]) {
    assert.equal(readPoleTurnReturn(bad, data.beforeRef, data.afterRef), undefined);
  }
});

test('only the measured endpoints belong to a turn forecast, never its future animation', async () => {
  for (const n of [23, 38]) {
    const { projection, evidence } = await measure(n);
    const source = networkEndpointChoice(projection, evidence);
    assert.ok(source?.expected);
    const reason = resolutionSentence(source.clause), check = resolutionSentence(source.expected);
    assert.ok(reason && check);
    assert.match(reason, n === 23 ? /3 commands.*selected piece should cross.*row 5, column 6.*row 5, column 7/
      : /earlier prediction.*unselected piece at row 8, column 8 should cross.*row 6, column 8.*row 5, column 8/);
    assert.match(check, /clockwise.*other pieces keep their orientations.*2 new cells.*settled board.*empty after the motion/);
    assert.doesNotMatch(reason + check, /stays empty|frame|completed/);
    assert.equal(networkEndpointChoice(projection, []), undefined);
    assert.equal(networkEndpointChoice({ ...projection, turns: [] }, evidence), undefined);
    assert.equal(networkEndpointChoice({ ...projection, step: { ...projection.step, probe: [] } }, evidence), undefined);
    assert.equal(networkEndpointChoice({ ...projection, step: { ...projection.step, expected: projection.pieces } }, evidence), undefined);
    if (n === 38) assert.equal(networkEndpointChoice({ ...projection, arrangement: 'stale' }, evidence), undefined);
  }
});

test('a selection keeps all poses, a turn may move pieces while leaving the goal clear', async () => {
  for (const n of [6, 7, 8, 31, 39]) {
    const { r, result, beforeRef, afterRef } = await sample(n);
    const value = result.resolutionObservation as any;
    const count = r.after.frames.length, selecting = r.command.id === 6;
    const read = (v: unknown) => observedPoleAdjustment(v, beforeRef, afterRef, count, selecting);
    const clause = read(value);
    assert.ok(clause, 'expected a measured adjustment ' + n);
    const text = resolutionSentence(clause, r.palette)!;
    assert.ok(text);
    if (selecting) assert.match(text, /selection mark appeared.*all pieces kept their positions and their orientations/i);
    else assert.match(text, /rotated clockwise.*marked cell.*empty in .*observed frames/);
    if (n === 8 || n === 31) assert.match(text, /occupied 2 new cells at row/);
    assert.equal(read({ ...value, afterRef: beforeRef }), undefined);
    assert.equal(read({ ...value, selecting: !selecting }), undefined);
    assert.equal(read({ ...value, frames: [] }), undefined);
    assert.equal(read({ ...value, expected: value.before }), undefined);
    const wrong = structuredClone(value);
    wrong.frames[0][0].point = wrong.goal;
    assert.equal(read(wrong), undefined);
  }
});
