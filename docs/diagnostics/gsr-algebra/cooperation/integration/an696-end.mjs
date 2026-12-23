import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';

import { observe } from './an689-trial.mjs';
import { search } from './an695-search.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { catalog } from '../../../../../src/gsa/response-chain.mjs';
import { bank } from './an662-replay.mjs';
const alt = process.argv.includes('--replicate'),
  shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const library = unpack('AN687'),
  rows = [],
  eligible = read('AN686.json').candidates;
for (const g of [0, 1, 2].flatMap((i) => unpack((alt ? 'AN657-' : 'AN656-') + i))) {
  const idx = eligible.indexOf(g.code);
  if (idx < 0 || idx % 3 !== shard) continue;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined),
    paid = await observe(s, g.tests);
  const source = catalog(library, g.fold);
  const arms = {};
  for (const arm of ['transfer', 'local', 'scramble']) {
    const r = await search(s, paid, source, arm, 80, true, true);
    assert.ok(r.calls <= 80 && r.checks.every((t) => t.source !== g.fold));
    if (r.pass) {
      const replay = await bank(s).run(r.path);
      assert.ok(replay.pass);
      assert.equal(replay.after.at(-1), r.checks.at(-1).after);
    }
    arms[arm] = r;
  }
  rows.push({
    code: g.code,
    fold: g.fold,
    split: g.split,
    paid: g.tests.reduce((n, t) => n + t.events.length, 0),
    arms,
  });
}
const id = (alt ? 'AN696-end-alt-' : 'AN696-end-') + shard;
publish(id + '.json', { digest: store(id, rows), games: rows.length });
console.log(
  id,
  ...Object.keys(rows[0].arms).map(
    (k) =>
      k +
      '=' +
      rows
        .filter((t) => t.arms[k].pass)
        .map((t) => t.code)
        .join(','),
  ),
);
