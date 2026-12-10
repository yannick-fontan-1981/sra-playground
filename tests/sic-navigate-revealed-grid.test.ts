import assert from 'node:assert/strict';
import test from 'node:test';
import { canonical } from '../src/logos-engine/canonical.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { createSicNavigateRevealedGrid, projectRecalledNavigation, observeRecalledNavigation } from '../src/sic/navigate-revealed-grid.ts';

type Family = ReturnType<typeof createSicNavigateRevealedGrid>;
type Proposal = Parameters<Family['after']>[0];

function rowsAt(position: number, charge: boolean, open = false) {
  const rows = Array.from({ length: 10 }, () => Array<number>(12).fill(4));
  const x = position % 3 * 4, y = Math.floor(position / 3) * 4;
  rows[y + 1]![x + 1] = rows[y + 1]![x + 2] = rows[y + 2]![x + 1] = 0;
  rows[9]![0] = charge ? 10 : 2;
  if (open) for (let i = 1; i <= 2; i++) rows[i]![4] = rows[i]![7] = 12;
  return rows;
}

const observe = (rows: number[][], revision: number) => measureNativeObservation({
  frame_rows: rows, frame_hash: String(revision), level: 1, levels_completed: 0,
  available_action_refs: ['ACTION4', 'ACTION5'], state: 'NOT_FINISHED',
}, revision);

function fixture(kind: 'pulse' | 'move'): Proposal {
  const action = { action_ref: kind === 'pulse' ? 'ACTION5' : 'ACTION4', data: {} };
  return { status: 'proposed', kind: 'sic_navigate_revealed_grid', actions: [action], needId: 'test',
    choice: { action, target: 1, kind, uncertain: true },
    local: {
      epoch: 1, previousObstacle: null, consecutiveWaits: 0, refs: [],
      grid: { box: [0, 0, 11, 7], pitch: 4, columns: 3, size: 6, tint: 2, base: 4, actor: 0, enemy: 10, trail: 9, goal: 5,
        charges: [[0, 9]], actorPixels: [[1, 1], [2, 1], [1, 2]],
        mechanisms: { doors: kind === 'pulse' ? { 1: 12 } : {}, pads: kind === 'move' ? { 1: [1, 0] } : {} } },
      last: { position: 0, charges: 1, obstacle: null, obstacles: [], risk: [], memory: { 0: 'free', 1: 'free', 5: 'free' },
        closedDoors: kind === 'pulse' ? [1] : [], landings: {} },
      timing: { start: 0, scannedPads: [], patrols: [], walls: [] },
    },
  };
}

test('a pulse confirms a door opening even when it reveals no new cells', async () => {
  const family = createSicNavigateRevealedGrid(), proposal = fixture('pulse');
  const before = rowsAt(0, true), after = rowsAt(0, false, true);
  const receipt = await family.after(proposal, 0, await observe(before, 1), await observe(after, 2), before, after);
  assert.equal(receipt.matched, true);
  await family.record(await observe(before, 1), await observe(after, 2), proposal.actions[0]!, before, after, proposal, 0, [before, after]);
  assert.doesNotThrow(() => canonical(family.state()), 'first acquisition must remain explicit native JSON');
});

test('a forced landing requires evidence at the marked cell during the return', async () => {
  const family = createSicNavigateRevealedGrid(), proposal = fixture('move');
  const first = rowsAt(0, true), landing = rowsAt(2, true), during = rowsAt(1, true);
  const before = await observe(first, 1), after = await observe(landing, 2);
  const state = () => family.state() as { state: { last: { landings: Record<number, number> } } };
  await family.record(before, after, proposal.actions[0]!, first, landing, proposal, 0, [first, landing]);
  assert.deepEqual(state().state.last.landings, {});
  await family.record(before, after, proposal.actions[0]!, first, landing, proposal, 0, [first, during, landing]);
  assert.deepEqual(state().state.last.landings, { 1: 2 });
});

test('a displacement after a blocked move does not make the attempted cell passable', async () => {
  const family = createSicNavigateRevealedGrid(), proposal = fixture('move');
  proposal.local.grid.mechanisms!.pads = {};
  proposal.local.timing!.clock = { turn: 0, rails: {}, crossed: [], visits: [0], scans: [] };
  const first = rowsAt(0, true), landing = rowsAt(3, true), contact = rowsAt(1, true);
  const before = await observe(first, 1), after = await observe(landing, 2);
  const state = () => family.state() as { state: { last: { memory: Record<number, string> } } };
  await family.record(before, after, proposal.actions[0]!, first, landing, proposal, 0, [first, landing]);
  assert.equal(state().state.last.memory[1], 'wall');
  await family.record(before, after, proposal.actions[0]!, first, landing, proposal, 0, [first, contact, landing]);
  assert.equal(state().state.last.memory[1], 'free');
});

