import assert from 'node:assert/strict';
import {
  ratio as q,
  plus,
  times,
  minus,
  simplifyRatio,
  valueAt,
  certifySum,
  crossing,
  grade,
} from '../../../../../src/sic/algebra/exact.ts';
import { parseFormula, evaluateFormula } from '../../../../../src/sic/algebra/formula.ts';
import { fact } from '../../../../../src/sic/algebra/inference.ts';
import { modelsOf } from '../../../../../src/sic/algebra/finite.ts';
import { discoverBehavior, simulate } from '../../../../../src/sic/algebra/behavior.ts';
import { assessSequence, nextExperiment } from '../../../../../src/sic/algebra/sequence.ts';
const poly = (...p) => p.map((v) => q(BigInt(v)));
const zero = q(0n),
  one = q(1n);
export function run(probe) {
  probe(
    'G05 Z04 Z08 E11',
    'Cancel rational polynomials without filling their holes, certify a telescoping identity and reject two false proofs',
    () => {
      const a = poly(-1, 0, 1),
        b = poly(-1, 1);
      const f = simplifyRatio(a, b);
      assert.deepEqual(f.numerator, poly(1, 1));
      assert.deepEqual(f.denominator, poly(1));
      assert.equal(f.at(one), undefined);
      assert.deepEqual(f.at(q(1n, 3n)), q(4n, 3n));
      assert.throws(() => simplifyRatio(a, poly(0)));
      const empty = simplifyRatio([], b);
      assert.equal(empty.at(one), undefined);
      assert.deepEqual(empty.at(zero), zero);
      const n = 2n ** 93n;
      assert.deepEqual(valueAt(a, q(n)), q(n * n - 1n));
      const proof = certifySum(poly(1, 2), poly(0, 0, 1));
      assert.equal(proof.valid, true);
      assert.equal(proof.residual.length, 0);
      assert.equal(certifySum(poly(1, 2), poly(1, 0, 1)).valid, false);
      assert.equal(certifySum(poly(1, 2), poly(0, 0, 2)).valid, false);
      assert.equal(certifySum(poly(0, 1), [zero, q(-1n, 2n), q(1n, 2n)]).valid, true);
      return {
        lemma: 'F(n+1)-F(n)=2n+1',
        base: String(proof.base[0]),
        residualDegree: proof.residual.length - 1,
      };
    },
  );
  probe(
    'Z07 Z09',
    'Switch dynamics at a rational crossing between integer samples and distinguish grades from probability',
    () => {
      const duration = one,
        t = crossing(q(3n), q(-7n), zero, duration);
      assert.deepEqual(t, q(3n, 7n));
      const stop = plus(zero, times(q(2n), minus(duration, t)));
      assert.deepEqual(stop, q(8n, 7n));
      assert.equal(crossing(q(3n), q(7n), zero, duration), undefined);
      assert.equal(crossing(q(2n), zero, one, duration), undefined);
      assert.deepEqual(crossing(zero, one, one, duration), one);
      assert.equal(crossing(zero, one, one, q(1n, 2n)), undefined);
      const tall = grade(q(3n), one, q(4n)),
        near = grade(q(2n), zero, q(3n));
      assert.deepEqual(tall, q(2n, 3n));
      assert.deepEqual(near, tall);
      assert.ok(plus(near, tall)[0] > plus(near, tall)[1]);
      return {
        time: t.join('/'),
        final: stop.join('/'),
        independentGrades: [tall, near].map((r) => r.join('/')),
      };
    },
  );
  probe(
    'Z01 Z02',
    'Compose a controlled French request, retain ambiguity and execute the parse tree on contradictory evidence',
    () => {
      const lex = {
        predicates: new Map([
          ['atteindre', 'at'],
          ['fermer', 'shut'],
        ]),
        references: new Map([
          ['but', [2]],
          ['issue', [4, 6]],
          ['pont', [8]],
        ]),
        previous: 4,
      };
      const parse = (text) => parseFormula(text, lex);
      const facts = [
        fact('at', { item: 2 }, 'a'),
        fact('shut', { item: 4 }, 'b', true),
        fact('at', { item: 8 }, 'c', true),
      ];
      const p = parse('atteindre but ou atteindre pont et fermer précédent');
      assert.equal(evaluateFormula(p.tree, facts), 'supported');
      const grouped = parse('(atteindre but ou atteindre pont) et fermer précédent');
      assert.equal(evaluateFormula(grouped.tree, facts), 'refuted');
      assert.equal(evaluateFormula(grouped.tree, [...facts, fact('shut', { item: 4 }, 'd')]), 'both');
      assert.equal(evaluateFormula(parse('non fermer précédent').tree, []), 'unknown');
      assert.deepEqual(parse('fermer issue').query.candidates, [4, 6]);
      assert.equal(parse('(fermer issue').status, 'invalid');
      assert.equal(parse('atteindre but fermer pont').status, 'invalid');
      return p.tree;
    },
  );
  probe(
    'Z03 I08',
    'Infer a finite acceptor for an unknown suffix language and check unseen words of length eight',
    () => {
      let i = 0;
      const teacher = (w) => ({
        receipt: String(++i),
        outputs: w.map((a, j) =>
          w
            .slice(0, j + 1)
            .join('')
            .endsWith('aba')
            ? 'yes'
            : 'no',
        ),
      });
      const { machine } = discoverBehavior(
        ['a', 'b'],
        (w) => {
          assert.ok(w.length < 8);
          return teacher(w);
        },
        {
          states: 12,
          depth: 5,
          experiments: 300,
          actions: 3500,
          work: 20000,
        },
      );
      assert.ok(machine);
      const asked = i;
      for (let n = 0; n < 256; n++) {
        const w = Array.from({ length: 8 }, (_, k) => ((n >> k) & 1 ? 'a' : 'b'));
        assert.deepEqual(simulate(machine, w).outputs, teacher(w).outputs);
      }
      return { states: machine.states.length, asked, checked: 256 };
    },
  );
  probe(
    'Z05 Z06 G04 Q04',
    'Quantify over every unary predicate on four elements and enforce conservation of individual tokens',
    () => {
      const indices = [0, 1, 2, 3],
        bit = [false, true];
      const predicates = modelsOf(Object.fromEntries(indices.map((i) => [i, bit])), [], 80);
      // Finite induction: a successor-closed property containing 0 covers the chain.
      assert.equal(predicates.models.length, 16);
      const closed = (p) => p[0] && [0, 1, 2].every((i) => !p[i] || p[i + 1]);
      assert.ok(predicates.models.every((p) => !closed(p) || indices.every((i) => p[i])));
      assert.ok(predicates.models.some((p) => p[0] && !p[3]));
      const allocate = (tokens) =>
        modelsOf(
          { left: tokens, right: tokens },
          [{ id: 'separation', scope: ['left', 'right'], accepts: (x) => x.left !== x.right }],
          32,
        );
      assert.equal(allocate(['ticket1']).models.length, 0);
      assert.equal(allocate(['ticket1', 'ticket2']).models.length, 2);
      return { properties: 16, separate: 2 };
    },
  );
  probe(
    'Z10 I05 J01 J06 R02 S01',
    'Learn from terminal rewards with no intermediate signal and isolate the distant preparation',
    () => {
      let i = 0;
      const actions = ['press', 'wait', 'take'];
      const trial = (w) => {
        let timer = 0;
        return {
          receipt: 'run' + i++,
          outputs: w.map((action) => {
            const reward = action === 'take' && timer === 1;
            timer = action === 'press' ? 3 : Math.max(0, timer - 1);
            return reward ? 'plus' : 'zero';
          }),
        };
      };
      const { machine } = discoverBehavior(actions, trial, {
        depth: 5,
        states: 10,
        experiments: 800,
        actions: 5000,
        work: 40000,
      });
      const start = { word: [], outputs: [] };
      const q = {
        inputs: actions,
        goal: { criteria: ['reward'], source: 'episode', rule: 'C21' },
        models: new Map([['model', (w) => simulate(machine, w).outputs]]),
        start,
        safe: () => true,
        measure: (s) => ({ reward: s.outputs.at(-1) === 'plus' }),
      };
      for (let h = 4; h > 0; h--) {
        const p = nextExperiment(q, h, 700);
        start.word.push(p.choice.input);
        start.outputs = trial(start.word).outputs;
      }
      assert.deepEqual(start.outputs, ['zero', 'zero', 'zero', 'plus']);
      const scores = assessSequence({ ...q, start: { word: [], outputs: [] } }, start.word, 4);
      assert.ok(scores[0].score > 0);
      return { word: start.word, credit: scores[0].score };
    },
    'correctness',
    'simulation',
  );
}
