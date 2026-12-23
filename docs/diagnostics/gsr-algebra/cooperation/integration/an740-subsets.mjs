import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { bank, subsets } from './an662-replay.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
const alt = process.argv.includes('--replicate'),
  tag = alt ? '-alt-' : '-';
const results = [];
for (let shard = 0; shard < 3; shard++) {
  const sample = unpack('AN739' + tag + shard);
  for (const { code, arms, root } of sample) {
    const paths = new Map(
      Object.values(arms)
        .filter((t) => t.pass)
        .map((t) => [hash(t.path), t.path]),
    );
    if (!paths.size) continue;
    const s = await start(code, 1, alt ? 'AN623/v1/' : undefined);
    assert.equal(root, s.root);
    const cache = bank(s);
    for (const [key, path] of paths) {
      const won = await subsets(cache, path);
      assert.ok(won.some((p) => p.length === path.length));
      const contains = (a, b) => b.every((i) => a.includes(i));
      const minimal = won.filter((p) => !won.some((q) => q.length < p.length && contains(p, q)));
      const required = won[0].filter((j) => won.every((p) => p.includes(j)));
      const extra = [];
      let legal = 0,
        passed = 0,
        interrupted = 0;
      for (let m = 1; m < 2 ** path.length; m++) {
        const at = path.map((_, i) => i).filter((i) => m & (1 << i));
        const r = await cache.run(at.map((i) => path[i]));
        if (!r.pass && r.after.length < at.length) {
          interrupted++;
          continue;
        }
        legal++;
        if (r.pass) passed++;
        else if (minimal.some((p) => contains(at, p))) extra.push(at);
      }
      results.push({
        code,
        key,
        length: path.length,
        legal,
        passed,
        interrupted,
        required,
        minimal,
        failedSupersets: extra,
        calls: cache.calls,
      });
    }
  }
}
publish(alt ? 'AN740-subsets-alt.json' : 'AN740-subsets.json', results);
console.log(results.length, results.map((t) => t.length + '>' + t.minimal[0].length).join(','));
