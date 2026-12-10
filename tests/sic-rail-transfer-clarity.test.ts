import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createSicObservedRailTransfers } from '../src/sic/observed-rail-transfers.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const receipt = JSON.parse(readFileSync(new URL('./fixtures/sic-rail-transfer-clarity.json', import.meta.url), 'utf8'));
const sample = (sequence: number) => receipt.rows.find((row: { sequence: number }) => row.sequence === sequence);
const frame = (row: { frameHex: string[] }) => row.frameHex.map(line => [...line].map(value => parseInt(value, 16)));
async function observation(row: ReturnType<typeof sample>) {
  const rows = frame(row);
  return measureNativeObservation({ frame_rows: rows, frame_hash: await publicFrameHash(rows),
    level: row.level, levels_completed: row.level - 1, state: 'NOT_FINISHED', available_action_refs: ['ACTION6'] },
  row.sequence, 'rail-public-regression');
}
async function start(sequence: number) {
  const row = sample(sequence), observed = await observation(row), family = createSicObservedRailTransfers();
  family.restore({ witness: { epoch: observed.level_epoch, grid: row.grid, wins: 2, evidence: [observed.observation_ref] },
    ...(row.selection === 'retained' ? { continuation: {
      moves: [row.move, ...(row.remainingRoute?.moves ?? [])], purpose: row.remainingRoute?.purpose ?? 'fill',
    } } : {}) });
  return { row, observed, family };
}
const explanation = (proposal: NonNullable<Awaited<ReturnType<ReturnType<typeof createSicObservedRailTransfers>['propose']>>>) =>
  proposal.steps![0]!.resolutionExplanation as Record<string, any>;
const text = (proposal: Parameters<typeof explanation>[0]) => {
  const choice = explanation(proposal).choice;
  return { why: renderSentence(choice.clause), check: renderSentence(choice.expected), facts: choice.facts };
};

test('public A22 unloads T before the same empty carrier returns at A23', async () => {
  const { row, observed, family } = await start(22);
  const first = await family.propose(observed, frame(row), [], 10);
  assert.ok(first);
  assert.deepEqual(first.move, row.move);
  const before = text(first);
  assert.match(before.why, /from pixel \(15, 44\) to the receiving position at pixel \(15, 34\)/);
  assert.match(before.why, /train at pixel \(15, 44\) should be empty/);
  assert.match(before.check, /transferred load occupies the receiving position at pixel \(15, 34\)/);
  assert.match(before.check, /train at pixel \(15, 44\) is empty/);
  assert.doesNotMatch(before.why, /to expose the slot at pixel \(15, 44\)/);

  const next = sample(23), returned = await observation(next);
  const outcome = await family.record(observed, returned, first.actions[0]!, frame(row), frame(next), first, 0, []);
  assert.equal(outcome.resolutionObservation?.confirmed, true);
  const following = await family.propose(returned, frame(next), [], 10);
  assert.ok(following);
  assert.deepEqual(following.move, next.move);
  const after = text(following);
  assert.equal(after.facts.retainedReturn, returned.observation_ref);
  assert.match(after.why, /move the empty train at pixel \(15, 44\) to pixel \(25, 44\)/);
  assert.match(after.why, /from pixel \(25, 54\) to the receiving position at pixel \(25, 44\)/);
  assert.match(after.why, /when the next move is complete/);
});

test('public A25–A27 names the intermediate T handoff before the final fill', async () => {
  let { row, observed, family } = await start(25);
  const texts: ReturnType<typeof text>[] = [];
  for (const sequence of [25, 26, 27]) {
    const proposal = await family.propose(observed, frame(row), [], 10);
    assert.ok(proposal);
    assert.deepEqual(proposal.move, row.move);
    texts.push(text(proposal));
    if (sequence < 27) {
      const next = sample(sequence + 1), returned = await observation(next);
      const result = await family.record(observed, returned, proposal.actions[0]!, frame(row), frame(next), proposal, 0, []);
      assert.equal(result.resolutionObservation?.confirmed, true);
      row = next;
      observed = returned;
    }
  }
  assert.match(texts[0]!.why, /from pixel \(45, 34\) to the receiving position at pixel \(45, 44\)/);
  assert.match(texts[0]!.why, /when the next move is complete/);
  assert.match(texts[0]!.why, /2 moves after this shift, .*matching slot at pixel \(45, 54\)/);
  assert.match(texts[1]!.why, /from pixel \(45, 34\) to the receiving position at pixel \(45, 44\)/);
  assert.match(texts[1]!.check, /receiving position at pixel \(45, 44\)/);
  assert.match(texts[2]!.why, /from pixel \(45, 44\) to the matching slot at pixel \(45, 54\)/);
  assert.ok(texts[2]!.facts.retainedReturn);
});

test('public A51 explains both the C cascade and the L removal that exposes T', async () => {
  const { row, observed, family } = await start(51);
  const proposal = await family.propose(observed, frame(row), [], 10);
  assert.ok(proposal);
  assert.deepEqual(proposal.move, row.move);
  const result = text(proposal);
  assert.equal(result.facts.transferTrace.length, 7);
  assert.deepEqual(result.facts.exposedSites, [{ row: 8, col: 6 }]);
  assert.match(result.why, /load at pixel \(40, 4\) should reach the matching slot at pixel \(40, 44\) through the transfer arms/);
  assert.match(result.why, /from pixel \(35, 44\) to the receiving position at pixel \(35, 34\) to expose the slot at pixel \(35, 44\)/);
  assert.match(result.check, /slot at pixel \(35, 44\) is visible/);
  assert.match(result.check, /transferred load occupies the matching slot at pixel \(40, 44\)/);
});

