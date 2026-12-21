import test from 'node:test';
import assert from 'node:assert/strict';
import { Indicators } from '../../../../../src/gsa/indicators.mjs';
import { Purpose, valueOfBranch } from '../../../../../src/gsa/purpose.mjs';
import { VisitModel, tour } from '../../../../../src/gsa/visit-model.mjs';
import book from '../../../../../src/gsa/world-stories.json' with { type: 'json' };
test('find a shared delayed witness, reject an activity clock and retire a contradicted correlation', () => {
  const history = new Indicators();
  for (let n = 0; n < 4; n++) {
    history.observe({ family: 'press', site: String(n % 2) }, ['clock']);
    history.observe({ family: 'other', site: 'z' }, ['clock', 'lamp']);
    history.observe({ family: 'other', site: 'w' }, ['clock']);
    history.observe({ family: 'other', site: 'y' }, ['clock']);
  }
  const q = history.predict({ family: 'press', site: 'new' });
  assert.deepEqual([q.target, q.delay, q.scope], ['lamp', 2, 'class']);
  for (let n = 0; n < 16; n++) history.observe({ family: 'press', site: 'new' }, []);
  assert.equal(history.predict({ family: 'press', site: 'new' }), undefined);
});
test('a local response is not inherited by an unrelated site, a tied display stays unresolved', () => {
  for (const tied of [false, true]) {
    const h = new Indicators();
    for (let n = 0; n < 5; n++) {
      h.observe({ site: 'one', family: 'button' }, tied ? ['on', 'off'] : ['on']);
      for (const site of ['two', 'three', 'four']) h.observe({ site, family: 'button' }, []);
    }
    assert.equal(h.predict({ site: 'two', family: 'button' }), undefined);
    const pred = h.predict({ site: 'one', family: 'button' });
    if (tied) assert(pred.ambiguous);
    else assert.deepEqual([pred.delay, pred.scope], [1, 'site']);
  }
});
test('a clock, a direct touch and a single observation have no discriminating power', () => {
  const h = new Indicators();
  for (let k = 0; k < 8; k++)
    h.observe({ site: String(k), family: k % 2 ? 'a' : 'b', touched: ['self'] }, ['self', 'clock']);
  assert.equal(h.predict({ family: 'a', site: '1' }), undefined);
  assert(valueOfBranch({ success: 3, failures: 0, delay: 2, remaining: 1 }).net < 0);
});
test('a repeated loop must include actual transitions and the same intervening commands', () => {
  const p = new Purpose(true, new Map());
  const cycle = [
    { source: 's', cmd: 'a', to: 'j' },
    { source: 'j', cmd: 'b', to: 's' },
  ];
  p.moves.push(...cycle, { source: 's', cmd: 'a', to: 's' });
  assert(!p.returning('s'));
  p.moves.push(...structuredClone(cycle));
  assert.equal(p.returning('s').count, 2);
  p.moves.at(-1).cmd = 'other';
  assert(!p.returning('s'));
});
test('a tour can revisit the same location with a different set of remaining obligations', () => {
  const [a, b, c, d] = [0, 1, 2, 3].map((x) => ({ point: [x, 0] }));
  const next = (t) => (t === a ? [b, c, d] : [a]);
  const seq = tour(a, d, next, ['1,0', '2,0'], 5);
  assert.deepEqual(
    seq.map((x) => x.at),
    [b, a, c, a, d],
  );
  assert.equal(tour(a, d, next, ['1,0', '2,0'], 4), undefined);
  assert.equal(
    tour(a, d, (t) => (t === a ? [b, d] : [a]), ['2,0'], 8),
    undefined,
  );
});
// Two renamings of a movement relation, not copies of a native level.
// The law is supplied to test rebinding independently of the learner.
function scene(scale, ink, shift, mirror) {
  const all = Array.from({ length: scale * scale }, (_, i) => [i % scale, Math.floor(i / scale)]);
  const actor = all.slice(1),
    target = all.slice(2),
    mark = all.slice(3);
  const step = scale + 2;
  const sites = [
    [0, 0],
    [1, 2],
    [3, 3],
    [4, 5],
    [6, 6],
  ].map(([x, y]) => [shift + (mirror ? 6 - x : x) * step, shift + y * step]);
  const law = {
    actor: JSON.stringify(actor),
    goal: JSON.stringify(target),
    ground: ink,
    highlight: ink + 1,
    w: scale,
    h: scale,
    observed: 2,
    offsets: [step, step * 2],
  };
  const board = (i, restored = false) => ({
    left: 8,
    o: {
      entities: sites.map(([x, y], j) => {
        const mask =
          j === i ? actor : j === 4 ? target : (j === 1 || j === 3) && (restored || j > i) ? mark : all;
        return {
          mask,
          area: mask.length,
          palette_value: j === i + 1 ? ink + 1 : ink,
          bbox: [x, y, x + scale - 1, y + scale - 1],
        };
      }),
    },
  });
  return { board, model: new VisitModel(new Map([['purpose/motion', law]])) };
}
for (const params of [
  [3, 2, 4, false],
  [5, 7, 10, true],
]) {
  test('predict two remote visits and verify local effects after departure ' + params, () => {
    const { board, model } = scene(...params);
    for (let i = 0; i < 4; i++) {
      const { command, trace } = model.propose(board(i));
      assert.equal(trace.distance, 4 - i);
      assert.equal(command.data.x + ',' + command.data.y, trace.to);
      assert(trace.proof.returnPath.includes(trace.goal));
      const r = model.review(board(i + 1), i === 3, trace);
      if (i === 1) assert.equal(r.witness.outcome, 'consumed');
      if (i === 3) assert(r.goalPredicted);
    }
  });
}
test('when the mark returns after departure or the actor is duplicated, abstain', () => {
  const { model, board } = scene(3, 2, 4, true);
  const first = model.propose(board(0));
  model.review(board(1), false, first.trace);
  const next = model.propose(board(1));
  assert.equal(model.review(board(2, true), false, next.trace).witness.outcome, 'restored');
  assert(!model.propose(board(2, true)));
  const alt = scene(3, 2, 4, true),
    b = alt.board(0);
  b.o.entities.push({ ...b.o.entities[0], bbox: [10, 10, 12, 12] });
  assert(!alt.model.propose(b));
});
test('each functional expectation exposes alternatives, evidence and a time horizon', () => {
  for (const s of Object.values(book.scenes))
    assert(s.question && s.requires.length && s.then && s.otherwise && s.horizon >= 1);
});
