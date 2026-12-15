import assert from 'node:assert/strict';
import { relayProjectionTrial } from '../src/sic/motion-study.ts';
import { projectRelayReflection } from '../src/sic/observed-relay-plan.ts';
import test from 'node:test';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { groupFor } from '../src/sic/pressure-hypotheses.ts';
import {
  nextMotion,
  admitMotion,
  checkMotion,
  recordMotion,
  type MotionStudy,
} from '../src/sic/motion-study.ts';
import { diagonalAperture } from '../src/sic/visible-reflection.ts';
import { challengeAccess } from '../src/sic/motion-corner.ts';
import type { RelayModel } from '../src/sic/observed-relay-plan.ts';

function scene(rotated: boolean) {
  const pitch = rotated ? 5 : 3;
  const [floor, backing, axis, solid, actor, peer, outline, cargo, center, rim, accent, marker] = rotated
    ? ([8, 6, 15, 9, 2, 12, 5, 1, 11, 4, 0, 7] as const)
    : ([4, 3, 0, 10, 9, 1, 6, 15, 5, 2, 7, 14] as const);
  const pivot = rotated ? 6 + 64 * 3 : 4 + 64 * 6;
  const h = rotated ? -1 : 1,
    v = rotated ? 64 : -64;
  const start = pivot + 2 * h,
    box = pivot + 3 * h,
    landing = pivot + 2 * v,
    site = pivot - v;
  const mid = (pitch * pitch - 1) / 2;
  const mask = [mid - 1, mid + 1, mid - pitch, mid, mid + pitch];
  const pad = Array<number>(pitch ** 2).fill(floor);
  const pattern = pad.map((_, i) => (i === mid ? center : cargo));
  const pixels = pad.map((_, i) => {
    const x = i % pitch,
      y = Math.floor(i / pitch);
    if (x === y) return axis;
    if ((x - y) * h < 0) return solid;
    return Math.abs(x - y) === pitch - 1 ? rim : floor;
  });
  const trigger = rotated ? 'project' : 'reflect';
  const at = (n: number) =>
    ({
      observation_ref: 'frame/' + n,
      revision: n,
      level_epoch: 2,
      levels_completed: 1,
      frame_hash: 'hash/' + n,
      available_action_refs: ['north', 'east', 'south', 'west', trigger, 'ACTION6'],
    }) as unknown as NativeObservation;
  const controls = [-64, 1, 64, -1].map((delta, i) => ({
    axis: delta,
    action: at(1).available_action_refs[(i + (rotated ? 2 : 0)) % 4]!,
  }));
  const state = { actors: [start, 65], loads: [box], reflectors: [], supports: [] };
  const floorCells = [65, pivot + h, start, box, pivot + v, landing, site, 66];
  const group = groupFor([start, site], state, false, 'link')!;
  const gate = { cell: 66, control: start, source: 'link', closed: 'link', rim, accent, group };
  const study: MotionStudy = {
    gates: [gate],
    shape: { pitch, floor, backing, mask, phase: [0, 0] },
    inks: [actor, peer],
    initial: 'link',
    latest: 'frame/1',
    floor: floorCells,
    water: [],
    goals: [site, 66],
    plates: [start, site],
    motif: pattern,
    arms: [],
    contour: null,
    position: { state, active: 0 },
    proofs: [['previous/actor'], ['previous/peer']],
    candidates: [['exchange'], ['walk']],
    directions: ['previous/input'],
    controls,
    verified: controls.map((c) => c.action),
    rejected: [],
  };
  const model: RelayModel = {
    floor: new Set(floorCells),
    water: new Set(),
    arms: [],
    plate: null,
    capacity: [0, 0],
    goals: study.goals,
    gates: [],
    controls: [controls, controls],
    trigger: '',
    nearestReflection: true,
  };
  const image = (position: number, load: number) => {
    const rows = Array.from({ length: 10 * pitch }, () => Array<number>(10 * pitch).fill(backing));
    const put = (n: number, p: number[]) =>
      p.forEach((c, i) => {
        rows[(n >> 6) * pitch + Math.floor(i / pitch)]![(n % 64) * pitch + (i % pitch)] = c;
      });
    const body = (ink: number, active = false) =>
      pad.map((x, i) => (active && i === mid - 1 ? marker : mask.includes(i) ? ink : x));
    for (const n of floorCells) put(n, pad);
    put(pivot, pixels);
    put(landing, body(outline));
    if (position === box && load === landing)
      put(
        start,
        pad.map((_, i) => (i === mid ? accent : outline)),
      );
    put(
      gate.cell,
      pad.map((_, i) => (i === mid ? center : mask.includes(i) && i !== mid - 1 ? accent : rim)),
    );
    put(65, body(peer));
    put(position, body(actor, true));
    put(load, pattern);
    return rows;
  };
  return {
    study,
    at,
    model,
    image,
    trigger,
    start,
    box,
    landing,
    pivot,
    pixels,
    site,
    gate,
    turn: controls.find((c) => c.axis === -v)!.action,
    ordinary: pivot + v,
  };
}
for (const rotated of [false, true])
  test(
    'binds two independent effects, including their local refutations on ' +
      (rotated ? 'rotated' : 'translated') +
      ' scene',
    async () => {
      const {
        study: m,
        at,
        model,
        image,
        trigger,
        start,
        box,
        landing,
        pixels,
        pivot,
        gate,
        turn,
        ordinary,
      } = scene(rotated);
      const first = image(start, box),
        second = image(landing, box);
      assert.equal(diagonalAperture(pixels, m.shape.pitch, m.shape.floor), null);
      const compare = (copy: MotionStudy) => challengeAccess(copy, at(1), first, model, trigger);
      const ambiguous = structuredClone(m);
      ambiguous.gates!.push({ ...gate, cell: 67 });
      assert.equal(compare(ambiguous), undefined);
      for (const field of ['closed', 'source'] as const) {
        const bad = structuredClone(m);
        bad.gates![0]![field] = 'foreign';
        assert.equal(compare(bad), undefined);
      }
      assert.equal(challengeAccess(m, at(2), first, model, trigger), undefined);
      const imprecise = image(start, box);
      imprecise[(landing >> 6) * m.shape.pitch + 1]![(landing % 64) * m.shape.pitch + 1] = m.inks[1]!;
      assert.equal(challengeAccess(m, at(1), imprecise, model, trigger), undefined);
      const firstTest = (await nextMotion(m, at(1), first, 12))![0]!;
      assert.equal(firstTest.input, trigger);
      assert.equal(firstTest.to, landing);
      assert.equal(firstTest.corner?.kind, 'image');
      assert.ok(admitMotion(m, firstTest, first));
      const moved = structuredClone(first);
      moved[(pivot >> 6) * m.shape.pitch]![(pivot % 64) * m.shape.pitch] = m.shape.floor;
      assert.equal(admitMotion(m, firstTest, moved), false);
      const failed = structuredClone(m);
      assert.ok(checkMotion(failed, firstTest, first, false).matched);
      recordMotion(failed, firstTest, at(1), at(2), first);
      assert.equal(failed.corner, undefined);
      assert.equal(failed.rejectedCorner, 'frame/2');
      assert.deepEqual(failed.proofs, m.proofs);
      assert.equal(await nextMotion(failed, at(2), first, 11), undefined);
      assert.ok(checkMotion(m, firstTest, second, false).matched);
      recordMotion(m, firstTest, at(1), at(2), second);
      assert.equal(m.corner?.observed, 'frame/2');
      assert.equal(m.corner?.exchange, undefined);
      assert.equal(m.gates![0]!.group!.open, false);
      const next = (await nextMotion(m, at(2), second, 11))![0]!;
      assert.equal(next.input, turn);
      assert.equal(next.corner?.kind, 'turn');
      assert.deepEqual(next.corner?.refs, ['frame/1', 'frame/2', 'previous/actor']);
      assert.ok(admitMotion(m, next, second));
      const contrary = structuredClone(m);
      recordMotion(contrary, next, at(2), at(3), image(ordinary, box));
      assert.equal(contrary.corner?.exchange, undefined);
      assert.equal(contrary.corner?.tested, 'frame/3');
      assert.equal(contrary.reflection, 'frame/2');
      assert.deepEqual(contrary.proofs, m.proofs);
      const last = image(box, landing);
      assert.ok(checkMotion(m, next, last, false).matched);
      recordMotion(m, next, at(2), at(3), last);
      assert.equal(m.corner?.exchange, 0);
      assert.equal(m.corner?.tested, 'frame/3');
      const projection = projectRelayReflection(
        { ...model, floor: new Set([...model.floor, pivot]), trigger, arms: m.arms },
        m.position.state,
        0,
      )!;
      const rep = relayProjectionTrial(m, at(3), last, 10, projection)![0]!;
      assert.equal(rep.input, trigger);
      assert.equal(rep.reuse?.reader, 'relay');
      assert.deepEqual(rep.reuse?.refs, ['frame/1', 'frame/2', 'frame/3', 'previous/actor']);
      const fresh = structuredClone(m);
      delete fresh.projection!.replacement;
      assert.equal(relayProjectionTrial(fresh, at(3), last, 10, projection), undefined);
      assert.equal(relayProjectionTrial(m, at(2), last, 10, projection), undefined);
      assert.ok(admitMotion(m, rep, last));
      const inert = structuredClone(m);
      assert.ok(checkMotion(inert, rep, last, false).matched);
      recordMotion(inert, rep, at(3), at(4), last);
      assert.equal(inert.reflection, 'frame/2');
      assert.equal(inert.corner?.tested, 'frame/3');
      assert.ok(inert.suspended);
      const result = image(box, start);
      assert.ok(checkMotion(m, rep, result, false).matched);
      recordMotion(m, rep, at(3), at(4), result);
      assert.equal(m.reflection, 'frame/4');
      assert.deepEqual(m.position.state.loads, [start]);
      assert.equal(m.gates![0]!.group!.open, false);
      assert.ok(!m.suspended);
    },
  );

