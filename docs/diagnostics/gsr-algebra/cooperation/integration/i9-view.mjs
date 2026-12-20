import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { active } from './i4-memory.mjs';
const [root, out, file = new URL('./I9.json', import.meta.url)] = process.argv.slice(2);
const { source, summary, games, reference } = JSON.parse(readFileSync(file));
summary.witness=reference;
const rows = [];
for (const fetch of active(root, source, summary.games !== 137)) {
  const run = fetch(),
    code = run.meta.code;
  const g = games.find((g) => g.code === code);
  if (!g) continue;
  const moves = [];
  let level;
  for (const [kind, x] of run.events) {
    if (kind === 'level') level = x;
    if (kind !== 'revision') continue;
    const n = moves.length + 1;
    const vote = g.active.attempts.find((v) => v.n === n),
      m = g.active.conflicts.find((c) => c.n === n);
    const ref = g.changed === n ? g.first[0] : null;
    const detail = vote
      ? [
          vote.proposed,
          vote.original,
          'Fréquence de validation à huit gestes',
          [],
          [...new Set(vote.proof.flat())],
          vote.fallback,
          ref?.family,
          ref?.cmd,
          vote,
        ]
      : null;
    moves.push([
      level,
      x.input,
      x.effect,
      x.family,
      x.route.join(' · '),
      x.choice.status,
      x.source.split(':frame:')[1],
      detail,
      m ? [m.control, m.expected] : null,
    ]);
  }
  if (g.active.incomplete) {
    const x = run.events.at(-2)[1];
    moves.push([
      level,
      x.forecast.input,
      'retour non révisé avant la limite de temps',
      x.family,
      'interrompu',
      x.choice.status,
      x.forecast.source.split(':frame:')[1],
      null,
      null,
    ]);
  }
  assert.equal(moves.length, g.active.actions);
  rows.push({
    code,
    total: g.target,
    score: g.active.credits,
    ref: g.reference.credits,
    timed: g.timed,
    at: g.changed,
    prior: g.first?.[0]?.cmd,
    moves,
  });
}
assert.equal(rows.length, summary.games);
const template = readFileSync(new URL('./i8-view.html', import.meta.url), 'utf8');
writeFileSync(
  out,
  template.replace('/*RECEIPTS*/', () =>
    JSON.stringify({ source, summary, rows }).replaceAll('<', '\\u003c'),
  ),
);
