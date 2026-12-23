import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { observe } from './an689-trial.mjs';
import { investigate } from './an704-native.mjs';
import { resume } from '../../../../../src/gsa/resume-search.mjs';
const alt = process.argv.includes('--replicate'),
  shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const suffix = (alt ? '-alt-' : '-') + shard,
  programs = [0, 1, 2].flatMap((i) => unpack('AN710-' + i));
const rows = unpack((alt ? 'AN657-' : 'AN656-') + shard),
  short = unpack('AN705' + suffix),
  long = unpack('AN706' + suffix),
  observed = read('AN711' + suffix + '.json');
const result = [];
for (const [i, g] of rows.entries()) {
  const a = short[i],
    b = long.find((r) => r.code === g.code),
    v = observed[i];
  assert.equal(v.code, g.code);
  assert.equal(a.code, g.code);
  const out = { code: g.code, fold: g.fold, split: g.split, base: v.pass, cost: v.count };
  result.push(out);
  if (!a.arms.transfer && !b) continue;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
    paid = await observe(s, g.tests);
  for (const [k, ref, limit] of [
    ['short', a, 8],
    ['long', b, 256],
  ]) {
    if (!ref?.arms.transfer) continue;
    assert.ok(!v.pass);
    const arms = (out[k] = {});
    for (const variant of ['transfer', 'local', 'scramble', 'noSuffix']) {
      const arm = variant === 'noSuffix' ? 'transfer' : variant;
      const r = await investigate(s, paid, g.fold, arm, limit, [], { factory: resume(programs, variant) });
      assert.ok(r.calls <= limit && r.checks.every((x) => !x.recovered.includes(g.fold)));
      arms[variant] = r;
    }
  }
}
const name = 'AN716' + suffix;
publish(name + '.json', { digest: store(name, result), games: result.length });
for (const k of ['short', 'long'])
  console.log(
    name,
    k,
    ...['transfer', 'local', 'scramble', 'noSuffix'].map(
      (v) =>
        v +
        '=' +
        result
          .filter((r) => r[k]?.[v].pass)
          .map((r) => r.code)
          .join(','),
    ),
  );
