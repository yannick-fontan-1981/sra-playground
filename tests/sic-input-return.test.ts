import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { measureInputReturn, readInputReturn, composeInputReturn } from '../src/sic/input-return.ts';
import { color, renderSentence, renderTerm, tint } from '../src/sic/reasoning-english.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-compartment-choice-public.json.gz', import.meta.url))).toString());
const proof = JSON.parse(gunzipSync(readFileSync(new URL('../docs/diagnostics/sic-choice-rationale-109/candidate-e-spor-native-quality-proof.json.gz', import.meta.url))).toString());
const ref = (n: number) => `s:epoch:1:revision:${n}:frame:abc`;
async function observe(view: any, reference: string) {
  const parts = /^(.*):epoch:(\d+):revision:(\d+):frame:(.+)$/.exec(reference)!;
  const observation = await measureNativeObservation({ frame_rows: view.frame, frame_hash: await publicFrameHash(view.frame),
    level: view.level, levels_completed: view.levelsCompleted, state: view.state, palette: view.palette,
    available_action_refs: view.availableActionIds.map((id: number) => 'ACTION' + id) }, Number(parts[3]), parts[1]);
  assert.equal(observation.observation_ref, reference);
  return observation;
}

test('the twelve public input trials distinguish unchanged responses and named geometric changes', async () => {
  const inputs = proof.examples.filter((e: any) => e.choice.criterion.startsWith('input.'));
  assert.equal(inputs.length, 12);
  for (const example of inputs) {
    const row = fixture.observations[example.sequence - 1], before = await observe(row.before, row.ref), after = await observe(row.after, row.afterRef);
    const facts = measureInputReturn(example.choice, before, after, { action_ref: 'ACTION' + row.command.id, data: row.command.data }, row.before.frame, row.after.frame, row.frames);
    assert.ok(facts);
    const retained = readInputReturn(facts, row.ref, row.afterRef);
    assert.ok(retained);
    const clause = composeInputReturn(retained);
    assert.ok(clause);
    const text = renderSentence(clause, row.before.palette);
    assert.equal(readInputReturn(facts, row.afterRef, row.ref), undefined);
    if ([1, 5, 8, 10].includes(example.sequence)) {
      assert.match(text, /yellow horizontal bar.*shortened from \d+ pixels to \d+ pixels/);
      assert.match(text, /did not establish.*direct control/);
      assert.doesNotMatch(text, /gauge|timer|progress bar|supported the prediction/);
      if (example.sequence === 5) assert.match(text, /selected gray shape.*stayed unchanged in the settled board/,
        'A stable final shape does not assert that every animation frame was unchanged.');
    } else {
      assert.equal(facts.changedPixels, 0);
      assert.equal(facts.changedFrames, 0);
      assert.match(text, /selected.*shape.*showed no visible response in 1 observed frame.*settled board and all 3 available commands stayed unchanged after the click/);
      assert.equal(text.match(/unchanged/g)?.length, 1);
      assert.doesNotMatch(text, /initial board/, 'The comparison is with the board before this command, not level entry.');
      assert.match(text, /other inputs have no recorded test in this arrangement/);
    }
  }
});

test('geometric descriptions follow translated and recolored rectangles without a game identity', () => {
  const before = Array.from({ length: 20 }, () => Array<number>(24).fill(1));
  for (let y = 4; y <= 5; y++) for (let x = 6; x <= 17; x++) before[y]![x] = 8;
  const after = before.map(row => [...row]);
  for (let y = 4; y <= 5; y++) for (let x = 15; x <= 17; x++) after[y]![x] = 1;
  const observation = (revision: number) => ({ observation_ref: ref(revision), level_epoch: 1, state: 'NOT_FINISHED', levels_completed: 0, available_action_refs: ['ACTION5'] }) as NativeObservation;
  const choice: any = { criterion: 'input.only', facts: { depth: 0, comparison: { probe: 'ACTION5', otherInputs: 0 } } };
  const facts = measureInputReturn(choice, observation(1), observation(2), { action_ref: 'ACTION5', data: {} }, before, after, [after]);
  assert.ok(facts?.rectangle);
  assert.deepEqual(facts.rectangle, { ink: 8, before: [6, 4, 17, 5], after: [6, 4, 14, 5] });
  const retained = readInputReturn(facts, ref(1), ref(2));
  assert.ok(retained);
  assert.match(renderSentence(composeInputReturn(retained)!), /pixel \(7, 5\).*shortened from 12 pixels to 9 pixels/);
});

test('missing animation and unlocalized changes remain explicit limits', () => {
  const base = { schema: 'sic.input-return.v1', beforeRef: ref(1), afterRef: ref(2), command: 'ACTION5', changedPixels: 0,
    changedRegions: 0, frames: 0, changedFrames: 0, sameCommands: true, commandsBefore: ['ACTION5'], commandsAfter: ['ACTION5'], otherInputs: 2 };
  const missing = readInputReturn(base, ref(1), ref(2));
  assert.ok(missing);
  assert.match(renderSentence(composeInputReturn(missing)!), /animation remains unconfirmed/);
  assert.doesNotMatch(renderSentence(composeInputReturn(missing)!), /did not show a visible response/);
  const generic = readInputReturn({ ...base, changedPixels: 12, changedRegions: 1 }, ref(1), ref(2));
  assert.ok(generic);
  assert.equal(composeInputReturn(generic), undefined, 'A changed-pixel total alone cannot replace the legacy field');
});

test('visible tints distinguish targets, while transient effects prevent the stable click summary', () => {
  for (const [index, target] of [[12, 'lavender shape at pixel (13, 4)'], [13, 'dark gray shape at pixel (44, 22)'],
    [17, 'mint green shape at pixel (60, 39)']] as const) {
    const path = '../docs/diagnostics/sic-clarity-lot-3/evidence-7bd42b/SMLP/action-' + index + '.json.gz';
    const row = JSON.parse(gunzipSync(readFileSync(new URL(path, import.meta.url))).toString());
    const check = row.receipt.nativeCheck;
    const f = readInputReturn(check.observationFacts, row.decisionRef, check.observationRef);
    assert.ok(f);
    const text = renderSentence(composeInputReturn(f)!, row.palette);
    assert.ok(text.includes(target));
    assert.equal(text.match(/unchanged/g)?.length, 1);
    assert.match(text, /no visible response in 1 observed frame.*settled board and all 3 available commands/);
    const transient = renderSentence(composeInputReturn({ ...f, frames: 2, changedFrames: 1 })!, row.palette);
    assert.match(transient, /changed in 1 of 2 observed frames/);
    assert.doesNotMatch(transient, /no visible response/);
  }
});

test('ordinary color terms retain their archived names and only opted-in terms distinguish tints', () => {
  const palette = ['#BAA0E8', '#8CCDAB', '#72ADEF', '#79D8D1', '#E8B4A1', '#cfcfcf'];
  assert.deepEqual(palette.map((_, index) => renderTerm(color(index), palette)),
    ['light gray', 'light gray', 'cyan', 'cyan', 'pink', 'light gray']);
  assert.deepEqual(palette.map((_, index) => renderTerm(tint(index), palette)),
    ['lavender', 'mint green', 'light blue', 'cyan', 'peach', 'light gray']);
});
