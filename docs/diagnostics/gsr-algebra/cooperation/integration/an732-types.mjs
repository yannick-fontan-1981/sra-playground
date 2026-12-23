import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { investigate } from './an704-native.mjs';
import { learner } from '../../../../../src/gsa/revise-search.mjs';
const alt = process.argv.includes('--replicate'),
  shard = Number(process.argv.find((t) => t.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const tag = (alt ? '-alt-' : '-') + shard,
  old = unpack('AN731' + tag);
const banks = ['spatial', 'usage'].map((mode) => {
  const library = read('AN729.json').library;
  for (const rules of Object.values(library))
    for (const t of [...rules.axis, ...rules.pointer]) {
      const used = [t.left, t.right].some((k) => ['depth', 'visits'].includes(k));
      if (used !== (mode === 'usage')) t.sign = 0;
    }
  return [mode, library];
});
const rows = [];
for (const { code, fold, root } of old) {
  const s = await start(code, 1, alt ? 'AN623/v1/' : undefined);
  assert.equal(root, s.root);
  const arms = {};
  for (const [mode, lib] of banks) {
    const log = [];
    const r = await investigate(s, [], fold, 'transfer', 24, [], { factory: learner(lib, 'revise', log) });
    assert.ok(r.calls <= 24 && r.checks.every((t) => !t.recovered.includes(fold)));
    arms[mode] = r;
  }
  rows.push({ code, arms });
}
const id = 'AN732-types' + tag;
publish(id + '.json', { digest: store(id, rows), games: rows.length });
console.log(
  id,
  ...banks.map(
    ([k]) =>
      k +
      '=' +
      rows
        .filter((t) => t.arms[k].pass)
        .map((t) => t.code)
        .join(','),
  ),
);
