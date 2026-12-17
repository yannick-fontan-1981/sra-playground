import assert from 'node:assert/strict';
import test from 'node:test';
import { compareEffects, orderMemory, chooseOrder } from '../src/sic/algebra/order-memory.ts';
import { nextComparison, planComparison, verifiedChoice } from '../src/sic/algebra/verified-choice.ts';
test('Every one of the 5,832 small contests settles on the exhaustive winner with stable ties', () => {
  const pairs = ['p', 'q', 'r'];
  const forms = pairs.flatMap((forChange) => pairs.map((forEquality) => ({ forChange, forEquality })));
  let tried = 0,
    shorter = 0;
  for (const a of forms)
    for (const b of forms)
      for (const c of forms)
        for (let mask = 0; mask < 8; mask++) {
          const all = new Map(pairs.map((p, i) => [p, !!(mask & (1 << i))]));
          const bids = [a, b, c].map((t, i) => ({ ...t, method: 'm' + i }));
          const marks = bids.map((t) => Number(all.get(t.forChange)) + Number(!all.get(t.forEquality)));
          const expected = bids[marks.indexOf(Math.max(...marks))]!.method;
          const facts = new Map<string, boolean>();
          for (;;) {
            const q = nextComparison(bids, facts, 3);
            assert.ok(q);
            if (q.status === 'settled') {
              assert.equal(q.method, expected);
              tried++;
              shorter += Number(facts.size < 3);
              break;
            }
            assert.equal(q.status, 'test');
            assert.ok(!facts.has(q.pair) && all.has(q.pair));
            facts.set(q.pair, all.get(q.pair)!);
          }
        }
  assert.equal(tried, 5832);
  assert.ok(shorter > 0);
  const tied = ['old', 'new'].map((method) => ({ method, forChange: 'x', forEquality: 'x' }));
  assert.equal(nextComparison(tied, new Map(), 1)?.status, 'settled');
  assert.equal(nextComparison(tied, new Map(), 0)?.status, 'incomplete');
  assert.equal(nextComparison([...tied, tied[0]!], new Map(), 8), undefined);
});
test('The contingent policy can certify its horizon without seeing the future', () => {
  const bids = [
    { method: 'first', forChange: 'x', forEquality: 'y' },
    { method: 'second', forChange: 'y', forEquality: 'z' },
    { method: 'third', forChange: 'z', forEquality: 'x' },
  ];
  let observed = 0;
  const first = planComparison(bids, new Map(), 1024);
  assert.ok(first?.status === 'test' && 'worst' in first);
  for (let mask = 0; mask < 8; mask++) {
    const values = new Map(['x', 'y', 'z'].map((x, i) => [x, !!(mask & (1 << i))]));
    const facts = new Map<string, boolean>();
    for (;;) {
      const proposal = planComparison(bids, facts, 1024);
      assert.ok(proposal);
      if (proposal.status === 'settled') {
        const full = nextComparison(bids, values, 1024);
        assert.ok(full?.status === 'settled');
        assert.equal(proposal.method, full.method);
        observed = Math.max(observed, facts.size);
        break;
      }
      assert.equal(proposal.status, 'test');
      assert.ok(!facts.has(proposal.pair) && values.has(proposal.pair));
      facts.set(proposal.pair, values.get(proposal.pair)!);
    }
  }
  assert.equal(observed, first.worst);
  const tiny = planComparison(bids, new Map(), 4);
  assert.ok(tiny?.status === 'test' && tiny.work <= 4 && !('worst' in tiny));
});
function scene(prefix: string) {
  const options = compareEffects(
    [[1, 1, 1]],
    [
      { token: prefix + 'x', frame: [[2, 1, 1]] },
      { token: prefix + 'y', frame: [[1, 1, 4]] },
      { token: prefix + 'z', frame: [[3, 1, 1]] },
    ],
    prefix,
  );
  assert.ok(options);
  return options;
}
function donor(group: string, name = group) {
  return scene(name).map((order, j) => ({ order, group, receipt: name + '/' + j, differs: !!order.clash }));
}
const rank = () => 0;
test('Only two independent groups can displace the baseline by a remembered interaction', () => {
  const target = scene('later');
  const one = orderMemory([...donor('a'), ...donor('a', 'echo')]);
  assert.equal(one(target[0]!, 500).status, 'unknown');
  const bank = orderMemory([...donor('a'), ...donor('b')]);
  const p = chooseOrder(target, true, rank, bank, 1024);
  assert.ok(p?.status === 'probe' && p.changed && p.used?.status === 'forecast');
  assert.equal(p.used.groups, 2);
  assert.equal(p.option.left, 'laterx');
  assert.equal(p.option.right, 'laterz');
  assert.equal(p.used.via, 'cases');
  assert.equal(p.lookups, 2);
  assert.equal(chooseOrder(target, true, rank, bank, 0)?.status, 'incomplete');
  assert.equal(chooseOrder(target, true, rank, bank, 1024, 'methods')?.status, 'probe');
  const falseFriend = orderMemory([...donor('a'), ...donor('b').map((r) => ({ ...r, differs: !r.differs }))]);
  assert.equal(falseFriend(target[1]!, 1024).status, 'conflict');
});
test('An ordered question is rechecked locally before reuse and the same pair cannot vote for two outcomes', () => {
  const pairs = scene('new');
  const remote = orderMemory([...donor('a'), ...donor('b')]);
  const t = { source: 'new', left: 'newz', right: 'newx', receipt: 'fresh', ab: [[5]], ba: [[8]] };
  assert.equal(chooseOrder(pairs, true, rank, remote, 0, 'joint', [t])?.status, 'confirmed');
  assert.equal(
    chooseOrder(pairs, true, rank, remote, 0, 'joint', [{ ...t, source: 'other' }])?.status,
    'incomplete',
  );
  const contrary = { ...t, receipt: 'more', ba: [[5]] };
  const plan = chooseOrder(pairs, true, rank, remote, 1024, 'joint', [contrary]);
  assert.ok(plan?.status === 'probe' && plan.option !== pairs[1]);
  assert.equal(chooseOrder(pairs, true, rank, remote, 0, 'joint', [t, contrary])?.status, 'conflict');
  assert.equal(chooseOrder([...pairs, pairs[1]!], true, rank), undefined);
  assert.equal(compareEffects([[0]], [{ token: 'a', frame: [[]] }], 's'), undefined);
  assert.equal(
    compareEffects(
      [[1]],
      [
        { token: 'a', frame: [[1]] },
        { token: 'a', frame: [[2]] },
      ],
      's',
    ),
    undefined,
  );
});
test('Method choice requires matched local outcomes, no confidence from missing trials or ties', () => {
  const arms = ['local', 'external'];
  const test = {
    source: 'prefix',
    question: 'distinguish',
    proposals: new Map([
      ['local', 'a'],
      ['external', 'b'],
    ]),
    receipts: new Map([
      ['a', true],
      ['b', false],
    ]),
  };
  assert.equal(verifiedChoice(arms, [test], 4)?.method, 'local');
  const reversed = {
    ...test,
    question: 'preserve',
    receipts: new Map([
      ['a', false],
      ['b', true],
    ]),
  };
  assert.equal(verifiedChoice(arms, [reversed], 4)?.method, 'external');
  assert.equal(verifiedChoice(arms, [test, reversed], 4)?.method, 'local');
  assert.equal(verifiedChoice(arms, [test], 0)?.status, 'incomplete');
  assert.equal(verifiedChoice(arms, [{ ...test, receipts: new Map() }], 1)?.status, 'missing');
  assert.equal(verifiedChoice(arms, [], 1)?.status, 'unknown');
});
