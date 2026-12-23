import { start, digest } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { describe, applies } from '../../../../../src/gsa/local-trigger.mjs';
import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { store, unpack } from './an352-io.mjs';
import assert from 'node:assert/strict';
const seeds = unpack('AN585'),
  data = [];
const shard = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
for (const [j, code] of [...new Set(seeds.map((g) => g.code))].entries()) {
  if (j % 3 !== shard) continue;
  const s = await start(code, 1),
    n = s.commands.length;
  let pool = [[]],
    paths = [];
  for (let t = 1; t <= 5; t++) {
    pool = pool.flatMap((p) => s.commands.map((_, i) => [...p, i]));
    paths.push(
      ...pool
        .map((p) => ({ p, h: hash(p) }))
        .sort((a, b) => (a.h < b.h ? -1 : 1))
        .slice(0, 12)
        .map((a) => a.p),
    );
  }
  const local = seeds.filter((g) => g.code === code),
    rules = new Map();
  for (const g of local) {
    const i = g.path.at(-1);
    if (!g.need) continue;
    const key = JSON.stringify([i, g.need]);
    if (!rules.has(key)) rules.set(key, { i, need: g.need, known: new Set(), examples: [] });
    const r = rules.get(key);
    for (const k of [g.positive.state, ...g.negatives.map((e) => e.state), ...g.hold.map(([k]) => k)])
      r.known.add(k);
  }
  let calls = 0;
  for (const p of paths) {
    const before = await follow(s, p);
    calls += before.edges.length;
    if (!before.valid || before.edges.length !== p.length) continue;
    const state = digest(before.b),
      facts = describe(scene(before.b.frame));
    for (const { i, need, known, examples } of rules.values()) {
      if (!before.b.availableActionIds.includes(s.commands[i].id)) continue;
      const predicts = applies(need, facts);
      const alt = s.commands
        .map((_, x) => (i + x + 1) % n)
        .find((x) => x !== i && before.b.availableActionIds.includes(s.commands[x].id));
      if (alt == null) continue;
      const outcomes = [];
      for (const action of [i, alt]) {
        const r = await follow(s, [...p, action]);
        calls += r.edges.length;
        assert.equal(r.edges[p.length].before, state);
        outcomes.push(r.pass);
      }
      examples.push({ p, state, fresh: !known.has(state), predicts, alt, outcomes });
    }
  }
  data.push({
    code,
    calls,
    rules: [...rules.values()].map(({ i, need, examples }) => ({ i, need, examples })),
  });
}
const id = 'AN585-contrast-' + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  data.reduce((x, g) => x + g.calls, 0),
);
