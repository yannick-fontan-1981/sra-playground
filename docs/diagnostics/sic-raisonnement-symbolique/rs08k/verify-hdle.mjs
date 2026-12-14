import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.argv[2],
  agent = '8bb948de5e9c470fa79003420b144ce206b8d16b',
  game = 'aec9317a74aa13ae53c085adbe59879b54b12b46';
const read = (file) => readFileSync(join(root, file), 'utf8');
function check(rev, ...paths) {
  const tree = execFileSync('git', ['ls-tree', '-r', rev, '--', ...paths], { encoding: 'utf8' })
    .trim()
    .split('\n');
  assert.ok(tree.length > 1);
  for (const row of tree) {
    const [head, file] = row.split('\t');
    const b = readFileSync(join(root, file));
    const hash = createHash('sha1')
      .update('blob ' + b.length + '\0')
      .update(b)
      .digest('hex');
    assert.equal(hash, head.split(' ').at(-1), file);
  }
  return tree.length;
}
const sourceCounts = {
  solver: check(agent, 'src/sic'),
  game: check(game, 'src/runtime/native-game-dispatcher.ts', 'src/games/hdle'),
};
const { createGameDispatcher } = await import(
  pathToFileURL(join(root, 'src/runtime/native-game-dispatcher.ts')).href
);
const host = createGameDispatcher(async () => {
  throw Error('unexpected backend');
});
const origin = await host.dispatch({ type: 'load', code: 'HDLE', level: 1 });
const r = JSON.parse(read('HDLE-active.json'));
assert.equal(r.revision, agent);
assert.equal(r.code, origin.gameCode);
assert.equal(origin.level, 1);
assert.equal(r.target, origin.levelCount);
assert.equal(r.cap, 240);
assert.equal(r.mode, 'active');
assert.equal(r.workers, 1);
assert.equal(r.credit, r.levels.filter((l) => l.won).length);
const tickets = read('HDLE.actions').trim().split(/\r?\n/).map(JSON.parse);
assert.deepEqual(tickets, r.audit.events);
assert.equal(
  r.levels.reduce((n, l) => n + l.actions, 0),
  tickets.length,
);
const count = (arr) =>
  arr.reduce((a, k) => {
    a[k] = (a[k] ?? 0) + 1;
    return a;
  }, {});
const levels = r.levels.map((l, i) => {
  assert.equal(l.level, i + 1);
  const steps = tickets.filter((e) => e.level === l.level);
  assert.equal(l.actions, steps.length);
  const frames = steps.map((e) => e.ref.split(':frame:')[1]);
  const keys = new Set();
  const duplicates = [];
  for (const [j, e] of steps.entries()) {
    assert.ok(e.digest && e.plan && frames[j] && e.index < 16);
    const key = JSON.stringify([frames[j], e.action]);
    if (keys.has(key)) duplicates.push(j + 1);
    keys.add(key);
  }
  return {
    ...l,
    distinctFrames: new Set(frames).size,
    repeated: duplicates.length,
    firstRepeat: duplicates[0] ?? null,
    families: count(steps.map((e) => e.family)),
    commands: count(steps.map((e) => e.action.id)),
    questions: count(steps.flatMap((e) => e.questions)),
    continued: steps.filter((e) => e.index > 0).length,
  };
});
const summary = {
  agent,
  game,
  sourceCounts,
  mode: r.mode,
  workers: r.workers,
  target: r.target,
  credit: r.credit,
  reason: r.reason,
  cap: r.cap,
  peakKiB: r.peakKiB,
  openings: r.audit.openings.length,
  levels,
};
const dest = new URL('hdle.json', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(dest, JSON.stringify(summary, null, 2) + '\n');
assert.deepEqual(summary, JSON.parse(readFileSync(dest, 'utf8')));
console.log(summary.credit, summary.reason, summary.openings, levels);
