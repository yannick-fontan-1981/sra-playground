import assert from 'node:assert/strict';
import { start, games, step, digest, comparable, progress } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { response } from '../../../../../src/gsa/causal-sensor.mjs';
import { ColdPolicy, forced, agrees, nominate, contrastOf } from '../../../../../src/gsa/cold-analogy.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const library = [0, 1, 2].flatMap((j) => unpack('AN614-' + j)),
  records = [];
for (const [idx, { code, fold, split }] of games.entries()) {
  if (idx % 3 !== shard) continue;
  const s = await start(code, 1);
  const plan = nominate(library, fold, s.b.frame, s.commands);
  const seal = hash(plan);
  if (plan) assert.notEqual(plan.fold, fold);
  const states = new Map();
  async function trial(agent, prefix, watch = false) {
    const events = [],
      path = [];
    let b = s.b,
      d,
      abort = false;
    for (let t = 0; t < 8; t++) {
      const state = digest(b),
        frame = b.frame;
      const legal = s.commands.flatMap((c, i) => (b.availableActionIds.includes(c.id) ? [i] : []));
      if (!legal.length) break;
      const want = abort ? undefined : prefix[t];
      if (want != null && !legal.includes(want)) abort = true;
      const decision = agent.decide(frame, state, legal, path, events, want);
      const { i, baseline } = decision,
        c = s.commands[i];
      assert.ok(legal.includes(i));
      if (!d) {
        const launch = await s.run(c);
        d = launch.d;
        b = launch.end;
      } else b = await step(d, c);
      const after = digest(b),
        pass = progress(s.b, b),
        valid = comparable(s.b, b);
      const key = path.concat(i).join('/');
      if (states.has(key)) assert.equal(states.get(key), after);
      states.set(key, after);
      const effect = valid ? response(frame, b.frame) : null;
      const e = {
        i,
        state,
        after,
        pass,
        effect,
        baseline,
        forced: want === i,
        status: [b.level, b.levelsCompleted, b.state],
      };
      events.push(e);
      if (!valid || pass) break;
      if (watch && want === i && t >= plan.j && t < prefix.length - 1 && !agrees(plan.expected[t], effect))
        abort = true;
      agent.observe(decision, b.frame, path, e);
      path.push(i);
    }
    return { events, pass: events.some((e) => e.pass), abort };
  }
  const local = new ColdPolicy(s.commands),
    solo = [];
  for (let p = 0; p < 3 && !solo.at(-1)?.pass; p++) solo.push(await trial(local, []));
  const shared = new ColdPolicy(s.commands),
    tests = [];
  for (let p = 0; p < 2 && !tests.at(-1)?.pass; p++) tests.push(await trial(shared, forced(plan, p)));
  const prediction = contrastOf(plan, tests);
  const branches = { solo };
  const cache = new Map();
  for (const arm of ['local', 'direct', 'prefix', 'checked', 'reversed']) {
    if (tests.at(-1)?.pass) {
      branches[arm] = tests;
      continue;
    }
    const commands = forced(plan, 2, arm, prediction.verdict);
    const watch = arm === 'checked' && commands.length > 0;
    const k = JSON.stringify([commands, watch]);
    if (!cache.has(k)) {
      const agent = new ColdPolicy(s.commands);
      Object.assign(agent.model, structuredClone(shared.model));
      agent.memory = shared.memory.slice();
      cache.set(k, await trial(agent, commands, watch));
    }
    branches[arm] = tests.concat(cache.get(k));
  }
  assert.equal(hash(plan), seal);
  records.push({ code, fold, split, plan, seal, prediction, commands: s.commands, branches });
}
const id = 'AN620-' + shard;
publish(id + '.json', { digest: store(id, records), games: records.length });
console.log(
  id,
  records.length,
  records.filter((g) => g.plan).length,
  ...Object.keys(records[0].branches).map(
    (k) =>
      k +
      '=' +
      records
        .filter((g) => g.branches[k].at(-1).pass)
        .map((g) => g.code)
        .join(','),
  ),
);
