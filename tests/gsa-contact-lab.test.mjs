import test from 'node:test';
import assert from 'node:assert/strict';
import { ContactLab, scenes, initial, consequence, experiment, plan } from '../src/gsa/contact-lab.mjs';

// Procedural rooms. The renderer has no dependency on the native engines.
function room({
  dx = 1,
  dy = 2,
  palette = [4, 3, 6, 13, 5, 11],
  actor = [2, 2],
  boxes = [[1, 2]],
  goal = [6, 2],
} = {}) {
  const [border, floor, ink, box, hole, exit] = palette;
  const rows = Array.from({ length: 22 }, () => Array(31).fill(border));
  const put = ([x, y], a) => {
    for (let i = 0; i < 9; i++) rows[dy + 3 * y + Math.floor(i / 3)][dx + 3 * x + (i % 3)] = a[i];
  };
  for (let j = 1; j <= 4; j++) for (let i = 1; i <= 7; i++) put([i, j], Array(9).fill(floor));
  const ring = (c, mid) => Array(9).fill(c).fill(mid, 4, 5);
  put(goal, ring(exit, floor));
  for (const b of boxes) put(b, ring(box, hole));
  put(actor, [floor, ink, floor, ink, ink, ink, floor, floor, floor]);
  return { rows, put };
}
const laws = ['pull', 'push', 'sight'];
test('A separating command changes its predictions with the positions, pitch phase and palette', () => {
  for (const [o, d] of [
    [{}, 4],
    [{ dx: 2, dy: 0, actor: [4, 3], boxes: [[4, 4]], goal: [4, 1], palette: [9, 10, 4, 7, 0, 13] }, 1],
  ]) {
    const [m] = scenes(room(o).rows),
      s = initial(m);
    const travel = consequence(m, s, 'pull', d);
    assert.deepEqual(travel.b, [s.p]);
    assert.deepEqual(consequence(m, s, 'push', d).b, s.b);
    const probe = experiment(m, s, laws, 3);
    assert.ok(probe?.length);
    const outcomes = laws.map((l) => JSON.stringify(consequence(m, s, l, probe[0])));
    assert.ok(new Set(outcomes).size > 1);
    const route = plan(m, s, 'pull', 7);
    assert.equal(route.reduce((v, k) => consequence(m, v, 'pull', k), s).p, m.goal);
    assert.equal(plan(m, s, 'pull', route.length - 1), undefined);
  }
});
test('An ambiguous mover and a missing directional action both force abstention', () => {
  const { rows, put } = room();
  put([5, 2], [3, 6, 3, 6, 6, 6, 3, 3, 3]);
  assert.equal(scenes(rows).length, 0);
  const lab = new ContactLab();
  lab.boundary();
  assert.equal(lab.propose({ rows: room().rows, o: { available_action_refs: ['ACTION1'] } }), undefined);
});
test('A line of sight stops at a wall and a closed circuit is inert until weighted', () => {
  const [m] = scenes(room({ actor: [4, 2] }).rows),
    s = initial(m);
  assert.equal(consequence(m, s, 'sight', 3).p, s.b[0]);
  m.walk.delete(s.p - 3);
  assert.equal(consequence(m, s, 'sight', 3).p, s.p);
  m.circuits.push({ marks: [s.p - 3], mouths: [s.p + 3], open: false });
  assert.equal(consequence(m, s, 'pull', 4).p, s.p);
  assert.equal(consequence(m, { ...s, b: [s.p - 3] }, 'pull', 4).p, s.p + 3);
});
test('Unexpected public positions invalidate the chosen law and prevent the suffix from running', () => {
  const make = (o, i) => {
    const { rows, put } = room(o);
    put([6, 4], [3, 7, 3, 7, 0, 7, 3, 7, 3]);
    return {
      rows,
      o: { available_action_refs: [1, 2, 3, 4].map((x) => 'ACTION' + x), observation_ref: String(i) },
      left: 12,
    };
  };
  const lab = new ContactLab();
  lab.boundary();
  const p = lab.propose(make({}, 0));
  assert.equal(p.induction.revision.options.length, 3);
  const next = make({ actor: [5, 3] }, 1);
  assert.equal(p.test(next), false);
  assert.equal(lab.propose(next), undefined);
});
test('Material consumption leaves enough distinct pieces to weight the exit', () => {
  const width = 13;
  const m = {
    w: width,
    from: 14,
    goal: 23,
    delta: [-width, width, -1, 1],
    walk: new Set([14, 15, 17, 18, 19, 20, 21, 22, 23, 31, 32, 33]),
    fluid: new Set([16]),
    boxes: [15, 20],
    hazards: [],
    pads: [21],
    circuits: [{ marks: [21], mouths: [22], open: false }],
  };
  const s = initial(m),
    step = consequence(m, s, 'push', 4);
  assert.deepEqual(step.bridges, [16]);
  assert.deepEqual(step.b, [20]);
  // A one-cell corridor cannot be crossed with a permanent weight
  // standing in the way. A detour only works if its exit is accessible.
  assert.equal(plan(m, s, 'push', 14), undefined);
  m.walk.add(34);
  m.walk.add(35);
  const route = plan(m, s, 'push', 14);
  assert.ok(route?.length);
  const end = route.reduce((v, d) => consequence(m, v, 'push', d), s);
  assert.deepEqual(end.b, [21]);
  assert.equal(end.p, m.goal);
  assert.equal(plan(m, { ...s, b: [15] }, 'push', 14), undefined);
});
test('An ejected row activates a second shutter independently of circuit order', () => {
  for (const k of [1, -1]) {
    const p = 38,
      stick = p + k,
      front = stick + 3 * k,
      pad = stick - 13;
    const c1 = { open: true, mouths: [stick], marks: [pad], k };
    const c2 = { open: true, mouths: [stick + k], marks: [front], k: 13 };
    const m = {
      w: 13,
      delta: [-13, 13, -1, 1],
      walk: new Set([pad, stick, front, stick + k + 13]),
      fluid: new Set(),
      circuits: k === 1 ? [c2, c1] : [c1, c2],
    };
    const s = { p: pad - 13, b: [stick, stick + k, stick + 2 * k], bridges: [], bad: [] };
    const t = consequence(m, s, 'pull', 2);
    assert.ok(t.b.includes(front) && t.b.includes(stick + k + 13));
    assert.ok(!t.b.includes(stick) && !t.b.includes(stick + k));
    assert.equal(t.b.length, s.b.length);
  }
});
test('A carried effect needs a confirmed discriminating transition and a level credit', () => {
  const lab = new ContactLab();
  lab.boundary();
  const before = room({ actor: [2, 2], boxes: [[3, 2]] }),
    after = room({ actor: [3, 2], boxes: [[4, 2]] });
  const p = {
    command: { action_ref: 'ACTION4' },
    induction: { competition: { kind: 'transport', probe: true } },
  };
  lab.witness(before, p, after, false);
  lab.witness(before, p, before, true);
  assert.equal(lab.witnessed, undefined);
  lab.witness(before, p, after, true);
  assert.equal(lab.witnessed.law, 'push');
  assert.equal(lab.learned, undefined);
  lab.credit();
  lab.boundary();
  assert.equal(lab.learned.law, 'push');
  assert.equal(lab.witnessed, undefined);
});

