import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { actorChoiceRationale, type ActorChoiceFacts } from '../src/sic/choice-actor-rationales.ts';
import { actorRouteExpectedClause, withActorRouteExpectation, type ActorRouteForecast } from '../src/sic/choice-actor-expectation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const corpus = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-actor-route-prefix-public.json.gz', import.meta.url))).toString());
async function measure(board: any, revision: number, session: string) {
  return measureNativeObservation({ frame_rows: board.frame, frame_hash: await publicFrameHash(board.frame), level: board.level,
    levels_completed: board.levelsCompleted, state: board.state, palette: board.palette,
    available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id) }, revision, session);
}
async function source(row: any) {
  const family = createObservedActorComposition();
  family.restore(structuredClone(row.memory));
  const session = row.binding.split(':epoch:')[0];
  const observation = await measure(row.prefixBoard, row.prefixRevision, session);
  const proposal = await family.propose(observation, row.prefixBoard.frame, [], 500 - row.prefixRevision);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, row.actions);
  const raw = proposal.steps[row.index]!.resolutionExplanation!.choice!;
  assert.equal(raw.criterion, 'actors.follow_required_route');
  assert.deepEqual(raw.facts.forecast, row.choice.facts.forecast);
  if (row.type === 'selected_actor') {
    // Traction was observed on the partner. The current leg still belongs
    // to the requested actor, who will move only after the selection.
    const { actor, select } = raw.facts;
    assert.ok(row.memory.roles[actor as number].pull);
    assert.equal(row.memory.roles[select as number].pull, undefined);
    assert.equal((raw.facts.routeLeg as ActorChoiceFacts['routeLeg'])?.actor, select);
    assert.equal(raw.facts.relayStep, undefined);
    assert.deepEqual({ kind:'selection', guard:'selected_actor', selection:{ from:actor, to:select } },
      row.choice.facts.forecast);
    assert.deepEqual(actorRouteExpectedClause(row.choice.facts.forecast),
      row.choice.expected);
    assert.equal(renderSentence(raw.expected!, row.before.palette),
      'Check whether the selection mark moves from the green piece at row 7, column 8 to the orange piece at row 7, column 7. '
      + 'Check whether the green piece and the orange piece stay in place.');
  } else {
    assert.deepEqual(raw.expected, row.choice.expected);
  }
  const before = await measure(row.before, row.sequence - 1, session);
  const after = await measure(row.after, row.sequence, session);
  const captured = captureChoiceRationale(raw, { observationRef: before.observation_ref, sequence: row.sequence - 1,
    level: row.level ?? row.before.level, stepIndex: row.index });
  assert.ok(captured);
  const text = resolutionSentence(captured.expected, row.before.palette, captured);
  assert.ok(text);
  return { family, proposal, raw, captured, text, before, after, session };
}

test('without evidence of traction the same click retains the joint pose and the selection check', async () => {
  const row = corpus.evidence.find((entry: any) => entry.type === 'selected_actor');
  const memory = structuredClone(row.memory);
  delete memory.roles[row.choice.facts.actor].pull;
  const family = createObservedActorComposition();
  family.restore(memory);
  const before = await measure(row.prefixBoard, row.prefixRevision, row.binding.split(':epoch:')[0]);
  const proposal = await family.propose(before, row.prefixBoard.frame, [], 500 - row.prefixRevision);
  assert.deepEqual(proposal?.actions, row.actions);
  const choice = proposal!.steps[row.index]!.resolutionExplanation!.choice!;
  assert.equal(choice.criterion, 'actors.relay_selection');
  const facts = choice.facts as unknown as ActorChoiceFacts;
  assert.equal(facts.routeLeg, undefined);
  assert.equal(facts.relayStep?.pieces.length, 2);
  assert.equal(renderSentence(choice.expected!, row.before.palette),
    'Check whether the selection mark moves from the green piece to the orange piece at row 7, column 7 while both pieces stay in place.');
});

for (const row of corpus.evidence) test(`a native ${row.type} forecast is retained before the command and remains immutable after its return`, async () => {
  const { family, proposal, captured, text, before, after } = await source(row);
  assert.doesNotThrow(() => splitNativeState({ proposal }, 'actor-route-expectation'));
  const snapshot = JSON.stringify(captured);
  const verdict = await family.after(proposal, row.index, before, after, row.before.frame, row.after.frame);
  assert.equal(verdict.matched, true);
  assert.equal(JSON.stringify(captured), snapshot);
  assert.equal(resolutionSentence(captured.expected, row.before.palette, captured), text);
});

test('changing the native destination or selection target changes the composed expectation', async () => {
  const row = corpus.evidence.find((entry: any) => entry.type === 'relay_pose');
  const { raw, text } = await source(row);
  const forecast = structuredClone(raw.facts.forecast) as Extract<ActorRouteForecast, { kind: 'pose' }>;
  const actor = forecast.actors.find(part => part.from.some((value, index) => value !== part.to[index]))!;
  const moved = { ...forecast, actors: forecast.actors.map(part => part === actor ? { ...part, to: [actor.to[0] + 1, actor.to[1]] as const } : part) };
  const changed = withActorRouteExpectation(actorChoiceRationale(raw.facts as unknown as ActorChoiceFacts, raw.evidence), moved)!;
  assert.notEqual(renderSentence(changed.expected!, row.before.palette), text);
  assert.match(renderSentence(changed.expected!, row.before.palette), /column 7/);
  const selection = corpus.evidence.find((entry: any) => entry.type === 'selected_actor');
  const original = selection.choice.facts.forecast as Extract<ActorRouteForecast, { kind: 'selection' }>;
  const reversed = actorRouteExpectedClause({ ...original, selection: { from: original.selection.to, to: original.selection.from } })!;
  assert.notEqual(renderSentence(reversed, selection.before.palette), renderSentence(selection.choice.expected, selection.before.palette));
  assert.match(renderSentence(reversed, selection.before.palette), /green piece/);
});

