import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export const read = (n) => JSON.parse(readFileSync(new URL(n + '.json', import.meta.url), 'utf8'));
export const save = (n, t) =>
  writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify(t, null, 2) + '\n');
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const key = ([id, d]) => 'ACTION' + id + (id === 6 ? ':' + d.x + ',' + d.y : '');
const compact = (t) => ({
  trace: t.trace,
  levels: t.levelStats.map((l) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    limit: l.budget.actions,
    hash: l.prefixHash,
  })),
});
function collect(root, path) {
  const revision = readFileSync(path + '.sha', 'utf8').trim();
  const references = readdirSync(root)
    .filter((p) => p.startsWith('rs05b-'))
    .flatMap((p) =>
      lines(join(root, p, 'strict.jsonl')).map((t) => ({
        ...t,
        source: readFileSync(join(root, p, 'source.sha'), 'utf8').trim(),
      })),
    );
  const results = [];
  for (const t of lines(path)) {
    const old = references.find((r) => r.code === t.code);

    assert.deepEqual(compact(t), compact(old));
    assert.deepEqual(
      t.effects.map((e) => e.slice(0, 6)),
      old.effects.map((e) => e.slice(0, 6)),
    );
    assert.equal(t.authority, t.actions);
    assert.deepEqual(t.series, old.series);
    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;
    const flow = path + '.flow.';
    const plans = lines(flow + 'plans');
    const returns = lines(flow + code + '.returns');
    const tickets = lines(flow + code + '.tickets');
    assert.equal(returns.length, actions);
    assert.equal(tickets.length, actions);
    const decisions = [];
    for (const [i, ticket] of tickets.entries()) {
      const r = returns[i];
      assert.equal(r.index, ticket.actionIndex);
      assert.equal(ticket.outcomeCount, 1);
      assert.equal(ticket.outcome.observation_ref, r.after);
      assert.equal(ticket.action, 'ACTION' + t.effects[i][0]);
      assert.equal(ticket.outcome.family, t.effects[i][7]);
      assert.notEqual(ticket.outcome.matched, false);
      if (r.index || !r.prediction) continue;
      const [bound, ...others] = plans.filter(({ p }) => p.source === r.at);
      assert.equal(others.length, 0);
      assert.deepEqual(bound.result, r.prediction);
      const { p, result } = bound;
      const readings = [];
      for (const gap of result.gaps) {
        const left = i + gap.left,
          due = i + gap.due;
        assert.equal(returns[left - 1].level, r.level);
        assert.equal(returns[due - 1].level, r.level);
        assert.equal(tickets[left - 1].outcome.matched, true);
        const after = returns[due - 1];
        let reading = null;
        if (after.reason !== 'official_boundary') {
          const next = returns[due];
          assert.equal(next.at, after.after);
          assert.equal(next.prediction.source, next.at);
          assert.equal(next.prediction.goal, p.goal);
          assert.equal(tickets[due - 1].outcome.matched, true);
          reading = { source: next.at, goal: next.prediction.goal, present: next.prediction.held };
        }
        readings.push({ left, due, role: gap.role, reading });
      }
      decisions.push({ level: r.level, order: i + 1, p, result, readings });
    }
    results.push({
      code,
      revision,
      reference: old.source,
      prior: compact(old),
      current: compact(t),
      target,
      mode,
      parallelWorkers,
      recoveries,
      reason,
      actions,
      durations: t.levelStats.map((l) => l.ms),
      lengths: t.series,
      decisions,
    });
  }
  assert.equal(results.length, 2);
  save('parcours', results);
}
if (import.meta.main) collect(process.argv[2], process.argv[3]);
