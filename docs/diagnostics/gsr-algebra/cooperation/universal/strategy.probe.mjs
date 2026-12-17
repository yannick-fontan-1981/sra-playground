import assert from 'node:assert/strict';
import { condition, scorePredictions } from '../../../../../src/sic/algebra/risk.ts';
import { methodEffects } from '../../../../../src/sic/algebra/method-effect.ts';

export function run(probe) {
  probe(
    'K05 K06 K07 W07 R09',
    'Keep a noisy suspect, condition independent observations once and bound the risk over multiple priors',
    () => {
      const priors = [
        [0.2, 0.8],
        [0.5, 0.5],
      ];
      const e = { group: 'same-image', likelihood: [0.8, 0.2] };
      const p = condition(priors, [e, e]);
      assert.equal(p.groups, 1);
      assert.deepEqual(p.live[0], [0.5, 0.5]);
      assert.ok(Math.abs(p.live[1][0] - 0.8) < 1e-12);
      const gamble = p.risk([0, 1]),
        safe = p.risk([0.4, 0.4]);
      assert.ok(safe.worst < gamble.worst && gamble.best < safe.best);
      assert.equal(condition(priors, [e, { ...e, likelihood: [0.2, 0.8] }]).status, 'conflict');
      assert.equal(condition(priors, [{ ...e, likelihood: [0, 0] }]).status, 'outside');
      const revised = condition(priors, [e, { group: 'new-image', likelihood: [0.2, 0.8] }]);
      assert.ok(Math.abs(revised.live[1][0] - 0.5) < 1e-12);
      return { gamble, safe };
    },
    'robustness',
  );
  probe(
    'W04 W08 AB03 AB04 AB08 AB10',
    'Select by paired evidence on different sources and score the frozen announced frequencies',
    () => {
      const observations = [0, 1, 2, 3].map((i) => ({
        receipt: 'seen' + i,
        prefix: 'pair' + i,
        group: 'donor' + i,
        role: 'forecast',
        facts: { context: 'clear' },
        limit: 2,
        version: 'prior',
        attempts: [
          { method: 'persist', expanded: 1, length: null },
          { method: 'move', expanded: 1, length: 1 },
        ],
      }));
      const ask = (version) =>
        methodEffects(
          observations,
          version,
        )({
          role: 'forecast',
          when: { context: 'clear' },
          limit: 2,
          budget: 4,
          baseline: 'persist',
          alternative: 'move',
        });
      assert.equal(ask('prior').method, 'move');
      assert.equal(ask('changed').status, 'abstain');
      const outcomes = [true, true, true, false];
      const score = (probability) => scorePredictions(outcomes.map((success) => ({ success, probability })));
      assert.equal(score(0.75).brier, 0.1875);
      assert.ok(score(0.75).brier < score(1).brier);
      assert.equal(score(1.2), undefined);
      return score(0.75);
    },
    'correctness',
  );
}
