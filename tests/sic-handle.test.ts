import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';
import { loadHandlePolicy, observeHandle } from '../src/logos-engine/v6-handle.ts';
import { readHandleScene, measureHandle } from '../src/sic/handle-observations.ts';
import {
  startHandles,
  nextHandles,
  recordHandle,
  handleGuard,
  handleCheck,
} from '../src/sic/handle-study.ts';

const drm = await loadHandlePolicy();
const snapshot = (observation_ref: string, level_epoch = 1) =>
  ({
    observation_ref,
    level_epoch,
    available_action_refs: ['ACTION4', 'ACTION1', 'ACTION2', 'ACTION3'],
  }) as NativeObservation;
function draw(turn: boolean, body = 2, actor = 2, mode = 'normal') {
  const d = turn ? 7 : 5,
    mid = d >> 1;
  const [floor, ink, second, unit, center] = turn ? ([2, 8, 4, 9, 0] as const) : ([0, 6, 2, 5, 1] as const);
  const rows = Array.from({ length: 64 }, (): number[] => Array(64).fill(floor));
  function tile(x: number, y: number, f: (i: number, j: number) => number) {
    for (let j = 0; j < d; j++)
      for (let i = 0; i < d; i++) {
        const u = x * d + i,
          v = y * d + j;
        rows[(turn ? u : v) + 1]![(turn ? 7 * d - 1 - v : u) + 2] = f(i, j);
      }
  }
  const target = (c: number) => (i: number, j: number) =>
    i * j === 0 || i === d - 1 || j === d - 1 ? c : floor;
  const pad = mode.startsWith('pad');
  if (pad) tile(3, 1, target(ink));
  else tile(4, 2, target(ink));
  if (mode !== 'missing') tile(5, 5, target(second));
  tile(body, 2, () => ink);
  if (pad)
    tile(3, 2, (i, j) =>
      (i === mid && j < mid && j > 0) || (i === mid - 1 && j === mid)
        ? center
        : body === 3
          ? ink
          : turn
            ? 11
            : 7,
    );
  tile(1, 5, () => second);
  tile(2, 5, (i, j) => (i < mid && j === mid ? second : floor));
  const stem = (i: number, j: number) =>
    mode !== 'erased' && mode !== 'pad-turn' && j < mid && (turn ? Math.abs(i - mid) === 1 : i === mid);
  tile(body, 3, (i, j) => (stem(i, j) ? ink : floor));
  tile(actor, 3, (i, j) =>
    i === mid && j === mid
      ? center
      : actor === body && stem(i, j)
        ? ink
        : Math.abs(i - mid) === mid && Math.abs(j - mid) === mid
          ? floor
          : unit,
  );
  if (mode === 'pad-turn' || mode === 'pad-extra')
    tile(body - 1, 2, (i, j) => (i > mid && (turn ? Math.abs(j - mid) === 1 : j === mid) ? ink : floor));
  if (mode === 'ambiguous') tile(body, 4, () => second);
  return rows;
}
for (const turn of [false, true]) {
  test('prise, prédiction et réemploi de la preuve sous transformation ' + turn, () => {
    const a = snapshot('old'),
      b = snapshot('new'),
      first = draw(turn),
      last = draw(turn, 3, 3);
    const m = startHandles(first, a, drm);
    assert.ok(m);
    assert.equal(m.grid.pitch, turn ? 7 : 5);
    const s = nextHandles(m, first, a, 10, drm)?.[0];
    assert.ok(s?.test);
    assert.equal(s.input, turn ? 'ACTION2' : 'ACTION4');
    assert.equal(handleGuard(m, s, first, 'old', drm), true);
    assert.equal(handleGuard(m, s, draw(turn, 2, 2, 'erased'), 'old', drm), false);
    assert.equal(handleCheck(m, s, last, 'new', drm), true);
    recordHandle(m, s, first, last, a, b, drm);
    assert.equal(m.witnesses[0]?.predicate, 'coupled');
    assert.deepEqual(m.known[s.test], { moves: true, source: 'new' });
    assert.deepEqual(nextHandles(m, last, b, 10, drm)?.[0]?.proofs, ['new']);
    assert.equal(nextHandles(m, last, a, 10, drm), undefined);
  });
  test('départ seul, immobilité, ambiguïté et preuve absente ' + turn, () => {
    const rows = draw(turn),
      a = snapshot('first'),
      m = startHandles(rows, a, drm);
    assert.ok(m);
    const before = readHandleScene(rows, 'first', drm)!;
    const effect = (body: number, actor: number) =>
      measureHandle(
        drm,
        before,
        readHandleScene(draw(turn, body, actor), 'last', drm)!,
        'first',
        'last',
        true,
      );
    assert.equal(effect(2, 3)?.predicate, 'separated');
    assert.equal(effect(2, 2)?.predicate, 'stationary');
    assert.equal(effect(3, 1), undefined);
    for (const mode of ['erased', 'missing', 'ambiguous'])
      assert.equal(startHandles(draw(turn, 2, 2, mode), a, drm), undefined);
    const step = nextHandles(m, rows, a, 4, drm)![0]!;
    recordHandle(m, step, rows, rows, a, snapshot('still'), drm);
    assert.deepEqual(m.known, {});
    assert.equal(m.rejected.length, 1);
    const fact = before.marks.find((t) => t.covered)!.claim,
      delta = turn ? 64 : 1;
    const t = {
      actor: fact.site,
      nextActor: fact.site + delta,
      nextBody: fact.body + delta,
      unique: true,
      sameLevel: true,
      before: 'first',
      after: 'last',
      contact: true,
      contactAfter: true,
    };
    assert.equal(observeHandle(drm, fact, t)?.predicate, 'coupled');
    for (const patch of [
      { unique: false },
      { before: 'wrong' },
      { after: 'first' },
      { sameLevel: false },
      { contact: false },
      { contactAfter: false },
    ])
      assert.equal(observeHandle(drm, fact, { ...t, ...patch }), undefined);
    assert.equal(
      startHandles(rows, a, (p, b, f) => (p === 'candidate' ? undefined : drm(p, b, f))),
      undefined,
    );
  });
}

