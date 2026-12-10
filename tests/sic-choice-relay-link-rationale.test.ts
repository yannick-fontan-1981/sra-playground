import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import type { NativeRecord, NativeRows } from '../src/logos-engine/v6-native-types.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { relayLinkChoiceRationale, type RelayLinkChoiceFacts } from '../src/sic/choice-relay-link-rationale.ts';
import { createSicLinkOpenings } from '../src/sic/link-openings.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

type View = { frame: NativeRows; palette: string[]; level: number; levelsCompleted: number;
  state: string; availableActionIds: number[] };
type Row = { action: number; before: View; after: View; decisionRef: string; returnRef: string;
  nativeChoice: NativeRecord; nativeActor: readonly number[]; nativeReason: string;
  facts: RelayLinkChoiceFacts; evidence: string[] };
const fixture = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-relay-native-86c99.json.gz', import.meta.url))).toString()) as {
  initialState: NativeRecord; rows: Row[];
};
const sample = (action: number) => { const row = fixture.rows.find(row => row.action === action); assert.ok(row); return row; };
const opening = (facts: RelayLinkChoiceFacts, leg: number, slot: number,
  patch: Partial<RelayLinkChoiceFacts['route'][number]['pair'][number]>): RelayLinkChoiceFacts => ({
  ...facts, route: facts.route.map((step, i) => i !== leg ? step : { ...step,
    pair: step.pair.map((end, j) => j !== slot ? end : { ...end, ...patch }) }),
});
async function observation(view: View, ref: string) {
  const match = /^(.*):epoch:(\d+):revision:(\d+):frame:([a-f0-9]+)$/.exec(ref)!;
  assert.ok(match);
  return measureNativeObservation({ frame_rows: view.frame, frame_hash: match[4]!, level: view.level,
    levels_completed: view.levelsCompleted, state: view.state,
    available_action_refs: view.availableActionIds.map(id => 'ACTION' + id), palette: view.palette }, Number(match[3]), match[1]);
}
const signals: Record<number, readonly string[]> = {
  8: ['2 remaining transfers', 'Select the control at pixel (8, 4)'],
  9: ['Test the placement', 'both openings'],
  10: ['Select the control at pixel (21, 4)', 'pixel (34, 11)'],
  11: ['Test the placement', 'pixel (34, 11)'],
  12: ['Both paired openings have their symbols', 'Use Left'],
  13: ['Both paired openings have their symbols', 'Use Left'],
  14: ['Action 13 moved the moving piece from pixel (8, 53) to pixel (35, 15)', 'Use Down'],
  15: ['observed crossing moved the moving piece from pixel (8, 53) to pixel (35, 15)', 'Use Down'],
  16: ['observed support', '1 remaining transfer', 'repositioning of the symbol from pixel (4, 51) to pixel (34, 30)'],
  17: ['Test the repositioning of the selected symbol from pixel (4, 51) to pixel (34, 30)'],
  18: ['repositioning of the symbol from pixel (34, 11) to pixel (53, 11)'],
  19: ['Test the repositioning of the selected symbol from pixel (34, 11) to pixel (53, 11)'],
  20: ['1 remaining transfer', 'Use Right', 'pixel (34, 30)'],
  21: ['Action 20 moved the moving piece from pixel (29, 27) to pixel (52, 13)', 'Use Down'],
  22: ['observed crossing moved the moving piece from pixel (29, 27) to pixel (52, 13)', 'Use Down'],
  23: ['observed crossing moved the moving piece from pixel (29, 27) to pixel (52, 13)', 'Use Down'],
  24: ['observed crossing moved the moving piece from pixel (29, 27) to pixel (52, 13)', 'Use Down'],
  25: ['observed support', 'Use Left to approach the marked exit at pixel (55, 51)'],
};

