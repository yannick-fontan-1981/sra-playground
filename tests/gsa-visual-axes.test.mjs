import test from 'node:test';
import assert from 'node:assert/strict';
import { readBasis, coordinates, VisualAxes } from '../src/gsa/visual-axes.mjs';

function room(count = 5, { width = 42, height = 29, ticks, off = 9, start, background = 13 } = {}) {
  const rows = Array.from({ length: height }, () => Array(width).fill(background));
  const left = start ?? Math.floor((width - 5 * count + 2) / 2);
  for (let i = 0; i < count; i++) {
    rows[height - 2].fill(ticks?.[i] ?? (i === 0 ? 3 : off), left + i * 5, left + 3 + i * 5);
  }
  rows[5][8] = 7;
  rows[10][4] = 14;
  return rows;
}
function transform(rows, n) {
  let m = rows.map((row) => (n & 1 ? row.slice().reverse() : row.slice()));
  if (n & 2) m = m.reverse();
  return n & 4 ? m[0].map((_, x) => m.map((row) => row[x])) : m;
}
function packet(rows, actionRefs = [1, 2, 3, 4, 5, 6, 7]) {
  return {
    rows,
    o: { available_action_refs: actionRefs.map((v) => 'ACTION' + v), observation_ref: 'frame' },
    inputs: [],
    left: 12,
  };
}
test('An isolated ruler establishes both axes on a rectangular panel under all eight isometries', () => {
  for (const n of [0, 1, 2, 3, 4, 5, 6, 7]) {
    const source = room(6);
    const rows = transform(source, n);
    const ref = readBasis(rows);
    assert.equal(ref?.evidence, 'progress strip');
    const basis = coordinates(ref, rows[0].length, rows.length);
    const local = basis.board(packet(rows));
    assert.deepEqual(local.rows, source);
    const [x, y] = basis.point([8, 5]);
    assert.equal(rows[y][x], source[5][8]);
    for (const d of [1, 2, 3, 4, 5, 6, 7]) {
      const exposed = basis.external(d);
      const own = basis.board(packet(rows, [exposed]));
      assert.deepEqual(own.o.available_action_refs, ['ACTION' + d]);
    }
  }
});
test('A local click and its entire forecast are returned to screen coordinates before the outcome', () => {
  const source = room(6),
    rows = transform(source, 5),
    start = packet(rows),
    prior = structuredClone(start);
  const axis = new VisualAxes();
  axis.boundary();
  const command = { action_ref: 'ACTION6', data: { x: 8, y: 5 } };
  const seq = [[8, 5], 4, 2, 5];
  const model = {
    propose(b) {
      assert.deepEqual(b.rows, source);
      return {
        command,
        cost: 4,
        rule: 'exercise',
        induction: { revision: { forecast: seq } },
        test: (after) => after.rows[5][8] === 11,
      };
    },
  };
  const p = axis.proposer(start)(model);
  assert.deepEqual(start, prior);
  assert.deepEqual(p.command.data, { x: 5, y: 33 });
  assert.deepEqual(p.induction.revision.forecast, [[5, 33], 1, 4, 5]);
  assert.deepEqual(command.data, { x: 8, y: 5 });
  assert.equal(p.test(start), false);
  const next = structuredClone(start);
  next.rows[33][5] = 11;
  assert.equal(p.test(next), true);
  assert.deepEqual(seq, [[8, 5], 4, 2, 5]);
});
test('An empty centered ruler does not determine handedness until its endpoint changes', () => {
  const t = room(6, { ticks: Array(6).fill(2), width: 44 });
  const before = readBasis(t);
  assert.equal(before.reverseX, undefined);
  const next = room(6, { ticks: [2, 2, 2, 2, 2, 5], width: 44 });
  const right = readBasis(next, before);
  assert.equal(right.reverseX, true);
  // Later a singleton at the other end cannot erase observed order.
  const progress = room(6, { ticks: [2, 5, 5, 5, 5, 5], width: 44 });
  assert.equal(readBasis(progress, right).reverseX, true);
  assert.equal(readBasis(progress).reverseX, false);
});
test('Two equally prominent opposing rulers do not license a unique basis', () => {
  const r = room(6);
  r[1] = r.at(-2).slice();
  assert.equal(readBasis(r), undefined);
  assert.equal(readBasis(Array.from({ length: 24 }, () => Array(22).fill(8))), undefined);
});
test('A transposed partition orients only the planner for paired regions', () => {
  const field = Array.from({ length: 18 }, () => Array(15).fill(1).concat(Array(15).fill(2)));
  field[4][3] = 7;
  field[4][26] = 7;
  const grid = transform(field, 4);
  const axis = new VisualAxes();
  axis.boundary();
  const propose = axis.proposer(packet(grid));
  const model = {
    propose(b) {
      return {
        command: { action_ref: 'ACTION3', data: {} },
        induction: { revision: { forecast: [3, 4, 1, 2] } },
        rows: b.rows,
      };
    },
  };
  assert.deepEqual(propose(model).rows, grid);
  const paired = propose(model, true);
  assert.deepEqual(paired.rows, field);
  assert.deepEqual(paired.induction.revision.forecast, [1, 2, 3, 4]);
  axis.boundary();
  assert.deepEqual(axis.proposer(packet(field))(model, true).rows, field);
});
test('A continuous gauge needs an unambiguous matching corner frame', () => {
  const field = Array.from({ length: 38 }, () => Array(44).fill(4));
  field.at(-1).fill(13, 0, 41);
  assert.equal(readBasis(field), undefined);
  for (let x = 1; x <= 3; x++) for (let y = 2; y <= 4; y++) if (x !== 2 || y !== 3) field[y][x] = 13;
  for (let n = 0; n < 8; n++) {
    const r = transform(field, n),
      cue = readBasis(r);
    assert.equal(cue.evidence, 'edge gauge and matching frame');
    assert.deepEqual(coordinates(cue, r[0].length, r.length).board(packet(r)).rows, field);
  }
});
