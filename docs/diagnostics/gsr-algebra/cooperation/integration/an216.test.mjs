import test from 'node:test';
import assert from 'node:assert/strict';
import { RoleInquiry, scoreRoles } from '../../../../../src/gsa/role-inquiry.mjs';
import { SemanticWorld } from '../../../../../src/gsa/semantic-world.mjs';
function fixture(x = 1, c = 2, n = 1) {
  const rows = Array.from({ length: 12 }, () => Array(18).fill(0)),
    entities = [];
  for (const [left, y, ink] of [
    [x, 1, c],
    [x + 7, 1, c],
    [x, 7, c + 1],
    [x + 7, 7, c + 1],
  ]) {
    const mask = Array.from({ length: n }, (_, i) => [i, i]);
    for (const [i, j] of mask) rows[y + j][left + i] = ink;
    entities.push({
      id: entities.length,
      bbox: [left, y, left + n - 1, y + n - 1],
      area: n,
      signature: [n, ink].join(),
      identity_ambiguous: true,
      palette_value: ink,
      mask,
    });
  }
  return { rows, o: { entities, frame_hash: 'fixture' } };
}
function probe(r, b, i, change, effect = 'change') {
  const w = new SemanticWorld(true);
  w.observe(b);
  const fresh = b.o.entities.map((e) => ({
    e,
    c: { action_ref: 'ACTION6', data: { x: e.bbox[0], y: e.bbox[1] } },
  }));
  r.observe(b, w, fresh);
  const e = fresh[i]?.e,
    cmd = e ? 'ACTION6:' + e.bbox.slice(0, 2).join() : 'ACTION1';
  w.issue(e, cmd);
  const t = r.issue(e, cmd);
  const after = structuredClone(b);
  change(after);
  return [t, r.review(b, after, effect, w.review(b, after, effect))];
}
test('joint change remains open and a null click cannot prove decoration', () => {
  const r = new RoleInquiry(true),
    b = fixture();
  const [, quiet] = probe(r, b, 0, () => {}, 'still');
  assert.deepEqual(quiet.compatible, ['indicator', 'decoration']);
  const [, mixed] = probe(r, b, 1, (a) => {
    a.rows[7][1] = a.rows[7][8] = 7;
  });
  assert.equal(mixed.response, 'unknown');
  assert(mixed.compatible.length > 2);
});
test('a second input can expose an indicator, without attributing delayed effects to the first input', () => {
  const r = new RoleInquiry(true),
    b = fixture();
  probe(r, b, 0, () => {}, 'still');
  const [, q] = probe(r, b, 2, (a) => {
    a.rows[1][1] = 6;
  });
  assert.equal(q.indicators, 1);
  assert(q.delayed);
  assert.equal(q.response, 'linked');
});
test('rebind the first relational test across two changes of position, scale, ink and command', () => {
  const bank = new Map();
  for (const [i, b] of [fixture(1, 2, 2), fixture(2, 6, 3), fixture(4, 9, 4)].entries()) {
    const [t, r] = probe(new RoleInquiry(true, bank), b, 0, (a) => {
      a.rows[7][b.o.entities[0].bbox[0]] = 14;
    });
    assert.equal(t.test.counts.linked, i);
    assert.equal(t.test.specific, i >= 2);
    assert.deepEqual(r.compatible, ['coupled']);
  }
});
test('only a unique mask departure paired with its appearance at the assigned location supports occupancy', () => {
  const b = fixture(),
    r = new RoleInquiry(true);
  const move = (a, i) => {
    const s = a.o.entities[i],
      d = a.o.entities[i + 2];
    a.rows[1][s.bbox[0]] = 0;
    a.rows[7][s.bbox[0]] = s.palette_value;
    s.bbox = d.bbox;
  };
  const [, one] = probe(r, b, -1, (a) => {
    move(a, 0);
    a.o.entities.splice(2, 1);
  });
  assert.deepEqual(one.occupied, { from: 'e0', to: 'e2' });
  const [, many] = probe(r, b, -1, (a) => {
    move(a, 0);
    move(a, 1);
    a.o.entities.splice(2, 2);
  });
  assert(!many.occupied);
});
test('the information preference drops for repeated null tests', () => {
  const h = { quiet: 0, remote: 0, local: 0, linked: 0 };
  assert(scoreRoles(h, true) > scoreRoles({ ...h, quiet: 8 }, true));
  const w = new SemanticWorld(true),
    b = fixture();
  w.observe(b);
  const r = new RoleInquiry(false),
    fresh = [{ e: b.o.entities[0], c: { action_ref: 'ACTION6', data: { x: 1, y: 1 } } }];
  r.observe(b, w, fresh);
  r.previous = 'still';
  assert(!r.offer({ left: 10 }, fresh, 'ACTION6:3,3', []));
  assert.equal(r.trace.vote.projected, 'ACTION6:1,1');
});
test('a silent probe preserves the next frontier choice until a state change', () => {
  const b = fixture(),
    w = new SemanticWorld(true),
    r = new RoleInquiry(true);
  w.observe(b);
  const fresh = b.o.entities.map((e) => ({
    e,
    c: { action_ref: 'ACTION6', data: { x: e.bbox[0], y: e.bbox[1] } },
  }));
  r.previous = 'still';
  r.observe(b, w, fresh);
  assert(r.offer({ left: 12 }, fresh, 'ACTION6:3,3', []));
  r.issue(undefined, 'ACTION1');
  r.review(b, b, 'still', { results: [] });
  assert(!r.offer({ left: 11 }, fresh, 'ACTION6:3,3', []));
  r.review(b, b, 'change', { results: [] });
  assert.equal(r.spent, false);
});
test('a large unbound item cannot override a structured candidate', () => {
  const b = fixture(),
    w = new SemanticWorld(true),
    r = new RoleInquiry(true);
  const other = {
    ...b.o.entities[0],
    id: 5,
    signature: 'odd',
    area: 5,
    bbox: [10, 10, 14, 10],
    mask: [
      [0, 0],
      [1, 0],
      [2, 0],
      [3, 0],
      [4, 0],
    ],
  };
  b.o.entities.push(other);
  w.observe(b);
  const fresh = [other, b.o.entities[0]].map((e) => ({
    e,
    c: { action_ref: 'ACTION6', data: { x: e.bbox[0], y: e.bbox[1] } },
  }));
  r.previous = 'still';
  r.observe(b, w, fresh);
  r.history.set(r.estimate(fresh[1].e).family, 4);
  assert(!r.offer({ left: 12 }, fresh, 'ACTION6:1,1', []));
});
