import assert from 'node:assert/strict';
import test from 'node:test';
import { goalContinuation } from '../src/sic/algebra/goal-continuations.ts';
import { motionVariant, type MotionTile } from '../src/sic/visible-motion-experiments.ts';
import { transferMotion, type MotionTransfer } from '../src/sic/motion-transfer.ts';
import { nextMotion, admitMotion, checkMotion, recordMotion } from '../src/sic/motion-study.ts';
import { relaySingleSteps } from '../src/sic/observed-relay-plan.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

for (const rotated of [false, true]) {
  const pitch = rotated ? 5 : 3,
    mid = (pitch * pitch - 1) / 2,
    floor = rotated ? 6 : 1;
  const mask = [mid - pitch, mid - 1, mid, mid + 1, mid + pitch];
  const shape = { pitch, mask, phase: [0, 0] as const, backing: 0, floor };
  const inks = rotated ? [2, 13] : [7, 3];
  const pos = (x: number, y: number) => (rotated ? 3 + y + 64 * (x + 2) : x + 64 * y);
  const cell = (n: number) => [n % 64, n >> 6].join();
  const agents = [pos(3, 2), pos(1, 1)],
    goals = [pos(3, 1), pos(5, 2)],
    box = pos(4, 2);
  const open = new Set([...agents, ...goals, box, pos(2, 1), pos(6, 2)]);
  const keys = rotated
    ? ['ACTION4', 'ACTION3', 'ACTION1', 'ACTION2']
    : ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'];
  const controls = [-64, 64, -1, 1].map((axis, i) => ({ axis, action: keys[i]! }));
  const refs = [...keys, 'ACTION6'].sort();
  const initial = { actors: agents, loads: [box], reflectors: [], supports: [] };
  const base = {
    floor: open,
    water: new Set<number>(),
    plate: null,
    gates: [],
    goals,
    arms: [],
    capacity: [],
    controls: [controls, controls],
    trigger: '',
  };
  const forward = rotated ? 64 : 1;
  test('joint coverage reserves the sole pusher despite a nearer mark, rotated=' + rotated, () => {
    const model = motionVariant(base, ['push', 'walk']);
    const plan = goalContinuation(base, initial, 0, [['push'], ['walk']], 5)!;
    assert.equal(plan.remaining, 0);
    assert.equal(plan.cost, 5);
    assert.equal(plan.steps[0]!.action, controls.find((c) => c.axis === forward)!.action);
    assert.ok(relaySingleSteps(model, initial).some((s) => s.actor === 0 && s.after.actors[0] === goals[0]));
    for (const step of plan.steps) {
      const actual = relaySingleSteps(model, step.before).find(
        (s) => s.actor === step.actor && s.action === step.action,
      );
      assert.deepEqual(actual?.after, step.after);
    }
    assert.deepEqual(plan.steps.at(-1)!.after.actors, [...goals].reverse());
    assert.equal(goalContinuation(base, initial, 0, [['push'], ['walk']], 4)?.remaining, 1);
    assert.equal(goalContinuation(base, initial, 0, [['push'], ['walk']], 0), undefined);
    assert.equal(goalContinuation(base, initial, 0, [['push'], ['walk']], 5, 0), undefined);
  });
  const obs = (i: number) =>
    ({
      level_epoch: 2,
      revision: i,
      levels_completed: 1,
      available_action_refs: refs,
      observation_ref: 'board-' + i,
      frame_hash: 'frame-' + i,
    }) as unknown as NativeObservation;
  const motif = Array<number>(pitch * pitch).fill(10);
  motif[mid] = 5;
  const memory: MotionTransfer = {
    mask: JSON.stringify([pitch, mask]),
    commands: refs.join(','),
    members: [
      { appearance: String(inks[1]), model: 'walk', proofs: ['walk-proof'] },
      { appearance: String(inks[0]), model: 'push', proofs: ['push-proof'] },
    ],
    pattern: JSON.stringify(motif.map(String)),
    controls,
    verified: keys,
    boundary: 'previous',
    directions: ['direction-proof'],
  };
  const actors = agents.map((n, i) => ({ ink: inks[i]!, cell: cell(n) }));
  const tiles = new Map<string, MotionTile & { gate: null; plateAccent: null }>();
  for (const n of open)
    tiles.set(cell(n), {
      pixels: n === box ? motif : Array<number>(pitch * pitch).fill(floor),
      object: n === box,
      uniform: n !== box,
      gate: null,
      plate: false,
      plateAccent: null,
      mirror: null,
    });
  const scene = { actors, active: actors[0]!, goals: goals.map(cell), tiles };
  function frame(advance: number, shift = advance) {
    const rows = Array.from({ length: 64 }, () => Array<number>(64).fill(0));
    const set = (n: number, i: number, c: number) => {
      rows[(n >> 6) * pitch + Math.floor(i / pitch)]![(n % 64) * pitch + (i % pitch)] = c;
    };
    for (const n of open) for (let k = 0; k < pitch * pitch; k++) set(n, k, floor);
    for (const [i, c] of motif.entries()) set(box + shift * forward, i, c);
    for (const i of mask) {
      set(agents[0]! + advance * forward, i, i === mid + (rotated ? pitch : 1) ? 0 : inks[0]!);
      set(agents[1]!, i, inks[1]!);
    }
    return rows;
  }
  test('an unexpected exchange reopens only the disputed role, rotated=' + rotated, async () => {
    const m = transferMotion(memory, scene, shape, obs(1))!;
    const [first] = (await nextMotion(m, obs(1), frame(0), 5))!;
    const exchanged = frame(1, -1);
    assert.equal(checkMotion(m, first!, exchanged, false).matched, false);
    recordMotion(m, first!, obs(1), obs(2), exchanged);
    assert.equal(m.suspended, undefined);
    assert.deepEqual(m.jointDestinations?.route, []);
    assert.deepEqual(m.candidates, [['exchange'], ['walk']]);
    assert.deepEqual(m.proofs, [['board-2'], ['walk-proof']]);
  });
  test('matched roles transfer into guarded native motion, rotated=' + rotated, async () => {
    const m = transferMotion(memory, scene, shape, obs(1))!;
    assert.ok(m?.jointDestinations);
    assert.deepEqual(m.proofs, [['push-proof'], ['walk-proof']]);
    const route = await nextMotion(m, obs(1), frame(0), 5);
    assert.equal(route?.length, 2);
    const step = route![0]!;
    assert.equal(step.input, controls.find((c) => c.axis === forward)!.action);
    assert.ok(admitMotion(m, step, frame(0)));
    assert.equal(checkMotion(m, step, frame(1), false).matched, true);
    assert.equal(checkMotion(m, step, frame(0), false).matched, false);
    assert.equal(checkMotion(m, step, [], false).matched, false);
    recordMotion(m, step, obs(1), obs(2), frame(0));
    assert.equal(m.jointDestinations.route.length, 0);
    assert.deepEqual(m.proofs[1], ['walk-proof']);
    assert.equal(
      transferMotion({ ...memory, members: [memory.members[0]!, memory.members[0]!] }, scene, shape, obs(1)),
      undefined,
    );
  });
}
