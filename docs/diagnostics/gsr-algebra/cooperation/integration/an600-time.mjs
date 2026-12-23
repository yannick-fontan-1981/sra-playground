import { start, digest, progress, step, comparable } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { temporalRule, interventionPaths } from '../../../../../src/gsa/ordered-trigger.mjs';
import { context, facts, votes } from '../../../../../src/gsa/goal-views.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const ref = unpack('AN576-protected-' + shard),
  contrast = unpack('AN599-' + shard),
  data = [];
for (const g of unpack('AN592-' + shard)) {
  const s = await start(g.code, 1);
  const origin = scene(s.b.frame);
  const rows = g.probes.concat(contrast.find((t) => t.code === g.code).examples);
  const excluded = new Set(g.tests.map((e) => e.path.join('/')));
  for (const r of ref.find((t) => t.code === g.code).branches.protected.slice(0, 2)) {
    const path = [];
    for (const e of r.events) {
      rows.push({ path: path.slice(), state: e.state, i: e.i, pass: e.pass });
      path.push(e.i);
    }
  }
  const known = new Set([...rows, ...g.tests].map((e) => e.state));
  for (const e of rows) excluded.add(e.path.join('/'));
  const results = [];
  let calls = 0;
  for (const i of new Set(rows.filter((e) => e.pass).map((e) => e.i))) {
    const need = temporalRule(rows, i);
    if (!need) continue;
    const paths = rows.filter((e) => e.i === i && e.pass).map((e) => e.path);
    const commands = [...new Set([i, ...paths.flat(), ...s.commands.keys()])];
    const tests = [];
    for (const { path, prediction } of interventionPaths(paths, commands, excluded, need, i)) {
      let b = s.b,
        d,
        done = 0;
      for (const j of path) {
        if (!b.availableActionIds.includes(s.commands[j].id)) break;
        if (!d) {
          const r = await s.run(s.commands[j]);
          b = r.end;
          d = r.d;
        } else b = await step(d, s.commands[j]);
        done++;
        calls++;
        if (!comparable(s.b, b)) break;
      }
      if (!comparable(s.b, b) || done !== path.length || !b.availableActionIds.includes(s.commands[i].id))
        continue;
      const state = digest(b);
      const prior = votes(g.revised, facts(context(origin, scene(b.frame), path), i), i);
      const end = await step(d, s.commands[i]);
      calls++;
      tests.push({ path, prediction, prior, state, fresh: !known.has(state), pass: progress(s.b, end) });
    }
    results.push({ i, need, tests });
  }
  data.push({ code: g.code, calls, results });
}
const id = 'AN600-time-' + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  data.reduce((x, g) => x + g.calls, 0),
);
