import assert from 'node:assert/strict';
import { fact, infer, witnesses, truth, quantify } from '../../../../../src/sic/algebra/inference.ts';
import { revise, byCases, conflicts, variant } from '../../../../../src/sic/algebra/theory.ts';
import { row, groupBy } from '../../../../../src/sic/algebra/relations.ts';
import { solveParity } from '../../../../../src/sic/algebra/binary.ts';
import { precedence } from '../../../../../src/sic/algebra/precedence.ts';
const x = { variable: 'x' },
  y = { variable: 'y' },
  z = { variable: 'z' };
const atom = (predicate, pattern, options = {}) => ({ predicate, pattern, ...options });
const rule = (id, when, then) => ({ id, when, then });
const reach = rule(
  'transitive',
  [atom('path', { a: x, b: y }), atom('path', { a: y, b: z })],
  atom('path', { a: x, b: z }),
);
const path = (a, b) => fact('path', { a, b }, a + '-' + b);
function complete(r) {
  assert.equal(r.status, 'complete');
  return r.value;
}
export function run(probe) {
  probe(
    'A01 A02 A03 A09 E01 E03',
    'Repeated terms, directed roles, alpha equivalence and typed witnesses',
    () => {
      const facts = [fact('edge', { a: 2, b: '2' }, 'one'), fact('edge', { a: '2', b: 'k' }, 'two')];
      const edge = (a, b) => atom('edge', { a, b });
      const chain = [edge(x, y), edge(y, z)];
      assert.equal(variant(chain), variant([edge(z, x), edge(x, y)]));
      assert.notEqual(variant(chain), variant([edge(x, y), edge(z, y)]));
      assert.deepEqual(complete(witnesses(facts, [edge(x, x)], 10)), []);
      assert.deepEqual(complete(witnesses(facts, [edge('2', 2)], 10)), []);
      const [proof] = complete(witnesses(facts, chain, 10));
      assert.deepEqual({ ...proof.values }, { x: 2, y: '2', z: 'k' });
      return proof.sources;
    },
  );
  probe('A04 A05 A06 A07 E02 F01', 'Roles depend on agent, event and episode', () => {
    const who = { variable: 'who' },
      time = { variable: 'time' },
      item = { variable: 'item' };
    const seen = [
      fact('moves', { who: 'a', time: 1, item: 'crate' }, 'a1'),
      fact('moves', { who: 'a', time: 2, item: 'other' }, 'a2'),
      fact('walksOn', { who: 'b', time: 1, item: 'crate' }, 'b1'),
    ];
    const r = rule(
      'two-roles',
      [atom('moves', { who, time, item }), atom('walksOn', { who: x, time, item })],
      atom('support', { carrier: who, traveller: x, item, time }),
    );
    const set = complete(infer(seen, [r], 30)).filter((e) => e.predicate === 'support');
    assert.equal(set.length, 1);
    assert.deepEqual(set[0].sources, ['a1', 'b1']);
    assert.deepEqual({ ...set[0].values }, { carrier: 'a', traveller: 'b', item: 'crate', time: 1 });
    return set[0].values;
  });
  probe('E04 E05 E06 F08', 'Do not invert implications or infer from silence and local conflicts', () => {
    const a = fact('triggers', { key: 'k', lock: 1 }, 'hit'),
      b = fact('triggers', { key: 'm', lock: 2 }, 'pressed');
    const evalPair = (key, lock) => truth([a, b], 'triggers', { key, lock });
    assert.equal(
      quantify(
        [1, 2].map((l) =>
          quantify(
            ['k', 'm'].map((k) => evalPair(k, l)),
            'any',
          ),
        ),
        'all',
      ),
      'supported',
    );
    assert.equal(
      quantify(
        ['k', 'm'].map((k) =>
          quantify(
            [1, 2].map((l) => evalPair(k, l)),
            'all',
          ),
        ),
        'any',
      ),
      'unknown',
    );
    const data = complete(
      infer(
        [fact('light', { n: 1 }, 'on'), fact('light', { n: 1 }, 'off', true)],
        [rule('power', [atom('wire', { n: x })], atom('light', { n: x }))],
        20,
      ),
    );
    assert.equal(truth(data, 'light', { n: 1 }), 'both');
    assert.equal(truth(data, 'light', { n: 2 }), 'unknown');
    assert.equal(truth(data, 'wire', { n: 1 }), 'unknown');
  });
  probe(
    'E07 E09 F04 F05 F07 F09',
    'Recompute defaults and consequences after independent withdrawals',
    () => {
      const target = { a: 'a', b: 'd' };
      const fallback = rule(
        'fallback',
        [atom('need', target), atom('path', target, { absent: true })],
        atom('retry', target),
      );
      const rules = [fallback, reach],
        closed = ['path'];
      const go = (base, change) => complete(revise(base, change, rules, 3000, closed));
      const start = go(
        [
          path('a', 'b'),
          path('b', 'a'),
          path('b', 'd'),
          path('a', 'c'),
          path('c', 'd'),
          fact('need', target, 'request'),
        ],
        {},
      );
      assert.equal(truth(start, 'path', { a: 'a', b: 'a' }), 'supported');
      const one = go(start, { remove: ['a-b'] }),
        none = go(one, { remove: ['c-d'] });
      const both = go(none, { add: [path('a', 'b'), path('c', 'd')] });
      assert.equal(truth(none, 'retry', target), 'supported');
      assert.equal(truth(both, 'retry', target), 'unknown');
      const counts = [start, one, none, both].map(
        (t) => t.filter((e) => e.predicate === 'path' && e.values.a === 'a' && e.values.b === 'd').length,
      );
      assert.deepEqual(counts, [2, 1, 0, 2]);
      assert.throws(() => infer(start, rules, 20), /closed/);
      assert.equal(infer(start, rules, 1, closed).status, 'incomplete');
      return counts;
    },
  );
  probe('E08 E12 F06', 'Discharge alternative assumptions and isolate a conflict', () => {
    const g = { predicate: 'accessible', values: { id: 1 } };
    const via = (side) => rule(side, [atom(side, { id: x })], atom('accessible', { id: x }));
    const assumptions = ['open', 'bypass'].map((side) => [fact(side, { id: 1 }, side)]);
    const branches = byCases([], assumptions, 'exhaustive choices', [via('open'), via('bypass')], g, 60);
    assert.equal(branches.positive, true);
    assert.equal(byCases([], assumptions, 'choices', [via('open')], g, 60).positive, false);
    assert.equal(byCases([], assumptions, 'choices', [via('open')], g, 1).status, 'incomplete');
    const base = [
      ...assumptions[0],
      fact('accessible', { id: 1 }, 'blocked', true),
      fact('aside', {}, 'other'),
    ];
    const proofs = complete(infer(base, [via('open')], 30));
    assert.equal(truth(proofs, 'bypass', { id: 1 }), 'unknown');
    const groups = conflicts(proofs, g, 10).sets;
    assert.deepEqual(
      groups.map((s) => s.sources),
      [['blocked', 'open']],
    );
    return groups;
  });
  probe('G02 G04 W07', 'Multiplicity of objects differs from duplication of a receipt', () => {
    const a = row({ kind: 'charge' }, 'one'),
      b = row({ kind: 'charge' }, 'two');
    const { groups } = groupBy([a, b, b, row({ kind: 'target' }, 'three')], ['kind']);
    assert.deepEqual(
      [...groups.values()].map((g) => g.length),
      [2, 1],
    );
  });
  probe('I07 R06 W06', 'Diagnose a causal cycle and retain parallel choices', () => {
    const items = ['a', 'b', 'other'];
    const deps = [{ before: 'a', after: 'b', source: 'first' }];
    assert.deepEqual(precedence(items, deps, 100).waves, [['a', 'other'], ['b']]);
    const blocked = precedence(items, [...deps, { before: 'b', after: 'a', source: 'second' }], 100);
    assert.equal(blocked.status, 'cycle');
    assert.deepEqual(blocked.sources, ['first', 'second']);
  });
  probe('G06 G07', 'Exhaustively check the parity solver on three controls and three constraints', () => {
    const items = [1, 2, 4],
      candidates = Array.from({ length: 8 }, (_, i) => i);
    const weight = (n) => items.filter((i) => i & n).length;
    let impossible = 0;
    for (let mask = 0; mask < 4096; mask++) {
      const eq = [mask & 15, (mask >> 4) & 15, (mask >> 8) & 15];
      const ok = (v) => eq.every((n) => weight(n & v) % 2 === n >> 3);
      const answers = candidates.filter(ok);
      const solved = solveParity(items, eq.map(BigInt));
      if (!answers.length) {
        assert.equal(solved, null);
        impossible++;
        continue;
      }
      assert.ok(solved.minimumProved && ok(solved.solution.reduce((a, b) => a | b, 0)));
      assert.equal(solved.solution.length, Math.min(...answers.map(weight)));
    }
    assert.equal(solveParity(items, [], 0).minimumProved, false);
    return { cases: 4096, impossible };
  });
}
