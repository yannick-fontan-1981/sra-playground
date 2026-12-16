import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
export function compareHistory({ dir, engine, full, rows }, reference) {
  const previous = JSON.parse(readFileSync(new URL(reference, import.meta.url), 'utf8'));
  const hash = (ts) =>
    createHash('sha256')
      .update(JSON.stringify(ts.map((t) => [t.level, t.action, t.data, t.actionIndex])))
      .digest('hex');
  const files = readdirSync(join(dir, 'ct')).filter((f) => f.endsWith('.jsonl'));
  const runs = files.flatMap((f) => rows('ct/' + f));
  assert.equal(files.length, previous.cohorts);
  assert.equal(runs.length, previous.games);
  const byGame = previous.byGame.map((prev) => {
    const { code } = prev;
    const run = runs.find((r) => r.code === code);
    const levels = run.levels.length,
      wins = run.levels.filter((t) => t.won).length;
    assert.equal(levels, prev.levels + Number(code === 'SS12'));
    assert.equal(wins, levels);
    assert.equal(hash(run.executedTickets.filter((t) => t.level <= prev.levels)), prev.tickets, code);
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
