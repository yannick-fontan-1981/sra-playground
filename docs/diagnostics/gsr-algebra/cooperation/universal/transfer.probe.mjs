import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { heldSources } from '../held-methods.mjs';
import { fact } from '../../../../../src/sic/algebra/inference.ts';
import { probeByAnalogy, relationalMemory } from '../../../../../src/sic/algebra/analogy.ts';
import { methodEffects } from '../../../../../src/sic/algebra/method-effect.ts';

// A controlled test of recall, with the symbolic adapters supplied. The
// learner sees only the local edges, a mark and the affected site. Different
// views of this one mechanism are not independent native game families.
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const goal = (site) => ({ predicate: 'changes', pattern: { input: { variable: 'q' }, site }, input: 'q' });
const fixture = (code, k) => {
  const [left, site, right] = [0, 1, 2].map((i) => hash([code, k, i]).slice(0, 9));
  const from = k & 2 ? right : left,
    to = k & 2 ? left : right,
    mark = k & 1 ? site : from;
  const trace = hash([code, k]);
  let edges = [
      [from, site],
      [site, to],
    ],
    tag = mark;
  if (code === 'grid') {
    // Directional neighbours are decoded independently of the simulated return.
    const grid = Array.from({ length: 3 }, () => Array(5).fill(null));
    [left, site, right].forEach(
      (id, i) => (grid[1][i + 1] = { id, dx: k & 2 ? -1 : 1, marked: id === mark }),
    );
    edges = [];
    grid.forEach((row) =>
      row.forEach((cell, i) => {
        if (!cell) return;
        if (cell.marked) tag = cell.id;
        if (row[i + cell.dx]) edges.push([cell.id, row[i + cell.dx].id]);
      }),
    );
  } else if (code === 'events') {
    const events = [from, site, to]
      .map((id, i) => ({ id, start: 16 + i * 7, marked: id === mark }))
      .reverse();
    events.sort((a, b) => a.start - b.start);
    tag = events.find((e) => e.marked).id;
    edges = events.slice(1).map((e, i) => [events[i].id, e.id]);
  }
  const facts = [
    ...edges.map(([a, b]) => fact('edge', { from: a, to: b }, trace)),
    fact('mark', { item: tag }, trace),
  ];
  const controls = k & 4 ? [right, left] : [left, right];
  if (k >= 8) facts.unshift(fact('edge', { from: 'extra', to: 'isolated' }, trace));
  // Evaluate only when an experiment is issued. One local mark reverses flow.
  const apply = (input, reverse = false) =>
    fact(
      'changes',
      { site, input },
      hash([trace, input, reverse]),
      (input !== (mark === site ? from : to)) !== reverse,
    );
  return { site, facts, controls, apply, from, to, mark };
};
const catalogue = Object.fromEntries(
  ['lines', 'ports', 'validation', 'grid', 'events'].map((key) => [key, { game: key, family: key }]),
);
const origins = Object.keys(catalogue).map((source) => ({ id: source, source }));
const mode = (w) => w.mark === w.site;
const signature = (w) => ({ markedJunction: mode(w) });
const attempt = (method, success) => ({ method, expanded: success ? 1 : 2, length: success ? 1 : 2 });
function archive(target) {
  const split = heldSources({
    catalogue,
    target,
    origins: [...origins, { id: 'derived', parents: ['ports', target] }],
  });
  const episodes = [],
    cases = [];
  for (const { origin, group } of split.included) {
    if (!['lines', 'ports'].includes(origin.id)) continue;
    for (let k = 0; k < 2; k++) {
      const w = fixture(origin.id, k);
      const results = w.controls.map((input) => w.apply(input));
      for (const result of results)
        episodes.push({ group, receipt: result.sources[0], basis: 'observed', premises: w.facts, result });
      cases.push({
        version: 'v1',
        group,
        receipt: hash(results),
        role: 'influence',
        facts: signature(w),
        prefix: hash(w.facts),
        limit: 2,
        attempts: [
          attempt('incoming', !w.apply(w.from).negative),
          attempt('outgoing', !w.apply(w.to).negative),
        ],
      });
    }
  }
  return { episodes, cases, excluded: split.excluded };
}
const swap = (episodes) =>
  episodes.map((e) => ({ ...e, result: { ...e.result, negative: !e.result.negative } }));
function read(episodes, w, limit = 500) {
  return probeByAnalogy(relationalMemory(episodes), w.facts, goal(w.site), w.controls, limit);
}
const compare = (effects, w) =>
  effects({
    role: 'influence',
    when: signature(w),
    baseline: 'incoming',
    alternative: 'outgoing',
    limit: 2,
    budget: 50,
  });
