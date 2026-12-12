import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicReceptionAccess } from '../src/sic/reception-access.ts';
import { supportChoiceRationale } from '../src/sic/choice-reception-access-rationale.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const read = (name: string) => JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/' + name, import.meta.url))).toString());
const corpus = read('sic-fogw-current-carrier-public.json.gz');
const retained = read('sic-reception-activation-public.json.gz');
const row = (sequence: number) => corpus.evidence.find((entry: any) => entry.sequence === sequence);
const measure = async (board: any, revision: number, ref: string) => measureNativeObservation({
  frame_rows: board.frame, frame_hash: await publicFrameHash(board.frame), level: board.level,
  levels_completed: board.levelsCompleted, state: board.state, palette: board.palette,
  available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id),
}, revision, ref.split(':epoch:')[0]);
const familyFrom = (entry: any) => {
  const family = createSicReceptionAccess();
  family.restore(entry.proposal.activation
    ? { ...retained.family, activation: structuredClone(entry.proposal.activation) }
    : { state: structuredClone(entry.proposal.local) });
  return family;
};
const words = (proposal: any, palette: readonly string[]) => {
  const choice = proposal.steps[0].resolutionExplanation.choice;
  return { choice, why: renderSentence(choice.clause, palette), check: renderSentence(choice.expected, palette) };
};

test('the actual A69 arrival changes the visible corner color without changing the retained holding command', async () => {
  const arrival = row(69), hold = row(70), family = familyFrom(arrival);
  const before = await measure(arrival.before, 69, arrival.decisionRef);
  const after = await measure(arrival.after, 70, hold.decisionRef);
  const proposal = await family.propose(before, arrival.before.frame, [], 35); assert.ok(proposal);
  assert.deepEqual(proposal.actions, arrival.proposal.actions);
  assert.equal((await family.after(proposal, 0, before, after, arrival.before.frame, arrival.after.frame)).matched, true);
  await family.record(before, after, proposal.actions[0], arrival.before.frame, arrival.after.frame, proposal, 0, arrival.after.frames);
  const state = family.state() as any;
  assert.equal(state.activation.carrierInk, 10, 'logical memory retains the initial ink');
  assert.deepEqual(arrival.after.frame, hold.before.frame, 'the hold uses the real preceding return');
  const next = await family.propose(after, hold.before.frame, [], 35); assert.ok(next);
  assert.deepEqual(next.actions, hold.proposal.actions, 'narration does not alter Right');
  const description = words(next, hold.before.palette);
  assert.equal(description.choice.facts.controlledInk, 0);
  assert.match(description.why, /white controlled piece at pixel \(51, 11\)/);
  assert.match(description.check, /white controlled piece at pixel \(51, 11\).*stays/);
  assert.match(description.check, /moving piece approaches the blue support at pixel \(51, 11\)/);
  assert.doesNotMatch(description.why + description.check, /cyan controlled|received|arrived|completed/);
  assert.ok(description.choice.evidence.includes(hold.decisionRef));
});

test('the current public corners control the descriptive color, not the initial carrier ink or an unmatched site', async () => {
  for (const sequence of [70, 71, 72]) {
    const entry = row(sequence), observation = await measure(entry.before, sequence, entry.decisionRef);
    const family = familyFrom(entry), proposal = await family.propose(observation, entry.before.frame, [], 35); assert.ok(proposal);
    assert.deepEqual(proposal.actions, entry.proposal.actions);
    const original = words(proposal, entry.before.palette);
    assert.equal(original.choice.facts.controlledInk, 0);
    const recolored = structuredClone(entry.before.frame), [x, y] = entry.proposal.activation.at;
    const edge = entry.proposal.activation.layout.pitch - 1;
    for (const [dx, dy] of [[0, 0], [edge, 0], [0, edge], [edge, edge]]) recolored[y + dy][x + dx] = 10;
    const changed = await family.propose(observation, recolored, [], 35); assert.ok(changed);
    assert.deepEqual(changed.actions, proposal.actions);
    assert.deepEqual(changed.step, proposal.step);
    assert.equal(words(changed, entry.before.palette).choice.facts.controlledInk, 10);
    const ambiguous = structuredClone(entry.before.frame); ambiguous[y][x] = 5;
    const unlocated = await family.propose(observation, ambiguous, [], 35); assert.ok(unlocated);
    assert.deepEqual(unlocated.actions, proposal.actions);
    const lost = words(unlocated, entry.before.palette);
    assert.equal(Object.hasOwn(lost.choice.facts, 'controlledInk'), false, 'no current matching carrier means no invented color');
    assert.doesNotMatch(lost.why + lost.check, /cyan controlled|white controlled/);
  }
});

test('A9 and A11 compare only the remaining unmeasured directions, including the move that increases distance', async () => {
  for (const sequence of [9, 11]) {
    const entry = row(sequence), observation = await measure(entry.before, sequence, entry.decisionRef);
    const family = familyFrom(entry), proposal = await family.propose(observation, entry.before.frame, [], 35); assert.ok(proposal);
    assert.deepEqual(proposal.actions, entry.proposal.actions);
    const result = words(proposal, entry.before.palette);
    assert.deepEqual(result.choice.facts.alternatives, entry.rawChoice.facts.alternatives);
    assert.match(result.why, sequence === 9 ? /among the unmeasured directions of Down and Left/ : /among the unmeasured direction of Left/);
    assert.doesNotMatch(result.why, /direction of Up/);
    const [x, y] = result.choice.facts.from, [tx, ty] = result.choice.facts.target;
    assert.ok(result.choice.facts.alternatives[0].distance > Math.abs(x - tx) + Math.abs(y - ty),
      'a measured direction would approach more closely; this test is explicitly bounded to the unmeasured set');
  }
});

test('the actual frontier and activated support keep distinct geometric and color references', () => {
  const frontier = row(4), raw = supportChoiceRationale(frontier.rawChoice.facts, frontier.rawChoice.evidence);
  assert.match(renderSentence(raw.clause, frontier.before.palette), /reachable position at pixel \(51, 43\) minimizes the distance to the support at pixel \(51, 27\)/);
  for (const sequence of [47, 58, 70]) {
    const entry = row(sequence), raw = supportChoiceRationale(entry.rawChoice.facts, entry.rawChoice.evidence);
    assert.match(renderSentence(raw.clause, entry.before.palette), /blue support at pixel \(51, 11\)/);
    const varied = supportChoiceRationale({ ...entry.rawChoice.facts, activeColor: 8 }, entry.rawChoice.evidence);
    assert.match(renderSentence(varied.clause, entry.before.palette), /red support at pixel \(51, 11\)/);
    assert.equal(varied.facts.command, raw.facts.command);
  }
});
