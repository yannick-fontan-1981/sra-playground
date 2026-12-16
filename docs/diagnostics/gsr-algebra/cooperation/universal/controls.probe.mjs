import assert from 'node:assert/strict';
import { heldMethods } from '../held-methods.mjs';
import { placementFacts, placementRecall } from '../../../../../src/sic/algebra/placement-recall.ts';
import { agenda, contributions, prefer } from '../../../../../src/sic/algebra/causal-contribution.ts';

// Minimise the witness only. No access to the learner or its answers.
export function reduceWitness(rows, fails) {
  if (!fails(rows)) throw Error('not a counterexample');
  let active = rows.slice();
  for (let i = 0; i < active.length; ) {
    const candidate = active.slice(0, i).concat(active.slice(i + 1));
    if (fails(candidate)) {
      active = candidate;
      i = 0;
    } else i++;
  }
  return active;
}
export function control(rule) {
  const source = 'observation';
  const bind = (s) => s.split(' ').map((x, i) => (i ? 'role-' + x : x));
  const facts = rule.si.map((s) => ({ source, terms: bind(s) }));
  const criterion = JSON.stringify(bind(rule.attente));
  const select = (inputs) =>
    agenda(source, inputs, rule.id, (_, forecasts) => [JSON.stringify(forecasts[0])]).find(
      (q) => JSON.stringify(q.probe) === JSON.stringify(bind(rule.essai)) && q.criteria.includes(criterion),
    );
  const q = select(facts);
  assert.ok(q, rule.id);
  for (let i = 0; i < facts.length; i++) {
    const stale = facts.with(i, { ...facts[i], source: 'expired' });
    assert.equal(select(stale), undefined);
  }
  const outcome = (cost, value) => ({ cost, source, values: { [criterion]: value } });
  const without = outcome(0, false);
  const rank = (value) =>
    contributions(
      q,
      without,
      [
        { input: 'question', withheld: without, applied: outcome(1, value) },
        { input: 'alternative', withheld: without, applied: outcome(3, true) },
      ],
      5,
    );
  const choose = (v) => prefer(rank(v), () => true)?.input;
  const first = choose(true),
    second = choose(false);
  assert.equal(first, 'question');
  assert.equal(second, 'alternative');
  return {
    positive: true,
    removed: facts.length,
    selection: [first, second],
    scope: 'synthetic binary return',
  };
}
export function run(probe) {
  const catalogue = {
    A: { game: 'G', family: 'F' },
    B: { game: 'H', family: 'F' },
    C: { game: 'K', family: 'J' },
    alias: { game: 'G', family: 'F' },
  };
  const origins = [
    { id: 'positive', source: 'C' },
    { id: 'target', source: 'A' },
    { id: 'version', source: 'alias' },
    { id: 'near', source: 'B' },
    { id: 'blend', parents: ['version', 'positive'] },
    { id: 'transitive', parents: ['blend'] },
  ];
  const load = (rows = origins, exclude = 'family') => {
    const read = [];
    const out = heldMethods({ catalogue, target: 'A', origins: rows, exclude }, (o) => {
      read.push(o.id);
      return [
        {
          proof: 'trial',
          facts: {},
          role: 'choice',
          limit: 10,
          attempts: [{ method: 'first', expanded: 3, length: 1 }],
        },
      ];
    });
    return { read, ...out };
  };
  probe(
    'AA01 AA02 AA03',
    'Exclude aliases, relatives and descendants before extraction',
    () => {
      assert.deepEqual(load(origins, 'game').read, ['positive', 'near']);
      assert.deepEqual(load().read, ['positive']);
      assert.throws(() => load([{ id: 'unknown', parents: ['lost'] }]));
      assert.throws(() => load([{ id: 'loop', parents: ['loop'] }]));
      return load().excluded;
    },
    'correctness',
    'control',
  );
  probe(
    'X07',
    'Reduce a leaked future observation to the minimal witness',
    () => {
      const rows = [
        { time: 0, answer: 1 },
        { time: 1, answer: 0 },
        { time: 2, answer: 1 },
        { time: 3, answer: 0 },
      ];
      const fault = (xs) =>
        xs.some((x) => x.time <= 1) &&
        xs.some((x) => x.time > 1) &&
        xs.at(-1).answer !== xs.filter((x) => x.time <= 1).at(-1).answer;
      const witness = reduceWitness(rows.slice(0, 3), fault);
      assert.equal(witness.length, 2);
      assert.ok(fault(witness));
      assert.ok(witness.every((_, i) => !fault(witness.filter((_, j) => j !== i))));
      return witness;
    },
    'correctness',
    'control',
  );
  probe('O01', 'Rebind two classes on a delivery with different names', () => {
    const source = placementFacts(2, 2, 12, 'crate', 'platform');
    const cases = [
      {
        role: 'cover',
        receipt: 'source',
        group: 'one',
        facts: source,
        limit: 8,
        attempts: [
          { method: 'count', expanded: 8, length: null },
          { method: 'assign', expanded: 3, length: 2 },
        ],
      },
    ];
    const grid = placementFacts(2, 2, 4, 'parcel', 'site');
    const generic = { ...grid, transport: 'route', end: 'together' };
    const call = (f) => placementRecall(cases, 'combined', f);
    assert.equal(call(grid).method, 'assign');
    assert.equal(call({ ...grid, mustArrive: 'robot' }).method, 'count');
    return {
      grid: call(grid),
      network: call(generic),
      changedFields: reduceWitness(
        ['palette', 'transport'],
        (keys) =>
          call({ ...grid, ...Object.fromEntries(keys.map((k) => [k, generic[k]])) }).method !== 'assign',
      ),
    };
  });
}
