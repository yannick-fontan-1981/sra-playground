import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { measureRadialPorts, rotateRadialPorts } from '../src/logos-engine/v6-radial-port-observation.ts';
import { createSicRadialConnection } from '../src/sic/radial-connection.ts';
import type { RadialExplanationScene } from '../src/sic/radial-explanation-return.ts';

const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
const connected = [[1], [1, 3], [2, 3], [1, 2], [1, 3], [0, 3], [0, 1], [1, 3], [3]];
function frame(openings: number[][]) {
  const rows = Array.from({ length: 64 }, () => Array(64).fill(5));
  const origin = 6, pitch = 12, right = origin + 3 * pitch;
  for (let y = origin; y <= right; y++) for (let x = origin; x <= right; x++) {
    rows[y]![x] = x === origin || y === origin || x === right || y === right ? 1 : 0;
  }
  for (let cell = 0; cell < 9; cell++) {
    const cx = origin + cell % 3 * pitch + pitch / 2;
    const cy = origin + Math.floor(cell / 3) * pitch + pitch / 2;
    rows[cy]![cx] = 2;
    for (const direction of openings[cell]!) {
      const [dx, dy] = directions[direction]!;
      for (let k = 1; k < pitch / 2; k++) rows[cy + dy * k]![cx + dx * k] = 2;
    }
  }
  return rows;
}
async function observe(rows: number[][], revision: number) {
  return measureNativeObservation({
    frame_rows: rows, frame_packet: [rows], frame_hash: await publicFrameHash(rows), level: 1,
    levels_completed: 0, state: 'NOT_FINISHED', step_index: revision, available_action_refs: ['ACTION6'],
  }, revision, 'radial-proof-retention');
}

test('a discriminating turn survives later symmetric turns and an observation after another family acts', async () => {
  const family = createSicRadialConnection();
  let openings = connected.map(ports => [...ports]);
  openings[2] = [0, 1]; // An elbow distinguishes the two quarter turns.
  openings[1] = [0, 2]; // The two quarter turns of this straight tile look identical.
  let rows = frame(openings), before = await observe(rows, 0);
  const geometry = measureRadialPorts(rows) as RadialExplanationScene | null;
  assert.ok(geometry, 'The test starts from the public pixels, not a restored learned scene');
  let local: any = { epoch: before.level_epoch, geometry: geometry.geometry_ref, turn: null,
    evidence: [], count: 0, stopped: false };
  let firstProof = '';
  for (let step = 0; step < 6; step++) {
    const cell = step === 0 ? 2 : 1;
    const scene = measureRadialPorts(rows) as RadialExplanationScene;
    const command = { action_ref: 'ACTION6', data: { x: scene.cells[cell]!.point[0], y: scene.cells[cell]!.point[1] } };
    const nextOpenings = openings.map(ports => [...ports]);
    nextOpenings[cell] = rotateRadialPorts(openings[cell]!, 1);
    const nextRows = frame(nextOpenings), after = await observe(nextRows, step + 1);
    const proposal: any = { status: 'proposed', kind: family.id, actions: [command], local,
      rotations: [{ before: scene, cell }], connected, needId: 'rotation-proof-test',
      binding: { observation_ref: before.observation_ref, level_epoch: before.level_epoch } };
    const checked = await family.after(proposal, 0, before, after, rows, nextRows, []);
    assert.equal(checked.matched, true, 'Every supplied public return must pass the real native rotation guard');
    await family.record(before, after, command, rows, nextRows, proposal, 0, []);
    local = (family.state!() as any).state;
    firstProof ||= after.observation_ref;
    assert.equal(local.turn, 1);
    assert.equal(local.rotationProofRef, firstProof, 'A compatible symmetric return cannot replace the discriminating witness');
    openings = nextOpenings; rows = nextRows; before = after;
  }
  assert.ok(!local.evidence.includes(firstProof), 'The first witness has left the rolling recent-return window');
  const afterOtherFamily = rows.map(row => [...row]);
  afterOtherFamily[0]![0] = 4; // An unrelated visible change outside the tile grid.
  const current = await observe(afterOtherFamily, 7);
  assert.notEqual(current.observation_ref, firstProof);
  const proposal = await family.propose(current, afterOtherFamily, [], 1000,
    { yieldControl: async () => {}, now: () => 0, deadlineMs: 1000 });
  assert.ok(proposal);
  const choice: any = (proposal.steps?.[0] as any)?.resolutionExplanation?.choice;
  assert.ok(choice);
  assert.equal(choice.facts.rotationProofRef, firstProof);
  assert.ok(choice.evidence.includes(firstProof), 'A fresh proposal must carry the older discriminating witness explicitly');
  assert.equal(choice.evidence[0], current.observation_ref);
  assert.notEqual(choice.facts.rotationProofRef, choice.evidence[0]);

  const oldSnapshot = structuredClone(family.state!()) as any;
  delete oldSnapshot.state.rotationProofRef;
  const restored = createSicRadialConnection();
  restored.restore!(oldSnapshot);
  const restoredProposal = await restored.propose(current, afterOtherFamily, [], 1000,
    { yieldControl: async () => {}, now: () => 0, deadlineMs: 1000 });
  assert.ok(restoredProposal, 'A missing narrative witness does not alter the native command choice');
  assert.deepEqual(restoredProposal.actions, proposal.actions);
  assert.equal((restoredProposal.steps?.[0] as any)?.resolutionExplanation?.choice, undefined,
    'An old snapshot cannot create a discriminating witness from the current or most recent observation');
});
