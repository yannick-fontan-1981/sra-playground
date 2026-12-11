import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createSicPivotCargo } from '../src/sic/pivot-cargo.ts';
import { cargoExpectedClause, withCargoExpectation, type CargoStepForecast } from '../src/sic/choice-cargo-expectation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const corpus = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-cargo-expectation-public.json.gz', import.meta.url))).toString());
const measure = async (board: any, revision: number, session: string) => measureNativeObservation({ frame_rows: board.frame,
  frame_hash: await publicFrameHash(board.frame), level: board.level, levels_completed: board.levelsCompleted,
  state: board.state, palette: board.palette, available_action_refs: board.availableActionIds.map((id: number) => 'ACTION' + id) }, revision, session);

async function source(row: any, mutate?: (memory: any) => void) {
  const memory = structuredClone(row.memory);
  mutate?.(memory);
  const family = createSicPivotCargo();
  family.restore(memory);
  const session = row.prefixBinding.split(':epoch:')[0];
  const observation = await measure(row.prefixBoard, row.prefixRevision, session);
  const proposal = await family.propose(observation, row.prefixBoard.frame, [], row.actions.length);
  assert.ok(proposal);
  if (!mutate) assert.deepEqual(proposal.actions, row.actions);
  const raw = proposal.steps[row.index]!.resolutionExplanation!.choice!;
  assert.ok(raw.expected);
  if (!mutate) {
    assert.deepEqual(raw.expected, row.rawChoice.expected);
    // The independent Why producer now retains the omitted approach/placement
    // facts. This fixture still fixes the exact native Check and its evidence.
    assert.equal(raw.criterion, row.rawChoice.criterion);
    assert.deepEqual(raw.evidence, row.rawChoice.evidence);
  }
  const before = await measure(row.before, row.sequence, session);
  const after = await measure(row.after, row.sequence + 1, session);
  const captured = captureChoiceRationale(raw, { observationRef: before.observation_ref, sequence: row.sequence - 1,
    level: row.level, stepIndex: row.index });
  assert.ok(captured);
  const text = resolutionSentence(captured.expected, row.before.palette, captured);
  assert.ok(text);
  return { family, proposal, raw, captured, text, before, after, session };
}

for (const row of corpus.evidence) test(`cargo ${row.criterion} action ${row.sequence} retains its native expectation before the public return`, async () => {
  const { family, proposal, captured, text, before, after } = await source(row);
  assert.doesNotThrow(() => splitNativeState({ proposal }, 'cargo-expectation'));
  const guard = await family.before(proposal, row.index, { frame_rows: row.before.frame } as any, before);
  assert.equal(guard.admitted, true);
  const original = JSON.stringify(captured);
  const verdict = await family.after(proposal, row.index, before, after, row.before.frame, row.after.frame);
  assert.equal(verdict.matched, row.returnCheck.matched);
  assert.equal(verdict.reason, row.returnCheck.reason);
  assert.equal(JSON.stringify(captured), original);
  assert.equal(resolutionSentence(captured.expected, row.before.palette, captured), text);
  assert.match(text, row.known ? /^Check that / : /^Check whether /);
  assert.doesNotMatch(text, /andThe|undefined|NaN|guard|cargo_pose/);
});

test('the four unmeasured operations remain hypotheses; removing the motion evidence changes both the selected primitive and expectation', async () => {
  assert.deepEqual(corpus.evidence.filter((row: any) => !row.known).map((row: any) => row.intent).sort(), ['attach', 'drop', 'move', 'turn']);
  const row = corpus.evidence.find((entry: any) => entry.criterion === 'cargo.move_measured' && entry.index === 0);
  const measured = await source(row);
  const modeled = await source(row, memory => { memory.state.moves = false; });
  assert.equal(measured.proposal.sicSituationCard!.strategy, 'P07');
  assert.equal(modeled.proposal.sicSituationCard!.strategy, 'P05');
  assert.equal(modeled.raw.criterion, 'cargo.move_modeled');
  assert.equal(modeled.raw.facts.forecast.basis, 'unmeasured_operation');
  assert.notEqual(measured.text, modeled.text);
  assert.match(modeled.text, /^Check whether /);
  assert.equal(modeled.proposal.actions.length, 1);
});

test('changing the native release color changes the expected words and refutes the previous public return', async () => {
  const row = corpus.evidence.find((entry: any) => entry.intent === 'drop' && entry.index === 0
    && entry.before.levelsCompleted === entry.after.levelsCompleted);
  const original = await source(row);
  const changed = await source(row, memory => {
    const layout = memory.state.layout, subject = memory.state.steps[row.index].subject;
    layout.freeColors[subject] = row.before.palette.findIndex((_: string, ink: number) => ink !== layout.freeColors[subject]
      && ink !== layout.actorColor && ink !== layout.core);
  });
  assert.notEqual(changed.text, original.text);
  assert.deepEqual(changed.raw.clause, original.raw.clause);
  const verdict = await changed.family.after(changed.proposal, row.index, changed.before, changed.after, row.before.frame, row.after.frame);
  assert.equal(verdict.matched, false);
  assert.equal(verdict.reason, 'cargo_projection_contradicted');
});

