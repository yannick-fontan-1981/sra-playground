import assert from 'node:assert/strict';
import { start, step, digest, progress } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { context, facts, trainLocal, votes } from '../../../../../src/gsa/goal-views.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const data = [];
const cal = new Map(unpack('AN505').map((g) => [g.code, g.blocks[0]]));
for (const g of unpack('AN586-' + shard)) {
  const [a, b, c] = g.branches.witness;
  if (!a.pass && !b.pass) continue;
  const s = await start(g.code, 1),
    origin = scene(s.b.frame),
    memory = [],
    tests = [],
    pool = new Map();
  let calls = 0;
  for (const r of [a, b, c]) {
    let at = s.b,
      driver;
    const history = [];
    for (const e of r.events) {
      assert.equal(digest(at), e.state);
      const x = facts(context(origin, scene(at.frame), history), e.i);
      const cmd = s.commands[e.i];
      if (!driver) {
        const run = await s.run(cmd);
        driver = run.d;
        at = run.end;
      } else at = await step(driver, cmd);
      calls++;
      assert.equal(digest(at), e.after);
      const item = { i: e.i, facts: x, state: e.state, pass: progress(s.b, at) };
      if (r === c) tests.push({ ...item, path: history.slice() });
      else memory.push(item);
      history.push(e.i);
    }
  }
  const raw = trainLocal(memory);
  const startFacts = context(origin, origin, []);
  const block = cal.get(g.code);
  assert.equal(block.origin.digest, s.root);
  for (const [i, r] of block.results.entries())
    if (!r.pass) memory.push({ state: s.root, i, pass: false, facts: facts(startFacts, i) });
  const rules = trainLocal(memory);
  const known = new Set(memory.map((r) => r.state));
  for (const t of tests) {
    t.votes = votes(rules, t.facts, t.i);
    t.fresh = !known.has(t.state);
  }
  const actions = [...new Set(rules.map((r) => r.i))];
  // Vary one preparation gesture. Collect candidates before querying their last action.
  for (const r of [a, b].filter((r) => r.pass && actions.length)) {
    const path = r.events.slice(0, -1).map((e) => e.i);
    const seqs = path.map((_, k) => path.filter((v, j) => k !== j));
    for (let i = 0; i < s.commands.length; i++)
      for (let k = 0; k < path.length; k++) if (i !== path[k]) seqs.push(path.with(k, i));
    for (const p of seqs.slice(0, 24)) {
      const trial = await follow(s, p);
      calls += trial.edges.length;
      if (!trial.valid || trial.edges.length !== p.length) continue;
      const state = digest(trial.b),
        ctx = context(origin, scene(trial.b.frame), p);
      for (const i of actions) {
        if (!trial.b.availableActionIds.includes(s.commands[i].id)) continue;
        const v = votes(rules, facts(ctx, i), i);
        const disagree = new Set(Object.values(v)).size > 1;
        const key = JSON.stringify([state, i, v]);
        if (!pool.has(key))
          pool.set(key, {
            path: p,
            i,
            state,
            facts: facts(ctx, i),
            votes: v,
            disagree,
            fresh: !known.has(state),
          });
      }
    }
  }
  const probes = [...pool.values()]
    .sort((u, v) => Number(v.disagree) - Number(u.disagree) || Number(v.fresh) - Number(u.fresh))
    .slice(0, 10);
  const remaining = rules.slice();
  for (const t of probes) {
    const reply = await follow(s, [...t.path, t.i]);
    calls += reply.edges.length;
    assert.equal(reply.edges.at(-1).before, t.state);
    t.pass = reply.pass;
    for (let k = remaining.length - 1; k >= 0; k--) {
      const r = remaining[k];
      if (r.i === t.i && t.votes[r.kind] !== t.pass) remaining.splice(k, 1);
    }
  }
  const revised = trainLocal([...memory, ...probes], true);
  for (const t of tests) {
    t.revised = votes(revised, t.facts, t.i);
    t.held = t.fresh && !probes.some((p) => p.state === t.state);
  }
  data.push({ code: g.code, calls, raw, rules, tests, probes, remaining, revised });
}
const id = 'AN592-' + shard;
publish(id + '.json', { games: data.length, digest: store(id, data) });
console.log(
  id,
  data.length,
  data.reduce((x, g) => x + g.calls, 0),
);
