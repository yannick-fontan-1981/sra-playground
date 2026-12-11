import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { configuredScene } from '../src/logos-engine/v6-configured-arrivals.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { createSicVerifySharedArrival } from '../src/sic/shared-arrival.ts';
import { observeReceiverApproach } from '../src/sic/shared-receiver-evidence.ts';
import { observedSharedArrivalReturn } from '../src/sic/shared-arrival-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';

const sha = (data: unknown) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
function packet(index: number) {
  const path = '../docs/diagnostics/sic-clarity-lot-3/evidence-7bd42b/SMLP/action-' + index + '.json.gz';
  const row = JSON.parse(gunzipSync(readFileSync(new URL(path, import.meta.url))).toString());
  assert.equal(sha(row.before), row.proof.beforeSha256);
  assert.equal(sha(row.after), row.proof.afterSha256);
  return row;
}

// Exercise record() on independently archived returns. No plan or new game
// execution is involved. An ambiguous lattice uses the last scored grid.
async function read(index: number) {
  const row = packet(index);
  const before = { observation_ref: row.decisionRef, levels_completed: row.before.levelsCompleted,
    level_epoch: row.before.level, state: row.before.state } as NativeObservation;
  const after = { observation_ref: row.receipt.nativeCheck.observationRef, levels_completed: row.after.levelsCompleted,
    level_epoch: row.after.level, state: row.after.state } as NativeObservation;
  const boards = { before: row.before.frame, after: row.after.frame, frames: row.after.frames };
  let scene = configuredScene(boards.before);
  for (let earlier = index - 1; !scene && earlier > 0; earlier--) {
    const prior = packet(earlier);
    if (!prior.completed) continue;
    const last = configuredScene(prior.before.frame);
    if (last) scene = configuredScene(boards.before, last.grid);
    break;
  }
  assert.ok(scene);
  const toggles = row.facts.proof?.plan[0]?.toggles;
  const proposal = { strategy: row.command.id === 6 ? 'test_route_edit' : 'observe_launch',
    edit: row.facts.scene?.edit, grid: scene.grid, receiver: scene.target, actors: scene.actors,
    timed: row.facts.timed, expectedGates: toggles, grouped: !!toggles };
  const result = row.choice.criterion.startsWith('input.')
    ? observeReceiverApproach(scene, boards.before, boards.frames, { before, after })
    : await createSicVerifySharedArrival().record(before, after, { action_ref: 'ACTION' + row.command.id, data: row.command.data },
      boards.before, boards.after, proposal as never, 0, boards.frames);
  const facts = result?.resolutionObservation;
  assert.ok(facts);
  const receipt = { ...row.receipt, nativeCheck: { ...row.receipt.nativeCheck, observationFacts: facts } };
  const clause = observedSharedArrivalReturn(row.choice, receipt, row.completed, boards);
  assert.ok(clause);
  const plan = { family: receipt.nativeCheck.family, resolutionEvidence: { choice: row.choice } };
  const projected = projectResolutionReasoning(receipt, plan as never, row.completed, boards);
  assert.deepEqual(projected?.finding, clause);
  assert.equal(projected?.findingCoversObservation, true);
  const text = resolutionSentence(clause, row.palette);
  assert.ok(text);
  const verify = () => observedSharedArrivalReturn(row.choice, receipt, row.completed, boards);
  return { row, boards, receipt, text, verify };
}

test('approach frames identify each trackable piece and mark missing timings', async () => {
  const first = await read(1);
  assert.match(first.text, /light blue piece.*receiver at pixel \(57, 35\).*frame 49.*orange piece.*frame 65/i);
  assert.match((await read(32)).text, /orange.*frame 22.*light blue.*frame 40.*lavender.*frame 46/);
  assert.match((await read(38)).text, /2 of 4 pieces.*frame 49.*frame 61.*light blue.*lavender.*unconfirmed/);
  assert.match((await read(45)).text, /2 of 4 pieces.*frame 100.*frame 115.*unconfirmed/);
  assert.match((await read(51)).text, /3 of 5 pieces.*frame 64.*frame 67.*frame 82.*unconfirmed/);
  first.boards.frames[48] = first.boards.before;
  assert.equal(first.verify(), undefined);
});

test('edited routes stay distinct from measured times and missing control evidence fails closed', async () => {
  const route = await read(2);
  assert.match(route.text, /marked cell at pixel \(33, 27\) left the route.*Both routes have 17 steps in the model/);
  route.receipt.nativeCheck.observationFacts.length = route.row.choice.facts.projectedLength = 16;
  assert.equal(route.verify(), undefined);
  const gates = await read(42);
  assert.match(gates.text, /\(35, 49\) opened and .*\(41, 31\) closed.*All 4 pieces kept their initial positions/);
  gates.receipt.nativeCheck.observationFacts.changes.pop();
  assert.equal(gates.verify(), undefined);
  const moved = await read(48);
  assert.match(moved.text, /\(29, 34\) opened and .*\(41, 22\) closed/);
  moved.boards.frames[0] = packet(45).after.frames[10];
  assert.equal(moved.verify(), undefined);
  const missing = await read(56);
  assert.match(missing.text, /\(44, 40\) opened and .*\(32, 34\) closed/);
  missing.boards.frames[missing.receipt.nativeCheck.observationFacts.frameIndex] = missing.boards.before;
  assert.equal(missing.verify(), undefined);
});

test('each scored approach preserves both sides of the visible transition before mentioning the official result', async () => {
  for (const [index, frame, level] of [[3, 68, 1], [31, 68, 2], [37, 54, 3], [44, 78, 4], [50, 78, 5], [59, 72, 6]] as const) {
    const end = await read(index);
    assert.match(end.text, new RegExp('Frame ' + frame + ' showed .* together within a grid step of the receiver at pixel'
      + '.*colors disappeared from this region in frame ' + (frame + 1) + '.*completed level ' + level));
    assert.doesNotMatch(end.text, /motion step|simultaneous|frame 24|cyan, cyan/);
    end.boards.frames[frame] = end.boards.frames[frame - 1];
    assert.equal(end.verify(), undefined);
  }
});

test('no borrowing an observation from a different action, scene, command or session', async () => {
  const x = await read(59);
  assert.match(x.text, /cyan, orange, lavender, light blue, and peach/);
  const facts = x.receipt.nativeCheck.observationFacts;
  for (const invalid of [undefined, { ...facts, beforeRef: packet(58).decisionRef }, { ...facts, afterRef: 'other' },
    { ...facts, target: [2, 2] }, { ...facts, grid: [0, 0, 0] }, { ...facts, completion: { level: 6, frameIndex: 23 } }]) {
    x.receipt.nativeCheck.observationFacts = invalid;
    assert.equal(x.verify(), undefined);
  }
  x.receipt.nativeCheck.observationFacts = facts;
  x.receipt.command = 6;
  assert.equal(x.verify(), undefined);
  x.receipt.command = 5;
  x.receipt.sequence--;
  assert.equal(x.verify(), undefined);
});
