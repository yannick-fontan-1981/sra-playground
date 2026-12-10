import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import type { NativeBox, NativeObservation, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { createSicVerifyChannelAccess } from '../src/sic/paired-channels.ts';
import { pairedChannelExplanation, measurePairedChannelsReturn, readPairedChannelsReturn, composePairedChannelsReturn } from '../src/sic/paired-channels-explanation.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-paired-channels-choice-f.json.gz', import.meta.url))).toString());
const sample = (sequence: number) => fixture.samples.find((s: any) => s.sequence === sequence);
// Distinct test palette verifies runtime ink references; these are not asserted to be F's exact display swatches.
const palette = Array<string>(16).fill('#000000'); palette[9] = '#ff0000'; palette[14] = '#0000ff'; palette[10] = '#00ff00'; palette[12] = '#ffa033';
const bounds = (point: readonly number[]): NativeBox => [point[0]!, point[1]!, point[0]! + 2, point[1]! + 2];
const before: NativeObservation = { observation_ref: 'test:epoch:1:revision:0:frame:before', level_epoch: 1, level: 1,
  levels_completed: 0, state: 'NOT_FINISHED', frame_hash: 'before', palette, available_action_refs: ['ACTION6'] } as NativeObservation;
const after = { ...before, observation_ref: 'test:epoch:1:revision:1:frame:after', frame_hash: 'after' };
const wording = (f: NonNullable<ReturnType<typeof measurePairedChannelsReturn>>) => {
  const clause = composePairedChannelsReturn(f); assert.ok(isReasoningClause(clause)); return renderSentence(clause, palette);
};

function scenario(finishing = false) {
  const tile = (x: number, color: number) => ({ point: [x, 3] as const, box: bounds([x, 3]), color, count: 9, accents: [] });
  const from = tile(3, 9), other = tile(7, 14), opening = tile(11, 2), next = tile(15, 2), to = tile(19, 5);
  const neighborSource = tile(23, 12), neighbor = tile(27, 12), pair = { from, other, to, color: 10 };
  const peer = { from: neighborSource, to: neighbor, color: 12 };
  const tiles = [from, other, opening, next, to, neighborSource, neighbor];
  const first = Array.from({ length: 10 }, () => Array<number>(34).fill(1));
  const fill = (rows: number[][], box: NativeBox, ink: number) => {
    for (let y = box[1]; y <= box[3]; y++) for (let x = box[0]; x <= box[2]; x++) rows[y]![x] = ink;
  };
  for (const current of tiles) fill(first, current.box, current.color);
  if (finishing) fill(first, next.box, 10);
  const second = structuredClone(first);
  for (const current of [from, other, opening, ...(finishing ? [to] : [])]) fill(second, current.box, 10);
  const layout = { pitch: 3, closed: 2, open: 5, reserve: 20, pairs: [pair, peer], tiles };
  const step = { tile: opening, pair, merging: true, completes: finishing }, route = finishing ? [opening] : [opening, next];
  return { before, after, first, second, frames: [] as NativeRows[], layout, step, route };
}

test('F choice facts compose separate Why and Check with recipe inks, real site boxes and current route work', () => {
  for (const sequence of [1, 2, 143, 192, 240]) {
    const s = sample(sequence), f = s.facts, original = structuredClone(f);
    // The historical corpus retains tile origins, not their boxes. These 3x3 boxes are explicit test geometry.
    const choice = pairedChannelExplanation({ ...f, selectedBox: bounds(f.point), sourceBoxes: f.sources.map((x: any) => bounds(x.point)),
      outletBoxes: f.outlets.map((x: any) => bounds(x.point)), otherOutlets: sequence === 143 ? 5 : f.otherChannels }, s.knownCitedEvidence);
    const captured = captureChoiceRationale(choice, { observationRef: s.decisionRef, sequence: sequence - 1, level: s.level, stepIndex: 0 });
    assert.ok(captured); assert.ok(captured.expected); assert.deepEqual(f, original);
    const why = renderSentence(captured.clause, palette), check = renderSentence(captured.expected, palette);
    assert.match(check, /Check whether the selected cell at pixel .* opens/);
    if (sequence === 143) {
      assert.match(why, /requires 2 openings/); assert.match(why, /earlier test produced green from the red pigment and the blue pigment/);
      assert.match(why, /4 other channels/); assert.match(why, /initial layout required 54 openings/);
      assert.match(check, /5 other outlets/); assert.match(check, /remaining route should require 1 opening/);
      assert.match(check, /shows green/);
      assert.doesNotMatch(why, /cyan|light gray/, 'No legacy color words bypass the current runtime palette');
    }
  }
});