test('public A53 states the T pickup before reversing to deliver it', async () => {
  const { row, observed, family } = await start(53);
  const proposal = await family.propose(observed, frame(row), [], 10);
  assert.ok(proposal);
  assert.deepEqual(proposal.move, row.move);
  const result = text(proposal);
  assert.equal(result.facts.transferTrace.length, 2);
  assert.match(result.why, /from pixel \(20, 24\) to the receiving position at pixel \(20, 34\)/);
  assert.match(result.why, /from pixel \(35, 44\) to the receiving position at pixel \(35, 34\)/);
  assert.match(result.why, /from pixel \(40, 34\) to the matching slot at pixel \(40, 44\).*when the next move is complete/);
});

for (const sampleCase of [
  { sequence: 39, horizon: 2, remaining: 4, source: [6, 4], destination: [6, 6], receiving: '(35, 34)', arm: '(35, 29)' },
  { sequence: 44, horizon: 3, remaining: 6, source: [3, 2], destination: [3, 4], receiving: '(20, 24)', arm: '(20, 19)' },
  { sequence: 46, horizon: 3, remaining: 4, source: [6, 4], destination: [6, 6], receiving: '(35, 34)', arm: '(35, 29)' },
]) test(`public A${sampleCase.sequence} positions the receiver for its first retained reception after ${sampleCase.horizon} moves`, async () => {
  const { row, observed, family } = await start(sampleCase.sequence);
  // Only the public before-frame and retained route have entered the producer.
  const proposal = await family.propose(observed, frame(row), [], 10);
  assert.ok(proposal);
  assert.deepEqual(proposal.move, row.move);
  const result = text(proposal), route = result.facts.continuation;
  assert.equal(route.moves.length, sampleCase.remaining);
  assert.equal(route.firstRetainedReception.afterMoves, sampleCase.horizon);
  assert.deepEqual(route.firstRetainedReception.effect.source,
    { col: sampleCase.source[0], row: sampleCase.source[1] });
  assert.deepEqual(route.firstRetainedReception.effect.destination,
    { col: sampleCase.destination[0], row: sampleCase.destination[1] });
  assert.equal(route.firstRetainedReception.effect.fills, false);
  assert.ok(result.why.includes(`The current shift aligns the receiving position at pixel ${sampleCase.receiving} with the transfer arm at pixel ${sampleCase.arm}.`));
  assert.ok(result.why.split(". ").some(line=>line.startsWith(`${sampleCase.horizon} moves after this shift, `) && line.includes(`to the receiving position at pixel ${sampleCase.receiving}`)));
  assert.ok(result.why.split(". ").some(line=>line.startsWith(`${sampleCase.remaining} moves after this shift, `) && line.includes("to the matching slot at pixel (40, 44)")));
  assert.doesNotMatch(result.check, /transferred load occupies/,
    'a later reception must not become an immediate Check');
});

test('public A48 and A52 name the matching slot positioned now and do not repeat its final transfer', async () => {
  for (const sequence of [48, 52]) {
    const { row, observed, family } = await start(sequence);
    const proposal = await family.propose(observed, frame(row), [], 10);
    assert.ok(proposal);
    assert.deepEqual(proposal.move, row.move);
    const result = text(proposal), reception = result.facts.continuation.firstRetainedReception;
    assert.equal(reception.afterMoves, 2);
    assert.equal(reception.effect.fills, true);
    assert.deepEqual(reception.effect.destination, { row: 8, col: 7 });
    assert.match(result.why, /current shift aligns the matching slot at pixel \(40, 44\) with the transfer arm at pixel \(40, 39\)/);
    assert.equal(result.why.split('. ').filter(line=>line.startsWith('2 moves after this shift, ') && line.includes('to the matching slot at pixel (40, 44)')).length, 1);
    assert.doesNotMatch(result.check, /transferred load occupies/);
  }
});

test('public A40 does not credit the current position with a reception after that carrier moves again', async () => {
  const { row, observed, family } = await start(40);
  const proposal = await family.propose(observed, frame(row), [], 10);
  assert.ok(proposal);
  const result = text(proposal);
  assert.equal(result.facts.continuation.moves[0].train, row.move.train);
  assert.equal(result.facts.continuation.firstRetainedReception, null);
  assert.doesNotMatch(result.why, /The current shift aligns/);
});

test('public A32 does not call a transient cascade reception a load retained on this carrier', async () => {
  const { row, observed, family } = await start(32);
  const proposal = await family.propose(observed, frame(row), [], 10);
  assert.ok(proposal);
  const result = text(proposal);
  assert.ok(result.facts.continuation.nextTransfers.some((event: any) => event.destination.row === 4 && event.destination.col === 8));
  assert.equal(result.facts.continuation.firstRetainedReception, null);
  assert.doesNotMatch(result.why, /The current shift aligns/);
});

