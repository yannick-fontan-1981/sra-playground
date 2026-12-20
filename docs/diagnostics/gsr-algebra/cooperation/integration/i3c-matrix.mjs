import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { routing } from '../../../../../src/sic/gsa-catalog.mjs';
const load = (k) => readFileSync(join(import.meta.dirname, k), 'utf8');
const prior = load('I3B-routes.csv').trim().split(/\r?\n/).slice(1);
const shape = JSON.parse(load('I3C-shapes.json'));
const questions = JSON.parse(load('I3C-tasks.json'));
const learned = JSON.parse(load('I3C-blind.json')).results;
const list = [
  [
    'id',
    'capacity',
    'method',
    'prior',
    'method_count',
    'goal_terms_from_judge',
    'routing',
    'held_out_shape_hits',
    'held_out_shape_errors',
    'blind_method_examples',
    'blind_witness',
    'best_observed',
  ],
];
const counts = {},
  best = {};
for (const [i, q] of routing.queries.entries()) {
  const fields = prior[i].split('","');
  assert.equal(fields[0].slice(1), q.id);
  const old = fields.at(-2) === 'true' ? 'individual' : fields.at(-1) === 'true"' ? 'shared' : 'assisted';
  const answer = questions.find((x) => x.id === q.id);
  assert.equal(!!answer, old !== 'individual');
  if (answer) {
    assert.equal(answer.method, q.method);
    assert(answer.wants?.every((t) => q.intents.includes(t)));
  }
  const label =
    !answer || answer.wants.length === 0
      ? 'individual'
      : answer.shared || old === 'shared'
        ? 'shared'
        : 'needs_goal';
  counts[label] = (counts[label] ?? 0) + 1;
  const x = shape.counts[q.method];
  const sample = learned[q.method];
  const observed =
    !sample || label === 'individual' ? label : sample.ids.length === 1 ? 'individual' : 'shared';
  if (sample) assert(sample.ids.includes(q.id));
  best[observed] = (best[observed] ?? 0) + 1;
  list.push([
    q.id,
    q.goal,
    q.method,
    old,
    answer?.methods ?? 1,
    answer?.wants.join(' ') ?? '',
    label,
    x?.correct ?? '',
    x?.wrong ?? '',
    sample?.distinct ?? '',
    sample?.witness ?? '',
    observed,
  ]);
}
console.log({ declared: counts, combined: best });
writeFileSync(
  process.argv[2] ?? join(import.meta.dirname, 'I3C-443.csv'),
  list.map((row) => row.map((x) => '"' + String(x).replaceAll('"', '""') + '"').join(',')).join('\n') + '\n',
);