test('the expected reflector and passages come from the retained model, including a complete contiguous range', async () => {
  const reflector = corpus.evidence.find((entry: any) => entry.type === 'relay_pose_reflector');
  const reflected = await source(reflector);
  assert.match(reflected.text, /1 reflector moves from row 11, column 15 to row 10, column 15/);
  const row = corpus.evidence.find((entry: any) => entry.type === 'relay_pose_multiple_fields');
  const { text, raw } = await source(row);
  assert.match(text, /7 passages open in column 13, rows 8–14/);
  assert.match(text, /7 passages close in column 7, rows 8–14/);
  const forecast = structuredClone(raw.facts.forecast) as Extract<ActorRouteForecast, { kind: 'pose' }>;
  const opening = forecast.fields.find(field => !field.before && field.after)!;
  const reversed = { ...forecast, fields: forecast.fields.map(field => field === opening ? { ...field, before: true, after: false } : field) };
  const changed = renderSentence(actorRouteExpectedClause(reversed)!, row.before.palette);
  assert.notEqual(changed, text);
  assert.match(changed, /6 passages open/);
  assert.match(changed, /8 passages close/);
  const displaced = { ...forecast, fields: forecast.fields.map(field => field === opening ? { ...field, at: [field.at[0] + 2, field.at[1]] as const } : field) };
  assert.match(renderSentence(actorRouteExpectedClause(displaced)!, row.before.palette), /row 8, column 15/);
});

test('a contradictory landing or selection is refused without rewriting the retained expectation', async () => {
  for (const type of ['relay_pose', 'selected_actor']) {
    const row = corpus.evidence.find((entry: any) => entry.type === type);
    const { family, proposal, captured, before, text, session } = await source(row);
    const contradicted = await measure(row.before, row.sequence, session);
    const result = await family.after(proposal, row.index, before, contradicted, row.before.frame, row.before.frame);
    assert.equal(result.matched, false);
    assert.equal(result.seal_prefix, true);
    assert.equal(resolutionSentence(captured.expected, row.before.palette, captured), text);
  }
});

test('an unchanged reflector or one wrong passage refutes the same native guard that supplied the expectation', async () => {
  for (const type of ['relay_pose_reflector', 'relay_pose_multiple_fields']) {
    const row = corpus.evidence.find((entry: any) => entry.type === type);
    const { family, proposal, captured, before, text, session } = await source(row);
    const forecast = captured.facts.forecast as Extract<ActorRouteForecast, { kind: 'pose' }>;
    const changed = structuredClone(row.after);
    const { pitch, phase, floor } = family.state().shape!;
    const tile = (cell: readonly number[], copy?: readonly (readonly number[])[]) => {
      const x = phase[0] + cell[0]! * pitch, y = phase[1] + cell[1]! * pitch;
      for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++) changed.frame[y + dy][x + dx] = copy ? copy[y + dy]![x + dx]! : floor;
    };
    if (type === 'relay_pose_reflector') {
      const reflector = forecast.groups.find(group => group.kind === 'reflector')!;
      tile(reflector.before[0]!, row.before.frame);
      tile(reflector.after[0]!);
    } else tile(forecast.fields.find(field => field.before !== field.after)!.at, row.before.frame);
    const contradicted = await measure(changed, row.sequence, session);
    const result = await family.after(proposal, row.index, before, contradicted, row.before.frame, changed.frame);
    assert.equal(result.matched, false);
    assert.equal(result.seal_prefix, true);
    assert.equal(resolutionSentence(captured.expected, row.before.palette, captured), text);
  }
});

test('a missing native forecast and a malformed projection remain explicit gaps', async () => {
  const row = corpus.evidence.find((entry: any) => entry.type === 'relay_pose');
  const { raw } = await source(row);
  const reason = actorChoiceRationale(raw.facts as unknown as ActorChoiceFacts, raw.evidence)!;
  assert.equal(reason.expected, undefined);
  assert.deepEqual(raw.clause, reason.clause);
  assert.deepEqual(raw.evidence, reason.evidence);
  assert.equal(withActorRouteExpectation(reason, undefined), reason);
  const forecast = structuredClone(raw.facts.forecast) as Extract<ActorRouteForecast, { kind: 'pose' }>;
  const otherCriterion = { ...reason, criterion: 'actors.test_reachable_object_response' };
  assert.equal(withActorRouteExpectation(otherCriterion, forecast), otherCriterion);
  assert.equal(actorRouteExpectedClause({ ...forecast, actors: [] }), undefined);
  assert.equal(actorRouteExpectedClause({ ...forecast, actors: [{ ink: 1, from: [0, 0], to: [NaN, 2] }] }), undefined);
  assert.equal(actorRouteExpectedClause({ kind: 'selection', guard: 'selected_actor', selection: { from: 1, to: Infinity } }), undefined);
});