test('measured opening answers the mixture and preservation questions and names the next planned opening', () => {
  const args = scenario(), result = measurePairedChannelsReturn(args)!;
  assert.ok(result); assert.equal(result.returned?.mixtureConfirmed, true);
  assert.deepEqual(result.remainingBefore, [args.step.tile.box, args.route[1]!.box]);
  assert.deepEqual(result.returned?.remaining, [args.route[1]!.box]);
  assert.ok(readPairedChannelsReturn(result, before.observation_ref, after.observation_ref));
  const text = wording(result);
  assert.match(text, /selected cell at pixel \(13, 5\) opened/);
  assert.match(text, /selected cell showed green/);
  assert.match(text, /other outlet kept the same color/);
  assert.match(text, /remaining route requires 1 opening/);
  assert.match(text, /SIC can test the opening of the next cell at pixel \(17, 5\)/);
  assert.doesNotMatch(text, /game recorded|frame .* showed/);
});

test('a mixture-colored cell does not certify two-source participation or preservation', () => {
  const args = scenario();
  for (let y = 3; y <= 5; y++) for (let x = 7; x <= 9; x++) args.second[y]![x] = 14;
  for (let y = 3; y <= 5; y++) for (let x = 27; x <= 29; x++) args.second[y]![x] = 10;
  const result = measurePairedChannelsReturn(args)!;
  assert.equal(result.returned?.mixtureConfirmed, false);
  assert.match(wording(result), /predicted mixture remains unconfirmed/);
  assert.doesNotMatch(wording(result), /measured mixture matched|other outlet kept/);
  const fake = { ...result, returned: { ...result.returned!, mixtureConfirmed: true } };
  assert.equal(readPairedChannelsReturn(fake, before.observation_ref, after.observation_ref), undefined);
});

test('terminal proof names the actual frame and all measured outlets; a counter alone does not prove their colors', () => {
  const args = scenario(true), nextBoard = structuredClone(args.second); nextBoard[3]![6] = 9;
  const complete = { ...after, level_epoch: 2, level: 2, levels_completed: 1 };
  const result = measurePairedChannelsReturn({ ...args, after: complete, second: nextBoard, frames: [[], nextBoard, args.second] })!;
  assert.equal(result.frameIndex, 2); assert.equal(result.completedLevel, 1);
  assert.match(wording(result), /Frame 3 showed the planned colors at both marked outlets/);
  assert.match(wording(result), /game recorded the completion of level 1/);
  assert.ok(readPairedChannelsReturn(result, before.observation_ref, after.observation_ref));
  for (const frames of [[], [nextBoard], [[]], [[[1]]]]) {
    const absent = measurePairedChannelsReturn({ ...args, after: complete, second: nextBoard, frames })!;
    assert.equal(absent.returned, null); assert.equal(absent.frameIndex, null);
    assert.match(wording(absent), /fill of the outlets remains unconfirmed/);
    assert.doesNotMatch(wording(absent), /showed the planned colors|showed the predicted/);
  }
});

test('missing or wrong-board pixels cannot become an opening, including through the native record hook', async () => {
  const args = scenario();
  for (const rows of [[], [[]], [[1]], [null]] as unknown as NativeRows[]) {
    assert.equal(measurePairedChannelsReturn({ ...args, first: rows }), undefined);
    assert.equal(measurePairedChannelsReturn({ ...args, second: rows })?.returned, null);
  }
  assert.equal(measurePairedChannelsReturn({ ...args, after: { ...after, level_epoch: 2 } }), undefined);
  const wrong = structuredClone(args.second); wrong[3]![6] = 9;
  assert.equal(measurePairedChannelsReturn({ ...args, second: wrong })?.returned, null);
  const family = createSicVerifyChannelAccess(), proposal = { ...args.step, state: { layout: args.layout,
    threads: [{ pair: args.step.pair, clicks: args.route }], rejected: [], refs: [], count: 0, epoch: 1 } };
  const record = await family.record!(before, { ...after, levels_completed: 1, state: 'WIN' },
    { action_ref: 'ACTION6', data: { x: 12, y: 4 } }, args.first, [], proposal as any, 0, []);
  const result = readPairedChannelsReturn(record.resolutionObservation, before.observation_ref, after.observation_ref);
  assert.ok(result); assert.equal(result.returned, null);
  assert.match(wording(result), /completion of level 1/);
});

test('the family return reader rejects inconsistent references, arrays, sites and terminal witness claims', () => {
  const result = measurePairedChannelsReturn(scenario())!;
  const read = (v: unknown) => readPairedChannelsReturn(v, before.observation_ref, after.observation_ref);
  assert.equal(read({ ...result, afterRef: 'future' }), undefined);
  assert.equal(read({ ...result, selectedBox: [-1, 0, 1, 2] }), undefined);
  assert.equal(read({ ...result, returned: { ...result.returned, outlets: [null] } }), undefined);
  assert.equal(read({ ...result, returned: { ...result.returned, sources: [null] } }), undefined);
  assert.equal(read({ ...result, returned: { ...result.returned, remaining: [null] } }), undefined);
  assert.equal(read({ ...result, completedLevel: 1 }), undefined);
  assert.equal(read({ ...result, frameIndex: 0 }), undefined);
});
