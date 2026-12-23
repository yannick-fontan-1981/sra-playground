import test from 'node:test';
import assert from 'node:assert/strict';
import { handPlan } from '../src/gsa/resource-lab.mjs';

function line({ reverse = false, two = false, reuse = false } = {}) {
  const xy = (i) => (reverse ? '4,' + (12 - i) : i + 2 + ',3');
  const nodes = new Map(
    Array.from({ length: 10 }, (_, i) => [xy(i), { x: +xy(i).split(',')[0], y: +xy(i).split(',')[1] }]),
  );
  return {
    pitch: 1,
    nodes,
    origin: xy(0),
    targets: [xy(9)],
    items: [{ site: xy(1), reusable: reuse }, { site: xy(4) }],
    locks: [{ site: xy(6) }, { site: xy(8) }],
    match: reuse ? [[0], [0]] : [[1], [0]],
    rest: [],
    slots: two ? [{}, {}] : [{}],
    time: 30,
  };
}
test('An item that will be useful later can be deposited on the return path', () => {
  for (const reverse of [true, false]) {
    const m = line({ reverse }),
      p = handPlan(m, 20, 0);
    assert.ok(p.length <= 20);
    assert.equal(p.at(-1).locks, 3);
    assert.ok(p.some((s) => s.where[0] !== m.items[0].site && !['*', '-'].includes(s.where[0])));
    assert.equal(handPlan(m, 20, 0, false), undefined);
    const roomy = handPlan(line({ reverse, two: true }), 20, 0, false);
    assert.ok(roomy.length < p.length);
    assert.equal(handPlan(m, p.length - 1, 0), undefined);
  }
});
test('A reusable item may service multiple locks, an ordinary one cannot', () => {
  const m = line({ reuse: true });
  const p = handPlan(m, 12, 0);
  assert.equal(p.at(-1).where[0], '*');
  m.items[0].reusable = false;
  assert.equal(handPlan(m, 12, 0), undefined);
});
test('A refill may only contribute once, including during backtracking', () => {
  const m = line({ reuse: true });
  m.time = 5;
  m.rest = [{ site: m.items[0].site }];
  assert.equal(handPlan(m, 18, 3), undefined);
  assert.ok(handPlan(m, 18, 7));
});
