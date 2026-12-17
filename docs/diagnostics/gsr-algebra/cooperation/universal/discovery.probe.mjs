import assert from 'node:assert/strict';
import { fact, infer, truth } from '../../../../../src/sic/algebra/inference.ts';
import { learnReachability, inferObjectives } from '../../../../../src/sic/algebra/induction.ts';
import { relations, inventRelation, agrees } from '../../../../../src/sic/algebra/relational-concept.ts';
import { learnPoints, applyPoints } from '../../../../../src/sic/algebra/point-procedures.ts';
import { learnApplicability, applyApplicability } from '../../../../../src/sic/algebra/applicability.ts';
import { learnExceptions, selectProcedure } from '../../../../../src/sic/algebra/exceptions.ts';
import { abstractEpisode, relationalMemory } from '../../../../../src/sic/algebra/analogy.ts';
import { jointObjective } from '../../../../../src/sic/algebra/causal-contribution.ts';
import { repeatTest } from '../../../../../src/sic/algebra/risk.ts';
import { usefulExperiment } from '../../../../../src/sic/inner-voice-information.ts';
import { diagnoseConstraints } from '../../../../../src/sic/algebra/finite.ts';
export function run(probe) {
  probe(
    'M07 L07 N03',
    'Select a recursive relation over a decoy, generalize to a longer chain and remove the need for recursion',
    () => {
      const pair = (from, to) => ({ from, to }),
        link = (from, to) => fact('path', pair(from, to), 'edge/' + from);
      const network = {
        facts: [link('a', 'b'), link('b', 'c'), fact('wire', pair('b', 'a'), 'wrong')],
        labels: [
          { pair: pair('a', 'b'), positive: true },
          { pair: pair('a', 'c'), positive: true },
          { pair: pair('b', 'a'), positive: false },
        ],
      };
      const r = learnReachability([network], 'access', 3000);
      assert.equal(r.programs.length, 1);
      const run = infer([link(1, 2), link(2, 3), link(3, 4), link(4, 5)], r.programs[0], 500);
      assert.equal(truth(run.value, 'access', pair(1, 5)), 'supported');
      assert.equal(truth(run.value, 'access', pair(5, 1)), 'unknown');
      const simple = learnReachability(
        [{ ...network, labels: [network.labels[0], network.labels[2]] }],
        'access',
        500,
      );
      assert.equal(simple.programs[0].length, 1);
      assert.equal(learnReachability([network], 'access', 1).status, 'incomplete');
      return r.programs[0].map((r) => r.id);
    },
    'autonomy',
    'simulation',
  );
  probe(
    'M06 M09 O01 O03',
    'Abstract two names into one shared role and transfer a single witnessed change with its premise',
    () => {
      const demo = (s, x, t) => ({
        basis: 'observed',
        group: s,
        receipt: s,
        premises: [fact('touch', { finger: x, object: t }, s), fact('open', { object: t }, s)],
        result: fact('release', { key: t }, s),
      });
      const a = demo('proof', 'hand', 'panel'),
        b = demo('witness', 31, 66);
      assert.deepEqual(abstractEpisode(a).body, abstractEpisode(b).body);
      const predict = relationalMemory([a]);
      const proposed = predict(b.premises, 'release', 16);
      assert.equal(proposed.predictions[0].values.key, 66);
      assert.equal(proposed.predictions[0].status, 'hypothesis');
      assert.equal(
        predict([b.premises[0], fact('open', { object: 99 }, 'd')], 'release', 16).predictions.length,
        0,
      );
      return proposed.predictions[0].supporting;
    },
    'transfer',
    'simulation',
  );
  probe(
    'N01 N03 M01 M06',
    'Learn a relation of two parts, change every label and reuse it for two consequences',
    () => {
      const parts = { rim: [0], seal: [1], ink: [2] };
      const data = Array.from({ length: 8 }, (_, i) => ({
        source: 'case' + i,
        facts: relations(
          [1, 2, 3].map((n, j) => (i & (1 << j) ? n : 0)),
          [1, 2, 3],
          parts,
        ),
        outcome: (i & 3) === 3,
      }));
      const model = inventRelation(data);
      assert.deepEqual(
        model.map((t) => t.keys),
        [['rim.all', 'seal.all']],
      );
      const observe = (sample, expected) => ({
        facts: relations(sample, ['left', 'up', 'ink'], parts),
        outcome: expected,
      });
      assert.ok(agrees(model, observe(['left', 'up', 'x'], true)));
      assert.ok(agrees(model, observe(['left', 'down', 'ink'], false)));
      const variables = model[0].keys.map((name) => ({
        predicate: name,
        pattern: { item: { variable: 'x' } },
      }));
      const concept = { predicate: 'fits', pattern: { item: { variable: 'x' } } };
      const rules = [
        { id: 'definition', when: variables, then: concept },
        ...['use', 'store'].map((predicate) => ({
          id: predicate,
          when: [concept],
          then: { ...concept, predicate },
        })),
      ];
      const observed = Object.entries(observe(['left', 'up', 'x'], true).facts)
        .filter(([, v]) => v)
        .map(([k]) => fact(k, { item: 'kit' }, 'view'));
      const result = infer(observed, rules, 100);
      for (const k of ['use', 'store']) assert.equal(truth(result.value, k, { item: 'kit' }), 'supported');
      return model[0].keys;
    },
    'transfer',
    'simulation',
  );
  probe(
    'U02 U03 M05 U04',
    'Induce the arguments, refuse missing information and separate a stable exception from one noisy failure',
    () => {
      const model = learnPoints(
        [
          [
            [1, 2],
            [5, 7],
            [3, 1],
          ],
          [
            [3, 4],
            [9, 1],
            [4, 3],
          ],
          [
            [8, 2],
            [3, 4],
            [5, 6],
          ],
        ].map((inputs, i) => ({
          source: 'e' + i,
          inputs,
          output: inputs[0].map((v, k) => v + inputs[1][k] - inputs[2][k]),
        })),
        1000,
      );
      assert.deepEqual(
        applyPoints(model, [
          [13, 5],
          [30, 2],
          [19, 3],
        ]),
        [24, 4],
      );
      const lessons = [1, 2, 3].map((i) => ({
        source: 's' + i,
        outcome: i,
        options: [
          { source: 'a', facts: { near: true }, values: { use: i } },
          { source: 'b', facts: { near: false }, values: { use: i + 1 } },
        ],
      }));
      const fit = learnApplicability(lessons, { tests: 2, candidates: 100, penalty: 4 });
      assert.equal(applyApplicability(fit, [{ source: 'a', facts: {}, values: { use: 6 } }]), undefined);
      assert.equal(
        applyApplicability(fit, [{ source: 'a', facts: { near: true }, values: { use: 6 } }]).value,
        6,
      );
      const examples = [true, true, false, false].map((condition, i) => ({
        source: String(i),
        facts: { condition },
        primary: 'walk',
        values: { alternate: 'jump' },
        outcome: condition ? 'jump' : 'walk',
      }));
      const choice = (rows) =>
        selectProcedure(learnExceptions(rows, { tests: 2, candidates: 200, rounds: 2 }), {
          source: 'new',
          facts: { condition: true },
          primary: 'walk',
          values: { alternate: 'jump' },
        });
      assert.equal(choice(examples.slice(1)).value, 'walk');
      assert.equal(choice(examples).value, 'jump');
      return { rule: model.operations, method: choice(examples).procedures };
    },
    'autonomy',
    'simulation',
  );
  probe(
    'P01 P02 P05 P06 P09 M02',
    'Infer the winning conjunction after swapping two assignments, reject a proxy and diagnose a near miss',
    () => {
      const goal = jointObjective('trial', ['correct', 'occupied']);
      assert.equal(goal.rule, 'C14');
      assert.ok(goal.probe.length && goal.forecasts.length);
      const rows = [
        [true, true, true, true],
        [false, true, true, false],
        [true, false, true, false],
        [true, true, false, true],
      ].map(([correct, occupied, full, credit], i) => ({
        source: 't' + i,
        features: { correct, occupied, full },
        credit,
      }));
      const first = inferObjectives([rows[0], rows[2]], 400);
      assert.deepEqual(first.goals, [['occupied']]);
      const revised = inferObjectives(rows, 1000);
      assert.deepEqual(revised.goals, [['correct', 'occupied']]);
      assert.deepEqual(revised.deficits(rows[1].features), [{ missing: ['correct'], unread: [] }]);
      assert.deepEqual(revised.deficits({ correct: true }), [{ missing: [], unread: ['occupied'] }]);
      assert.equal(inferObjectives(rows, 1).status, 'incomplete');
      const unknown = inferObjectives(
        [...rows, { source: 'partial', features: { full: true }, credit: null }],
        1000,
      );
      assert.deepEqual(unknown.goals, revised.goals);
      return { first: first.goals, revised: revised.goals };
    },
    'autonomy',
    'simulation',
  );
  probe('L03 L05 L06 Q09', 'Find the single shared faulty assumption behind three observed anomalies', () => {
    const d = { shared: [false, true], left: [false, true], right: [false, true], middle: [false, true] };
    const alarms = ['left', 'right', 'middle'].map((k) => ({
      id: 'alarm/' + k,
      scope: ['shared', k],
      accepts: (s) => s.shared || s[k],
    }));
    const defaults = Object.keys(d).map((k) => ({ id: k, scope: [k], accepts: (s) => !s[k] }));
    const result = diagnoseConstraints(
      d,
      [...alarms, ...defaults],
      400,
      Object.fromEntries(alarms.map((a) => [a.id, 8])),
    );
    assert.deepEqual(result.repair.removed, ['shared']);
    assert.equal(result.repair.model.shared, true);
    return result.repair;
  });
  probe(
    'T02 T05 K08 W02',
    'Change the point of view only when the revealed colour distinguishes two worlds with time to return',
    () => {
      const images = [
        ['wall', 'red'],
        ['wall', 'blue'],
      ];
      const ask = (x, budget) =>
        usefulExperiment('scene', 'view', budget, [
          {
            id: 'look',
            cost: 2 * x + 1 + 2,
            feasible: true,
            forecasts: images.map((row, i) => ({ model: String(i), effect: row[x] })),
          },
        ]);
      assert.equal(ask(0, 7), 'no-use');
      assert.equal(ask(1, 4), 'no-use');
      assert.equal(ask(1, 5).cost, 5);
      return 5;
    },
  );
  probe(
    'T08 K05 W07',
    'Bound a sequential false alarm on all 4096 fair binary histories, accounting for optional stopping',
    () => {
      let rejected = 0;
      for (let i = 0; i < 4096; i++) {
        const rows = Array.from({ length: 12 }, (_, j) => ({ group: String(j), hit: !!(i & (1 << j)) }));
        const result = repeatTest(rows, 0.5, 0.8, 0.05);
        if (result.status === 'reject-null') rejected++;
      }
      assert.ok(rejected > 0 && rejected / 4096 <= 0.05);
      assert.equal(
        repeatTest(Array(25).fill({ group: 'single', hit: true }), 0.5, 0.8, 0.05).status,
        'undecided',
      );
      return { rejected, denominator: 4096 };
    },
    'robustness',
    'simulation',
  );
}
