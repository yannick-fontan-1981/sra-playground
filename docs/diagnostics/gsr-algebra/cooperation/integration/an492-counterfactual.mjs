import { start, comparable, step, progress, digest } from './an469-native.mjs';
import { unpack } from './an352-io.mjs';
import { read, publish } from './an316-io.mjs';
import { calibrated, profiles, rankRoles } from '../../../../../src/gsa/actor-response.mjs';
import { outcome } from '../../../../../src/gsa/opening-laws.mjs';
import { equal } from '../../../../../src/gsa/learn-motion.mjs';
import assert from 'node:assert/strict';
const checks = [];
for (const { code, fold, branches } of unpack('AN491')) {
  const { actor, repeat } = branches;
  const at = actor.path.findIndex((x, j) => x !== repeat.path[j]);
  if (at < 0) continue;
  const scene = await start(code, 1);
  const chosen = actor.path[at],
    base = repeat.path[at];
  const prefix = actor.path.slice(0, at);
  const simple = scene.commands.findIndex((c, j) => c.id <= 4 && !prefix.includes(j));
  const model = read('AN481.json').models.find((m) => !m.folds.includes(fold));
  const trials = [];
  let initial = null;
  for (const [i, c] of scene.commands.entries()) {
    const path = actor.path.slice();
    path[at] = i;
    let b = scene.b,
      d,
      forecast = null,
      actual = null;
    const memory = new Map();
    for (const [j, id] of path.entries()) {
      const cmd = scene.commands[id];
      if (!b.availableActionIds.includes(cmd.id)) break;
      const before = b.frame;
      if (j === at) {
        initial ??= digest(b);
        assert.equal(initial, digest(b));
        const roles = profiles(before, b.availableActionIds, scene.commands)[i];
        forecast = calibrated(rankRoles(roles, model), roles, cmd, [...memory.values()].slice(-2));
      }
      if (d) b = await step(d, cmd);
      else {
        const a = await scene.run(cmd);
        b = a.end;
        d = a.d;
      }
      if (!comparable(scene.b, b)) break;
      const observed = outcome(before, b.frame);
      if (j === at && forecast) actual = observed.get(forecast.role) ?? null;
      if (cmd.id <= 4) memory.set(cmd.id, { c: cmd, actual: Object.fromEntries(observed) });
    }
    trials.push({
      i,
      command: c.id,
      progress: progress(scene.b, b),
      status: [b.level, b.levelsCompleted, b.state],
      predicted: forecast?.v ?? null,
      actual,
      exact: !!actual && equal(actual, forecast.v),
    });
  }
  assert.equal(trials[chosen].progress, actor.pass);
  checks.push({ code, at, chosen, base, simple, path: actor.path.map((i) => scene.commands[i].id), trials });
}
publish('AN492-counterfactual.json', { checks });
console.log(checks.length, checks.filter((g) => g.trials[g.chosen].exact).length);
for (const g of checks.filter((g) => g.trials.some((t) => t.progress)))
  console.log(
    g.code,
    g.path,
    g.trials.filter((t) => t.progress).map((t) => t.command),
    JSON.stringify(g.trials[g.chosen]),
    g.simple === g.chosen,
  );
