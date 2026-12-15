import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const dir = 'docs/diagnostics/gsr/receipts/';
const read = (x) => JSON.parse(gunzipSync(x));
import assert from 'node:assert/strict';
const rows = [];
for (const file of readdirSync(dir)
  .filter((f) => f.endsWith('.json.gz'))
  .sort()) {
  const { packet } = read(readFileSync(dir + file));
  if (packet?.origin?.sha !== 'f0e3efa77e59850c45ad9122253d5c8d26b5d9cd') continue;
  const now = packet.run;
  const old = read(
    execFileSync('git', ['show', 'bac9de873f2ff3b0337a5f0838bcb4e9ead2f961:' + dir + file], {
      maxBuffer: 2 ** 25,
    }),
  ).packet.run;
  assert.equal(now.code, old.code);
  const row = {
    code: now.code,
    before: old.levels,
    levels: now.levels,
    actions: now.actions,
    delta: now.actions - old.actions,
    same: old.trace === now.trace,
  };
  assert.equal(now.parallelWorkers, 1);
  rows.push(row);
}
assert.equal(rows.length, 35);
console.log(
  JSON.stringify(
    {
      levels: rows.reduce((n, t) => n + t.levels, 0),
      actions: rows.reduce((n, t) => n + t.actions, 0),
      unchanged: rows.filter((t) => t.same).length,
      rows,
    },
    null,
    2,
  ),
);
