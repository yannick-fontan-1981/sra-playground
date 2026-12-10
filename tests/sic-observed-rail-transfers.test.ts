import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createSicObservedRailTransfers } from '../src/sic/observed-rail-transfers.ts';

test('a receiver can require moving a relay train before a matching load is available', async () => {
  const pitch = 5, grid = { x: 0, y: 0, pitch };
  const frame = Array.from({ length: 30 }, () => Array<number>(40).fill(0));
  const rail = ['00000', '11111', '10001', '11111', '00000'];
  const rear = ['00110', '01110', '11112', '01110', '00110'];
  const front = rear.map(line => [...line].reverse().join(''));
  const arm = ['00100', '00100', '11111', '10101', '10001'];
  const emptyBay = ['44444', '40004', '40004', '40004', '44444'];
  const load = ['44444', '40004', '40444', '40004', '44444'];
  const receiver = ['33333', '37773', '37333', '37773', '33333'];
  function paint(col: number, row: number, pattern: string[]) {
    for (const [y, line] of pattern.entries()) for (const [x, color] of [...line].entries()) {
      frame[row * pitch + y]![col * pitch + x] = Number(color);
    }
  }
  for (const row of [2, 4]) {
    for (let col = 0; col < 7; col++) paint(col, row, rail);
    paint(0, row, rear);
    paint(1, row, row === 2 ? emptyBay : receiver);
    paint(2, row, front);
  }
  paint(3, 0, load);
  paint(3, 1, arm);
  paint(4, 3, arm);
  const observation = await measureNativeObservation({
    frame_rows: frame, frame_hash: await publicFrameHash(frame), level: 3, levels_completed: 2,
    state: 'NOT_FINISHED', available_action_refs: ['ACTION6'],
  }, 1, 'rail-fixture');
  const family = createSicObservedRailTransfers();
  family.restore({ witness: { epoch: observation.level_epoch, grid, wins: 2, evidence: ['observed-arm-transfer'] } });
  const proposal = await family.propose(observation, frame, [], 10);
  assert.ok(proposal?.continuation);
  assert.equal(proposal.continuation.purpose, 'fill');
  assert.equal(proposal.continuation.moves.length, 2);
  assert.equal(proposal.projection.filled, 0);
  assert.equal(proposal.actions.length, 1);
  assert.match(proposal.steps?.[0]?.resolutionExplanation?.why, /No available shift is projected to fill or uncover a slot in one move/);
  assert.ok(proposal.steps?.[0]?.resolutionExplanation?.alternatives?.length);
  const explanation = proposal.steps?.[0]?.resolutionExplanation as Record<string, any>;
  assert.equal(explanation.choice.schema, 'sic.choice.v1');
  assert.equal(explanation.choice.criterion, 'rail.prepare_later_transfer');
  assert.equal(explanation.choice.facts.continuation.moves.length, 2);
  assert.ok(explanation.choice.facts.continuation.terminalEffect);
  assert.deepEqual(explanation.choice.facts.move, proposal.move);
  assert.ok(explanation.boardFocus.some((focus: { label: string }) => focus.label === 'Train before the click'));
  const outcome = await family.record(observation, observation, proposal.actions[0]!, frame, frame, proposal, 0, []);
  assert.equal(outcome.resolutionObservation?.schema, 'sic.rail-transfer-return.v1');
  assert.equal(outcome.resolutionObservation?.confirmed, false);
  assert.equal(outcome.resolutionObservation?.officialCompleted, false);

  // Show a matching public board, then a separate observation of that board.
  // The continuation must cite the matching return, not this later observation.
  const returned = Array.from({ length: 30 }, () => Array<number>(40).fill(0));
  function draw(col: number, row: number, pattern: string[]) {
    for (const [y, line] of pattern.entries()) for (const [x, color] of [...line].entries()) {
      returned[row * pitch + y]![col * pitch + x] = Number(color);
    }
  }
  for (const row of [2, 4]) for (let col = 0; col < 7; col++) draw(col, row, rail);
  draw(3, 1, arm);
  draw(4, 3, arm);
  for (const item of proposal.projection.stock) if (item.box) draw(item.col, item.row, load);
  for (const train of proposal.projection.trains) {
    draw(train.col, train.row, rear);
    train.bays.forEach((bay: { box: string | null; slot: string | null }, index: number) =>
      draw(train.col + index + 1, train.row, bay.box ? load : bay.slot ? receiver : emptyBay));
    draw(train.col + train.length - 1, train.row, front);
  }
  const returnedObservation = await measureNativeObservation({
    frame_rows: returned, frame_hash: await publicFrameHash(returned), level: 3, levels_completed: 2,
    state: 'NOT_FINISHED', available_action_refs: ['ACTION6'],
  }, 2, 'rail-fixture');
  family.restore({ witness: { epoch: observation.level_epoch, grid, wins: 2, evidence: [observation.observation_ref] } });
  const matched = await family.record(observation, returnedObservation, proposal.actions[0]!, frame, returned, proposal, 0, []);
  assert.equal(matched.resolutionObservation?.confirmed, true);
  assert.equal(family.state().continuationEvidence, returnedObservation.observation_ref);
  const later = await measureNativeObservation({
    frame_rows: returned, frame_hash: await publicFrameHash(returned), level: 3, levels_completed: 2,
    state: 'NOT_FINISHED', available_action_refs: ['ACTION6'],
  }, 3, 'rail-fixture');
  const following = await family.propose(later, returned, [], 10);
  assert.ok(following);
  const retained = following.steps?.[0]?.resolutionExplanation as Record<string, any>;
  assert.equal(retained.choice.facts.retainedReturn, returnedObservation.observation_ref);
  assert.notEqual(retained.choice.facts.retainedReturn, later.observation_ref);
  assert.ok(retained.choice.evidence.includes(returnedObservation.observation_ref));
  family.observePublicOutcome!(returnedObservation, later, following.actions[0]!, returned);
  assert.equal(family.state().continuation, null);
  assert.equal(family.state().continuationEvidence, null);

});
