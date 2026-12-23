import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { start } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { toPass } from '../../../../../src/gsa/goal-distances.mjs';
import assert from 'node:assert/strict';
const games = [0, 1, 2].flatMap((j) => unpack('AN566-' + j));
const rows = [],
  old = new Set(read('AN564.json').total.guard.wins);
const calibration = new Map(unpack('AN505').map((t) => [t.code, t.blocks]));
for (const g of games) {
  const successes = [];
  const take = (edges) => {
    if (edges.at(-1).pass) successes.push(edges.map((e) => e.i));
  };
  for (const p of g.paths) take(p);
  for (const t of g.tests) for (const [k, e] of t.edges.entries()) take([...g.paths[k], e]);
  if (!successes.length) continue;
  const trial = await start(g.code, 1);
  const graph = [...g.paths.flat(), ...g.tests.flatMap((t) => t.edges)];
  for (const block of calibration.get(g.code))
    for (const [i, r] of block.results.entries()) {
      if (r?.comparable)
        graph.push({ before: block.origin.digest, i, after: r.digest, valid: true, pass: false });
    }
  const back = toPass(graph, trial.root, 8);
  const probes = new Map();
  let calls = 0;
  async function probe(path) {
    const key = path.join('/');
    if (!probes.has(key)) {
      const result = await follow(trial, path);
      calls += result.edges.length;
      probes.set(key, {
        path,
        pass: result.pass,
        executed: result.edges.length,
        completed: result.b.levelsCompleted,
      });
    }
    return probes.get(key);
  }
  for (const path of successes) assert.ok((await probe(path)).pass);
  if (back.path) back.verified = (await probe(back.path)).pass;
  // Exhaust only the ordered subsequences of observed successful witnesses.
  const seeds = [...successes, ...(back.verified ? [back.path] : [])].sort((a, b) => a.length - b.length);
  let shortest = seeds[0];
  for (const path of seeds) {
    for (let mask = 1; mask < 2 ** path.length; mask++) {
      const sub = path.filter((_, k) => mask & (1 << k));
      if (sub.length >= shortest.length) continue;
      const r = await probe(sub);
      if (r.pass) shortest = sub.slice(0, r.executed);
    }
  }
  const again = await follow(trial, shortest);
  calls += again.edges.length;
  assert.ok(again.pass && again.b.levelsCompleted > 0);
  rows.push({
    code: g.code,
    split: g.split,
    prior: g.prior,
    old: old.has(g.code),
    successes,
    back,
    shortest,
    commands: shortest.map((i) => trial.commands[i]),
    completed: again.b.levelsCompleted,
    calls,
    probes: [...probes.values()],
  });
}
const tests = games.flatMap((g) => g.tests),
  valid = tests.filter((t) => t.persistence);
const types = {};
for (const k of ['first', 'second', 'sequence', 'interaction']) {
  const samples = valid.filter((t) => t.persistence[k]);
  const prior = games.filter((g) => g.prior).flatMap((g) => g.tests.filter((t) => t.persistence?.[k]));
  const summarize = (group) => ({
    n: group.length,
    roles: group.filter((t) => t.persistence[k].role).length,
    values: group.filter((t) => t.persistence[k].values).length,
  });
  types[k] = { all: summarize(samples), prior: summarize(prior) };
}
const divergent = tests.filter((t) => t.edges.some((e) => e.pass) && !t.edges.every((e) => e.pass));
const stats = {
  games: games.length,
  calls: games.reduce((n, g) => n + g.calls, 0),
  continuations: tests.length,
  eligible: games.filter((g) => g.tests.length).length,
  valid: valid.length,
  divergent: divergent.length,
  passTests: tests.filter((t) => t.edges.some((e) => e.pass)).length,
  replayCalls: rows.reduce((n, g) => n + g.calls, 0),
};
assert.equal(new Set(games.map((g) => g.code)).size, 137);
publish('AN569.json', { stats, types, rows });
console.log(JSON.stringify(stats));
for (const r of rows)
  console.log(r.code, r.successes[0].length, r.back.path?.length, r.back.verified, r.shortest.length);
