import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
export function compareHistory(
  { dir, engine, full, rows, folder = 'ct', regrouped = {} },
  reference,
  gains = { SS12: 1 },
) {
  const previous = JSON.parse(readFileSync(new URL(reference, import.meta.url), 'utf8'));
  const hash = (ts) =>
    createHash('sha256')
      .update(JSON.stringify(ts.map((t) => [t.level, t.action, t.data, t.actionIndex])))
      .digest('hex');
  const files = readdirSync(join(dir, folder)).filter((f) => f.endsWith('.jsonl'));
  const runs = files.flatMap((f) => rows(folder + '/' + f));
  const added = Object.keys(gains).filter((code) => !previous.byGame.some((r) => r.code === code));
  assert.equal(files.length, previous.cohorts + added.length);
  assert.equal(runs.length, previous.games + added.length);
  const baselines = previous.byGame.concat(added.map((code) => ({ code, levels: 0, tickets: hash([]) })));
  const byGame = baselines.map((prev) => {
    const { code } = prev;
    const run = runs.find((r) => r.code === code);
    const levels = run.levels.length,
      wins = run.levels.filter((t) => t.won).length;
    assert.equal(levels, prev.levels + (gains[code] ?? 0));
    assert.equal(wins, levels);
    const prefix = run.executedTickets.filter((t) => t.level <= prev.levels);
    if (regrouped[code]) {
      // A different series boundary is admissible only for the same physical
      // commands, backed by the original tickets and a strict continuity gain.
      const baseline = rows(regrouped[code]).find((s) => s.code === code).executedTickets;
      assert.equal(hash(baseline), prev.tickets, code);
      const moves = (ts) => ts.map((t) => [t.level, t.action, t.data]);
      assert.deepEqual(moves(prefix), moves(baseline), code);
      const count = (ts, n) => ts.filter((t) => t.level === n && t.actionIndex > 0).length;
      for (let n = 1; n <= prev.levels; n++) assert.ok(count(prefix, n) > count(baseline, n), code);
    } else assert.equal(hash(prefix), prev.tickets, code);
    return { code, levels, wins, actions: run.executedTickets.length, tickets: hash(run.executedTickets) };
  });
  const won = byGame.reduce((n, r) => n + r.wins, 0);
  writeFileSync(
    full,
    JSON.stringify(
      { engine, node: process.version, cohorts: files.length, games: runs.length, levels: won, won, byGame },
      null,
      2,
    ) + '\n',
  );
  console.log('Protected', won);
}
