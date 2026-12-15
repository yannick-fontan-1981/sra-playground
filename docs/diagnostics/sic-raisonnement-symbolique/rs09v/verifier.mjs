import assert from 'node:assert/strict';
import { read, save } from './archive.mjs';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
import { goalCoverage } from '../../../../src/sic/composed-questions.ts';
import { groupViability } from '../../../../src/sic/inner-voice-group-viability.ts';
const [arrivals, handles] = read('parcours');
function check(t) {
  assert.deepEqual(t.current, t.prior);
  const counts = { groups: t.groups.length, terms: 0, c07: 0, c14: 0, c23: 0, assigned: 0 };
  for (const g of t.groups) {
    const { source, goal, criteria, terms } = g;
    const evaluate = (list) => {
      const questions = [
        ...expectedCoherences(
          source,
          list.map((terms) => ({ source, terms })),
        ),
      ];
      return goalCoverage(source, goal, criteria, questions);
    };
    assert.equal(t.commands[g.order - 1], g.command);
    assert.deepEqual(evaluate(terms), g.result);
    assert.deepEqual(evaluate([...terms].reverse()), g.result);
    assert.ok(g.result.common && g.result.complementary);
    assert.equal(new Set(g.assignment.map((b) => b.contributor)).size, criteria.length);
    assert.equal(new Set(g.assignment.map((b) => b.criterion)).size, criteria.length);
    counts.assigned += criteria.length;
    for (const b of g.assignment) {
      assert.ok(terms.some((r) => r[0] === 'offre' && r[1] === b.contributor && r[2] === b.criterion));
    }
    for (const role of criteria) {
      const cut = (name) => evaluate(terms.filter((t) => t[0] !== name || t.at(-1) !== role));
      assert.deepEqual(cut('offre'), { ...g.result, complementary: false });
      assert.deepEqual(cut('critère'), { ...g.result, possible: criteria.length > 2, common: false });
      if (g.result.variable) {
        assert.deepEqual(cut('variable'), { ...g.result, variable: false });
        counts.c23++;
      }
      counts.c07++;
      counts.c14++;
    }
    counts.terms += terms.length;
  }
  return counts;
}
const proof = [check(arrivals), check(handles)];
assert.deepEqual(
  arrivals.groups.filter((g) => g.phase === 'P02').map((g) => g.order),
  [3, 44, 50, 59],
);
const enacted = [];
for (const g of handles.groups)
  for (const step of g.tight) {
    if (!step.observed) continue;
    assert.ok(handles.moved.includes(step.order));
    const state = step[step.side],
      c = step.contact;
    const dx = step.after.bodies[c] - step.before.bodies[c];
    assert.notEqual(dx, 0);
    assert.equal(String(state.bodies[c]), g.goal);
    for (const b of g.assignment) {
      const i = Number(b.contributor);
      assert.equal(state.actors[i], Number(b.criterion));
      assert.ok(step.marks.some((m) => m.direction + state.bodies[c] === state.actors[i]));
      assert.equal(step.after.actors[i] - step.before.actors[i], dx);
    }
    enacted.push({
      order: step.order,
      level: g.level,
      planned: g.order,
      side: step.side,
      size: g.assignment.length,
    });
  }

const fixed = [],
  counts = { witness: 0, missing: 0, competition: 0 };
for (const c of handles.controls) {
  const { roles, source, result } = c;
  assert.deepEqual(JSON.parse(JSON.stringify(groupViability(source, roles))), result);
  counts[result.status]++;
  if (!result.competition) continue;
  counts.competition++;
  assert.equal(result.competition.id, 'C06');
  if (roles.length < 3) continue;
  const criterion = 'body/' + c.intent.index;
  const candidates = roles.find((r) => r.criterion === criterion).candidates;
  const allowed = candidates.filter(
    (value) =>
      groupViability(
        source,
        roles.map((r) => (r.criterion === criterion ? { ...r, candidates: [value] } : r)),
      ).status === 'witness',
  );
  assert.deepEqual(allowed, ['destination/' + c.intent.goal]);
  const selected = result.assignment.find((p) => p.criterion === criterion);
  assert.equal(selected.contributor, allowed[0]);
  fixed.push({
    level: c.level,
    order: c.order,
    selected,
    rejected: candidates.filter((n) => !allowed.includes(n)),
  });
}
const m = { proof, counts, fixed, enacted };
if (process.argv.includes('--write')) save('mesures', m);
else assert.deepEqual(m, read('mesures'));
console.log({ proof, counts, fixed: fixed.length, enacted: enacted.length });
