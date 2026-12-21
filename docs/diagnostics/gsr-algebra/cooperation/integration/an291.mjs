import { replays } from './an289-receipts.mjs';
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import delivery from './AN228c-actions.json' with { type: 'json' };
const file = (n) => new URL(n, import.meta.url);
const save = (n, data) => {
  if (process.argv.includes('--write')) writeFileSync(file(n), data);
  assert.equal(readFileSync(file(n), 'utf8').replaceAll('\r\n', '\n'), data, n);
};
const dist = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
const same = (a, b) => dist(a, b) === 0;
const examples = {},
  games = [],
  byFrame = {},
  results = {};
function score(row, name, p, actual) {
  row[name + 'Hits'] = (row[name + 'Hits'] ?? 0) + Number(same(p, actual));
  row[name + 'Error'] = (row[name + 'Error'] ?? 0) + dist(p, actual);
}
const add = (m, k) => (m[k] = (m[k] ?? 0) + 1);
const measurements = [
  'steps',
  'resets',
  'identitySteps',
  'matched',
  'moved',
  'ambiguous',
  'unresolvedFills',
  'lost',
  'jointSteps',
  'globalSteps',
  'direct',
  'directKnown',
  'directOutside',
  'directHits',
  'directError',
  'staticHits',
  'staticError',
  'questions',
  'questionSteps',
  'containers',
  'scored',
  'disagreements',
  'exclusiveJoint',
  'exclusiveResponse',
  'novelDisagreements',
  'unseenInertia',
  'jointOnly',
  'responseOnly',
  'unseenResponse',
  'unseenHits',
  'outside',
  'interior',
  'insideJointHits',
  'insideJointError',
  'insideResponseHits',
  'insideResponseError',
  'jointHits',
  'jointError',
  'fixedHits',
  'fixedError',
  'inertiaHits',
  'inertiaError',
  'responseHits',
  'responseError',
  'compatible',
  'contradiction',
];
for await (const { code, packets, effects, fold } of replays()) {
  const counts = Object.fromEntries(measurements.map((k) => [k, 0]));
  const forecasts = createHash('sha256');
  let tree;
  for (const [i, [, command, ticket, , digest]] of effects.entries()) {
    const [rows, , level, credit] = packets[i];
    tree ??= new MotionTree(rows);
    const forecast = tree.forecast(command);
    forecasts.update(JSON.stringify([ticket, digest, forecast]));
    const [after, , nextLevel, won, state] = packets[i + 1];
    counts.steps++;
    if (level !== nextLevel || credit !== won || state !== 'NOT_FINISHED') {
      counts.resets++;
      tree = undefined;
      continue;
    }
    const { single, questions } = tree.observe(after);
    const { moved, fixed, links, ambiguous } = tree.stats;
    counts.identitySteps += +(moved + fixed > 0);
    counts.matched += moved + fixed;
    counts.moved += moved;
    counts.ambiguous += ambiguous;
    counts.unresolvedFills += tree.unresolvedFills.length;
    counts.lost += tree.censored.size;
    counts.jointSteps += +(links > 0 && moved > 0 && tree.links.some((l) => l.since === tree.tick));
    counts.globalSteps += +tree.links.some((l) => l.since === tree.tick && l.frame === 'global-compatible');
    for (const p of single) {
      counts.direct++;
      counts.directOutside += +p.outside;
      if (!p.actual) continue;
      counts.directKnown++;
      score(counts, 'direct', p.next, p.actual);
      score(counts, 'static', p.at, p.actual);
    }
    counts.questionSteps += +(questions.length > 0);
    for (const q of questions) {
      counts.questions++;
      counts.outside += +q.outside;
      counts.containers += +q.relations.includes('container');
      add(results, q.verdict);
      if (['compatible', 'contradiction'].includes(q.verdict)) counts[q.verdict]++;
      const bucket = (byFrame[q.frame] ??= { questions: 0, scored: 0 });
      bucket.questions++;
      add(bucket, q.verdict);
      const example = {
        code,
        level,
        ticket,
        digest,
        action: command,
        issued: forecast.at,
        due: forecast.due,
        ...q,
      };
      examples[q.verdict] ??= example;
      if (q.relations.includes('container')) examples.container ??= example;
      if (q.witness === 'shifted') examples.shifted ??= example;
      if (!q.actual.b) continue;
      counts.scored++;
      bucket.scored++;
      const target = q.actual.b;
      const joint = q.alternatives[0].models[0].position;
      if (!q.outside) {
        counts.interior++;
        score(counts, 'insideJoint', joint, target);
        score(counts, 'insideResponse', q.response, target);
      }
      if (q.priorResponse === null) {
        counts.unseenResponse++;
        counts.unseenInertia += +same(q.inertia, target);
        counts.novelDisagreements += +!same(joint, q.response);
        counts.unseenHits += +same(joint, target);
      }
      if (!same(joint, q.response)) {
        counts.disagreements++;
        if (same(joint, target)) {
          counts.jointOnly++;
          if (!same(q.inertia, target) && !same(q.at, target)) {
            counts.exclusiveJoint++;
            examples.exclusiveJoint ??= example;
          }
          examples.jointOnly ??= example;
        }
        if (same(q.response, target)) {
          counts.responseOnly++;
          if (!same(q.inertia, target) && !same(q.at, target)) {
            counts.exclusiveResponse++;
            examples.exclusiveResponse ??= example;
          }
          examples.responseOnly ??= example;
        }
      }
      for (const row of [bucket, counts]) {
        score(row, 'joint', q.alternatives[0].models[0].position, target);
        score(row, 'fixed', q.at, target);
        score(row, 'inertia', q.inertia, target);
        score(row, 'response', q.response, target);
      }
    }
  }
  games.push({ code, fold, ...counts, forecasts: forecasts.digest('hex') });
}
const total = Object.fromEntries(measurements.map((k) => [k, games.reduce((s, g) => s + g[k], 0)]));
const coverage = Object.fromEntries(measurements.map((k) => [k, games.filter((g) => g[k] > 0).length]));
assert.equal(games.length, 137);
assert.equal(total.steps, 8722);
assert.equal(total.steps, total.identitySteps + total.resets);
assert.equal(total.jointHits - total.responseHits, total.jointOnly - total.responseOnly);
assert(total.exclusiveJoint <= total.jointOnly && total.exclusiveResponse <= total.responseOnly);
assert.equal(
  total.questions,
  Object.values(results).reduce((a, b) => a + b, 0),
);
const source = delivery.source;
const sha256 = createHash('sha256')
  .update(readFileSync(file('AN289-percepts.br')))
  .digest('hex');
save(
  'AN291.json',
  JSON.stringify({ source, sha256, total, coverage, results, byFrame, examples }, null, 2) + '\n',
);
const headers = Object.keys(games[0]);
save(
  'AN291-games.csv',
  [headers, ...games.map((g) => headers.map((k) => g[k]))].map((row) => row.join(',')).join('\n') + '\n',
);
console.log({ total, coverage, results, byFrame });
