import assert from 'node:assert/strict';
import { updateViews, believes, strategies } from '../../../../../src/sic/algebra/perspective.ts';
import { modelsOf, diagnoseConstraints } from '../../../../../src/sic/algebra/finite.ts';
import { jointAssignments } from '../../../../../src/sic/inner-voice-joint-assignments.ts';
import { backwardPlan } from '../../../../../src/sic/algebra/regression.ts';
import { minimumAssignment } from '../../../../../src/sic/minimum-assignment.ts';
const rule = (id, scope, accepts) => ({ id, scope, accepts });
export function run(probe) {
  probe(
    'Y03 Y04 K01 K04 P08',
    'Update independent information, predict a false belief, then make a public announcement',
    () => {
      const prior = {
        actual: 'there',
        worlds: [{ id: 'there', state: 'box', possible: { one: ['there'], two: ['there'] } }],
      };
      const move = {
        id: 'move',
        enabled: () => true,
        apply: () => 'shelf',
        possible: { one: ['move'], two: ['skip'] },
      };
      const skip = {
        id: 'skip',
        enabled: () => true,
        apply: (x) => x,
        possible: { one: ['skip'], two: ['skip'] },
      };
      const privateView = updateViews(prior, [move, skip], 'move', 16);
      const onShelf = (s) => s === 'shelf';
      assert.equal(believes(privateView, 'one', onShelf), true);
      assert.equal(
        believes(privateView, 'two', (s) => s === 'box'),
        true,
      );
      const publicView = updateViews(
        prior,
        [{ ...move, possible: { one: ['move'], two: ['move'] } }],
        'move',
        8,
      );
      assert.equal(believes(publicView, 'two', onShelf), true);
      const unsure = updateViews(
        prior,
        [{ ...move, possible: { one: ['move'], two: ['skip', 'move'] } }, skip],
        'move',
        16,
      );
      assert.equal(believes(unsure, 'two', onShelf), false);
      const tell = { ...skip, id: 'news', enabled: onShelf, possible: { one: ['news'], two: ['news'] } };
      assert.equal(believes(updateViews(unsure, [tell], 'news', 50), 'two', onShelf), true);
      assert.equal(believes(updateViews(privateView, [tell], 'news', 50), 'two', onShelf), undefined);
      assert.equal(updateViews(prior, [tell], 'news', 8).status, 'impossible');
      assert.equal(updateViews(prior, [move, skip], 'move', 2).status, 'incomplete');
      return { informed: 'shelf', uninformed: 'box', announcement: 'shelf' };
    },
  );
  probe(
    'Y01 Y02 R01 R03 P03',
    'Recover candidate intentions from the cost of a prefix and its remaining subgoals',
    () => {
      const ops = [
        { id: 'helper', needs: ['start'], adds: ['bridge'] },
        { id: 'traveller', needs: ['start', 'bridge'], adds: ['exit'] },
        { id: 'visit', needs: ['start'], adds: ['garden'] },
      ];
      const route = (facts, goal) => backwardPlan(facts, [goal], ops, 16).chain;
      const candidates = ['exit', 'garden'].filter(
        (g) => 1 + route(['start', 'bridge'], g).length === route(['start'], g).length,
      );
      assert.deepEqual(candidates, ['exit']);
      assert.deepEqual(
        route(['start'], 'exit').map((a) => a.operator.id),
        ['helper', 'traveller'],
      );
      const alternatives = [...ops, { id: 'wait', needs: ['bridge'], adds: ['garden'] }];
      assert.equal(backwardPlan(['start', 'bridge'], ['garden'], alternatives, 16).chain.length, 1);
      return candidates;
    },
    'correctness',
    'simulation',
  );
  probe(
    'Y05 Y07',
    'Separate a guaranteed choice from a pure equilibrium and expose the missing mixed solution',
    () => {
      const game = strategies([
        [
          [6, 2],
          [-1, 1],
        ],
        [
          [2, 0],
          [2, 3],
        ],
      ]);
      assert.deepEqual(game.maximin, [1]);
      assert.equal(game.security, 2);
      assert.deepEqual(game.equilibria, [
        [0, 0],
        [1, 1],
      ]);
      const noPure = strategies([
        [
          [1, -1],
          [-1, 1],
        ],
        [
          [-1, 1],
          [1, -1],
        ],
      ]);
      assert.deepEqual(noPure.equilibria, []);
      return game;
    },
  );
  probe(
    'Y06 R09 Z11',
    'Synthesize a one-bit communication protocol that works under every private observation',
    () => {
      const bit = [0, 1];
      // One party sees x, one sees y. The latter must announce x XOR y.
      const ask = (alphabet) =>
        jointAssignments(
          [alphabet, alphabet, bit, bit, bit, bit],
          [bit, bit],
          [{ id: 'parity', holds: (a) => a[2 + 2 * a[a[6]] + a[7]] === (a[6] ^ a[7]) }],
          10000,
        );
      const guaranteed = (r) => r.possible.filter((t) => !t.counter);
      const protocols = guaranteed(ask(bit));
      assert.equal(protocols.length, 2);
      assert.equal(guaranteed(ask([0])).length, 0);
      return protocols.map((p) => p.values);
    },
    'correctness',
    'simulation',
  );
  probe(
    'Y08 Z12 P07 Q03 Q04 Q07',
    'Apply permission and deadline before optimizing a graded preference',
    () => {
      const domains = { move: ['open', 'wait', 'ask'], allowed: [true, false], duration: [1, 2, 3] };
      const rules = [
        rule('policy', ['move', 'allowed'], (s) => s.allowed === (s.move !== 'open')),
        rule('mandate', ['allowed'], (s) => s.allowed),
        rule('duration', ['move', 'duration'], (s) => s.duration === { open: 1, wait: 3, ask: 2 }[s.move]),
        rule('deadline', ['duration'], (s) => s.duration < 3),
      ];
      const all = modelsOf(
        domains,
        rules.filter((r) => r.id !== 'mandate'),
        200,
      );
      const result = modelsOf(domains, rules, 200);
      assert.equal(all.models.length, 2);
      const fastest = all.models.sort((a, b) => a.duration - b.duration)[0];
      assert.equal(fastest.move, 'open');
      assert.equal(fastest.allowed, false);
      assert.deepEqual(result.models, [{ move: 'ask', allowed: true, duration: 2 }]);
      assert.ok(result.reductions.length > 0 && result.branches === 0);
      return result.models;
    },
  );
  probe(
    'Q02 Q05 Q08 Q09 G10 Z11',
    'Disprove an assignment by capacity, minimize the relaxation, then solve the full matching',
    () => {
      const sites = [1, 2, 3];
      const a = { x: sites, y: sites, z: sites };
      const allDifferent = rule('distinct', ['x', 'y', 'z'], (s) => new Set(Object.values(s)).size === 3);
      const bans = Object.keys(a).map((k) => rule(k, [k], (s) => s[k] !== 3));
      const rules = [allDifferent, ...bans, rule('redundant', ['x'], (s) => s.x >= 1)];
      assert.equal(modelsOf(a, rules, 1000).models.length, 0);
      const d = diagnoseConstraints(a, rules, 900, { distinct: 9, x: 3, y: 2 });
      assert.deepEqual(d.core.sort(), ['distinct', 'x', 'y', 'z']);
      assert.deepEqual(d.repair.removed, ['z']);
      for (const id of d.core)
        assert.equal(
          diagnoseConstraints(
            a,
            rules.filter((r) => r.id !== id),
            500,
          ).status,
          'satisfied',
        );
      const feasible = modelsOf(a, [allDifferent], 1000);
      assert.equal(feasible.models.length, 6);
      const costs = [
        [1, 2, 9],
        [1, 8, 7],
        [6, 4, 2],
      ].map((row) => new Map(row.map((v, i) => [i + 1, v])));
      const score = minimumAssignment(sites, costs);
      assert.equal(score, 5);
      assert.equal(
        score,
        Math.min(
          ...feasible.models.map(({ x, y, z }) => costs[0].get(x) + costs[1].get(y) + costs[2].get(z)),
        ),
      );
      assert.equal(modelsOf(a, rules, 3).status, 'incomplete');
      assert.equal(diagnoseConstraints(a, rules, 200).status, 'incomplete');
      return { core: d.core, repaired: d.repair, score };
    },
  );
  probe(
    'Q06 Z11 G10',
    'Enumerate all three-bit predicates and keep exactly the failing bindings of a two-bit clause',
    () => {
      const bit = [false, true],
        domains = { a: bit, b: bit, c: bit };
      let n = 0;
      for (let mask = 0; mask < 256; mask++) {
        const r = modelsOf(
          domains,
          [rule('truth', ['a', 'b', 'c'], (v) => !!(mask & (1 << (4 * v.a + 2 * v.b + Number(v.c)))))],
          500,
        );
        assert.equal(r.models.length, mask.toString(2).split('1').length - 1);
        n++;
      }
      const r = modelsOf(domains, [rule('conflict', ['a', 'b'], (v) => !(v.a && v.b))], 500);
      assert.equal(r.models.length, 6);
      assert.deepEqual(r.forbidden, [{ by: 'conflict', binding: { a: true, b: true } }]);
      assert.ok(r.models.some((s) => s.a) && r.models.some((s) => s.b));
      return n;
    },
  );
}