test('An occupied marker and a closed destination can have any orientation', () => {
  const { rows, put } = room();
  const floor = 3,
    box = 13,
    hole = 5,
    switchInk = 7,
    exit = 11;
  put([6, 2], [exit, switchInk, exit, switchInk, 0, switchInk, exit, hole, exit]);
  put([4, 2], [floor, hole, floor, hole, switchInk, hole, floor, hole, floor]);
  put([2, 4], [switchInk, box, exit, box, hole, box, exit, box, exit]);
  for (let n = 0; n < 8; n++) {
    let r = rows.map((row) => (n & 1 ? row.slice().reverse() : row.slice()));
    if (n & 2) r.reverse();
    if (n & 4) r = r[0].map((_, x) => r.map((row) => row[x]));
    const ms = scenes(r);
    assert.equal(ms.length, 1);
    const [m] = ms;
    assert.equal(m.boxes.length, 2);
    const occupied = m.markers.filter((v) => v.occupied);
    assert.equal(occupied.length, 1);
    assert.equal(occupied[0].id, switchInk);
    assert.equal(occupied[0].tone, exit);
    assert.equal(m.circuits.length, 1);
    assert.equal(m.circuits[0].marks.length, 2);
    assert.equal(m.circuits[0].mouths[0], m.goal);
    assert.equal(m.circuits[0].open, false);
  }
});
