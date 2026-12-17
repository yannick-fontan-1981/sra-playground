import assert from 'node:assert/strict';
import { learnResidual } from '../../../../../src/sic/algebra/residual.ts';
import { testResiduals } from './residual-worlds.mjs';
export async function run(probe) {
  probe(
    'J04 M01 M04 V02',
    'Conserve simultaneous position and arrival models, reject later disagreement without changing unrelated forecasts',
    () => {
      const frame = () => Array.from({ length: 6 }, () => Array(8).fill(0));
      const shot = (receipt, anchor, step, hit) => {
        const observed = frame();
        if (hit) observed[1][6] = 2;
        return { scope: 'area', receipt, anchor, step, observed, projected: frame() };
      };
      const facts = [
        shot('a', [1, 3], [0, 1], true),
        shot('b', [3, 3], [0, 1], true),
        shot('c', [2, 4], [0, 1], false),
      ];
      const prior = learnResidual(facts, 512);
      assert.equal(prior.guards.length, 3);
      assert.equal(prior.predict('area', [2, 3], [-1, 0], frame()), undefined);
      assert.equal(prior.predict('other', [2, 3], [0, 1], frame()), undefined);
      const fitted = learnResidual(
        [...facts, shot('d', [2, 3], [-1, 0], false), shot('e', [5, 3], [0, -1], true)],
        512,
      );
      assert.deepEqual(fitted.guards, ['arrival']);
      assert.equal(fitted.predict('area', [4, 3], [0, -1], frame())[1][6], 2);
      assert.deepEqual(fitted.predict('area', [4, 3], [1, 0], frame()), frame());
      assert.equal(learnResidual([...facts, shot('f', [1, 3], [0, 1], false)], 512).status, 'refuted');
      return { before: prior.guards, after: fitted.guards };
    },
    'correctness',
    'simulation',
  );
  const { totals, rows } = await testResiduals(false, []);
  probe(
    'J02 M10 V08 S01',
    'Withdraw a local residual rule after excluding every trajectory visiting the tested site in seven public worlds',
    () => {
      const t = totals.held;
      assert.equal(t.base.distinct, 234);
      assert.equal(t.base.distinct, t.revised.distinct);
      assert.ok(rows.some((r) => r.law !== 'model'));
      return { worlds: rows.length, fitted: rows.filter((r) => r.law === 'model').length, ...t };
    },
    'influence',
    'simulation',
    (t) =>
      t.broken || t.revised.stops < t.base.stops
        ? 'negative'
        : t.fixed && t.revised.stops > t.base.stops
          ? 'positive'
          : 'inconclusive',
  );
}
