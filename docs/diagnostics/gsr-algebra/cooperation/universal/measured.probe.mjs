// Recompute on public games. Count an effect as inconclusive on a tie.
// Never award an extra success for abstaining on a possible error.
import assert from 'node:assert/strict';
import { study } from './motion-worlds.mjs';
import { evaluate } from './plan-worlds.mjs';
import { codes } from './learn-worlds.mjs';

const compare = ({ before, after }) =>
  after > before ? 'positive' : after < before ? 'negative' : 'inconclusive';
export async function run(probe) {
  const data = await study();
  const subset = data.filter((t) => t.batch === 'reserved');
  const count = (rows, k, m = 'exact') => rows.reduce((sum, t) => sum + t.methods[k][m], 0);
  const change = (rows, a, b) => ({
    before: count(rows, a),
    after: count(rows, b),
    errorsBefore: count(rows, a, 'wrong'),
    errorsAfter: count(rows, b, 'wrong'),
  });
  probe(
    'O01 O02 O03 AA02 AA03 AA04',
    'Held family excluded before fitting, including all inputs of seven additional games',
    () => {
      assert.equal(subset.length, 7);
      assert.ok(subset.every((t) => t.donors === 6));
      assert.ok(count(subset, 'donors', 'motion') > 0);
      return {
        motion: count(subset, 'donors', 'motion'),
        exact: count(subset, 'donors'),
        wrong: count(subset, 'donors', 'wrong'),
      };
    },
    'transfer',
    'control',
  );
  probe(
    'O02 AA04',
    'Withhold the external library while keeping earlier within-game calibration traces',
    () => change(subset, 'prefixes', 'donors'),
    'influence',
    'control',
    compare,
  );
  probe(
    'W08 AB04',
    'Replace the prior of rest with a method learned by paired comparison on other families',
    () => change(subset, 'rest', 'strategy'),
    'influence',
    'control',
    compare,
  );
  probe(
    'O06 W08',
    'Compare successes with the fixed obstacle rule, including the same occlusion memory',
    () => change(subset, 'fixed', 'strategy'),
    'influence',
    'control',
    compare,
  );
  probe(
    'C02 C08 N02 V03',
    'Keep the same slide and collision policy, remove only the history under the footprint',
    () => change(data, 'plain', 'fixed'),
    'influence',
    'control',
    compare,
  );
  probe(
    'V02 V03 V05',
    'Replay all earlier readings after a failure of the uniform-field model',
    () => {
      const reviews = data.flatMap((r) => r.reviews);
      assert.ok(
        reviews.length >= 2 &&
          reviews.every((t) => t.previous === 'uniform' && t.replacement === 'layer' && t.replayed >= 2),
      );
      return reviews;
    },
    'autonomy',
    'control',
  );
  probe(
    'C08 N02 V03',
    'Fit the position and time offset in one vocabulary, apply it across palettes and held families',
    () => {
      for (const r of data) assert.deepEqual(r.selector, [{ lag: 1, along: 0, across: 0 }]);
      assert.ok(count(data, 'induced') >= count(data, 'donors'));
      return change(data, 'donors', 'induced');
    },
    'transfer',
    'control',
  );
  probe(
    'W04 AB07',
    'Score announced probabilities against later returns including stationary images',
    () => {
      const values = subset.flatMap((t) => (t.calibration ? [t.calibration] : []));
      assert.ok(values.length && values.every((t) => t.brier >= 0 && t.brier <= 1));
      const weighted = (key) =>
        values.reduce((n, t) => n + t[key] * t.count, 0) / values.reduce((n, t) => n + t.count, 0);
      return { mean: weighted('mean'), rate: weighted('frequency'), brier: weighted('brier') };
    },
    'correctness',
    'control',
  );
  const plans = Object.keys(codes).map((k) => evaluate(k));
  const total = (strategy, key) => plans.reduce((n, t) => n + t.rows[strategy][key], 0);
  probe(
    'I02 I08 N07 S01 S03',
    'Compare ignoring history to learned states on the same three-output requests',
    () => ({
      before: total('flat', 'success'),
      after: total('available', 'success'),
      errors: total('available', 'wrong'),
    }),
    'influence',
    'control',
    compare,
  );
  probe(
    'V06 V08',
    'Remove the option to use factored histories when model discovery hits its cap',
    () => ({
      before: total('machine', 'success'),
      after: total('available', 'success'),
      errors: total('available', 'wrong'),
    }),
    'influence',
    'control',
    compare,
  );
}
