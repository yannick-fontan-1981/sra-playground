// Verify the published evidence offline. Extraction uses the archives
// from this checkout in a new private directory. No pilot or engine is run.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, mkdirSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const root = 'docs/hid/HID-13';
const text = (f) => readFileSync(f, 'utf8').replaceAll('\r\n', '\n');
const read = (f) => JSON.parse(text(f));
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
let actions = 0,
  decisions = 0;
function evidence(g, r) {
  const extract = (s) => {
    assert.match(s, /^[0-9a-f]{4096}$/);
    return s.match(/.{64}/g).map((row) => Array.from(row, (k) => parseInt(k, 16)));
  };
  assert.equal(g.source, r.source);
  assert.equal(g.code, r.code);
  assert.equal(g.hash, hash(r.steps));
  assert.equal(g.levels.length, r.summary.levelStats.length);
  assert.equal(
    hash({
      frame: extract(g.levels[0].grids[0]),
      level: 1,
      levelsCompleted: 0,
      state: 'NOT_FINISHED',
      availableActionIds: g.levels[0].allowed,
    }),
    r.opening,
    g.code,
  );
  let prev,
    i = 0;
  const plans = new Map(r.revisions.map((v) => [v.ticket, v]));
  for (const l of g.levels) {
    const stat = r.summary.levelStats[l.level - 1];
    assert.equal(l.budget, r.budgets[l.level - 1]);
    assert.equal(l.won, stat.won);
    assert.equal(l.actions.length, stat.actions);
    assert.equal(l.grids.length, l.actions.length + 1);
    assert.equal(l.won, !!l.actions.at(-1)?.credit);
    if (prev) assert.equal(l.grids[0], prev);
    let menu = l.allowed;
    for (const [j, a] of l.actions.entries()) {
      const label = g.code + ' L' + l.level + ' #' + (j + 1);
      const frame = extract(l.grids[j + 1]);
      const last = i === r.steps.length - 1,
        win = last && r.state === 'WIN',
        state = last ? r.state : 'NOT_FINISHED';
      const level = l.level + Number(a.credit && !win),
        levelsCompleted = l.level - 1 + Number(a.credit),
        availableActionIds = a.allowed ?? l.allowed;
      const step = r.steps[i],
        plan = plans.get('solo/' + (i + 1));
      assert(menu.includes(a.id), label);
      assert.equal(hash({ frame, level, levelsCompleted, state, availableActionIds }), step.after, label);
      assert.equal(l.grids[j] !== l.grids[j + 1], a.changed, label);
      assert.deepEqual(
        [l.level, a.id, a.point, a.changed],
        [step.level, step.action, step.point, step.changed],
        label,
      );
      assert.deepEqual(a.plan, plan, label);
      if (plan) decisions++;
      i++;
      menu = availableActionIds;
    }
    prev = l.grids.at(-1);
    if (l.level < g.levels.length) assert.deepEqual(menu, g.levels[l.level].allowed);
  }
  assert.equal(i, r.steps.length);
  actions += i;
}
const temp = mkdtempSync(join(tmpdir(), 'hid13-check-'));

const extract = (name) => {
  const dir = join(temp, name);
  mkdirSync(dir, { recursive: true });
  execFileSync('tar', ['-xzf', join(root, name + '.tar.gz'), '-C', dir]);
  return dir;
};
const run = (script, ...args) =>
  execFileSync(process.execPath, ['scripts/hid/revision-' + script + '.mjs', ...args], { stdio: 'inherit' });
const verify = (name) => assert.equal(hash(text(join(root, name))), hash(text(join(temp, name))), name);
function catalogue(directory, runs) {
  const { summary, games } = read(join(directory, 'results.json'));
  const frames = JSON.parse(gunzipSync(readFileSync(join(directory, 'frames.json.gz'))));
  actions = decisions = 0;
  for (const g of games) {
    const r = read(join(runs, 'revision-full-' + g.batch, g.code + '.json')).receipt;
    evidence(
      frames.find((v) => v.code === g.code),
      r,
    );
  }
  assert.equal(actions, summary.reports.full.actions);
  assert.equal(decisions, summary.reports.full.decisions);
  console.log(
    'Verified',
    summary.source,
    frames.length,
    'games,',
    actions,
    'public transitions and',
    decisions,
    'recorded predictions',
  );
}
try {
  const runs = extract('runs'),
    views = extract('views'),
    waves = extract('waves');
  const results = join(temp, 'results.json');
  run('report', runs, results);
  verify('results.json');
  run('waves', waves, join(temp, 'waves.json'), results);
  verify('waves.json');
  copyFileSync(join(root, 'frames.json.gz'), join(temp, 'frames.json.gz'));
  run('robustness', views, join(temp, 'views.json'), temp);
  verify('views.json');
  catalogue(temp, runs);
  const axes = join(temp, 'axes'),
    series = extract('axes/runs'),
    path = join(axes, 'results.json');
  run('report', series, path, 'axes');
  verify('axes/results.json');
  run('waves', waves, join(axes, 'waves.json'), results, path);
  verify('axes/waves.json');
  copyFileSync(join(root, 'axes', 'frames.json.gz'), join(axes, 'frames.json.gz'));
  run('robustness', series, join(axes, 'views.json'), axes, views);
  verify('axes/views.json');
  catalogue(axes, series);
  const limited = extract('axes/restricted/runs');
  run('restricted', limited, series, join(axes, 'restricted', 'results.json'));
  verify('axes/restricted/results.json');
  const restricted = read(join(axes, 'restricted', 'results.json'));
  const comparison = read(path).games;
  const advanced = comparison.filter((g) => g.runs.full.won > g.runs.base.won);
  const victories = advanced
    .filter((g) => g.runs.full.state === 'WIN')
    .map((g) => g.code)
    .sort();
  assert.deepEqual(restricted.gains, advanced.map((g) => g.code).sort());
  assert.deepEqual(restricted.wins, victories);
  assert.deepEqual(restricted.matching, victories);
  assert.deepEqual(restricted.different, restricted.gains);
  assert.deepEqual(restricted.losses, []);
  for (const code of restricted.gains) {
    const g = restricted.games.find((x) => x.code === code);
    assert(g.full.prefix);
    assert.equal(g.full.won, advanced.find((x) => x.code === code).runs.full.won);
  }
  console.log(
    'Verified',
    restricted.games.length,
    'restricted pairs and',
    restricted.actions,
    'identical actions in',
    victories.length,
    'new wins',
  );
  const captures = extract('axes/projections');
  const { games, totals } = read(join(axes, 'views.json'));
  assert.equal(readdirSync(captures).length, games.length * totals.length);
  actions = decisions = 0;
  let expected = 0,
    issued = 0;
  for (const g of games)
    for (const { mode } of totals) {
      const r = read(join(series, 'orientation-treatment-' + g.code, mode, g.code + '.json')).receipt;
      const packet = JSON.parse(gunzipSync(readFileSync(join(captures, mode + '-' + g.code + '.json.gz'))));
      assert.equal(packet.arm, mode);
      evidence(packet, r);
      expected += g[mode].fullSteps;
      issued += g[mode].fullDecisions;
    }
  assert.equal(actions, expected);
  assert.equal(decisions, issued);
  console.log(
    'Verified',
    games.length * totals.length,
    'additional projected games,',
    actions,
    'public transitions and',
    decisions,
    'recorded predictions',
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