test('changing a legal destination in the retained native move changes the words and the return check', async () => {
  const row = corpus.evidence.find((entry: any) => entry.sequence === 48);
  assert.ok(row);
  const original = await source(row);
  const changed = await source(row, memory => {
    const { layout, at, steps } = memory.state;
    const occupied = new Set(at.cargo.flat().map((cell: number[]) => cell.join(',')));
    const next = [['ACTION1', 0, -1], ['ACTION2', 0, 1], ['ACTION3', -1, 0], ['ACTION4', 1, 0]]
      .map(([input, dx, dy]) => ({ input, actor: [at.actor[0] + Number(dx), at.actor[1] + Number(dy)] }))
      .find(move => move.input !== steps[0].input && layout.floor.includes(move.actor.join(',')) && !occupied.has(move.actor.join(',')));
    assert.ok(next);
    steps[0] = { ...steps[0], input: next.input, next: { ...steps[0].next, actor: next.actor } };
    // The test changes only the next command's retained projection. It does
    // not claim to validate a replacement multi-command solution.
    memory.state.steps = steps.slice(0, 1);
  });
  assert.notEqual(changed.text, original.text);
  assert.notDeepEqual(changed.proposal.actions[0], original.proposal.actions[0]);
  const verdict = await changed.family.after(changed.proposal, 0, changed.before, changed.after, row.before.frame, row.after.frame);
  assert.equal(verdict.matched, false);
});

test('a missing actor at the expected landing refutes the same guard without rewriting the pre-command words', async () => {
  const row = corpus.evidence.find((entry: any) => entry.intent === 'move' && entry.known);
  const { family, proposal, raw, captured, before, text, session } = await source(row);
  const forecast = raw.facts.forecast as CargoStepForecast;
  const board = structuredClone(row.after);
  const [x, y] = forecast.actor.after, { origin, pitch } = forecast.grid;
  const left = origin[0] + pitch * x, top = origin[1] + pitch * y;
  for (let dy = 0; dy < pitch; dy++) for (let dx = 0; dx < pitch; dx++)
    board.frame[top + dy][left + dx] = row.before.frame[top + dy][left + dx];
  const after = await measure(board, row.sequence + 1, session);
  const result = await family.after(proposal, row.index, before, after, row.before.frame, board.frame);
  assert.equal(result.matched, false);
  assert.equal(result.seal_prefix, true);
  assert.equal(resolutionSentence(captured.expected, row.before.palette, captured), text);
});

test('a measured attachment can refute the predicted grouping and retain the original expectation', async () => {
  const row = corpus.evidence.find((entry: any) => entry.recordedCheck?.experimentVerdict === 'refuted');
  assert.ok(row);
  const { family, proposal, captured, text, session } = await source(row);
  assert.equal(captured.facts.known, true);
  assert.match(text, /all 4 tiles change color between row 2, column 2 and row 5, column 2/);
  let record: any;
  for (const [index, entry] of row.prefixReturns.entries()) {
    const before = await measure(entry.before, entry.sequence, session), after = await measure(entry.after, entry.sequence + 1, session);
    const result = await family.after(proposal, index, before, after, entry.before.frame, entry.after.frame);
    assert.equal(result.matched, true);
    record = await family.record(before, after, entry.command, entry.before.frame, entry.after.frame, proposal, index, entry.after.frames);
  }
  assert.equal(record.resolutionFinding.verdict, 'refuted');
  assert.match(record.resolutionFinding.observed, /Only \d+ of the 4 touching tiles took on the attachment color/);
  assert.ok(family.state().state.layout.initial.cargo.length > row.rawChoice.facts.next.cargo.length);
  const last = row.prefixReturns.at(-1);
  const current = await measure(last.after, last.sequence + 1, session);
  const revised = await family.propose(current, last.after.frame, [], 96);
  assert.ok(revised);
  const reason = captureChoiceRationale(revised.steps[0]!.resolutionExplanation!.choice!,
    { observationRef: current.observation_ref, sequence: last.sequence, level: row.level, stepIndex: 0 });
  assert.ok(reason);
  const why = renderSentence(reason.clause, last.after.palette);
  assert.ok(why.includes('Action ' + last.sequence + ' showed that 1 of 4 tiles changed color, so SIC revised the plan.'));
  assert.match(why, /held tile at row 2, column 2 cannot enter the occupied cell at row 3, column 2 with Down.*plan uses Down from row 1, column 1/i);
  assert.match(why, /held tile at row 2, column 2.*Left and Right tie at 9 moves to reach the same position\. The complete route of 91 commands uses the fewest commands among the compared routes/);
  assert.match(why, /detour begins with Left.*release the held tile from row 8, column 2 onto the receiving cell at row 9, column 2/);
  assert.equal(why.split('row 1, column 1').length - 1, 1);
  for (const step of revised.steps.slice(1)) assert.equal(step.resolutionExplanation?.choice?.facts.recentSplit, undefined);
  assert.equal(resolutionSentence(captured.expected, row.before.palette, captured), text);
});

