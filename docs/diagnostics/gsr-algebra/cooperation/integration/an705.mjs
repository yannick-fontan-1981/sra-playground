import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { observe } from './an689-trial.mjs';
import { investigate } from './an704-native.mjs';
const alt = process.argv.includes('--replicate'),
  shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const extended = process.argv.includes('--extended');
const before = unpack((alt ? 'AN692-' : 'AN691-') + shard);
const rows = unpack((alt ? 'AN657-' : 'AN656-') + shard);
const targets = read('AN686.json').candidates;
const data = [];
const changes = read(alt ? 'AN703-alt.json' : 'AN703.json');
for (const [i, g] of rows.entries()) {
  const r = before[i];
  assert.equal(r.code, g.code);
  const active = extended
    ? targets.includes(g.code)
    : !!r.template && !changes.some((t) => t.code === g.code && t.trace.length);
  if (!active && extended) continue;
  const arms = {};
  if (active) {
    const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
      paid = await observe(s, g.tests);
    for (const arm of ['transfer', 'local', 'unfiltered', 'scramble']) {
      arms[arm] = await investigate(s, paid, g.fold, arm, extended ? 256 : 8);
    }
  }
  data.push({ code: g.code, split: g.split, fold: g.fold, paid: r.cost, before: r.before, arms });
}
const id = (extended ? 'AN706' : 'AN705') + (alt ? '-alt-' : '-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  ...['transfer', 'local', 'unfiltered', 'scramble'].map(
    (k) =>
      k +
      '=' +
      data
        .filter((g) => g.arms[k]?.pass)
        .map((g) => g.code)
        .join(','),
  ),
);
