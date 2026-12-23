import assert from 'node:assert/strict';
import { nativeProposal } from './an677-world.mjs';
import { start } from './an469-native.mjs';
import { unpack } from './an352-io.mjs';
import { publish } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
const alt = process.argv.includes('--replicate');
const rows = [0, 1, 2].flatMap((i) => unpack((alt ? 'AN681-' : 'AN680-') + i));
const data = [];
for (const g of rows) {
  const before = g.branches.hid;
  if (!before) continue;
  const s = await start(g.code, 1, alt ? 'AN623/v1/' : undefined);
  const t = await nativeProposal(s);
  if (hash(t) !== hash(before))
    data.push({
      code: g.code,
      before: before.pass,
      after: t.pass,
      reason: t.stop,
      rule: t.trace[0]?.rule,
      trace: t.trace,
    });
}
assert.equal(rows.filter((g) => g.branches.hid).length, 78);
publish(alt ? 'AN703-alt.json' : 'AN703.json', data);
console.log(
  'changed',
  data.length,
  'gained',
  data.filter((t) => t.after && !t.before).map((t) => t.code),
);