test('changed footprints affect the expectation; unsupported forecasts and unreviewed channels remain gaps', async () => {
  const row = corpus.evidence.find((entry: any) => entry.criterion === 'cargo.move_measured');
  const { raw, captured, proposal, text } = await source(row);
  const forecast = structuredClone(raw.facts.forecast) as CargoStepForecast;
  const dx = forecast.actor.after[0] - forecast.actor.before[0], dy = forecast.actor.after[1] - forecast.actor.before[1];
  const shifted: CargoStepForecast = { ...forecast, actor: { ...forecast.actor, before: [forecast.actor.before[0] + 1, forecast.actor.before[1]],
    after: [forecast.actor.before[0] + 1 + dx, forecast.actor.before[1] + dy] }, groups: forecast.groups.map(group => ({ ...group,
      before: group.before.map(([x, y]) => [x + 1, y] as const), after: group.after.map(([x, y]) => [x + 1, y] as const) })) };
  assert.notEqual(renderSentence(cargoExpectedClause(shifted)!, row.before.palette), text);
  const reason = structuredClone(raw);
  delete reason.expected; delete reason.facts.forecast;
  assert.equal(withCargoExpectation(reason, { ...forecast, groups: [] }), reason);
  assert.equal(cargoExpectedClause({ ...forecast, actor: { ...forecast.actor, after: [Infinity, 0] } }), undefined);
  assert.equal(cargoExpectedClause({ ...forecast, subject: 99 }), undefined);
  const legacy = proposal.steps[row.index]!.resolutionExplanation!.expected!;
  const presentation = explanationPresentation({ field: 'expectation', clause: captured.expected,
    legacy, choice: captured, knownEvidence: new Set([...captured.evidence, captured.capturedAt.observationRef]), criteria: {} });
  assert.equal(presentation.status, 'prewritten');
  assert.equal(presentation.text, legacy);
});

test('the native initial attachment names its group, planned placement and preserved route for the other groups', async () => {
  const row = corpus.evidence.find((entry: any) => entry.sequence === 1);
  const { raw, captured } = await source(row);
  const why = resolutionSentence(captured.clause, row.before.palette, captured)!;
  assert.match(why, /adjacent group at row 10, column 10, row 9, column 10, and row 8, column 10/);
  assert.match(why, /receiving cells at row 1, column 2, row 1, column 3, and row 1, column 4/);
  assert.match(why, /complete route of 47 commands ranks first among the compared sequences/);
  assert.match(why, /preserves the route for 2 remaining groups/);
  assert.deepEqual(raw.facts.deliveryOrder.firstPlacement, [[1, 0], [2, 0], [3, 0]]);
});

test('the two native approaches retain the compared starting directions and lead to the located turning cell', async () => {
  for (const sequence of [2, 3]) {
    const row = corpus.evidence.find((entry: any) => entry.sequence === sequence);
    const { raw, captured } = await source(row);
    const why = resolutionSentence(captured.clause, row.before.palette, captured)!;
    assert.match(why, /marked cell at row 1, column 9.*change the orientation/);
    assert.match(why, /free cells at row 1, column 6, row 1, column 7, and row 1, column 8/);
    assert.match(why, /receiving cells at row 1, column 2, row 1, column 3, and row 1, column 4/);
    assert.equal(raw.facts.approachComparison.plannedMoves, sequence === 2 ? 7 : 6);
    assert.equal(raw.facts.approachComparison.shortestAlternative, sequence === 2 ? null : 8);
    if (sequence === 2) assert.match(why, /no other direction has a route/i);
    else {
      assert.deepEqual(raw.facts.approachComparison.otherInputs, ['ACTION2']);
      assert.match(why, /shortest route requires 8 moves.*when the route begins with Down/);
    }
  }
});

test('the native turn and release keep their different now-conditions without rewriting the Check', async () => {
  const turn = corpus.evidence.find((entry: any) => entry.sequence === 9);
  const release = corpus.evidence.find((entry: any) => entry.sequence === 14);
  const turning = await source(turn), releasing = await source(release);
  const turnWhy = resolutionSentence(turning.captured.clause, turn.before.palette, turning.captured)!;
  const dropWhy = resolutionSentence(releasing.captured.clause, release.before.palette, releasing.captured)!;
  assert.match(turnWhy, /occupies the marked cell at row 1, column 9.*clockwise rotation should move all 3 tiles/);
  assert.match(turnWhy, /current orientation does not match.*projected orientation matches.*receiving cells at row 1, column 2/);
  assert.match(dropWhy, /all 3 tiles occupy the receiving cells.*release may leave the group/i);
  assert.doesNotMatch(dropWhy, /clockwise|orientation changes/);
  assert.deepEqual(turning.raw.expected, turn.rawChoice.expected);
  assert.deepEqual(releasing.raw.expected, release.rawChoice.expected);
});
