// Summarise an arm from individual chronological run files and matched official tickets.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const [dir, arm, out, ...games] = process.argv.slice(2);
assert.ok(dir && arm && out && games.length && new Set(games).size === games.length);
const report = {};
for (const code of games) {
  const base = join(dir, arm + '-' + code);
  const { actions, authority, levels, reason, decisions, target, mode } = JSON.parse(
    readFileSync(base, 'utf8'),
  );
  const all = readFileSync(base + '.audit', 'utf8')
    .trim()
    .split('\n')
    .map(JSON.parse);
  const tickets = all.filter((x) => x.kind === 'ticket'),
    reviews = all.filter((x) => x.kind === 'review');
  const sources = new Map(tickets.map((x, i) => [x.observationRef, i]));
  assert.equal(sources.size, tickets.length);
  assert.equal(actions, authority);
  assert.equal(tickets.length, actions);
  assert.equal(tickets.at(-1).credits, levels);
  const count = (predicate) => reviews.filter(predicate).length;
  const first = (predicate) => reviews.filter(predicate).map((x) => sources.get(x.before) + 1)[0] ?? null;
  const miss = (x) => !x.offered.some((f) => f.outcome === x.actual);
  const effect = (x) => new Set(x.offered.map((f) => f.outcome)).size > 1;
  assert.equal(new Set(reviews.map((x) => x.before)).size, reviews.length);
  for (const x of reviews) {
    const ticket = tickets[sources.get(x.before)];
    assert.equal(ticket?.actionRef, x.input);
    assert.notEqual(x.before, x.after);
  }
  const trace = createHash('sha256')
    .update(
      JSON.stringify(
        tickets.map(({ actionRef, data, frame, after, credits }) => [actionRef, data, frame, after, credits]),
      ),
    )
    .digest('hex');
  const trials = all.filter((x) => x.kind === 'theory');
  report[code] = {
    mode,
    target,
    actions,
    authority,
    levels,
    reason,
    trace,
    decisions,
    motion: {
      reviews: reviews.length,
      rivals: count((x) => x.offered.length > 1),
      disagreement: count(effect),
      uniqueMatch: count((x) => effect(x) && x.offered.filter((y) => y.outcome === x.actual).length === 1),
      noMatch: count(miss),
      firstMiss: first(miss),
      later: count((x) => x.delayed),
      recalculated: count((x) => JSON.stringify(x.offered) !== JSON.stringify(x.revised)),
      noneKept: count((x) => !x.kept.length),
      firstSplit: first(effect),
    },
    ...(trials.length ? { trials } : {}),
  };
  console.log(
    code,
    levels,
    actions,
    ...['reviews', 'rivals', 'disagreement', 'uniqueMatch', 'noMatch', 'noneKept'].map(
      (k) => report[code].motion[k],
    ),
  );
}
writeFileSync(out, JSON.stringify(report, null, 2) + '\n');
