import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { read, save } from './archive.mjs';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
import { requireExecutedPrefix } from '../../../../scripts/sic-continuity-contract.mjs';
import { renderSentence, isReasoningClause } from '../../../../src/sic/reasoning-english.ts';
import { explanationFor } from '../../../../src/sic/inner-voice-refutations.ts';
import { reviewReactionTrials } from '../../../../src/sic/response-trials.ts';
const [f, g] = read('parcours'),
  [old] = read('../rs09o/parcours'),
  [rail] = read('../rs09n/parcours');
const receipt = JSON.parse(readFileSync(new URL('tickets.jsonl', import.meta.url))),
  t = receipt.executedTickets.slice(0, 40),
  control = f.disabled;
assert.equal(checkRun(receipt).length, 6);
assert.deepEqual(receipt.levels, f.current.levels);
for (const r of [f, g, control]) {
  assert.deepEqual(
    [r.revision, r.reason, r.mode, r.parallelWorkers, r.recoveries],
    [receipt.revision, 'target_levels_completed', 'sic', 1, { reset: 0, undo: 0 }],
  );
  assert.equal(r.actions, r.commands.length);
}
assert.equal(f.actions, 182);
assert.deepEqual(f.prior, old.current);
assert.deepEqual(f.later, old.later);
assert.deepEqual(f.commands.slice(40), old.commands.slice(40));
assert.deepEqual(
  f.current.levels.map((r) => r.actions),
  [40, 18, 25, 47, 26, 26],
);
assert.deepEqual(control.first, old.first);
assert.deepEqual(control.current.levels, [old.current.levels[0]]);
assert.equal(control.current.trace, old.current.levels[0].hash);
assert.equal(f.issued.length, 40);
assert.deepEqual(f.first.slice(0, 23), control.first.slice(0, 23));
assert.deepEqual(f.first.slice(37), control.first.slice(37));
assert.deepEqual(
  f.issued.flatMap((s, j) => (s.command === control.issued[j].command ? [] : [s.order])),
  [24, 25, 26],
);
assert.deepEqual(
  f.revisions.filter((r) => r.applied).map((r) => r.order),
  [23],
);
assert.ok(control.revisions.every((r) => !r.applied));
const pivot = f.issued[21],
  use = f.revisions.find((r) => r.applied),
  removed = control.revisions.find((r) => r.order === 23);
assert.deepEqual(pivot, control.issued[21]);
assert.deepEqual(use.objection, removed.objection);
assert.deepEqual([use.length, use.projected, removed.length, removed.projected], [16, 18, 6, 28]);
const { review, contrast } = use.objection;
assert.equal(review.source, pivot.at);
assert.ok(use.proof.includes(pivot.at) && use.proof.includes(review.after));
assert.equal(review.after, t[21].outcome.observation_ref);
assert.equal(review.after, use.source);
assert.equal(review.input, pivot.command);
assert.equal(review.unique, 'conditional');
assert.equal(review.observed, '33,12');
assert.ok(contrast);
assert.deepEqual(
  review.answers.map((a) => [a.model, a.values[0], a.status]),
  [
    ['conditional', '33,12', 'compatible'],
    ['independent', '33,22', 'refuted'],
    ['route', '33,22', 'refuted'],
  ],
);
assert.equal(t[21].outcome.matched, false);
assert.equal(t[21].sealed, 1);
assert.ok(isReasoningClause(use.clause));
const text = renderSentence(use.clause);
assert.match(text, /\(34, 23\)/);
assert.match(text, /\(34, 13\)/);
assert.match(text, /18 commands/);
const graph = explanationFor(review, contrast);
assert.equal(graph.explain('prefer/conditional').status, 'supported');
for (const name of [
  'forecast/route',
  'forecast/independent',
  'forecast/conditional',
  'at/' + review.source,
  'after/' + review.after,
  'contrast',
]) {
  const masked = graph.withdraw(name);
  assert.equal(masked.explain('prefer/conditional').status, 'unknown');
}
assert.equal(graph.withdraw('forecast/route').explain('reply/conditional').status, 'supported');
assert.equal(graph.withdraw('after/foreign'), undefined);
function stats(steps) {
  const groups = Object.values(Object.groupBy(steps, (t) => String(t.decisionRevision)));
  for (const group of groups) {
    requireExecutedPrefix('FUIT', group);
    assert.ok(group.length <= 16);
    assert.ok(group.every((t, i) => t.actionIndex === i && t.level === 1));
    assert.equal(group.at(-1).sealed, group.length);
  }
  return {
    decisions: groups.length,
    continued: steps.length - groups.length,
    divergences: steps.flatMap((s, j) => (s.outcome.matched === false ? [j + 1] : [])),
  };
}
const active = stats(t),
  disabled = stats(control.tickets);
assert.deepEqual(active, { decisions: 16, continued: 24, divergences: [1, 14, 16, 19, 22] });
assert.deepEqual(disabled, { decisions: 19, continued: 21, divergences: [1, 14, 16, 19, 22, 29, 32] });
for (const [i, s] of t.slice(22, 38).entries()) {
  assert.equal(s.actionIndex, i);
  assert.equal(s.decisionRevision, t[22].decisionRevision);
  assert.equal(s.outcome.matched, true);
  assert.equal(s.sealed, i === 15 ? 16 : null);
  assert.equal(s.action, f.issued[i + 22].command);
  assert.equal(s.outcome.observation_ref, f.issued[i + 23].at);
}
assert.deepEqual(g.current, rail.current);
assert.deepEqual(g.commands, rail.commands);
assert.equal(g.rows.length, rail.rows.length);
const counts = { questions: 0, untested: 0, dated: 0, changed: 0 };
for (const [i, r] of g.rows.entries()) {
  const p = rail.rows[i];
  for (const field of ['source', 'after', 'command', 'responses', 'tests', 'comparison'])
    assert.deepEqual(r[field], p[field]);
  counts.questions += r.tests.length;
  counts.untested += r.responses.filter((t) => t.status === 'untested').length;
  assert.deepEqual(
    r.reactions.map(({ review, ...rest }) => rest),
    p.reactions,
  );
  counts.changed += Number(r.choice?.changed === true);
  if (!r.reactions.length) continue;
  const c = r.comparison;
  assert.deepEqual(r.reactions, reviewReactionTrials(c, r.source, c.selected.input, r.responses, r.after));
  for (const { review: v, subject, result } of r.reactions) {
    assert.equal(v.source, r.source);
    assert.equal(v.after, r.after);
    assert.equal(v.subject, subject);
    assert.equal(v.unique, 'conditional');
    assert.equal(result, 'conditional-only');
    assert.equal(v.answers.find((a) => a.model === 'independent').status, 'refuted');
    counts.dated++;
  }
}
assert.deepEqual(counts, { questions: 21, untested: 18, dated: 3, changed: 0 });
const result = {
  FUIT: { active, disabled, pivot: pivot.order, objection: use.objection, decision: use.order, clause: text },
  GARE: counts,
};
if (process.argv.includes('--write')) save('mesures', result);
else assert.deepEqual(result, read('mesures'));
console.log(active, disabled, counts);
