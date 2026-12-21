// Report only. Inputs are the verified archives and operation ledgers.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const [out, last = '56'] = process.argv.slice(2);
const read = (file) => JSON.parse(readFileSync(join(out, file + '.json')));
const rows = [],
  jobs = [];
const value = (x) => '"' + String(x ?? '').replaceAll('"', '""') + '"';
function csv(suffix, data) {
  const keys = Object.keys(data[0]);
  writeFileSync(
    join(out, 'AN' + last + '-' + suffix + '.csv'),
    [keys.join(','), ...data.map((r) => keys.map((k) => value(r[k])).join(','))].join('\n') + '\n',
  );
}
const aggregate = (xs, key) =>
  xs.reduce((m, x) => {
    m[key(x)] = (m[key(x)] ?? 0) + 1;
    return m;
  }, {});
const levels = (l) => l.code + '/' + l.level;
let prev = read('AN8'),
  r,
  a;
for (const n of [26, 40, 51, 56].filter((x) => x <= Number(last))) {
  const id = 'AN' + n;
  r = read(id);
  a = read(id + '-audit');
  const timing = read(id + '-actions');
  assert.equal(timing.runs[0].headSha, r.source);
  assert.equal(a.source, r.source);
  assert.equal(a.caps.length, 443);
  assert.equal(r.levels.length, 923);
  const s = r.summary;
  const same = prev.levels.map((l, i) => {
    assert.equal(levels(l), levels(r.levels[i]));
    return l.status === 'won';
  });
  const add = r.levels.filter((l, i) => l.status === 'won' && !same[i]);
  const loss = r.levels.filter((l, i) => l.status !== 'won' && same[i]);
  const arms = ['base', 'observe', 'active', ...(r.off ? ['off'] : [])];
  for (const arm of arms) assert.equal(r[arm].summary.authority, 0);
  assert.equal(r.games.length, 137);
  assert.equal(r.base.summary.won, 105);
  assert.equal(timing.whole.batches, arms.length * 24);
  for (const j of timing.runs[0].jobs) {
    if (j.name.startsWith('replay (')) {
      assert.equal(j.conclusion, 'success');
      jobs.push([Date.parse(j.startedAt), 1], [Date.parse(j.completedAt), -1]);
    }
  }
  rows.push({
    id,
    base: r.base.summary.won,
    local: r.observe.summary.won,
    active: s.won,
    other: r.off?.summary.won,
    comparedToPrevious: add.map(levels),
    lost: loss.map(levels),
    activeVsLocal: s.analogAdded - s.analogLost,
    trials: arms.length * 137,
    wall: timing.whole.wallSeconds,
    peak: timing.whole.peak,
    cumulative: timing.whole.jobSeconds,
    operations: a.summary.selected,
    authority: 0,
    source: r.source,
    run: timing.runs[0].url,
  });
  prev = r;
}
const decisions = r.decisions.filter((x) => x.arm === 'active');
const ties = decisions.filter((x) => x.proposal);
const moves = decisions.filter((x) => x.kind === 'rear' && x.distance === 1);
const attention = decisions.filter((x) => x.causal);
let live = 0,
  peak = 0;
for (const [, k] of jobs.sort((a, b) => a[0] - b[0] || a[1] - b[1])) {
  live += k;
  peak = Math.max(peak, live);
}
assert.equal(live, 0);
const stats = {
  campaigns: rows,
  totals: {
    runs: rows.reduce((n, x) => n + x.trials, 0),
    jobs: jobs.length / 2,
    peak,
    wallSum: rows.reduce((n, x) => n + x.wall, 0),
    runnerSeconds: rows.reduce((n, x) => n + x.cumulative, 0),
  },
  audit: a.summary,
  newSinceAN8: r.levels.filter((x) => !x.base && x.status === 'won').map(levels),
  newVsTeacher: r.levels.filter((x) => !x.teacher && x.status === 'won').map(levels),
  teacherRemaining: r.levels.filter((x) => x.teacher && x.status !== 'won').length,
  byMethod: aggregate(decisions, (x) => x.kind),
  causalMarks: aggregate(
    attention.flatMap((x) => x.causal.coherences),
    (x) => x,
  ),
  choices: attention.filter((x) => x.plans >= 2).length,
  directRear: aggregate(moves, (x) => x.verdict),
  directAN8: aggregate(
    r.proofs.filter((x) => x.distance === 1),
    (x) => x.outcome,
  ),
  ties: ties.length,
  changed: ties.filter((x) => x.local !== x.axis).length,
  identicalOriginsWonDifferently: r.levels.filter((x) => x.divergent).map(levels),
  secondaryOnly: r.levels.filter((x) => x.secondaryWon && x.status !== 'won').map(levels),
  differentLocal: r.games.filter((g) => g.firstDifference).map((g) => g.code),
  calls: r.active.calls,
  modules: [...new Set(Object.keys(r.active.calls).map((k) => k.split('/')[0]))],
  selected: a.caps.filter((x) => x.selected).map((x) => x.id),
};
for (const x of a.caps) assert.equal(x.selected, r.active.tags[x.id] ?? 0);
csv(
  'capacites',
  a.caps.map(({ id, name, group, module, method, selected, confirmed, refuted, terminal, wins, stops }) => ({
    id,
    name,
    group,
    module,
    method,
    selected,
    confirmed,
    refuted,
    terminal,
    wonLevels: wins.length,
    stoppedLevels: stops.length,
  })),
);
csv(
  'ecarts',
  r.levels
    .filter(
      (x) =>
        x.divergent ||
        x.base !== (x.status === 'won') ||
        x.difference ||
        (x.secondaryWon && x.status !== 'won'),
    )
    .map((x) => ({
      jeu: x.code,
      niveau: x.level,
      AN8: x.base,
      local: x.localWon,
      principal: x.status,
      secondaire: x.secondaryWon,
      commandes: x.actions,
      autre: x.secondaryActions,
      autreChemin: x.divergent,
      premierEcartLocal: x.difference?.step,
    })),
);
writeFileSync(join(out, 'AN' + last + '-bilan.json'), JSON.stringify(stats, null, 2) + '\n');
console.log(
  stats.totals,
  stats.byMethod,
  stats.causalMarks,
  stats.ties,
  stats.changed,
  stats.modules,
  stats.selected.length,
);
