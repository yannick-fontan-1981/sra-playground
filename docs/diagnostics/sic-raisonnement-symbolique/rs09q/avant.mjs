import { gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const prior = JSON.parse(
  gunzipSync(
    readFileSync(
      new URL('../../../../public/sic-lot-1-review/campaign-2/SB26-source-proof.json.gz', import.meta.url),
    ),
  ),
);
const levels = [];
const rows = prior.examples;
let total = 0;
for (let level = 1; level <= 8; level++) {
  const t = rows.filter((r) => r.level === level),
    plans = [];
  for (let i = 0; i < t.length; ) {
    const a = t[i].publicBefore.frame;
    let j = i;
    for (; j < t.length && j < i + 16; j++) {
      let r = t[j],
        { id, data } = r.command,
        f = r.choice.facts;
      if (
        j > i &&
        (!t[i].choice.facts.repeated ||
          !f.repeated ||
          id !== 6 ||
          r.publicBefore.frame[data.y][data.x] !== a[data.y][data.x])
      )
        break;
    }
    plans.push(j - i);
    i = j;
  }
  total += plans.length;
  levels.push({ level, plans });
}
console.log('decisions', total);
const result = { source: prior.sourceSha, actions: rows.length, decisions: total, levels };
assert.deepEqual([result.actions, total], [124, 44]);
const file = new URL('avant.json', import.meta.url);
if (process.argv[2] === 'capture')
  writeFileSync(file, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(result, JSON.parse(readFileSync(file)));
