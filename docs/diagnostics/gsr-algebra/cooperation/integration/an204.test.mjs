import test from 'node:test';
import assert from 'node:assert/strict';
import { SemanticWorld } from '../../../../../src/gsa/semantic-world.mjs';
import { schemas, isA, WorldGraph } from '../../../../../src/gsa/world-schema.mjs';
function board(width = 1, color = 2, x = 1, dy = 4) {
  const rows = Array.from({ length: 18 }, () => Array(20).fill(0)),
    entities = [];
  const add = (x, y, ink, w) => {
    const mask = Array.from({ length: w }, (_, i) => [i, 0]);
    for (const [i, j] of mask) rows[y + j][x + i] = ink;
    entities.push({
      id: entities.length,
      signature: [ink, w].join(),
      bbox: [x, y, x + w - 1, y],
      palette_value: ink,
      mask,
      area: w,
    });
  };
  add(x, 1, color, width);
  add(x + 6, 1, color, width);
  add(x, 1 + dy, color + 1, width);
  add(x + 6, 1 + dy, color + 1, width);
  add(16, 15, color + 2, 3);
  return { rows, o: { entities, frame_hash: 'scene' } };
}
const next = (b) => ({ rows: structuredClone(b.rows), o: { frame_hash: 'next' } });
test('semantic roles exist independently of scenes and reject type errors', () => {
  for (const [id, s] of Object.entries(schemas)) {
    assert(isA(id, 'relation'));
    assert(s.roles.every((x) => isA(x, 'role')));
    assert(s.alternative);
  }
  const g = new WorldGraph('f', 1);
  const one = g.node('one', 'site'),
    two = g.node('two', 'population');
  assert.throws(() => g.echo(g.link(one, 'equalCount', two)));
  assert.throws(() => g.link(one, 'twin', 'absent'));
});
test('equal counts leave assignment open if displacement fails', () => {
  const b = board();
  b.o.entities[3].bbox = [8, 5, 8, 5];
  const w = new SemanticWorld(true),
    g = w.observe(b);
  assert.equal(w.trace.counts.equalCount, 2);
  assert(!w.trace.counts.translation);
  assert.equal(g.models.find((h) => h.schema === 'equalCount').missing, 'assignment');
  assert.equal(w.trace.unresolved, 1);
});
test('one isolated remote effect supports a prediction, common motion does not, stillness revises only this link', () => {
  const w = new SemanticWorld(true),
    b = board(),
    e = b.o.entities[0],
    cmd = 'ACTION6:1,1';
  function assess(xs) {
    const g = w.observe(b),
      p = w.issue(e, cmd).tests;
    const after = next(b);
    for (const x of xs) after.rows[5][x] = 9;
    const i = p.findIndex((x) => x.schema === 'translation');
    const result = w.review(b, after, 'change').results[i];
    assert.equal(g.nodes.get(g.models.find((h) => h.schema === 'translation').event).type, 'activation');
    return [p[i], result];
  }
  assert.equal(assess([1])[1], 'support');
  const [p, u] = assess([1, 7]);
  assert.equal(p.status, 'support');
  assert.equal(u, 'unknown');
  assert.equal(assess([])[1], 'against');
  const [v] = assess([]);
  assert.equal(v.status, 'against');
  assert.deepEqual([v.yes, v.no], [1, 1]);
  assert.equal(w.memory.get(v.key).last.command, cmd);
});
test('reuse relation on the first decision after changes of palette, position, shape and command', () => {
  const memory = new Map();
  for (const [i, b] of [board(), board(2, 5, 2, 6), board(4, 8, 3, 9)].entries()) {
    const w = new SemanticWorld(true, memory),
      [a, , , z, other] = b.o.entities;
    b.o.entities.reverse();
    w.observe(b);
    const cmd = 'ACTION6:' + a.bbox.slice(0, 2).join(),
      candidate = { e: a, rank: 0, cmd },
      prior = { e: other, rank: 0, cmd: 'ACTION6:16,15' };
    const choice = w.rank([prior, candidate], prior);
    assert.equal(choice, candidate);
    const h = w.issue(a, cmd).tests.find((x) => x.schema === 'translation');
    assert.equal(h.yes, i);
    assert.equal(h.status, 'open');
    const after = next(b);
    after.rows[z.bbox[1]][a.bbox[0]] = 12;
    w.review(b, after, 'change');
  }
});
test('neutral shadow never changes an input and a level transition cannot prove a role', () => {
  const b = board(),
    w = new SemanticWorld(false),
    a = b.o.entities[0];
  w.observe(b);
  const prior = { e: b.o.entities[4], rank: 0, cmd: 'first' };
  assert.equal(w.rank([prior, { e: a, rank: 0, cmd: 'second' }], prior), prior);
  w.issue(a, 'second');
  assert.deepEqual(w.review(b, undefined, 'credit').results, ['unknown', 'unknown']);
  assert.equal(w.memory.size, 0);
});
test('a ring offers a second reading, a broken border does not', () => {
  const b = board(),
    e = b.o.entities[0],
    world = new SemanticWorld(true);
  const border = [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ];
  b.o.entities.push({
    id: 6,
    bbox: [0, 0, 2, 2],
    area: 8,
    mask: border,
    signature: 'ring',
    palette_value: 7,
  });
  for (const [x, y] of border) b.rows[y][x] = 7;
  world.observe(b);
  assert.equal(world.trace.counts.enclosure, 1);
  assert.deepEqual(
    world
      .issue(e, 'ACTION6:1,1')
      .tests.map((x) => x.schema)
      .sort(),
    ['enclosure', 'translation', 'twin'],
  );
  border.pop();
  b.rows[2][2] = 0;
  b.o.entities.at(-1).area--;
  world.observe(b);
  assert(!world.trace.counts.enclosure);
});
test('a lone different marker suggests a group role without relabelling its peers', () => {
  const b = board(),
    w = new SemanticWorld(true);
  const [e, a, p] = b.o.entities;
  b.o.entities = [e, a, p];
  const g = w.observe(b);
  const h = g.models.find((x) => x.schema === 'contrast');
  assert.equal(h.bindings.exception, 'e2');
  assert.equal(g.nodes.get(h.bindings.member).properties.size, 2);
  const trace = w.issue(p, 'ACTION6:1,5');
  assert.equal(trace.tests[0].size, 2);
  const after = next(b);
  after.rows[1][7] = 6;
  assert.deepEqual(w.review(b, after, 'change').results, ['support']);
});
