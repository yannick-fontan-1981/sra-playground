// Post-run comparison only. Neither teacher actions nor hashes enter the controller.
import assert from 'node:assert/strict';
import { isDeepStrictEqual as same } from 'node:util';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import previous from './A11.json' with { type: 'json' };
const a12 = process.argv.includes('--a12');
const report = a12 ? (await import('./A12.json', { with: { type: 'json' } })).default : previous;
import teacher from './I16b.json' with { type: 'json' };
const [mixed, solo, out] = process.argv.slice(2);
function reader(folder, source, alone) {
  const files = readdirSync(folder, { recursive: true });
  return (game) => {
    const file = files.find((f) => f.endsWith(game.code + '.active.json'));
    const { events, r } = load(
      join(folder, file.slice(0, -5)),
      game,
      'active',
      true,
      undefined,
      source,
      alone,
    );
    const stages = [];
    let last;
    for (const e of events) {
      if (e[0] === 'level') stages.push({ start: e[2], actions: [] });
      if (e[0] === 'pilot') last = e[1].strategy;
      if (e[0] === 'effect')
        stages.at(-1).actions.push({ method: alone ? last : e[3], command: e[1], before: e[4], after: e[5] });
    }
    for (const [i, s] of stages.entries()) {
      s.won = i < r.levels;
      assert.equal(s.actions.length, r.levelStats[i].actions);
    }
    return stages;
  };
}
const reference = reader(mixed, teacher.source, false),
  active = reader(solo, a12 ? report.source : report.third.source, true);
const table = [],
  summary = {},
  firstMissing = {};
for (const game of catalog) {
  const a = reference(game),
    b = active(game);
  for (const [i, s] of b.entries()) {
    const t = a[i];
    if (!t?.won) continue;
    let kind = 'other-start',
      n = 0,
      method = '',
      strategy = '';
    if (s.start === t.start) {
      const limit = Math.min(s.actions.length, t.actions.length);
      kind = 'same';
      for (; n < limit; n++) {
        const l = t.actions[n],
          r = s.actions[n];
        if (l.before !== r.before) {
          kind = 'other-return';
          break;
        }
        if (!same(l.command, r.command)) {
          kind = 'different';
          method = l.method;
          strategy = r.method;
          break;
        }
        if (l.after !== r.after) {
          kind = 'other-return';
          break;
        }
      }
      if (n === limit && s.actions.length !== t.actions.length) kind = 'prefix';
    }
    const key = (s.won ? 'win' : 'stop') + '/' + kind;
    summary[key] = (summary[key] ?? 0) + 1;
    if (!s.won && method) firstMissing[method] = (firstMissing[method] ?? 0) + 1;
    table.push({
      game: game.code,
      level: i + 1,
      won: s.won,
      kind,
      commonActions: n,
      mixedLength: t.actions.length,
      autonomousLength: s.actions.length,
      firstTeacherMethod: method,
      firstAutonomousMethod: strategy,
    });
  }
}
assert.equal(table.filter((x) => x.won).length, report.summary.won - report.summary.beyondTeacher);
const keys = Object.keys(table[0]);
writeFileSync(
  join(out, a12 ? 'A12-divergences.csv' : 'A11-divergences.csv'),
  [keys.join(','), ...table.map((x) => keys.map((k) => x[k]).join(','))].join('\n') + '\n',
);
console.log(
  summary,
  Object.entries(firstMissing)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6),
);
