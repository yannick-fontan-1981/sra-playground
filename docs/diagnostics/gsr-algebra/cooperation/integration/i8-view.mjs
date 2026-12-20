// Offline viewer of verified native receipts. No connection to the game.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { active } from './i4-memory.mjs';
const [root, out, report = 'I8.json', predictions = 'I5-transfer.json'] = process.argv.slice(2);
const read = (name) => readFileSync(resolve(import.meta.dirname, name), 'utf8');
const { source, games, summary, pairs, experiments } = JSON.parse(read(report));
const transfer = JSON.parse(read(predictions));
assert.equal(transfer.pinned, source);
const rows = [];
for (const fetch of active(root, source, report !== 'I8.json')) {
  const run = fetch(),
    code = run.meta.code;
  const g = games.find((r) => r.code === code);
  if (!g) continue;
  const t = transfer.games.find((r) => r.code === code);
  const changes = new Map(t.decisions.map((q) => [q.n, q]));
  const moves = [],
    links = new Map();
  let level;
  for (const [kind, x] of run.events) {
    if (kind === 'level') level = x;
    if (kind !== 'revision') continue;
    const n = moves.length + 1,
      m = changes.get(n);
    const v = experiments.find((r) => r.code === code && r.n === n);
    if (m) assert.equal(x.effect, m.observed);
    const refs = v?.proof.map((k) => links.get(k));
    if (v) assert(refs.every((k) => k > 0 && k < n));
    links.set(x.after, n);
    moves.push([
      level,
      x.input,
      x.effect,
      x.family,
      x.route.join(' · '),
      x.choice.status,
      x.source.split(':frame:')[1],
      v
        ? [
            v.peer,
            v.held.join(' / '),
            v.steps.join(' · '),
            v.counts,
            refs,
            v.fallback,
            v.priorFamily,
            v.prior,
          ]
        : null,
      m ? [m.guesses.without, m.guesses.transfer, m.groups, m.decision] : null,
    ]);
  }
  assert.equal(moves.length, g.active.actions);
  rows.push({
    code,
    moves,
    total: g.levels,
    score: g.active.credits,
    ref: g.reference.credits,
    timed: g.timed,
    at: g.firstChanged,
    alternatives: pairs
      .filter((p) => p.distinct && p.code === code)
      .map((p) => [p.level, p.cost, p.common + 1, p.first, p.second]),
  });
}
assert.equal(rows.length, summary.games);

for (const row of rows) row.prior = games.find((g) => g.code === row.code).initialPair?.[0];
const data = JSON.stringify({ source, summary, rows }).replaceAll('<', '\\u003c');
writeFileSync(
  out,
  read('i8-view.html').replace('/*RECEIPTS*/', () => data),
);
