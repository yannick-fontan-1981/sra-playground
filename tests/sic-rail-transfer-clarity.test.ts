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
  assert.match(before.why, /carrier at pixel \(15, 44\) should be empty/);
  assert.match(before.check, /transferred load occupies the receiving position at pixel \(15, 34\)/);
  assert.match(before.check, /carrier at pixel \(15, 44\) is empty/);
  assert.doesNotMatch(before.why, /to expose the slot at pixel \(15, 44\)/);

  const next = sample(23), returned = await observation(next);
  const outcome = await family.record(observed, returned, first.actions[0]!, frame(row), frame(next), first, 0, []);
  assert.equal(outcome.resolutionObservation?.confirmed, true);
  const following = await family.propose(returned, frame(next), [], 10);
  assert.ok(following);
  assert.deepEqual(following.move, next.move);
  const after = text(following);
  assert.equal(after.facts.retainedReturn, returned.observation_ref);
  assert.match(after.why, /move the empty carrier at pixel \(15, 44\) to pixel \(25, 44\)/);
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
  assert.match(texts[0]!.why, /matching slot at pixel \(45, 54\).*when 2 remaining moves are complete/);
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
  assert.match(result.why, /load at pixel \(40, 4\) should reach the matching slot at pixel \(40, 44\) through the transfers/);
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
