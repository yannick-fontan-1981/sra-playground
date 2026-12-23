import assert from 'node:assert/strict';
import series, { view } from './an682.mjs';
import { cat } from './an670.mjs';
import { bank, command } from './an662-replay.mjs';
import { start } from './an469-native.mjs';
import { prepare, play } from './an677-world.mjs';
import { unpack } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import { lessons } from '../../../../../src/gsa/interaction-conditions.mjs';
import { exemplars } from '../../../../../src/gsa/action-contrast.mjs';
import { train } from '../../../../../src/gsa/role-cues.mjs';
const alt = process.argv.includes('--replicate'),
  j = Number(alt);
const old = cat(656 + j),
  base = cat(j ? '671-alt' : 671),
  rows = cat(680 + j),
  points = unpack('AN653'),
  samples = cat(664),
  sources = read('AN678.json');
const confirmed = [],
  removals = [];
for (const [i, g] of old.entries()) {
  const arms = view(g, rows[i], base[i]),
    wins = Object.entries(arms).filter(([, r]) => r.pass);
  if (!wins.length) continue;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
    cache = bank(s);
  const paths = new Map();
  for (const [k, t] of wins) {
    const events = g.tests.find((b) => b.pass)?.events ?? t.trace;
    const path = events.map((e) => command(s, e)),
      r = await cache.run(path);
    assert.ok(r.pass);
    assert.deepEqual(
      r.after,
      events.map((e) => e.after),
    );
    const id = hash(path);
    if (!paths.has(id)) {
      const pivotal = [];
      if (g.pointer)
        for (let n = 0; n < path.length; n++)
          if (!(await cache.run(path.filter((_, m) => n !== m))).pass) pivotal.push(n + 1);
      paths.set(id, { id, length: path.length, pivotal, arms: [] });
    }
    paths.get(id).arms.push(k);
  }
  confirmed.push({ code: g.code, paths: [...paths.values()], cost: cache.calls });
  if (!g.pointer || !arms.transfer.pass) continue;
  const ctx = await prepare(g, alt);
  const folds = [...new Set(arms.transfer.trace.flatMap((e) => e.from))];
  assert.ok(!folds.includes(g.fold));
  async function test(drop, perturb = false) {
    const cues = train(sources, g.fold, drop);
    if (perturb) for (const t of cues) t.weights = t.weights.slice(1).concat(t.weights[0]);
    const t = await play(
      ctx,
      lessons(points, g.fold, drop),
      exemplars(samples, g.fold, drop),
      cues,
      'transfer',
    );
    if (!drop.length && !perturb) assert.deepEqual(JSON.parse(JSON.stringify(t)), arms.transfer);
    return {
      won: t.pass,
      changed: hash(t.trace.map((e) => e.point)) !== hash(arms.transfer.trace.map((e) => e.point)),
    };
  }
  const fresh = await test([]),
    without = await test([...new Set(old.map((g) => g.fold))]),
    perturbed = await test([], true),
    bySource = [];
  for (const fold of folds) bySource.push({ fold, ...(await test([fold])) });
  removals.push({ code: g.code, split: g.split, fresh, without, perturbed, bySource });
}
const data = { matched: series[j].digest, confirmed, removals };
publish(alt ? 'AN683-alt.json' : 'AN683.json', data);
console.log('native wins', confirmed.length, 'transfer checks', removals.length);
