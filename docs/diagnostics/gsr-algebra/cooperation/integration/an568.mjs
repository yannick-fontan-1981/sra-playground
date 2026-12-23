import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { follow } from './an565-native.mjs';
import { toPass } from '../../../../../src/gsa/goal-distances.mjs';
const derived = process.argv.includes('--derived');
const active = process.argv.includes('--active');
const samples = active
  ? read('AN576-replay.json').checks.filter((c) => !c.trials.some((t) => t.arm === 'reference'))
  : derived
    ? read('AN569.json').rows
    : read('AN564-replay.json').checks;
const rows = [];
for (const code of new Set(samples.map((s) => s.code))) {
  const s = await start(code, 1),
    traces = [],
    routes = [],
    witnesses = [];
  let calls = 0;
  const run = async (path) => {
    const t = await follow(s, path);
    calls += t.edges.length;
    return t;
  };
  for (const sample of samples.filter((t) => t.code === code)) {
    const path = sample.commands.map((c) =>
      s.commands.findIndex((d) => JSON.stringify(d) === JSON.stringify(c)),
    );
    assert.ok(path.every((i) => i >= 0));
    const original = await run(path);
    assert.ok(original.pass);
    witnesses.push(...original.edges);
    const steps = [];
    for (const [k, i] of path.entries()) {
      const edge = original.edges[k],
        controls = [];
      for (const [j] of s.commands.entries()) {
        if (i === j) continue;
        const alt = path.with(k, j),
          r = await run(alt);
        if (r.edges.length <= k) continue;
        const test = r.edges[k];
        assert.equal(edge.before, test.before);
        const known = r.edges.length === path.length || !r.valid;
        controls.push({
          j,
          n: test.n,
          equal: edge.n !== null && test.n === edge.n,
          pass: known ? r.pass : null,
        });
        traces.push(...r.edges);
      }
      const measured = controls.filter((c) => c.pass !== null);
      const matched = measured.filter((c) => c.equal);
      const lift = (a) => (a.length ? a.filter((c) => !c.pass).length / a.length : null);
      steps.push({ i, n: edge.n, controls, contribution: lift(measured), matched: lift(matched) });
    }
    routes.push({ path, steps });
  }
  // Remove the original winning sequences. Regress through independently
  // executed substitution traces. A different prefix may reach a known suffix.
  const replay = async (edges) => {
    const r = toPass(edges, s.root, 8);
    if (!r.path) return r;
    const t = await run(r.path);
    return { ...r, pass: t.pass, verbatim: routes.some((g) => g.path.join() === r.path.join()) };
  };
  const training = await replay(witnesses),
    controlsOnly = await replay(traces),
    union = await replay([...witnesses, ...traces]);
  rows.push({ code, routes, training, controlsOnly, union, calls });
}
const steps = rows.flatMap((r) => r.routes.flatMap((t) => t.steps)),
  controls = steps.flatMap((t) => t.controls);
const stats = {
  games: rows.length,
  routes: samples.length,
  steps: steps.length,
  calls: rows.reduce((n, g) => n + g.calls, 0),
  controls: controls.length,
  unknown: controls.filter((t) => t.pass == null).length,
  necessary: steps.filter((t) => t.contribution === 1).length,
  matched: controls.filter((t) => t.equal && t.pass != null).length,
  matchedLosses: controls.filter((t) => t.equal && t.pass === false).length,
};
publish(active ? 'AN576-swaps.json' : derived ? 'AN570.json' : 'AN568.json', { stats, rows });
console.log(JSON.stringify(stats));
