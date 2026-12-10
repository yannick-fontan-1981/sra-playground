import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { createSicObservedPolePair } from '../src/sic/observed-pole-pair.ts';
import { composePoleTurnReturn, readPoleTurnReturn, type PoleTurnEvidence } from '../src/sic/pole-turn-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
async function measure(n: number) {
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
  const action = { action_ref: 'ACTION' + r.command.id, data: {} };
  // The native reader obtains the grid, orientation palette and goal from
  // the public board. No search, action issue or previous receipt is reused.
  family.observePublicOutcome!(before, after, action, r.before.frame, r.after.frame, r.after.frames);
  const { layout } = family.state().training as { layout: unknown };
  const proposal = { network: { layout }, step: { focus: r.facts.focus, expected: r.facts.expected, action }, needId: 'test' };
  const apply = (frames: number[][][]) => family.after(proposal as never, 0, before, after, r.before.frame, r.after.frame, frames);
  const result = await apply(r.after.frames);
  assert.equal(result.reason, r.receipt.nativeCheck.reason);
  assert.equal(result.observed, r.receipt.nativeCheck.observed);
  const data = result.resolutionObservation as PoleTurnEvidence;
  assert.ok(data); splitNativeState(data, 'pole-turn-return');
  const facts = readPoleTurnReturn(data, beforeRef, afterRef);
  assert.ok(facts);
  const text = resolutionSentence(composePoleTurnReturn(facts), r.palette);
  assert.ok(text);
  return { data, facts, apply, frames: r.after.frames, text };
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