test('all 18 recorded relay choices keep commands and witnesses through selection, crossings and landings', async t => {
  const family = createSicLinkOpenings();
  family.restore({ retained: null, state: fixture.initialState });
  for (const row of fixture.rows) await t.test('native L2 action ' + row.action, async () => {
    const before = await observation(row.before, row.decisionRef), after = await observation(row.after, row.returnRef);
    const proposal = await family.propose(before, row.before.frame, [], 10);
    assert.ok(proposal);
    assert.deepEqual(proposal.choice, row.nativeChoice);
    assert.deepEqual(proposal.actor, row.nativeActor);
    const raw = (proposal.steps?.[0]?.resolutionExplanation as { choice?: ChoiceRationale } | undefined)?.choice;
    assert.ok(raw && raw.expected);
    const captured = captureChoiceRationale(raw, { observationRef: row.decisionRef, sequence: row.action - 1, level: 2, stepIndex: 0 });
    assert.ok(captured && captured.expected);
    const why = renderSentence(captured.clause, row.before.palette), expected = renderSentence(captured.expected, row.before.palette);
    for (const signal of signals[row.action]!) assert.ok(why.includes(signal), why);
    if (row.action === 14 || row.action === 15) assert.match(expected, /landing at pixel \(35, 30\)/);
    if (row.action === 16) assert.doesNotMatch(expected, /piece reaches|piece approaches/);
    if (row.action === 17) assert.match(expected, /symbol at pixel \(4, 51\) disappears/);
    if (row.action === 19) assert.match(expected, /symbol of the control at pixel \(8, 4\) stays at pixel \(34, 30\)/);
    if (row.action === 20) {
      const retained = family.state().state as { refs: string[]; relayCrossing?: RelayLinkChoiceFacts['crossing'] };
      assert.ok(retained.relayCrossing);
      assert.equal(retained.relayCrossing.ref, sample(13).returnRef);
      assert.ok(!retained.refs.includes(retained.relayCrossing.ref), 'the old return must have left the rolling reference window');
      assert.ok(raw.evidence.includes(retained.relayCrossing.ref), 'the actual crossing return remains attached to the choice');
    }
    const checked = await family.after(proposal, 0, before, after, row.before.frame, row.after.frame);
    assert.equal(checked.matched, true);
    assert.equal(checked.reason, row.nativeReason);
    await family.record(before, after, proposal.actions[0]!, row.before.frame, row.after.frame, proposal, 0, [row.after.frame]);
    const retained = family.state().state as { refs: string[]; relayCrossing?: RelayLinkChoiceFacts['crossing'] };
    if (row.nativeReason === 'linked_crossing_observed') {
      assert.ok(retained.relayCrossing);
      assert.equal(retained.relayCrossing.ref, row.returnRef);
      assert.deepEqual(retained.relayCrossing.from, row.nativeActor);
      assert.equal(retained.relayCrossing.leg, row.action === 13 ? 1 : 2);
    }
    family.restore(structuredClone(family.state()));
  });
});

test('selection rejects a wrong target, an already active control and absent evidence', () => {
  const row = sample(8), f = row.facts;
  assert.equal(relayLinkChoiceRationale({ ...f, target: f.route[0]!.pair[1]!.button }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, command: 4 }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, selectedIndex: 0 }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale(opening(f, 0, 0, { controlActive: true }), row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale(f, []), undefined);
});

test('partial symbol pixels cannot be described as an absent symbol', () => {
  const row = sample(9);
  assert.equal(relayLinkChoiceRationale(opening(row.facts, 0, 0, { symbolPixels: 1, present: false }), row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale(opening(row.facts, 0, 0, { controlActive: false }), row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...row.facts, point: [4, 51] }, row.evidence), undefined);
});

test('entry requires the current pair and a command aimed at its actual entrance', () => {
  const row = sample(12);
  assert.equal(relayLinkChoiceRationale(opening(row.facts, 0, 1, { present: false, symbolPixels: 0 }), row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...row.facts, command: 4 }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...row.facts, target: row.facts.goal }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...row.facts, actor: sample(16).facts.actor }, row.evidence), undefined);
});

