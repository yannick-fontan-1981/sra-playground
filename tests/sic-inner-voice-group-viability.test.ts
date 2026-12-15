import test from 'node:test';
import assert from 'node:assert/strict';
import { commonGoal, goalCoverage } from '../src/sic/composed-questions.ts';
import { groupViability, bindingPair } from '../src/sic/inner-voice-group-viability.ts';

const criteria = ['first', 'second', 'third'];
const binding = (i: number, contributor: string) => ({ criterion: criteria[i]!, contributor });
const choices = (candidates: string[]) => criteria.map((criterion) => ({ criterion, candidates }));
const questions = (candidates: string[]) =>
  commonGoal(
    'now',
    'receiver',
    criteria.flatMap((criterion) =>
      candidates.map((contributor) => ({ criterion, contributor, variable: true })),
    ),
  );
const check = (qs: ReturnType<typeof questions>) => goalCoverage('now', 'receiver', criteria, qs);

test('P11 distinguishes incomplete evidence, a shared capacity, a witness and an interrupted search', () => {
  assert.equal(groupViability('now', choices([])).status, 'missing');
  const conflict = groupViability('now', choices(['x', 'y']));
  assert.equal(conflict.status, 'conflict');
  assert.equal(conflict.competition?.id, 'C06');
  assert.equal(groupViability('now', choices(['x', 'y', 'z']), undefined, 1).status, 'truncated');
  assert.ok(check(questions(['x', 'y'])).possible);
  assert.equal(check(questions(['x', 'y'])).complementary, false);
  assert.equal(check(questions(['x', 'y', 'z'])).complementary, true);
  const y = groupViability('now', [
    { criterion: 'integer', candidates: ['0', '1'] },
    { criterion: 'boolean', candidates: ['0'] },
  ]);
  assert.equal(y.status, 'witness');
  assert.equal(y.assignment.find((t) => t.criterion === 'integer')!.contributor, '1');
  assert.equal(groupViability('', choices(['x', 'y', 'z'])).status, 'missing');
});

test('C07 every pair has a distinct representative but no coherent assignment across all pairs', () => {
  const a = binding(0, 'alpha'),
    b = binding(1, 'beta'),
    c = binding(2, 'gamma'),
    d = binding(0, 'delta');
  const permitted = new Set([bindingPair(a, b), bindingPair(b, c), bindingPair(c, d)]);
  const pool = questions(['alpha', 'beta', 'gamma', 'delta']);
  const filtered = () =>
    pool.filter((q) => {
      if (q.id !== 'C07') return true;
      const [s, t] = q.evidence.slice(2).map((e) => ({ criterion: e.terms[2]!, contributor: e.terms[1]! }));
      return permitted.has(bindingPair(s!, t!));
    });
  assert.equal(filtered().filter((q) => q.id === 'C07').length, 6);
  assert.deepEqual(check(filtered()), { possible: true, common: true, complementary: false, variable: true });
  const roles = [
    { criterion: a.criterion, candidates: ['alpha', 'delta'] },
    { criterion: b.criterion, candidates: ['beta'] },
    { criterion: c.criterion, candidates: ['gamma'] },
  ];
  assert.equal(groupViability('now', roles, permitted).status, 'conflict');
  permitted.add(bindingPair(c, a));
  assert.equal(check(filtered().reverse()).complementary, true);
  assert.equal(groupViability('now', roles, permitted).status, 'witness');
  assert.equal(groupViability('now', roles, permitted, 2).status, 'truncated');
});

test('C07 ignores a foreign grant and a fabricated offer in an otherwise well formed pair', () => {
  const pair = questions(['a', 'b', 'c'])
    .filter((q) => q.id === 'C07')
    .slice(0, 1);
  const q = pair[0]!,
    parts = q.evidence.slice(0, 2).map((e) => e.terms[2]!);
  assert.ok(goalCoverage('now', 'receiver', parts, pair).complementary);
  for (const bad of [
    { ...q, evidence: q.evidence.slice(0, -1) },
    { ...q, evidence: q.evidence.map((e, i) => (i === 3 ? { ...e, source: 'another' } : e)) },
    {
      ...q,
      evidence: q.evidence.map((e, i) => (i === 3 ? { ...e, terms: ['offre', 'foreign', e.terms[2]!] } : e)),
    },
  ]) {
    assert.equal(goalCoverage('now', 'receiver', parts, [bad]).complementary, false);
  }
});
