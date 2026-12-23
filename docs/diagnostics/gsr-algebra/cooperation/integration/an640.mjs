import { unpack, store } from './an352-io.mjs';
import { games, start } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { factorial, choices } from '../../../../../src/gsa/causal-links.mjs';
import { setting } from '../../../../../src/gsa/causal-sensor.mjs';
import { traceBank } from './an639-trace.mjs';
import assert from 'node:assert/strict';
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const records = [];
for (const { idx, fold, split, seeds, root } of unpack('AN638-' + shard)) {
  if (!seeds.length) continue;
  const { code } = games[idx],
    s = await start(code, 1);
  assert.equal(root, s.root);
  assert.equal(split, 'development');
  const bank = traceBank(s),
    types = s.commands.map((c) => c.id),
    programs = [];
  for (const path of seeds) {
    const trace = await bank.run(path);
    assert.ok(trace.length === path.length && trace.at(-1).pass);
    const trials = [];
    for (let j = 0; j + 2 < path.length; j++) {
      const alternate = (i) =>
        types
          .flatMap((t, k) => (i === k ? [] : [k]))
          .sort((a, b) => Math.abs(types[i] - types[a]) - Math.abs(types[i] - types[b]));
      const a = alternate(path[j]),
        b = alternate(path[j + 1]);
      for (let k = 0; k < Math.min(3, a.length); k++) {
        const x = a[k],
          y = b[k];
        const batch = [];
        for (const seq of choices(path, j, x, y)) batch.push(await bank.run(seq));
        const result = factorial(...batch, j);
        trials.push({ j, x, y, result });
      }
    }
    programs.push({ path, trace, trials });
  }
  records.push({ idx, fold, split, types, context: setting(s.b.frame), programs, calls: bank.calls });
}
const id = 'AN640-' + shard;
const tests = records.flatMap((g) => g.programs.flatMap((p) => p.trials));
const stats = {
  digest: store(id, records),
  calls: records.reduce((n, r) => n + r.calls, 0),
  tests: tests.length,
  chains: tests.filter((t) => t.result?.chain).length,
};
publish(id + '.json', stats);
console.log(id, stats.tests, stats.chains);