test('the route must actually connect successive compartments to the goal compartment', () => {
  const row = sample(8), f = row.facts;
  assert.equal(relayLinkChoiceRationale({ ...f, goal: [11, 47, 14, 54] }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, route: f.route.map((leg, i) => i ? { ...leg, departure: [27, 11, 43, 28] } : leg) }, row.evidence), undefined);
});

test('fall after crossing needs the witnessed compartment and must stop claiming an unconfirmed landing once supported', () => {
  const row = sample(14), f = row.facts;
  assert.equal(relayLinkChoiceRationale({ ...f, crossing: undefined }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, crossing: { ...f.crossing!, leg: 2 } }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, crossing: { ...f.crossing!, to: sample(8).facts.actor } }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, actor: sample(16).facts.actor }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, command: 3 }, row.evidence), undefined);
});

test('next-link placement and exit cannot cite an uncited, foreign or future crossing', () => {
  const row = sample(20), f = row.facts;
  assert.equal(relayLinkChoiceRationale(f, row.evidence.filter(ref => ref !== f.crossing!.ref)), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, leg: 0 }, row.evidence), undefined);
  const future = f.crossing!.ref.replace(':revision:14:', ':revision:100:');
  const forged = relayLinkChoiceRationale({ ...f, crossing: { ...f.crossing!, ref: future } }, [...row.evidence, future]);
  assert.ok(forged);
  assert.equal(captureChoiceRationale(forged, { observationRef: row.decisionRef, sequence: 19, level: 2, stepIndex: 0 }), undefined);
  const foreign = f.crossing!.ref.replace(/^.*:epoch:/, 'foreign-session:epoch:');
  const other = relayLinkChoiceRationale({ ...f, crossing: { ...f.crossing!, ref: foreign } }, [...row.evidence, foreign]);
  assert.ok(other);
  assert.equal(captureChoiceRationale(other, { observationRef: row.decisionRef, sequence: 19, level: 2, stepIndex: 0 }), undefined);
});

test('a supported exit requires the final leg and the selected direction', () => {
  const row = sample(25), f = row.facts;
  assert.equal(relayLinkChoiceRationale({ ...f, command: 4 }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, leg: 1 }, row.evidence), undefined);
  assert.equal(relayLinkChoiceRationale({ ...f, actor: sample(21).facts.actor }, row.evidence), undefined);
});

test('a later ordinary walk updates walkRef without rewriting the retained crossing witness', async () => {
  const family = createSicLinkOpenings();
  const last = sample(25), before = await observation(last.before, last.decisionRef);
  family.restore({ retained: null, state: { ...fixture.initialState, leg: 2, crossed: true, selected: 1,
    refs: last.evidence, walkRef: sample(20).returnRef, relayCrossing: last.facts.crossing } });
  const proposal = await family.propose(before, last.before.frame, [], 10);
  assert.ok(proposal);
  const moved = last.before.frame.map(row => [...row]);
  const [l, t, r, b] = last.facts.actor;
  const sprite = last.before.frame.slice(t, b + 1).map(row => row.slice(l, r + 1));
  for (let y = t; y <= b; y++) for (let x = l; x <= r; x++) moved[y]![x] = 4;
  for (let y = t; y <= b; y++) for (let x = l - 1; x <= r - 1; x++) moved[y]![x] = sprite[y - t]![x - l + 1]!;
  const nextRef = last.decisionRef.replace(':revision:25:', ':revision:26:').replace(/:frame:.*/, ':frame:' + await publicFrameHash(moved));
  const after = await observation({ ...last.before, frame: moved }, nextRef);
  assert.equal((await family.after(proposal, 0, before, after, last.before.frame, moved)).reason, 'approach_displacement_observed');
  await family.record(before, after, proposal.actions[0]!, last.before.frame, moved, proposal, 0, [moved]);
  const state = family.state().state as { walkRef: string; relayCrossing: RelayLinkChoiceFacts['crossing'] };
  assert.equal(state.walkRef, nextRef);
  assert.deepEqual(state.relayCrossing, last.facts.crossing);
  assert.notEqual(state.relayCrossing?.ref, state.walkRef);
});
