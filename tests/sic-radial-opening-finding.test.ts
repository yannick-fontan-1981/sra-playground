import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { measureRadialPorts, rotateRadialPorts } from '../src/logos-engine/v6-radial-port-observation.ts';
import { createSicRadialConnection } from '../src/sic/radial-connection.ts';
import { radialFinding } from '../src/sic/catalogue-and-rotation-return.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { radialTurnChoiceRationale } from '../src/sic/choice-radial-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { radialExplanationReturn, type RadialExplanationScene } from '../src/sic/radial-explanation-return.ts';

const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const;
const connected = [[1], [1, 3], [2, 3], [1, 2], [1, 3], [0, 3], [0, 1], [1, 3], [3]];
function frame(openings: number[][], origin = 6, ink = 2) {
  const rows = Array.from({ length: 64 }, () => Array(64).fill(5));
  const pitch = 12, right = origin + 3 * pitch;
  for (let y = origin; y <= right; y++) for (let x = origin; x <= right; x++) {
    rows[y]![x] = x === origin || y === origin || x === right || y === right ? 1 : 0;
  }
  for (let cell = 0; cell < 9; cell++) {
    const cx = origin + cell % 3 * pitch + pitch / 2;
    const cy = origin + Math.floor(cell / 3) * pitch + pitch / 2;
    rows[cy]![cx] = ink;
    for (const direction of openings[cell]!) {
      const [dx, dy] = directions[direction]!;
      for (let k = 1; k < pitch / 2; k++) rows[cy + dy * k]![cx + dx * k] = ink;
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

const beforeRef = 'radial-proof-retention:epoch:1:revision:9:frame:12345678';
const afterRef = 'radial-proof-retention:epoch:1:revision:10:frame:23456789';
const earlier = 'radial-proof-retention:epoch:1:revision:3:frame:87654321';

function scenario(cell = 0, turn = 1, terminal = false, origin = 6, ink = 2, measuring = false) {
  const initial = connected.map(p => [...p]);
  initial[cell] = rotateRadialPorts(connected[cell]!, -turn);
  const before = frame(initial, origin, ink), after = frame(connected, origin, ink);
  const scene = measureRadialPorts(before) as RadialExplanationScene;
  assert.ok(scene);
  const { point, grid, ports } = scene.cells[cell]!;
  const facts = radialExplanationReturn({ scene, cell, connected, knownTurn: measuring ? null : turn,
    beforeObservationRef: beforeRef, observationRef: afterRef, completionFrameIndex: terminal ? 1 : undefined }, after)!;
  const raw = radialTurnChoiceRationale({ point, grid, before: ports, target: connected[cell]!, turn: measuring ? null : turn,
    ...(measuring ? {} : { predicted: connected[cell], rotationProofRef: earlier }), completesLayout: terminal, tileCount: 9,
    selectedCell: cell, unmatchedCells: [cell], scanOrder: 'rows_then_columns' }, measuring ? [beforeRef] : [beforeRef, earlier]);
  const choice = captureChoiceRationale(raw, { observationRef: beforeRef, level: 1, sequence: 8, stepIndex: 1 });
  assert.ok(choice);
  const receipt = { command: 6, clickPosition: point, fromLevel: 1, toLevel: 1, sequence: 9,
    sessionId: 'radial-proof-retention', nativeCheck: { family: 'sic_radial_connection',
      observationRef: afterRef, matched: true, reason: 'tile_rotation_observed', observationFacts: facts },
    changes: null, translation: null, stationary: null };
  const boards = { before, after, frames: [before, after] };
  const read = (patch = {}, images = boards, prior = true) => {
    const clause = radialFinding({ ...receipt, nativeCheck: { ...receipt.nativeCheck,
      observationFacts: { ...facts, ...patch } } }, prior ? choice : { ...choice, evidence: [beforeRef] }, terminal, images);
    return clause && renderSentence(clause);
  };
  return { read, boards, facts };
}

test('only an asymmetric first measurement cites the action whose settled image separates the turns', () => {
  const first = scenario(0, 1, false, 6, 2, true);
  assert.match(first.read()!, /clockwise.*The return of action 9 showed a rightward opening\./);
  assert.equal(first.read({ uniqueQuarterTurn: 3 }), undefined);
  assert.equal(first.read({}, { ...first.boards, after: first.boards.before }), undefined);
  assert.match(scenario(5, 3, false, 10, 7, true).read()!,
    /counterclockwise.*The return of action 9 showed upward and leftward openings\./);
  const straight = scenario(1, 1, false, 6, 2, true).read()!;
  assert.match(straight, /Both directions would produce these openings/);
  assert.doesNotMatch(straight, /action 9|confirmed|clockwise/);
  assert.doesNotMatch(scenario().read()!, /action 9/);
});

test('the measured opening is located and comes from the returned board', () => {
  const { read, boards } = scenario();
  assert.match(read()!, /row 1, column 1.*clockwise.*It has a rightward opening.*other tiles kept their openings/);
  assert.equal(read({ after: [2] }), undefined);
  assert.equal(read({ beforeObservationRef: earlier }), undefined);
  assert.equal(read({ observationRef: 'foreign' }), undefined);
  assert.equal(read({ uniqueQuarterTurn: 3 }), undefined);
  assert.equal(read({ otherTilesUnchanged: false }), undefined);
  assert.equal(read({}, { ...boards, after: boards.before }), undefined);
  const neighbor = connected.map(p => [...p]);
  neighbor[1] = [0, 2];
  assert.equal(read({}, { ...boards, after: frame(neighbor) }), undefined);
});

test('the same reader follows a different position, ink, shape and turn direction', () => {
  const { read } = scenario(5, 3, false, 10, 7);
  assert.match(read()!, /row 2, column 3.*counterclockwise.*upward and leftward openings/);
});

test('a straight tile shows its returned openings without claiming a new direction measurement', () => {
  const { read, boards } = scenario(1);
  assert.match(read()!, /rightward and leftward openings.*SIC predicted a clockwise rotation, but both directions would produce these openings/);
  assert.doesNotMatch(read()!, /rotated|confirmed/);
  assert.match(read({}, boards, false)!, /Both directions would produce these openings/);
  assert.doesNotMatch(read({}, boards, false)!, /clockwise|predicted/);
});

test('a completion claim needs the measured frame with all openings paired', () => {
  const { read, boards } = scenario(0, 1, true);
  assert.match(read({}, { ...boards, after: [] })!, /Frame 2 showed all 9 connected tiles.*Each opening matched a neighboring opening/);
  assert.equal(read({ completionFrameIndex: 0 }), undefined);
  assert.equal(read({ everyOpeningPaired: false }), undefined);
  assert.equal(read({}, { ...boards, frames: [] }), undefined);
});

test('an open prefix reports its own turns before acquisition, stops on a contradiction and never borrows the last return', async () => {
  const family = createSicRadialConnection();
  const initial = connected.map(p => [...p]);
  const cells = [0, 2, 3];
  for (const i of cells) initial[i] = rotateRadialPorts(initial[i]!, -1);
  const states = [initial];
  for (const i of cells) {
    const next = states.at(-1)!.map(p => [...p]);
    next[i] = connected[i]!;
    states.push(next);
  }
  const pictures = states.map(ports => frame(ports));
  const observations = await Promise.all(pictures.map((rows, i) => observe(rows, i + 1)));
  const rotations = cells.map((cell, i) => ({ cell, before: measureRadialPorts(pictures[i]!) as RadialExplanationScene }));
  const actions = rotations.map(({ cell, before }) => {
    const [x, y] = before.cells[cell]!.point;
    return { action_ref: 'ACTION6', data: { x, y } };
  });
  const proposal = { status: 'proposed', kind: family.id, rotations, actions, connected, needId: 'rotation',
    local: { epoch: 1, geometry: rotations[0]!.before.geometry_ref, turn: 1, evidence: [earlier], count: 1, stopped: false } };
  for (const i of [0, 1, 2]) {
    const check = await family.after(proposal, i, observations[i]!, observations[i + 1]!, pictures[i]!, pictures[i + 1]!);
    assert.equal(check.matched, true);
    assert.equal(check.seal_prefix, i === 2);
    if (i === 2) assert.equal(check.resolutionObservation, undefined);
    else {
      assert.equal(check.resolutionObservation?.selectedCell, cells[i]);
      assert.equal(check.resolutionObservation?.beforeObservationRef, observations[i]!.observation_ref);
      assert.equal(check.resolutionObservation?.observationRef, observations[i + 1]!.observation_ref);
    }
  }
  assert.deepEqual(family.state!(), { state: null });
  const contradicted = await family.after(proposal, 1, observations[1]!, observations[1]!, pictures[1]!, pictures[1]!);
  assert.equal(contradicted.matched, false);
  assert.equal(contradicted.seal_prefix, true);
  assert.equal(contradicted.resolutionObservation, undefined);
  for (const i of [0, 1, 2]) {
    const record = await family.record(observations[i]!, observations[i + 1]!, actions[i]!, pictures[i]!, pictures[i + 1]!, proposal, i, []);
    assert.equal(record.resolutionObservation?.selectedCell, cells[i]);
    assert.equal(record.resolutionObservation?.observationRef, observations[i + 1]!.observation_ref);
  }
});
