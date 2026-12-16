import assert from 'node:assert/strict';
import test from 'node:test';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import {
  checkMotion,
  nextMotion,
  readMotion,
  recordMotion,
  admitMotion,
  type MotionStudy,
  type MotionInstruction,
} from '../src/sic/motion-study.ts';
import {
  visiblePivot,
  loadsOnSupports,
  separateReturn,
  visibleTransferMark,
} from '../src/sic/projection-inquiry.ts';

function makeScene(rotated: boolean) {
  const pitch = rotated ? 5 : 3,
    mid = (pitch * pitch - 1) / 2;
  const floor = rotated ? 9 : 1,
    ink = rotated ? 3 : 10,
    mark = rotated ? 6 : 8;
  const mask = [mid - pitch, mid - 1, mid, mid + 1, mid + pitch],
    axis = rotated ? -1 : 1;
  const pivot = rotated ? 4 + 4 * 64 : 3 + 3 * 64,
    origin = pivot + axis * 2,
    target = pivot - 128 * axis;
  const gate = 7 * 64 + 6,
    control = 7 * 64 + 4,
    peer = 64 + 1;
  const trigger = rotated ? 'ACTION2' : 'ACTION5';
  const controls = (
    rotated ? ['ACTION4', 'ACTION1', 'ACTION5', 'ACTION3'] : ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4']
  ).map((action, i) => ({ action, axis: [-64, 64, -1, 1][i]! }));
  const motif = Array<number>(pitch * pitch).fill(12);
  motif[mid] = 13;
  const source = (i: number) => 'scene:epoch:1:' + i;
  const frame = (i: number) =>
    ({
      observation_ref: source(i),
      level_epoch: 1,
      frame_hash: 'frame-' + i,
      revision: i,
      available_action_refs: [trigger, 'ACTION6', ...controls.map((c) => c.action)],
    }) as unknown as NativeObservation;
  const study: MotionStudy = {
    shape: { pitch, floor, backing: 0, mask, phase: [0, 0] },
    initial: source(0),
    latest: source(1),
    inks: [ink, 7],
    gates: [{ cell: gate, control, rim: 4, accent: 5, source: source(1) }],
    goals: [target, peer],
    plates: [control],
    floor: [origin, pivot + axis, pivot - 64 * axis, target, control, gate, peer],
    water: [],
    motif,
    arms: [[axis, -64 * axis]],
    contour: null,
    position: { active: 0, state: { actors: [origin, peer], loads: [], supports: [], reflectors: [pivot] } },
    candidates: [['walk'], ['walk']],
    proofs: [[source(1)], [source(0)]],
    controls,
    verified: controls.map((c) => c.action),
    directions: [],
    rejected: [],
  };
  const blank = () => Array<number>(pitch * pitch).fill(floor);
  const tile = (rows: number[][], n: number, p: number[]) =>
    p.forEach((v, i) => {
      rows[(n >> 6) * pitch + Math.floor(i / pitch)]![(n % 64) * pitch + (i % pitch)] = v;
    });
  const mirror = blank().map((_, i) => {
    const sign = ((i % pitch) - Math.floor(i / pitch)) * axis;
    return sign > 0 ? floor : sign < 0 ? 14 : 15;
  });
  const draw = (actor = origin, outline = true) => {
    const rows = Array.from({ length: pitch * 8 }, () => Array<number>(pitch * 8).fill(floor));
    const door = Array<number>(pitch * pitch).fill(4);
    for (const k of [mid, mid - 1, mid + 1, mid - pitch]) door[k] = 5;
    tile(rows, gate, door);
    tile(rows, pivot, mirror);
    if (outline)
      tile(
        rows,
        target,
        blank().map((v, i) => (mask.includes(i) ? mark : v)),
      );
    const hero = blank().map((v, i) => (mask.includes(i) ? ink : v));
    hero[mid + axis] = floor;
    tile(rows, actor, hero);
    tile(
      rows,
      peer,
      blank().map((v, i) => (mask.includes(i) ? 7 : v)),
    );
    return rows;
  };
  return { study, frame, draw, tile, blank, mirror, pivot, origin, target, trigger, axis, mark, control };
}
for (const rotated of [false, true]) {
  test('M06 — a tie between two preparations is independent of input order ' + rotated, async () => {
    async function prepare(reverse: boolean) {
      const { study: m, frame, origin, axis, draw } = makeScene(rotated);
      // A two-by-two square offers two equally short approaches to the same ray.
      const start = origin + (64 + 1) * axis;
      m.position.state.actors[0] = start;
      m.floor.push(start, origin + 64 * axis, origin + axis);
      if (reverse) m.controls.reverse();
      const learned = structuredClone(m.controls);
      const result = await nextMotion(m, frame(1), draw(start), 30);
      assert.ok(m.projectionInquiry && result?.length && m.shortened?.length);
      assert.deepEqual(m.controls, learned);
      assert.equal(result[0]!.input, m.shortened[0]!.action);
      return m.shortened.map((step) => step.action);
    }
    assert.deepEqual(await prepare(true), await prepare(false));
  });

  test('M06 — a forecast needs a visible outline and a fresh, confirmed transfer ' + rotated, async () => {
    const { study: m, frame, draw, trigger, target } = makeScene(rotated);
    const start = draw();
    assert.ok(readMotion(m, start));
    const result = await nextMotion(m, frame(1), start, 30);
    const first = result?.[0];
    assert.ok(first);
    assert.equal(first.input, trigger);
    assert.equal(m.reflection, undefined);
    assert.deepEqual(
      first.forecasts.map((f) => f.model),
      ['inert', 'reflect'],
    );
    assert.ok(admitMotion(m, first, start));
    assert.equal(admitMotion(m, first, draw(undefined, false)), false);
    const failure = structuredClone(m);
    recordMotion(failure, first, frame(1), frame(2), start);
    assert.equal(failure.reflection, undefined);
    assert.ok(failure.suspended);
    const landed = draw(target, false);
    assert.ok(checkMotion(m, first, landed, false).matched);
    recordMotion(m, first, frame(1), frame(2), landed);
    assert.equal(m.reflection, frame(2).observation_ref);
    assert.equal(m.position.state.actors[0], target);
    assert.deepEqual(m.candidates, [['walk'], ['walk']]);
  });
  test('M06 — no free control, ambiguous input or absent evidence with orientation ' + rotated, async () => {
    for (const variant of ['missing', 'ambiguous', 'unverified', 'masked', 'stale']) {
      const { study: m, frame, draw, trigger } = makeScene(rotated);
      const o = frame(1);
      const refs = [...o.available_action_refs];
      if (variant === 'missing') refs.splice(refs.indexOf(trigger), 1);
      if (variant === 'ambiguous') refs.push('ACTION7');
      if (variant === 'unverified') m.proofs = [[]];
      if (variant === 'stale') m.latest = 'a newer observation';
      const result = await nextMotion(
        m,
        { ...o, available_action_refs: refs },
        draw(undefined, variant !== 'masked'),
        30,
      );
      assert.notEqual(result?.[0]?.input, trigger);
      assert.equal(m.reflection, undefined);
    }
  });
  test('M06 — moving pivot, lost contour and stacked load ' + rotated, () => {
    const { study: m, pivot, origin, target, draw, tile, mirror, blank, axis, mark } = makeScene(rotated);
    const rows = draw(),
      shifted = pivot + axis;
    m.floor.push(pivot);
    assert.equal(visiblePivot(m, rows), pivot);
    assert.equal(visibleTransferMark(m, rows, [target]), mark);
    assert.equal(visibleTransferMark(m, rows, [target, origin]), undefined);
    tile(rows, shifted, mirror);
    assert.equal(visiblePivot(m, rows), undefined);
    tile(rows, pivot, blank());
    assert.equal(visiblePivot(m, rows), shifted);
    tile(rows, shifted, blank());
    assert.equal(visiblePivot(m, rows), undefined);
    const sites = [shifted, pivot];
    for (const cell of sites) tile(rows, cell, m.motif);
    assert.deepEqual(loadsOnSupports(m, rows, [], sites, 1), []);
    m.position.state.supports = [shifted];
    assert.deepEqual(loadsOnSupports(m, rows, [], sites, 1), [shifted]);
    assert.deepEqual(loadsOnSupports(m, rows, [shifted], sites, 1), []);
    m.position.state.supports = sites;
    assert.deepEqual(loadsOnSupports(m, rows, [], sites, 1), []);
  });
}
test('M06 — an unexplained change must be distinct from the predicted movement', () => {
  const { study: m, origin, control, trigger } = makeScene(false);
  const before = { ...m.position.state, loads: [control - 1, origin + 1] };
  const after = { ...before, actors: [origin + 1], loads: [control, origin + 2] };
  const step = { before, after, actor: 0, action: 'ACTION4', projected: [] };
  const s = { actor: 0, input: step.action, selection: false, targets: [] } as unknown as MotionInstruction;
  m.shortened = [step];
  m.projectionInquiry = { source: m.latest, trigger };
  const remote = 2 * 64 + 1;
  before.loads.push(remote);
  after.loads.push(remote);
  const observed = { ...after, loads: after.loads.slice(0, 2), supports: [remote + 64] };
  assert.ok(separateReturn(m, s, observed));
  assert.ok(!separateReturn(m, s, { ...observed, actors: [origin] }));
  assert.ok(!separateReturn(m, s, { ...observed, supports: [remote + 128] }));
  assert.ok(!separateReturn(m, s, { ...observed, loads: [control] }));
  assert.ok(!separateReturn(m, { ...s, selection: true }, observed));
  assert.ok(!separateReturn(m, { ...s, input: 'another' }, observed));
  m.plates = [];
  assert.ok(!separateReturn(m, s, observed));
});
