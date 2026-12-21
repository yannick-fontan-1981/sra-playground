// Offline only: successful reference trajectories never enter the player.
import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import lib from './I3B-library.json' with { type: 'json' };
import reference from './I16b.json' with { type: 'json' };
const [mixed, folder, out, id = 'AN8'] = process.argv.slice(2);
const report = (await import('./' + id + '.json', { with: { type: 'json' } })).default;
const levels = [],
  matrix = new Map(
    lib.entries.map(({ id, name, module, method, group }) => [
      id,
      {
        id,
        name,
        module,
        method,
        group,
        selected: 0,
        confirmed: 0,
        refuted: 0,
        terminal: 0,
        stops: [],
        wins: [],
      },
    ]),
  );
const counts = {};
function read(dir, source, solo) {
  const files = readdirSync(dir, { recursive: true });
  return (game) => {
    const match = files.filter((f) => f.split(/[\\/]/).pop() === game.code + '.active.json');
    assert.equal(match.length, 1);
    const { r, events } = load(
      join(dir, match[0].slice(0, -5)),
      game,
      'active',
      true,
      undefined,
      source,
      solo,
    );
    const stages = [];
    for (const [i, e] of events.entries()) {
      if (e[0] === 'level') stages.push({ start: e[2], won: r.levelStats[stages.length].won, steps: [] });
      if (e[0] === 'effect') {
        const p = solo ? events[i - 1][1] : null;
        stages
          .at(-1)
          .steps.push({
            command: [e[1].id, e[1].data?.x, e[1].data?.y].join('/'),
            strategy: p?.strategy ?? e[3],
            pre: e[4],
            post: e[5],
            ops: p?.operations ?? [],
            alternatives: p?.alternatives,
            verdict: solo ? events[i + 1][1].outcome : null,
          });
      }
    }
    return stages;
  };
}
const old = read(mixed, reference.source, false),
  now = read(folder, report.source, true);
for (const game of catalog) {
  const before = old(game);
  for (const [i, s] of now(game).entries()) {
    const ref = before[i],
      a = s.steps;
    const common = ref?.start === s.start;
    const gap = common
      ? a.findIndex((v, k) => v.command !== ref.steps[k]?.command || v.post !== ref.steps[k]?.post)
      : -1;
    const point = (k) =>
      k >= 0
        ? {
            step: k + 1,
            ours: a[k].strategy,
            command: a[k].command,
            expected: common ? ref.steps[k]?.command : undefined,
            reference: common ? ref.steps[k]?.strategy : undefined,
            sameState: a[k].pre === ref?.steps[k]?.pre,
          }
        : null;
    const used = new Set();
    for (const v of a)
      for (const op of new Set(v.ops)) {
        const m = matrix.get(op);
        assert(m, op);
        m.selected++;
        used.add(op);
        if (v.verdict === 'confirmed' || v.verdict === 'refuted') m[v.verdict]++;
        if (v.verdict === 'credit') m.terminal++;
      }
    const key = game.code + '/' + (i + 1);
    for (const op of used) matrix.get(op)[s.won ? 'wins' : 'stops'].push(key);
    const explorer = (v) => ['frontier', 'repeat'].includes(v.strategy);
    const refused = a.findIndex((v) => v.verdict === 'refuted');
    const fallback = a.findIndex(explorer);
    const reason = s.won
      ? 'won'
      : !a.length
        ? 'no-action'
        : a.every(explorer)
          ? 'only-exploration'
          : refused >= 0
            ? 'refuted'
            : fallback >= 0
              ? 'returns-to-exploration'
              : 'specialist-exhausted';
    counts[reason] = (counts[reason] ?? 0) + 1;
    levels.push({
      key,
      reason,
      teacherWon: !!ref?.won,
      common,
      actions: a.length,
      exploration: a.filter(explorer).length,
      firstGap: point(gap),
      firstRefutation: point(refused),
      firstExploration: point(fallback),
      operations: [...used],
    });
  }
}
const caps = [...matrix.values()];
assert.equal(caps.length, 443);
assert.equal(counts.won, report.summary.won);
assert.equal(levels.length, report.active.summary.attempted);
const summary = {
  counts,
  library: lib.summary.modules,
  selected: caps.filter((c) => c.selected).length,
  unselected: caps.filter((c) => !c.selected).length,
  terminal: caps.filter((c) => c.terminal).length,
  pairedStops: levels.filter((l) => l.reason !== 'won' && l.teacherWon && l.firstGap?.sameState).length,
};
console.log(summary);
writeFileSync(
  join(out, id + '-audit.json'),
  JSON.stringify({ source: report.source, summary, levels, caps }) + '\n',
);
