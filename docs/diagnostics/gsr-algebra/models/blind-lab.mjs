// Private evaluator only. The learner sees controls and dated moves, never a
// generating law. Use the deck from the earlier discovery experiment.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import { controls, laws, maze, move } from '../universe-01/universe.mjs';
import { predict } from '../../../../src/sic/algebra/conditions.ts';
import { reviewAlternatives } from '../../../../src/sic/algebra/alternatives.ts';
const [variant, out] = process.argv.slice(2);
assert.ok(['initial', 'branch', 'greedy'].includes(variant));
if (variant !== 'branch') {
  const older = execFileSync('git', ['show', 'fd0087142:src/sic/algebra/discovery.ts'], {
    encoding: 'utf8',
    windowsHide: true,
  });
  registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      if (url.endsWith('/sic/algebra/discovery.ts')) r.source = older;
      return r;
    },
  });
}
const { investigate, solveChallenge, infer, verifiedTrial } =
  await import('../../../../src/sic/algebra/discovery.ts');
const { cards } = JSON.parse(
  readFileSync(new URL('../universe-01/official-replay.json', import.meta.url), 'utf8'),
);
const even = (c) => Object.values(c.features).reduce((a, b) => a + b, 0) % 2 === 0;
const outcomes = [];
for (const [i, law] of laws.entries()) {
  const observations = [],
    events = [];
  let freeze;
  for (let k = 0; k < 12; k++) {
    const used = new Set(observations.map((x) => x.id));
    const deck = k < 4 ? cards : cards.filter((c) => used.has(c.id) || even(c));
    const lab = { observations, controls: deck };
    let q = investigate(lab);
    if (q.kind === 'freeze') {
      freeze = q;
      break;
    }
    if (q.kind === 'stop' && variant === 'greedy') {
      const rivals = infer(lab);
      const card = deck.find((c) => !used.has(c.id) && predict(rivals, c.features).status === 'different');
      if (card) q = { kind: 'first-disagreement', id: card.id };
    }
    if (!q.id) break;
    assert.ok(!used.has(q.id));
    const control = deck.find((c) => c.id === q.id);
    const source = 'return-' + (k + 1);
    const from = observations.at(-1)?.to ?? [0, 0];
    const to = move(law, control, from);
    const event = { kind: q.kind, id: q.id };
    if (q.kind === 'contingent') {
      const value = JSON.stringify([to[0] - from[0], to[1] - from[1]]);
      const answer = reviewAlternatives(q.plan.forecasts, {
        source: observations.at(-1).source,
        input: q.id,
        subject: 'identify',
        after: source,
        value,
      });
      assert.ok(answer);
      event.before = q.keys.length;
      event.remaining = answer.compatible.length;
      event.worst = q.plan.worst;
    }
    if (q.kind === 'experiment') {
      const answer = verifiedTrial(q.plan, source, from, to);
      assert.ok(answer);
      event.outside = answer.answers.every((a) => a.status === 'refuted');
    }
    events.push(event);
    observations.push({ source, id: q.id, from, to });
  }
  const row = { index: i, events, status: 'stopped' };
  outcomes.push(row);
  if (!freeze) continue;
  // Freeze first. Compare all sixteen cards of a new deck, including tuples
  // never executed for induction. The maze and its shortest distance are
  // withheld until after this check.
  const fresh = controls('law-transfer/' + i);
  const correct = fresh.every(
    (c) => predict([freeze.law], c.features).answers[0].outcome === JSON.stringify(move(law, c, [0, 0])),
  );
  if (!correct) {
    row.status = 'wrong';
    continue;
  }
  const { map, start, goal, distance } = maze('blind-maze/' + i);
  const path = solveChallenge({ start, goal, map, controls: fresh, law: freeze.law });
  assert.equal(path.status, 'complete');
  let point = start;
  for (const s of path.steps) {
    point = move(
      law,
      fresh.find((c) => c.id === s.input),
      point,
    );
    assert.equal(map[point[1]][point[0]], '.');
    assert.deepEqual(point, [s.after.x, s.after.y]);
  }
  assert.deepEqual(point, goal);
  assert.equal(path.steps.length, distance);
  row.status = 'solved';
  row.actions = path.steps.length;
}
const n = (fn) => outcomes.filter(fn).length;
const report = {
  variant,
  worlds: outcomes.length,
  solved: n((t) => t.status === 'solved'),
  wrong: n((t) => t.status === 'wrong'),
  stopped: n((t) => t.status === 'stopped'),
  outside: n((t) => t.events.some((e) => e.outside)),
  conditional: n((t) => t.events.some((e) => e.kind === 'contingent')),
  moves: outcomes.reduce((sum, t) => sum + (t.actions ?? 0), 0),
};
console.log(report);
if (out)
  writeFileSync(
    out,
    JSON.stringify(
      {
        ...report,
        firstConditional: outcomes.find((t) => t.events.some((e) => e.kind === 'contingent')),
        individuals: outcomes.map((t) => [
          t.index,
          t.status,
          t.events.map((e) => e.id).join('/'),
          t.actions ?? null,
        ]),
      },
      null,
      2,
    ) + '\n',
  );
