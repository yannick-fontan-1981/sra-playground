import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const dir = 'docs/diagnostics/gsr/receipts/';
const read = (x) => JSON.parse(gunzipSync(x));
const inspect = (code) => read(readFileSync(dir + code + '.json.gz'));
import assert from 'node:assert/strict';
const rows = [];
for (const file of readdirSync(dir)
  .filter((f) => f.endsWith('.json.gz'))
  .sort()) {
  const { packet } = read(readFileSync(dir + file));
  if (packet?.origin?.sha !== '2637e71bb3906362927d62fb2a8ec7b486dd465f') continue;
  const now = packet.run;
  const old = read(
    execFileSync('git', ['show', '7e7d1c20c37ca229b53f61cdedce82da1f20c13d:' + dir + file], {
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
