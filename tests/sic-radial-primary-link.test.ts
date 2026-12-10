import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { measureRadialPorts } from '../src/logos-engine/v6-radial-port-observation.ts';
import { readNativeResolution } from '../src/sic/native-resolution.ts';
import { ResolutionHistory } from '../src/sic/resolution-summary.ts';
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

test('the summary gives the retained turn its own primary link despite a more recent observation', async () => {
  const sessionId = 'radial-proof-retention', family = createSicRadialConnection();
  const history = new ResolutionHistory();
  const earlier = await observe(frame(connected), 3);
  const ports = connected.map(d => [...d]);
  ports[2] = [1, 2];
  const rows = frame(ports);
  const recent = await observe(rows, 5);
  const scene = measureRadialPorts(rows) as RadialExplanationScene;
  family.restore!({ state: { epoch: recent.level_epoch, geometry: scene.geometry_ref, turn: 1,
    rotationProofRef: earlier.observation_ref, count: 1, stopped: false, evidence: [recent.observation_ref] } });
  const proposal = await family.propose(recent, rows, [], 100, { yieldControl: async () => {}, now: () => 0, deadlineMs: 1000 });
  assert.ok(proposal);
  const plan = readNativeResolution({ sessionId, sequence: 2, level: 1, phase: 'authorised_not_executed',
    lastDecision: family.id, proposal, trace: [{ kind: 'proposal', family: family.id },
      { kind: 'before_guard', family: family.id, index: 0, admitted: true, observation_ref: recent.observation_ref }] });
  assert.ok(plan?.resolutionEvidence?.choice);
  assert.equal(plan.resolutionEvidence.choice.facts.rotationProofRef, earlier.observation_ref);
  assert.deepEqual(plan.resolutionEvidence.observations.filter(source => source.primary).map(source => source.observationRef),
    [earlier.observation_ref]);
  const receipts = [earlier, recent, await observe(frame(connected), 6)];
  for (const [index, observation] of receipts.entries()) {
    const sequence = index + 1;
    history.observe({ sessionId, sequence, command: 6, level: 1, completed: false });
    history.capture({ sessionId, sequence, command: 6, fromLevel: 1, toLevel: 1, changes: null,
      translation: null, stationary: null, nativeCheck: { family: family.id, observationRef: observation.observation_ref,
        matched: true, reason: 'tile_rotation_observed' } }, sequence === 3 ? plan : null);
  }
  const timeline = history.within(sessionId)[0]!.timeline;
  const sources = timeline[2]!.evidence!;
  const primary = sources.filter(source => source.primary && source.action !== null && !source.supportsReturn);
  assert.deepEqual(primary, [{ level: 1, action: 1, primary: true, observationRef: earlier.observation_ref }]);
  assert.ok(timeline.some(step => step.action === primary[0]!.action));
  assert.ok(sources.some(source => source.action === 2 && !source.primary));
});