for (const turn of [false, true]) {
  test('transfert de la prise, rotation, extension et contradiction ' + turn, () => {
    const old = snapshot('old'),
      source = snapshot('learned');
    const first = draw(turn),
      practice = startHandles(first, old, drm)!;
    const side = nextHandles(practice, first, old, 10, drm)![0]!;
    recordHandle(practice, side, first, draw(turn, 3, 3), old, source, drm);
    const state = (s: string) => ({
      ...snapshot(s, 2),
      available_action_refs: [...old.available_action_refs, 'ACTION5'],
    });
    const a = state('new'),
      b = state('control'),
      c = state('on'),
      d = state('changed');
    const off = draw(turn, 2, 2, 'pad'),
      on = draw(turn, 3, 3, 'pad');
    const m = startHandles(off, a, drm, practice)!;
    const control = nextHandles(m, off, a, 10, drm)![0]!;
    assert.equal(control.input, 'ACTION5');
    assert.equal(control.interaction?.surface, undefined);
    recordHandle(m, control, off, off, a, b, drm);
    const push = nextHandles(m, off, b, 10, drm)![0]!;
    assert.equal(push.input, turn ? 'ACTION2' : 'ACTION4');
    assert.ok(push.proofs.includes('learned'));
    recordHandle(m, push, off, on, b, c, drm);
    const test = nextHandles(m, on, c, 10, drm)![0]!;
    assert.ok(test.interaction?.surface);
    assert.ok(test.proofs.includes('control'));
    assert.ok(handleGuard(m, test, on, 'on', drm));
    const key = test.interaction.surface;
    const alternate = structuredClone(m);
    recordHandle(alternate, test, on, draw(turn, 3, 3, 'pad-extra'), c, d, drm);
    assert.equal(alternate.witnesses.at(-1)?.predicate, 'extended');
    const ambiguous = structuredClone(m);
    const rotated = draw(turn, 3, 3, 'pad-turn');
    recordHandle(m, test, on, rotated, c, d, drm);
    assert.equal(m.witnesses.at(-1)?.predicate, 'rotated');
    assert.equal(m.changes[key]?.turn, 1);
    const plan = nextHandles(m, rotated, d, 10, drm);
    assert.ok(plan?.[0]?.proofs.includes('changed'));
    const epoch = (ref: string) => ({ ...state(ref), level_epoch: 3 });
    const e = epoch('later'),
      f = epoch('check'),
      g = epoch('mounted');
    const conflict = startHandles(off, e, drm, m)!;
    const neutral = nextHandles(conflict, off, e, 10, drm)![0]!;
    recordHandle(conflict, neutral, off, off, e, f, drm);
    const approach = nextHandles(conflict, off, f, 10, drm)![0]!;
    assert.ok(approach.proofs.includes('changed'));
    recordHandle(conflict, approach, off, on, f, g, drm);
    const retained = structuredClone(conflict.known);
    const expected = nextHandles(conflict, on, g, 10, drm)![0]!;
    assert.ok(expected.proofs.includes('changed'));
    assert.ok(expected.interaction?.expected);
    assert.equal(handleCheck(conflict, expected, on, 'blocked', drm), false);
    recordHandle(conflict, expected, on, on, g, epoch('blocked'), drm);
    assert.equal(conflict.changes[key], undefined);
    assert.deepEqual(conflict.known, retained);
    ambiguous.surfaces.push({
      ...m.surfaces[0]!,
      at: m.pose.bodies.find((_, i) => i !== test.interaction!.index)!,
    });
    recordHandle(ambiguous, test, on, rotated, c, d, drm);
    assert.equal(ambiguous.changes[key], undefined);
  });
}
