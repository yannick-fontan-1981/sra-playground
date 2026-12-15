import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sharedMark } from '../src/sic/visible-shared-mark.ts';
import {
  planCoincidence,
  continueSignal,
  receiveSignal,
  signalAgrees,
} from '../src/sic/relay-coincidence.ts';
const directions = [1, -1, 64, -64].map((axis, i) => ({
  axis,
  action: 'move' + i,
  evidence: 'direction' + i,
}));
const mark = { sites: [66, 195], output: 132, rim: 2, accent: 5, initial: [2, 7, 2, 7, 5, 7, 2, 7, 2] };
const lit = mark.initial.map((n, i) => (i === 4 ? 5 : 2));
const base = {
  floor: new Set([65, 66, 67, 69, 129, 130, 131, 133, 193, 194, 195, 197]),
  water: new Set(),
  gates: [],
  plate: null,
  arms: [],
  controls: [],
  capacity: [],
  trigger: '',
  goals: [69, 197],
};
const first = { actors: [65, 193], loads: [66, 194], supports: [], reflectors: [] };
const input: Parameters<typeof planCoincidence>[0] = {
  base,
  state: first,
  active: 0,
  operator: { roles: ['push', 'push'], directions, trigger: 'activate', cargo: [] },
  questions: [],
  evidence: directions.map((d) => d.evidence),
};
test('A visible pair of pigments binds a unique covered peer and candidate output', () => {
  const shape = { floor: 0, backing: 9, pitch: 3, mask: [1, 3, 4, 5, 7], inks: [4] };
  const symbol = (pixels: number[], plate = false) => ({ pixels, plate, gate: null, mirror: null });
  const marks = new Map([
    ['free', symbol([0, 2, 0, 2, 5, 2, 0, 2, 0], true)],
    ['under', symbol([5, 6, 2, 6, 6, 6, 2, 6, 2])],
    ['out', symbol(mark.initial)],
  ]);
  const read = () => sharedMark(marks, shape, 6);
  assert.deepEqual(read(), {
    free: 'free',
    covered: 'under',
    output: 'out',
    accent: 5,
    rim: 2,
    initial: mark.initial,
  });
  assert.equal(sharedMark(marks, shape, 8), undefined);
  marks.set('other', symbol(mark.initial));
  assert.equal(read(), undefined);
  marks.delete('other');
  marks.set('peer', marks.get('under')!);
  assert.equal(read(), undefined);
  marks.delete('peer');
  marks.get('free')!.pixels[4] = 8;
  assert.equal(read(), undefined);
});

test('Two pushers, one light and no reflective mechanism use the same conditional calculation', async () => {
  const p = await planCoincidence(input, mark, 'entry', 40);
  assert.ok(p);
  const { reason: j, route } = p,
    t = route[0]!;
  assert.equal(route.length, 1);
  assert.equal(t.actor, 1);
  assert.deepEqual(
    j.choices.scored.map((c) => [c.cost, c.viable]),
    [
      [2, true],
      [2, false],
    ],
  );
  assert.equal(j.remainingTables, 8);
  assert.equal(await continueSignal(j, base, t.after, t.actor, 'result', 35), undefined);
  assert.equal(receiveSignal(j, t, lit, 'prior', 'result'), true);
  assert.equal(j.changed, 'result');
  assert.equal(j.held, 'result');
  assert.deepEqual(j.revision?.remaining, ['joint']);
  assert.equal(j.remainingTables, 4);
  assert.equal(receiveSignal(j, t, lit, 'later', 'result'), false);
  const through = await continueSignal(j, base, t.after, t.actor, 'result', 35);
  assert.ok(through);
  assert.equal(through.question.id, 'C14');
  for (const [i, step] of through.route.entries()) {
    const covered = step.after.actors.includes(mark.output);
    assert.ok(mark.sites.every((p) => step.after.loads.includes(p)));
    const observed = covered ? undefined : lit;
    assert.equal(signalAgrees(j, step.after, observed), true);
    assert.equal(receiveSignal(j, step, observed, 'pre' + i, 'post' + i), true);
  }
  assert.deepEqual(
    j.crossings.map((x) => x.actor),
    [1, 0],
  );
  assert.deepEqual(new Set(through.route.at(-1)!.after.actors), new Set(base.goals));
  assert.deepEqual(JSON.parse(JSON.stringify(j)), j);
});
test('A missing return, contrary signal or lost holder never releases the next movement', async () => {
  const p = await planCoincidence(input, mark, 'entry', 40);
  assert.ok(p);
  const t = p.route[0]!;
  for (const pixels of [undefined, mark.initial, [0], new Array(9).fill(mark.rim)]) {
    const j = structuredClone(p.reason);
    assert.equal(receiveSignal(j, t, pixels, 'before', 'after'), false);
    assert.equal(j.changed, undefined);
    assert.deepEqual(j.revision?.remaining, pixels === mark.initial ? ['unchanged'] : ['joint', 'unchanged']);
    assert.equal(await continueSignal(j, base, t.after, t.actor, 'after', 35), undefined);
  }
  assert.equal(receiveSignal(p.reason, t, lit, 'pre', 'pre'), false);
  assert.equal(receiveSignal(p.reason, t, lit, 'pre', 'entry'), false);
  assert.equal(receiveSignal(p.reason, t, lit, 'pre', 'result'), true);
  assert.equal(
    await continueSignal(p.reason, base, { ...t.after, loads: [66] }, t.actor, 'result', 35),
    undefined,
  );
  assert.equal(await planCoincidence(input, { ...mark, sites: [66, 66] }, 'entry', 40), undefined);
  assert.equal(await planCoincidence(input, mark, 'entry', 1), undefined);
});
