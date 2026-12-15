import { gunzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const game = JSON.parse(
  gunzipSync(
    readFileSync(
      new URL('../../../../public/sic-lot-1-review/campaign-2/REGN-source-proof.json.gz', import.meta.url),
    ),
  ),
);
const keys = new Map();
function key(f) {
  const s = JSON.stringify([f.frame, [...f.availableActionIds].sort()]);
  if (!keys.has(s)) keys.set(s, keys.size);
  return keys.get(s);
}
const steps = game.examples.map((t, i) => ({
  n: i + 1,
  level: t.level,
  action: t.command.id,
  from: key(t.publicBefore),
  to: key(t.publicAfter),
  options: t.publicBefore.availableActionIds,
  credit: t.publicBefore.levelsCompleted !== t.publicAfter.levelsCompleted,
}));
const returns = [];
for (const [i, t] of steps.entries()) {
  const prior = steps[i - 1],
    next = steps[i + 1];
  if (
    !prior ||
    prior.level !== t.level ||
    prior.to !== t.from ||
    prior.from === prior.to ||
    prior.credit ||
    ![3, 4].includes(prior.action)
  )
    continue;
  if (t.action !== 7 - prior.action) continue;
  const compatible = t.to === prior.from && !t.credit;
  const issued = compatible && next?.action === prior.action && next.level === t.level && next.from === t.to;
  returns.push({
    first: prior.n,
    inverse: t.n,
    compatible,
    issued,
    confirmed: issued && !next.credit && next.to === prior.to,
  });
}
assert.equal(returns.length, 52);
assert.deepEqual(
  returns.filter((x) => x.compatible).map((x) => x.inverse),
  [4, 5, 6, 82, 85, 86],
);
assert.deepEqual(
  returns.filter((x) => x.confirmed).map((x) => x.inverse),
  [4, 5, 85],
);
const result = { source: game.sourceSha, steps, returns };
const path = new URL('avant.json', import.meta.url);
if (process.argv[2] === 'capture')
  writeFileSync(path, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(result, JSON.parse(readFileSync(path)));
console.log(returns.filter((x) => x.confirmed));
