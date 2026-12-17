import assert from 'node:assert/strict';
import { discoverBehavior, simulate } from '../../../../../src/sic/algebra/behavior.ts';
import { factorHistories } from '../../../../../src/sic/algebra/factoring.ts';
import { distinguish } from '../../../../../src/sic/algebra/inquiry.ts';
const inputs = ['advance', 'view'];
const effort = { depth: 5, states: 8, experiments: 150, actions: 800, work: 10000 };
export function blackBox() {
  let runs = 0;
  return (word) => {
    let value = 0;
    const outputs = word.map((x) => {
      if (x === 'advance') {
        value = (value + 1) % 4;
        return 'quiet';
      }
      return value === 3 ? 'bright' : 'dark';
    });
    return { outputs, receipt: 'experiment-' + ++runs };
  };
}
export function run(probe) {
  probe(
    'N02 N04 N07 N08 N09 U01 U05 U06 U08 V01 V07 V08 I02 I03 I08 G09 L04 M10',
    'Invent a state variable for an unannounced four-cycle, refine by counterexample and test all six pairs',
    () => {
      const oracle = blackBox();
      const shallow = discoverBehavior(inputs, oracle, { ...effort, depth: 2 });
      assert.equal(shallow.machine.states.length, 1);
      const learned = discoverBehavior(inputs, oracle, effort);
      assert.equal(learned.status, 'consistent');
      const m = learned.machine;
      assert.equal(m.states.length, 4);
      const miss = learned.revisions[0];
      assert.equal(miss.before, 1);
      assert.equal(miss.observed, 'bright');
      assert.equal(miss.predicted, 'dark');
      assert.equal(simulate(shallow.machine, miss.word).outputs.at(-1), miss.predicted);
      const dynamics = {
        inputs,
        key: String,
        step: (s, a) => {
          const t = simulate(m, [a], s);
          return { projection: t.outputs[0], state: t.state };
        },
      };
      const separating = [];
      for (let i = 0; i < 4; i++)
        for (let j = i + 1; j < 4; j++) {
          const test = distinguish(i, j, dynamics, 40);
          assert.equal(test.status, 'contrast');
          const outcomes = [i, j].map((id) => oracle([...m.states[id].history, ...test.path]).outputs.at(-1));
          assert.deepEqual(test.answers, outcomes);
          separating.push(test.path.length);
        }
      const distant = Array.from({ length: 73 }, (_, i) => inputs[Number(i % 3 === 1)]);
      assert.deepEqual(simulate(m, distant).outputs, oracle(distant).outputs);
      assert.equal(simulate(m, ['unavailable']), undefined);
      return { revisions: learned.revisions, separating, suffixes: m.suffixes, actions: learned.actions };
    },
    'autonomy',
    'simulation',
  );
  probe(
    'K02 K09 V02 V07 W06',
    'Reject inconsistent experiments instead of memorising test identities',
    () => {
      const oracle = blackBox();
      assert.equal(discoverBehavior(inputs, oracle, { ...effort, states: 2 }).reason, 'states');
      for (const name of ['actions', 'experiments', 'work']) {
        const limited = discoverBehavior(inputs, oracle, { ...effort, [name]: 1 });
        assert.equal(limited.reason, 'budget');
        assert.equal(limited.machine, undefined);
      }
      const bad = discoverBehavior(
        inputs,
        (word) => {
          const r = oracle(word);
          if (word.length > 1) r.outputs[0] = 'altered';
          return r;
        },
        effort,
      );
      assert.equal(bad.reason, 'contradiction');
      assert.equal(
        discoverBehavior(inputs, (w) => ({ ...oracle(w), outputs: w.map(() => null) }), effort).reason,
        'unknown',
      );
      assert.throws(() => discoverBehavior(inputs, (w) => ({ ...oracle(w), receipt: 'same' }), effort));
      return bad.reason;
    },
    'robustness',
    'simulation',
  );
  probe(
    'I06 N05 N06 V04 V06 V08 O10 D07',
    'Discover selector and local memories with opaque labels; reject cross-talk',
    () => {
      const samples = [];
      function interact(word) {
        const parts = [0, 0];
        let i = 0;
        return word.map((x) => {
          if (x === 'z') {
            i = 1 - i;
            return 'done';
          }
          parts[i]++;
          return String(parts[i] % (i + 2));
        });
      }
      for (let k = 0; k < 64; k++) {
        const word = Array.from({ length: 6 }, (_, i) => ((k >> i) & 1 ? 'z' : 'w'));
        samples.push({ word, outputs: interact(word), receipt: String(k) });
      }
      const result = factorHistories(samples, 4, 4000);
      assert.deepEqual(
        result.models.map((m) => [m.selector, m.parts]),
        [['z', 2]],
      );
      const novel = Array.from('wwzwwzww');
      assert.deepEqual(result.predict(novel).outputs, interact(novel));
      assert.equal(result.predict(Array(10).fill('w')).status, 'unknown');
      const changed = samples.concat({ ...samples[0], receipt: 'new', outputs: Array(6).fill('negative') });
      assert.equal(factorHistories(changed, 4, 4000).models.length, 0);
      assert.equal(factorHistories(samples, 4, 5).status, 'incomplete');
      return result.models;
    },
    'autonomy',
    'simulation',
  );
}
