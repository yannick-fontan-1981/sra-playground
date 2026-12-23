import assert from 'node:assert/strict';
import { cat, prior, physical } from './an670.mjs';
import { opening, trial } from './an667-world.mjs';
import { bank, command, subsets } from './an662-replay.mjs';
import { anchors, lessons } from '../../../../../src/gsa/interaction-conditions.mjs';
import { exemplars } from '../../../../../src/gsa/action-contrast.mjs';
import { pairedPoint } from '../../../../../src/gsa/procedure-compression.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { start } from './an469-native.mjs';
import { follow } from './an565-native.mjs';
const alt = process.argv.includes('--replicate'),
  suffix = alt ? '-alt' : '';
const rows = cat('671' + suffix),
  old = cat(alt ? 657 : 656),
  points = unpack('AN653'),
  samples = cat(664);
const previous = read('AN660.json').series[Number(alt)].attribution.flatMap((t) =>
  t.essential.map((a) => a.fold),
);
const wins = [],
  checks = [];
for (const [idx, g] of rows.entries()) {
  const joint = g.branches.joint;
  const base = prior(old[idx]);
  const runs = joint
    ? Object.entries(g.branches)
        .filter(([k, r]) => r.pass)
        .map(([arm, r]) => ({ arm, events: physical(r) }))
    : base.pass
      ? [{ arm: 'joint', events: base.events }]
      : [];
  if (!runs.length) continue;
  const novel = joint?.pass && !base.pass;
  const { s, tick } = novel
    ? await opening(old[idx], alt)
    : { s: await start(g.code, 1, alt ? 'AN623/v1/' : undefined) };
  const cache = bank(s);
  for (const { arm, events } of runs) {
    const path = events.map((e) => command(s, e)),
      r = await cache.run(path);
    assert.ok(r.pass);
    assert.deepEqual(
      r.after,
      events.map((e) => e.after),
    );
    wins.push({ code: g.code, arm, length: path.length, after: r.after.at(-1) });
  }
  if (!novel) continue;
  const path = physical(joint).map((e) => command(s, e)),
    lib = lessons(points, g.fold),
    model = exemplars(samples, g.fold);
  const simplify = (r) => ({ pass: r.pass, path: physical(r).map((e) => e.point) });
  const run = (l, m) => trial(s, tick, l, m, 'joint', pairedPoint);
  const remove = async (drop) =>
    simplify(await run(lessons(points, g.fold, drop), exemplars(samples, g.fold, drop)));
  const withoutPrior = await remove(previous);
  const withoutObservations = simplify(await run(lib, [])),
    withoutDemos = simplify(await run([], model));
  const current = await run(lib, model);
  assert.equal(hash(current), hash(joint));
  const ids = [...new Set([...model.map((x) => x.id), ...lib.map((x) => x.fold)])];
  const drops = [];
  for (const id of ids) {
    const r = await remove([id]);
    if (!r.pass || hash(r.path) !== hash(path.map((c) => c.data))) drops.push({ id, ...r });
  }
  const swaps = [];
  for (let j = 0; j < path.length; j++) {
    const prefix = path.slice(0, j);
    const { b } = await follow(
      { ...s, commands: prefix },
      prefix.map((_, i) => i),
    );
    let tried = 0,
      won = 0,
      changed = 0;
    for (const p of anchors(b.frame)) {
      if (hash(p.point) === hash(path[j].data)) continue;
      const r = await cache.run(path.with(j, { id: 6, data: p.point }));
      tried++;
      won += Number(r.pass);
      changed += Number(r.after[j] !== physical(joint)[j].after);
    }
    swaps.push({ j, tried, won, changed });
  }
  const successful = await subsets(cache, path);
  checks.push({
    code: g.code,
    split: g.split,
    path: path.map((e) => e.data),
    drops,
    families: ids.length,
    withoutObservations,
    withoutDemos,
    withoutPrior,
    swaps,
    successful,
  });
}
const id = 'AN672-replay' + suffix;
publish(id + '.json', { digest: hash(rows), wins, checks });
console.log(
  id,
  wins.filter((t) => t.arm === 'joint').length,
  checks.map((g) => g.code),
);
