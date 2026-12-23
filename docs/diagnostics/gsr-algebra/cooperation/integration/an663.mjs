import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { command, bank, subsets } from './an662-replay.mjs';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
const alt = process.argv.includes('--replicate'),
  data = [];
for (const g of [0, 1, 2].flatMap((i) => unpack('AN' + (alt ? 657 : 656) + '-' + i))) {
  const r = g.tests.find((t) => t.pass) ?? g.branches.analogy ?? g.branches.gate ?? g.branches.prior;
  if (!r.pass) continue;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
    cache = bank(s);
  const path = r.events.map((e) => command(s, e)),
    base = await cache.run(path);
  assert.ok(base.pass);
  assert.deepEqual(
    base.after,
    r.events.map((e) => e.after),
  );
  const successes = await subsets(cache, path);
  assert.ok(successes.length);
  const mandatory = path.flatMap((_, i) => (successes.every((x) => x.includes(i)) ? [i] : []));
  data.push({
    code: g.code,
    split: g.split,
    trial: g.tests.includes(r) ? g.tests.indexOf(r) + 1 : 3,
    point: !!g.branches.analogy,
    length: path.length,
    successes,
    mandatory,
    calls: cache.calls,
  });
}
const id = alt ? 'AN663-alt' : 'AN663';
publish(id + '.json', data);
console.log(
  id,
  data.length,
  data.reduce((n, r) => n + r.calls, 0),
);
