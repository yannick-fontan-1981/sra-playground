import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';
import { createSicMarkedCollection } from '../src/sic/marked-collection.ts';
import { measureMarkedReturn, observedMarkedReturn } from '../src/sic/marked-collection-return.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';
import type { ProgramChoice, ProgramWitness } from '../src/sic/observed-program-continuation.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

// Frozen 06c packets. The geometry follows verify-stck-frames.mjs and is
// used only to restore the witness for the native post-command checker.
const read = (n: number) => JSON.parse(gunzipSync(readFileSync(
  'docs/diagnostics/sic-clarity-lot-3/evidence-7aa72b/STCK/action-' + n + '.json.gz')).toString());
function restored(n: number) {
  const x = read(n), f = x.facts, card = x.proposal.sicSituationCard;
  const model = { layer: { step: [0, 1], shape: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2]] },
    editor_geometry: { member_column: [0, 0, 10, 63], footer: [0, 53, 63, 63],
      controls: [7, 8, 9, 10, 11, 14].map(color => ({ color })) } };
  const witness: ProgramWitness = { model, epoch: x.level, evidence: x.evidence };
  const choice: ProgramChoice = { kind: f.kind, actor: card.actor, sceneMembers: card.members, affected: card.affected,
    display: { member_box: [1, 0, 8, 53], member_size: [8, 5], limit: 54 }, region: card.addressedRegion, word: f.word,
    roundBase: f.round?.base, closedRound: f.round, forecast: f.target ? [f.target] : null, next: f.editingSite ?? f.next ?? null,
    respondents: x.proposal.steps[0].expected_after ?? undefined, action: { action_ref: 'ACTION' + x.command.id, data: x.command.data ?? {} } };
  const before = { state: 'NOT_FINISHED', level_epoch: x.level, observation_ref: x.capturedAt.observationRef,
    levels_completed: x.level - 1 } as NativeObservation;
  const won = !!x.completed;
  const after = { ...before, state: won ? 'WIN' : before.state, levels_completed: before.levels_completed + Number(won),
    observation_ref: x.receipt.nativeCheck.observationRef } as NativeObservation;
  const render = (observationFacts: unknown) => {
    const result = observedMarkedReturn(x.choice, { ...x.receipt, nativeCheck: { ...x.receipt.nativeCheck, observationFacts } }, won);
    if (!result) return;
    assert.ok(isReasoningClause(result));
    splitNativeState(observationFacts, 'measured');
    return renderSentence(result, x.palette);
  };
  return { x, witness, choice, before, after, render };
}

async function checked(n: number) {
  const { x, witness, choice, before, after, render } = restored(n);
  const family = createSicMarkedCollection();
  family.restore({ epoch: x.level, program: witness, count: 0, stopped: false, edit: null });
  const proposal = { ...x.proposal, followUp: choice, strategy: choice.kind };
  const result = await family.record(before, after, choice.action, x.before.frame, x.after.frame, proposal, 0, x.after.frames);
  const facts = result.resolutionObservation;
  assert.ok(facts);
  assert.equal(render({ ...facts, beforeRef: facts.afterRef }), undefined);
  assert.equal(render({ ...facts, word: [1] }), undefined);
  assert.equal(render({ ...facts, frame: x.after.frames.length + 1, point: [1, 1] }), undefined);
  const text = render(facts);
  assert.ok(text);
  return text;
}

test('two insertions change the displayed sequence at a fixed editing site', async () => {
  assert.match(await checked(7), /A red instruction appeared at pixel \(5, 33\).*from 3 layers to 4 layers.*controlled stack stayed at pixel \(33, 24\)/);
  assert.match(await checked(8), /A red instruction appeared at pixel \(5, 27\).*from 4 layers to 5 layers.*controlled stack stayed at pixel \(33, 24\)/);
});

test('the first run leaves the neighbor intact and the second clears it before the level changes', async () => {
  assert.match(await checked(9), /Frame 26.*\(45, 22\).*\(49, 28\) kept both layers/);
  assert.match(await checked(10), /1 layer in frame 14.*disappeared in frame 18.*Frame 18.*\(49, 24\).*completed level 2/);
});

test('the historical count, run-time count, projected bound and settled count are distinct', async () => {
  assert.match(await checked(50), /20 layers before the first edit.*17 layers before the run.*\(35, 27\).*16 layers on the other stacks.*\(19, 27\).*10 layers to 6 layers/);
  assert.match(await checked(51), /27 forecasts.*at most 12 layers.*16 layers before the run.*2 layers on the other stacks.*\(19, 27\)/);
  assert.match(await checked(52), /2 layers before the run.*1 layer in frame 11.*disappeared in frame 15.*Frame 28.*\(35, 27\).*No other stack.*completed level 6/);
});

test('a new board, a missing joint frame or an occluded target cannot prove removal', () => {
  const { x, witness, choice, before, after } = restored(10);
  const measure = (frames: number[][][], index?: number) =>
    measureMarkedReturn(choice, witness, before, after, x.before.frame, x.after.frame, frames, index);
  assert.equal(measure(x.after.frames), undefined);
  assert.equal(measure(x.after.frames, x.after.frames.length - 1), undefined);
  assert.equal(measure(x.after.frames, 13), undefined);
  const covered = structuredClone(x.after.frames);
  covered[18][27][49] = 8;
  assert.equal(measure(covered, 18), undefined);
});

test('a flicker at the base does not prove that the program left and returned', () => {
  const { x, witness, choice, before, after } = restored(51);
  const frames = [x.before.frame, x.before.frame.map((row: number[]) => row.map(() => 0)), x.after.frame];
  assert.equal(measureMarkedReturn(choice, witness, before, after, x.before.frame, x.after.frame, frames), undefined);
});
