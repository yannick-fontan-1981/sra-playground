import assert from 'node:assert/strict';
import { blackBox } from './behavior.probe.mjs';
import { discoverBehavior, simulate } from '../../../../../src/sic/algebra/behavior.ts';
import { nextExperiment, assessSequence } from '../../../../../src/sic/algebra/sequence.ts';
import { jointObjective } from '../../../../../src/sic/algebra/causal-contribution.ts';

const task = {
  goal: jointObjective('panel', ['lit', 'intact']),
  start: { word: [], outputs: [] },
  inputs: ['advance', 'view'],
  measure: ({ outputs }) => ({ lit: outputs.at(-1) === 'bright', intact: !outputs.includes('broken') }),
  safe: ({ outputs }) => !outputs.includes('broken'),
};
export function run(probe) {
  probe(
    'P02 P04 P08 R02 R04 R09 S01 S02 S03 S08 K03 K04',
    'Plan under two hidden phases, branch on the first receipt and refuse a destructive shortcut',
    () => {
      const models = new Map(
        [0, 1].map((n) => [
          'phase' + n,
          (word) => {
            let x = n;
            return word.map((i) =>
              i === 'skip'
                ? 'broken'
                : i === 'advance'
                  ? (x++, 'quiet')
                  : x === 1
                    ? 'bright'
                    : x > 1
                      ? 'broken'
                      : 'dark',
            );
          },
        ]),
      );
      const q = { ...task, inputs: ['advance', 'skip', 'view'], models };
      const one = nextExperiment(q, 3, 200);
      assert.equal(one.choice.input, 'view');
      assert.equal(one.choice.worst, 3);
      assert.deepEqual(
        one.choice.branches.map((b) => [b.value, b.next]),
        [
          ['dark', 'advance'],
          ['bright', null],
        ],
      );
      assert.equal(nextExperiment(q, 2, 200).status, 'no-plan');
      assert.equal(nextExperiment(q, 3, 1).status, 'incomplete');
      const results = [];
      for (const predict of models.values()) {
        const start = { word: [], outputs: [] };
        for (let i = 0; i < 3; i++) {
          const step = nextExperiment({ ...q, start }, 3 - i, 200);
          if (step.status === 'achieved') break;
          start.word.push(step.choice.input);
          start.outputs = predict(start.word);
          assert.ok(step.choice.branches.some((b) => b.value === start.outputs.at(-1)));
        }
        assert.equal(start.outputs.at(-1), 'bright');
        results.push(start);
      }
      const limited = { ...q, start: { word: ['view'], outputs: ['other'] } };
      assert.equal(nextExperiment(limited, 2, 80).status, 'refuted');
      assert.equal(
        nextExperiment({ ...limited, models: new Map([...models, ['new', () => undefined]]) }, 2, 80).status,
        'unknown',
      );
      return results;
    },
    'correctness',
    'simulation',
  );
  probe(
    'J01 J06 J07 T07 R02 S01 S02 P02 P04',
    'Re-plan with a learned four-cycle and score each command relative to a fixed continuation',
    () => {
      const world = blackBox();
      const { machine } = discoverBehavior(task.inputs, world, {
        states: 8,
        depth: 5,
        experiments: 150,
        actions: 800,
        work: 10000,
      });
      const q = { ...task, models: new Map([['learned', (word) => simulate(machine, word)?.outputs]]) };
      const start = { word: [], outputs: [] };
      for (let n = 4; n > 0; n--) {
        const { choice } = nextExperiment({ ...q, start }, n, 512);
        start.word.push(choice.input);
        start.outputs = world(start.word).outputs;
        assert.equal(start.outputs.at(-1), choice.branches[0].value);
      }
      assert.equal(start.outputs.at(-1), 'bright');
      const route = ['view', ...start.word];
      const scores = assessSequence(q, route, 5);
      const singles = scores.filter((t) => t.omit.length === 1 && !t.replacement).map((t) => t.score);
      assert.deepEqual(singles, [-1, 5, 5, 5, 5]);
      assert.equal(scores.find((t) => t.omit[0] === 1 && t.replacement === 'view').score, 6);
      assert.equal(scores.find((t) => t.omit.join() === '1,2').interaction, 6);
      assert.equal(scores.find((t) => t.omit.join() === '0,2').interaction, 0);
      assert.equal(assessSequence(q, route, 4), undefined);
      return { route, singles };
    },
    'correctness',
    'simulation',
  );
  probe(
    'J07 T07 P04 K02 S02',
    'Two redundant preparations, one public outcome and a missing counterfactual',
    () => {
      const f = (word) =>
        word.map((a, i) => (a === 'view' && word.slice(0, i).includes('advance') ? 'bright' : 'quiet'));
      const word = ['advance', 'advance', 'view'];
      const rows = assessSequence({ ...task, models: new Map([['f', f]]) }, word, 3);
      assert.equal(rows[0].score, -1);
      assert.equal(rows.find((t) => t.omit.join() === '0,1').interaction, -4);
      const missing = assessSequence(
        {
          ...task,
          models: new Map([
            ['f', f],
            ['g', (w) => (w.length === 2 ? undefined : f(w))],
          ]),
        },
        word,
        3,
      );
      assert.equal(missing[0].score, null);
      assert.equal(missing.find((t) => t.omit.join() === '0,1').interaction, null);
      return { repeated: rows[0].score, interaction: -4 };
    },
    'robustness',
    'simulation',
  );
}