function evaluate(code) {
  const { episodes, cases, excluded } = archive(code);
  assert.deepEqual(excluded, [code, 'derived']);
  const effects = methodEffects(cases, 'v1');
  const outcomes = [];
  for (let k = 0; k < 16; k++) {
    const w = fixture(code, k);
    const proposal = read(episodes, w);
    const method = compare(effects, w);
    const inverse = read(swap(episodes), w);
    const selected = method.method === 'incoming' ? w.from : w.to;
    const choices = {
      first: w.controls[0],
      incoming: w.from,
      outgoing: w.to,
      surface: w.mark === w.site ? w.controls[0] : w.mark,
      structural: proposal.input,
      methods: selected,
      combined: proposal.input === selected ? selected : undefined,
      permuted: inverse.input,
    };
    const score = (reverse) =>
      Object.fromEntries(
        Object.entries(choices).map(([arm, input]) => [
          arm,
          input === undefined ? null : w.apply(input, reverse).negative ? 2 : 1,
        ]),
      );
    outcomes.push({ normal: score(false), reversal: score(true), compared: proposal.compared });
  }
  const summary = {};
  for (const arm of Object.keys(outcomes[0].normal)) {
    const attempts = outcomes.map((r) => r.normal[arm]);
    const misses = outcomes.filter((r) => r.reversal[arm] === 2).length;
    summary[arm] = {
      first: attempts.filter((v) => v === 1).length,
      total: attempts.reduce((a, b) => a + (b ?? 2), 0),
      abstained: attempts.filter((v) => v === null).length,
      reversalErrors: misses,
    };
  }
  return { examples: outcomes.length, summary, peak: Math.max(...outcomes.map((r) => r.compared)) };
}
export { fixture, archive, read };
export function run(probe) {
  probe(
    'O01 O02 O03 O05 O06 O07 AA04 AA06 AA07 AA08',
    'Transfer by functional roles with distractors and renamed commands',
    () => {
      const validation = evaluate('validation');
      const fixed = ['first', 'incoming', 'outgoing', 'surface'].sort(
        (a, b) => validation.summary[a].total - validation.summary[b].total,
      )[0];
      const runs = ['grid', 'events'].map(evaluate);
      for (const { summary: s, examples: n } of runs) {
        assert.equal(s.structural.first, n);
        assert.equal(s.structural.abstained, 0);
        assert.ok(s.structural.total < s[fixed].total);
        assert.equal(s.permuted.first, 0);
        assert.deepEqual(s.methods, s.combined);
        assert.equal(s.combined.reversalErrors, n);
      }
      return { fixed, runs };
    },
    'transfer',
    'simulation',
  );
  probe(
    'O04 O09 AA08 AA10',
    'A contradictory local receipt retires the probe and forecasts cannot teach themselves',
    () => {
      const w = fixture('events', 10),
        { episodes } = archive('events');
      const extra = fixture('events', 11);
      const ambiguous = {
        ...w,
        controls: [...w.controls, ...extra.controls],
        facts: [
          ...w.facts,
          ...extra.facts.map((e) =>
            fact(
              e.predicate,
              Object.fromEntries(
                Object.entries(e.values).map(([k, v]) => [k, v === extra.site ? w.site : v]),
              ),
              e.sources[0],
            ),
          ),
        ],
      };
      assert.equal(read(episodes, ambiguous, 3000).status, 'abstain');
      const p = read(episodes, w);
      assert.equal(p.status, 'probe');
      const outcome = w.apply(p.input, true);
      const local = read(episodes, { ...w, facts: [...w.facts, outcome] });
      assert.ok(local.predictions.some((t) => t.values.input === p.input && t.status === 'refuted'));
      assert.equal(local.status, 'abstain');
      assert.equal(
        read(
          episodes.map((e) => ({ ...e, basis: 'forecast' })),
          w,
        ).status,
        'abstain',
      );
      assert.equal(
        read([...episodes, ...swap(episodes).map((e) => ({ ...e, receipt: 'other' + e.receipt }))], w).status,
        'abstain',
      );
      assert.equal(read(episodes, w, 1).status, 'incomplete');
      assert.equal(
        read(episodes, { ...w, facts: w.facts.filter((f) => f.predicate !== 'mark') }).status,
        'abstain',
      );
      assert.equal(read(episodes, { ...w, controls: [] }).status, 'abstain');
      assert.throws(
        () => read([{ ...episodes[0], result: fact('changes', { input: 'unbound' }, 'x') }], w),
        /Unbound/,
      );
      return { before: p.status, after: local.status };
    },
    'robustness',
    'simulation',
  );
  probe(
    'AB01 AB02 AB03 AB04 AB06 AB07 AB08 AB09 AB10',
    'Versioned paired comparisons, grouped support and budget abstention',
    () => {
      const w = fixture('grid', 1),
        { cases } = archive('grid');
      const query = (rows) => compare(methodEffects(rows, 'v1'), w);
      assert.equal(query(cases).method, 'incoming');
      assert.equal(query(cases).pairs, 2);
      assert.equal(compare(methodEffects(cases, 'v2'), w).status, 'abstain');
      const first = cases[1];
      const copies = Array.from({ length: 20 }, (_, i) => ({ ...first, receipt: 'copy' + i }));
      assert.equal(query(copies).status, 'abstain');
      assert.equal(query([...cases, ...copies]).pairs, 2);
      assert.equal(query(cases.map((c) => ({ ...c, limit: 3 }))).status, 'abstain');
      assert.equal(query(cases.map((c) => ({ ...c, attempts: c.attempts.slice(0, 1) }))).status, 'abstain');
      const inverse = { ...cases[3], attempts: [attempt('incoming', false), attempt('outgoing', true)] };
      assert.equal(query([first, inverse]).reason, 'disagreement');
      assert.equal(
        query(Array.from({ length: 51 }, (_, i) => ({ ...first, receipt: 'sample' + i }))).status,
        'incomplete',
      );
      return query(cases).delta;
    },
    'correctness',
    'control',
  );
  probe(
    'AB05',
    'Compute a paired interaction invisible in either method alone',
    () => {
      const { cases } = archive('grid');
      const rows = cases.map((c) => ({
        ...c,
        attempts: ['base', 'left', 'right', 'both'].map((method) => ({
          method,
          expanded: 2,
          length: method === 'both' ? 2 : null,
        })),
      }));
      const result = methodEffects(
        rows,
        'v1',
      )({
        role: 'influence',
        when: {},
        baseline: 'base',
        alternative: 'both',
        interaction: ['left', 'right'],
        limit: 2,
        budget: 8,
      });
      assert.equal(result.status, 'interaction');
      assert.equal(result.delta.credit, 1);
      return result.delta;
    },
    'influence',
    'control',
  );
}
