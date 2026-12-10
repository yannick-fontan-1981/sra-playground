import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { createSicVisibleConfigurationCoverage } from '../src/sic/visible-configuration-coverage.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const values = [[2, 3], [11, 12]];
const combinations = values[0]!.flatMap(first => values[1]!.map(second => [first, second]));
const signature = (tuple: number[]) => tuple.join(',');

function board(current: number[], visited: number[][]) {
  const rows = Array.from({ length: 32 }, () => Array<number>(40).fill(5));
  function rectangle(x: number, y: number, width: number, height: number, ink: number) {
    for (let row = y; row < y + height; row++) rows[row]!.fill(ink, x, x + width);
  }
  for (const [index, palette] of values.entries()) {
    const x = 4 + 14 * index;
    rectangle(x, 3, 9, 9, 1);
    rectangle(x + 1, 4, 7, 7, current[index]!);
    for (const [slot, ink] of palette.entries()) rectangle(x + 1 + 4 * slot, 14, 2, 2, ink);
  }
  for (const [index, tuple] of combinations.entries()) {
    const x = 2 + 9 * index, isCurrent = signature(tuple) === signature(current);
    const wasVisited = visited.some(value => signature(value) === signature(tuple));
    rectangle(x, 23, 6, 3, isCurrent ? 7 : wasVisited ? 8 : 9);
    rows[24]!.splice(x + 1, 4, 6, tuple[0]!, 6, tuple[1]!);
  }
  return rows;
}

const observe = (rows: number[][], revision: number) => measureNativeObservation({
  frame_rows: rows, frame_hash: String(revision), level: 2, levels_completed: 1,
  state: 'NOT_FINISHED', available_action_refs: ['ACTION6'],
}, revision);

test('recalibrate the ordered values of a complete catalogue after its palette changes', async () => {
  const coverage = createSicVisibleConfigurationCoverage();
  const initial = [2, 11], first = board(initial, []);
  const before = await observe(first, 1);
  coverage.restore({
    witness: { epoch: before.level_epoch, visitedBorder: 8, boundary: before.observation_ref,
      factors: [
        { values: [13, 14], input: 'ACTION6', ref: before.observation_ref },
        { values: [0, 15], input: 'ACTION6', ref: before.observation_ref },
      ] },
  });
  const probe = await coverage.propose(before, first, [], 20);
  assert.ok(probe);
  assert.equal(probe.sicSituationCard?.strategy, 'test_visible_factor_cycle');
  assert.deepEqual(probe.choice.expected, [3, 11]);
  assert.equal(probe.choice.nearestCards, 2);
  assert.match(probe.steps![0]!.resolutionExplanation!.why!, /2 unvisited cards need only one click/);
  const reason = captureChoiceRationale(probe.steps![0]!.resolutionExplanation!.choice,
    { observationRef: before.observation_ref, sequence: 1, level: 2, stepIndex: 0 });
  assert.ok(reason);
  assert.equal(reason.criterion, 'catalogue_detail.test_new_factor_cycle');
  assert.match(resolutionSentence(reason.clause, [], reason)!, /1 of 4 cards has a recorded visit.*3 unvisited cards remain.*1 click.*unconfirmed/i);
  assert.ok(reason.expected);
  assert.match(resolutionSentence(reason.expected, [], reason)!, /first control.*first swatch.*last swatch.*other controls should keep.*2 of 4 cards/i);
  assert.equal(reason.facts.fromSwatch, 1);
  assert.equal(reason.facts.toSwatch, 2);
  assert.equal((reason.facts.controls as { swatches: unknown[] }[])[0]!.swatches.length, 2);
  const focus = probe.steps![0]!.resolutionExplanation!.boardFocus!;
  assert.equal(focus.length, 4);
  assert.deepEqual(focus[0]!.box, probe.current.factors[probe.choice.factor]!.box);
  assert.deepEqual(focus[2]!.box, probe.choice.target.box);
  const context = focus[3]!.box;
  assert.ok(context[0] <= 2 && context[1] <= 3 && context[2] >= 34 && context[3] >= 25,
    'the first four decision focuses contain controls, swatches and the destination catalogue');

  const second = board(probe.choice.expected, [initial]);
  const after = await observe(second, 2);
  assert.equal((await coverage.after(probe, 0, before, after, first, second)).matched, true);
  const recorded = await coverage.record(before, after, probe.actions[0]!, first, second, probe, 0, []);
  assert.ok(recorded.resolutionAnimation);
  const bounds = recorded.resolutionAnimation.bounds;
  assert.ok(bounds[0] <= 4 && bounds[1] <= 3 && bounds[2] >= 26 && bounds[3] >= 25,
    'proof contains both controls, their legend and catalogue cards, not only the clicked control');
  const next = await coverage.propose(after, second, [], 19);
  assert.ok(next);
  assert.deepEqual(next.choice.expected, [3, 12]);
  assert.equal(next.choice.nearestCards, 1);
  const following = captureChoiceRationale(next.steps![0]!.resolutionExplanation!.choice,
    { observationRef: after.observation_ref, sequence: 2, level: 2, stepIndex: 0 });
  assert.ok(following);
  assert.notEqual(resolutionSentence(reason.clause, [], reason), resolutionSentence(following.clause, [], following));
});
