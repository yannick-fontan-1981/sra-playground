import { experiment } from './a11-pairs.mjs';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import catalog from './catalog.json' with { type: 'json' };
import prior from './A11.json' with { type: 'json' };
const [folder, out] = process.argv.slice(2);
const { source, base, active } = experiment(folder, '90f8feb202f72850d1924c5e4f42c6162c2ca117', true);
const games = [],
  levels = [];
const summary = {
  added: 0,
  lost: 0,
  won: 0,
  stopped: 0,
  unreached: 0,
  beyondTeacher: 0,
  winningGames: 0,
  teamGames: 0,
};
const fresh = (k) => k.startsWith('team-') || k.startsWith('grip-');
for (const [i, { code, levels: target }] of catalog.entries()) {
  const old = prior.games.find((x) => x.code === code);
  const ref = base.games[i],
    now = active.games[i];
  assert.equal(ref.won, old.c, code);
  assert.equal(now.attempts[0].start, ref.attempts[0].start);
  let used = 0,
    firstDifference = null;
  for (let level = 1; level <= target; level++) {
    const a = ref.attempts[level - 1],
      b = now.attempts[level - 1];
    const row = prior.levels.find((x) => x.code === code && x.level === level);
    assert.equal(a?.actions, row.actions);
    assert.deepEqual(a?.used, row.methods);
    assert.deepEqual(a?.outcomes, row.outcomes);
    const was = !!a?.won,
      won = !!b?.won;
    const status = !b ? 'unreached' : won ? 'won' : 'stopped';
    const actions = Object.entries(b?.used ?? {}).reduce((n, [k, v]) => n + (fresh(k) ? v : 0), 0);
    used += actions;
    if (won && !was) summary.added++;
    if (was && !won) summary.lost++;
    if (won && !row.teacher) summary.beyondTeacher++;
    summary[status]++;
    if (b && a && !firstDifference && b.start === a.start) {
      const idx = b.trace.findIndex(([cmd], j) => cmd !== a.trace[j]?.[0]);
      if (idx >= 0) firstDifference = [level, idx + 1, a.trace[idx]?.[2], b.trace[idx][2]];
    }
    levels.push({
      code,
      level,
      teacher: row.teacher,
      base: was,
      status,
      actions: b?.actions,
      coordination: actions,
      methods: b?.used,
      outcomes: b?.outcomes,
      referenceOwner: row.referenceOwner,
    });
  }
  if (now.won) summary.winningGames++;
  if (used) summary.teamGames++;
  games.push({
    code,
    target,
    teacher: old.teacher,
    base: ref.won,
    won: now.won,
    delta: now.won - ref.won,
    coordination: used,
    firstDifference,
    reason: now.reason,
  });
}
assert.equal(levels.length, 923);
assert.equal(summary.won, active.summary.won);
assert.equal(summary.won + summary.stopped, active.summary.attempted);
assert.equal(summary.won - base.summary.won, summary.added - summary.lost);
delete base.games;
delete active.games;
const save = (name, data) => writeFileSync(join(out, 'A12' + name), data);
save('.json', JSON.stringify({ source, base, active, summary, games, levels }, null, 2) + '\n');
for (const [rows, suffix] of [
  [games, 'games'],
  [levels, 'levels'],
]) {
  const keys = Object.keys(rows[0]);
  const cell = (v) =>
    '"' + (typeof v === 'object' ? JSON.stringify(v) : String(v ?? '')).replaceAll('"', '""') + '"';
  save(
    '-' + suffix + '.csv',
    [keys.join(','), ...rows.map((r) => keys.map((k) => cell(r[k])).join(','))].join('\n') + '\n',
  );
}
console.log(
  summary,
  base.summary,
  active.summary,
  games.filter((g) => g.delta).map((x) => [x.code, x.delta]),
);