for (const rotated of [false, true])
  test(
    'tests the remaining contact and checks its effect independently at pitch ' + (rotated ? 5 : 3),
    async () => {
      const { study: m, at, image, start, box, pivot, pixels, site, gate, trigger } = scene(rotated);
      const { pitch: p, floor, mask } = m.shape,
        mid = (p * p - 1) / 2;
      const axis = rotated ? -1 : -64;
      // Different control direction, body orientation, mask, scale, location,
      // palette and command mapping. Only the discriminating mark is shared.
      const control = box + axis,
        mark = rotated ? 13 : 12;
      const empty = Array<number>(p * p).fill(floor);
      const symbol = (accent: number) =>
        empty.map((v, i) => (i === mid ? accent : mask.includes(i) ? gate.rim : v));
      const origin = pixels.slice();
      origin[rotated ? p * (p - 1) : p - 1] = mark;
      const put = (rows: number[][], n: number, values: number[]) =>
        values.forEach((v, i) => {
          rows[(n >> 6) * p + Math.floor(i / p)]![(n % 64) * p + (i % p)] = v;
        });
      m.floor = [65, 66, start, box, site, control];
      m.position.state = { actors: [box, 65], loads: [start], supports: [], reflectors: [pivot] };
      m.corner = {
        pivot,
        site,
        gate: gate.cell,
        pixels: origin,
        source: 'before',
        observed: 'measurement',
        tested: 'turn',
        origin: 'link',
        support: 'link',
        arms: [1, -64],
        contour: 7,
        trigger,
      };
      m.gates![0]!.group = groupFor([start, site], m.position.state, false, 'link')!;
      m.arms = [m.corner.arms];
      const get = (moved: boolean, open: boolean) => {
        const screen = image(control, start);
        put(screen, pivot, moved ? empty : origin);
        put(screen, site, moved ? origin : symbol(gate.accent));
        if (open)
          put(
            screen,
            gate.cell,
            empty.map((_, i) =>
              i === mid || i === mid - 1 ? floor : mask.includes(i) ? gate.accent : gate.rim,
            ),
          );
        return screen;
      };
      const initial = image(box, start);
      put(initial, control, symbol(mark));
      put(initial, pivot, origin);
      put(initial, site, symbol(gate.accent));
      const seq = await nextMotion(m, at(1), initial, 1),
        t = seq?.[0];
      assert.ok(t?.contact);
      assert.equal(t.input, m.controls.find((d) => d.axis === axis)!.action);
      assert.equal(t.to, control);
      assert.deepEqual(t.contact.link.preserved, [start]);
      assert.ok(t.contact.refs.includes('measurement'));
      assert.ok(t.contact.refs.includes('previous/actor'));
      assert.ok(admitMotion(m, t, initial));
      const bad = structuredClone(initial);
      put(bad, control, symbol(mark - 1));
      assert.ok(!admitMotion(m, t, bad));
      const ambiguous = structuredClone(m),
        duplicate = structuredClone(initial);
      ambiguous.floor.push(67);
      put(duplicate, 67, symbol(mark));
      assert.equal((await nextMotion(ambiguous, at(1), duplicate, 1))?.[0]?.contact, undefined);
      const still = structuredClone(m);
      recordMotion(still, t, at(1), at(2), get(false, false));
      assert.equal(still.contactResult?.outcome, 'stationary');
      assert.deepEqual(still.proofs, m.proofs);
      assert.equal(still.position.state.seated, undefined);
      const closed = structuredClone(m);
      recordMotion(closed, t, at(1), at(2), get(true, false));
      assert.equal(closed.contactResult?.outcome, 'translation');
      assert.equal(closed.position.state.seated, undefined);
      assert.equal(closed.gates![0]!.group!.open, false);
      const copy = get(true, true);
      put(copy, pivot, origin);
      assert.ok(!checkMotion(m, t, copy, false).matched);
      const moved = get(true, true);
      assert.ok(checkMotion(m, t, moved, false).matched);
      recordMotion(m, t, at(1), at(2), moved);
      assert.equal(m.contactResult?.trace, undefined);
      assert.ok(m.contactResult?.gateOpened);
      assert.equal(m.position.state.seated, site);
      assert.equal(m.corner?.pivot, site);
      assert.equal(m.gates![0]!.group?.open, true);
    },
  );
