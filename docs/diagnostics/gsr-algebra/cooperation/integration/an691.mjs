import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { catalog } from '../../../../../src/gsa/response-chain.mjs';
import { nativeProposal } from './an677-world.mjs';
import { bank } from './an662-replay.mjs';
import { publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { view } from './an682.mjs';
import { bind, observe, trial, replay } from './an689-trial.mjs';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const alt = process.argv.includes('--replicate'),
  lessons = unpack('AN687');
const old = unpack((alt ? 'AN657-' : 'AN656-') + shard),
  ref = unpack((alt ? 'AN681-' : 'AN680-') + shard),
  base = unpack((alt ? 'AN671-alt-' : 'AN671-') + shard);
const data = [];
for (const [i, g] of old.entries()) {
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined);
  const paid = await observe(s, g.tests);
  const row = ref[i],
    before = view(g, row, base[i]).joint;
  assert.equal(row.matched, hash(g));
  const cache = bank(s);
  if (!g.tests.some((t) => t.pass)) await replay(s, cache, before.trace, before.pass);
  const arms = {};
  let plan;
  if (g.pointer) {
    const hid = await nativeProposal(s);
    assert.deepEqual(JSON.parse(JSON.stringify(hid)), row.branches.hid);
    if (!hid.trace.length) plan = bind(s, paid, catalog(lessons, g.fold));
    if (plan) {
      assert.notEqual(plan.pattern.fold, g.fold);
      for (const k of ['transfer', 'local', 'order', 'reverse', 'rotated', 'empty']) {
        const t = await trial(s, paid, k === 'empty' ? null : plan, k);
        if (t.pass) await replay(s, cache, t.trace, true);
        arms[k] = t;
      }
    }
  }
  data.push({
    code: g.code,
    split: g.split,
    fold: g.fold,
    matched: hash(row),
    cost: g.tests.reduce((n, t) => n + t.events.length, 0),
    before: { pass: before.pass, n: before.trace.length },
    source: plan?.pattern.fold,
    template: plan ? hash(plan.pattern) : undefined,
    arms,
  });
}
const id = (alt ? 'AN692-' : 'AN691-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  'triggered',
  data.filter((g) => g.template).length,
  'wins',
  data.filter((g) => g.arms.transfer?.pass).map((g) => g.code),
);
