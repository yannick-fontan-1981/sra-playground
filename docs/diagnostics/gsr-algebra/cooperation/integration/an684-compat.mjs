import assert from 'node:assert/strict';
import { start } from './an469-native.mjs';
import { cat } from './an670.mjs';
import { unpack } from './an352-io.mjs';
import { nativeProposal } from './an677-world.mjs';
const alt = process.argv.includes('--replicate'),
  paths = new Map();
const rows = cat(alt ? 681 : 680),
  extra = unpack(alt ? 'AN683-levels-alt' : 'AN683-levels');
let compared = 0;
for (const g of rows.concat(extra)) {
  const { code, branches: b, level = 1 } = g;
  if (!b.hid) continue;
  const entry = g.entry ? paths.get(code) : [];
  assert.equal(entry.length, g.entry ?? 0);
  const s = await start(code, level, alt ? 'AN623/v1/' : undefined, entry);
  const hid = await nativeProposal(s);
  assert.deepEqual(JSON.parse(JSON.stringify(hid)), b.hid, code + ' ' + level);
  compared++;
  const joint = hid.trace.length ? hid : (b.transfer ?? b.guard);
  if (joint.pass) paths.set(code, entry.concat(joint.trace.map((e) => ({ id: 6, data: e.point }))));
}
console.log('Matched HID runs', compared);
