import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { start, step, digest, comparable, progress } from './an469-native.mjs';
import assert from 'node:assert/strict';
const plans = process.argv.includes('--plans');
const finish = process.argv.includes('--finish');
const objectives = process.argv.includes('--objectives');
const goals = process.argv.includes('--goals');
const pairs = process.argv.includes('--pairs');
const discovery = process.argv.includes('--discovery');
const archive = [];
for (const prefix of plans
  ? ['AN610-', 'AN611-', 'AN612-fixed-', 'AN612-new-', 'AN612-control-fixed-', 'AN612-control-new-']
  : finish
    ? ['AN597-', 'AN598-']
    : objectives
      ? ['AN586-', 'AN587-']
      : goals
        ? ['AN574-', 'AN576-', 'AN576-protected-']
        : pairs
          ? ['AN562-', 'AN564-guard-']
          : discovery
            ? ['AN550-', 'AN551-live-']
            : ['AN538-', 'AN539-', 'AN540-adaptive-']) {
  for (const [j, g] of [0, 1, 2].flatMap((i) => unpack(prefix + i)).entries()) {
    if (!archive[j]) archive.push({ code: g.code, split: g.split, routes: new Map() });
    const target = archive[j];
    assert.equal(target.code, g.code);
    for (const [arm, runs] of Object.entries(g.branches))
      for (const [p, r] of runs.entries()) {
        if (!r.pass) continue;
        const key = r.events.map((e) => e.i).join('/');
        if (!target.routes.has(key)) target.routes.set(key, { events: r.events, trials: [] });
        target.routes.get(key).trials.push({ arm, trial: p + 1, ...(finish || plans ? { prefix } : {}) });
      }
  }
}
if (plans)
  for (let shard = 0; shard < 3; shard++)
    for (const g of [...unpack('AN605-' + shard), ...unpack('AN612-local-' + shard)]) {
      const target = archive.find((t) => t.code === g.code);
      for (const c of g.cases)
        for (const [arm, r] of Object.entries(c.branches)) {
          if (!r.pass) continue;
          const key = r.events.map((e) => e.i).join('/');
          if (!target.routes.has(key)) target.routes.set(key, { events: r.events, trials: [] });
          target.routes.get(key).trials.push({ arm, first: c.first, prefix: 'AN605-' });
        }
    }
const checks = [];
for (const { code, split, routes } of archive) {
  if (!routes.size) continue;
  const s = await start(code, 1);
  for (const { events, trials } of routes.values()) {
    let b = s.b,
      d;
    const commands = [];
    for (const e of events) {
      assert.equal(e.state, digest(b));
      assert.ok(comparable(s.b, b));
      const c = s.commands[e.i];
      commands.push(c);
      assert.ok(b.availableActionIds.includes(c.id));
      if (!d) {
        const launch = await s.run(c);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, c);
      assert.equal(digest(b), e.after);
    }
    assert.ok(progress(s.b, b) && b.levelsCompleted > 0);
    checks.push({ code, split, trials, commands, level: b.level, completed: b.levelsCompleted });
  }
}
const stats = {
  games: new Set(checks.map((c) => c.code)).size,
  paths: checks.length,
  passed: checks.flatMap((c) => c.trials).length,
};
publish(
  plans
    ? 'AN612-replay.json'
    : finish
      ? 'AN600-replay.json'
      : objectives
        ? 'AN588-replay.json'
        : goals
          ? 'AN576-replay.json'
          : pairs
            ? 'AN564-replay.json'
            : discovery
              ? 'AN552-replay.json'
              : 'AN540-replay.json',
  {
    stats,
    checks,
  },
);
console.log(JSON.stringify(stats));