test('a rejected entry retains only its actual before/after evidence and is cleared by the next acquired move', async () => {
  const family = createSicNavigateRevealedGrid(), proposal = fixture('move');
  proposal.local.grid.mechanisms!.pads = {};
  const first = rowsAt(0, true), landed = rowsAt(1, true);
  const before = await observe(first, 1), refused = await observe(first, 2), after = await observe(landed, 3);
  await family.record(before, refused, proposal.actions[0]!, first, first, proposal, 0, [first]);
  const returned = (family.state() as { state: Proposal['local'] }).state;
  assert.equal(returned.last.memory[1], 'wall');
  assert.deepEqual(returned.entryRejection, { from: 0, target: 1, command: 'ACTION4',
    beforeRef: before.observation_ref, afterRef: refused.observation_ref });
  assert.equal(returned.readingRef, refused.observation_ref);
  assert.doesNotThrow(() => canonical(family.state()), 'the rejection and absent obstacle reference are explicit JSON');
  const nextProposal: Proposal = { ...proposal, local: returned };
  await family.record(refused, after, proposal.actions[0]!, first, landed, nextProposal, 0, [first, landed]);
  const next = (family.state() as { state: Proposal['local'] }).state;
  assert.equal(next.entryRejection, null);
  assert.doesNotThrow(() => canonical(family.state()), 'clearing the rejection must not introduce undefined');
  assert.equal(next.last.position, 1);
});


test('a retained obstacle movement keeps its actual before/after references across later stationary returns', async () => {
  const family = createSicNavigateRevealedGrid(), proposal = fixture('pulse');
  delete proposal.local.grid.actorPixels;
  delete proposal.local.grid.mechanisms;
  delete proposal.local.timing;
  proposal.choice = { ...proposal.choice, kind: 'wait' };
  proposal.local.last.obstacle = 4;
  proposal.local.last.obstacles = [4];
  proposal.local.last.risk = [4];
  proposal.local.last.memory[3] = 'wall';
  const withObstacle = (cell: number) => {
    const rows = rowsAt(0, true);
    rows[2]![2] = 0;
    rows[Math.floor(cell / 3) * 4]![cell % 3 * 4] = 10;
    return rows;
  };
  const first = withObstacle(4), moved = withObstacle(1);
  const before = await observe(first, 1), motion = await observe(moved, 2), held = await observe(moved, 3);
  await family.record(before, motion, proposal.actions[0]!, first, moved, proposal, 0, [first, moved]);
  const afterMotion = (family.state() as { state: Proposal['local'] }).state;
  assert.equal(afterMotion.previousObstacle, 4);
  assert.equal(afterMotion.previousObstacleRef, before.observation_ref);
  assert.equal(afterMotion.previousObstacleAfterRef, motion.observation_ref);
  await family.record(motion, held, proposal.actions[0]!, moved, moved,
    { ...proposal, local: afterMotion }, 0, [moved]);
  const afterHold = (family.state() as { state: Proposal['local'] }).state;
  assert.equal(afterHold.readingRef, held.observation_ref);
  assert.equal(afterHold.previousObstacleRef, before.observation_ref);
  assert.equal(afterHold.previousObstacleAfterRef, motion.observation_ref,
    'a stationary return must not claim the earlier movement');
  assert.doesNotThrow(() => canonical(family.state()));
  const projected = projectRecalledNavigation({ epoch: held.level_epoch - 1, grid: afterHold.grid,
    movement: motion.observation_ref, won: held.levels_completed }, afterHold, held, moved);
  assert.ok(projected);
  const gate = projected.rationale.facts.obstacleGate as unknown as { motions: { beforeRef: string; afterRef: string }[] };
  assert.equal(gate.motions[0]!.beforeRef, before.observation_ref);
  assert.equal(gate.motions[0]!.afterRef, motion.observation_ref,
    'the rationale must cite the actual acquired motion, not the latest reading');
  const later = await observe(moved, 4);
  const recalled = observeRecalledNavigation(projected, moved, later.observation_ref);
  assert.equal(recalled.local.readingRef, later.observation_ref);
  assert.equal(recalled.local.previousObstacleAfterRef, motion.observation_ref,
    'the recalled acquisition path must retain the same movement witness');
  assert.doesNotThrow(() => canonical(recalled.local));
});

test('a stationary wait retains only a measured opening beside a still occupied crossing for one decision', async () => {
  const acquire = async (opens: boolean, stays: boolean) => {
    const family = createSicNavigateRevealedGrid(), p = fixture('pulse');
    p.choice = { ...p.choice, kind: 'wait', target: 3, selectedBy: 'wait_predicted_hazard' };
    p.local.last.obstacles = [3];
    p.local.last.obstacle = 3;
    p.local.last.risk = [3];
    const first = rowsAt(0, true), second = rowsAt(0, false, opens);
    first[4]![0] = 10;
    if (stays) second[4]![0] = 10;
    const before = await observe(first, 1), after = await observe(second, 2);
    await family.record(before, after, p.actions[0]!, first, second, p, 0, [first, second]);
    const state = () => (family.state() as { state: Proposal['local'] }).state;
    assert.doesNotThrow(() => canonical(family.state()));
    const witness = state().waitOpening;
    if (witness) {
      assert.deepEqual(witness, { from: 0, crossing: 3, doors: [1], command: 'ACTION5',
        beforeRef: before.observation_ref, afterRef: after.observation_ref });
      await family.record(after, await observe(second, 3), p.actions[0]!, second, second,
        { ...p, local: state() }, 0, [second]);
      assert.equal(state().waitOpening, null, 'a later stationary return cannot claim the earlier opening');
      assert.doesNotThrow(() => canonical(family.state()));
    }
    return !!witness;
  };
  assert.equal(await acquire(true, true), true);
  assert.equal(await acquire(false, true), false, 'free-terrain memory is not evidence of an opening');
  assert.equal(await acquire(true, false), false, 'the earlier obstacle has left the crossing');
});
