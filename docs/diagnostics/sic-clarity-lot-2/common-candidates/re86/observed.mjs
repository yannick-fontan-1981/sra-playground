// Read only the retained RE86 receipt. This fixture neither imports SIC nor changes admission.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';

const source = 'bd7359e19d5cfd8358f7f853a3975dffd5f0b03d';
const digest = frame => createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0, 16);
const cases = new Map([
  // Width, height, one-based center, ink. Then expected ink, native verdict, and witness pixel before/after.
  [411, [[16, 10, 42, 51, 12], [19, 7, 43, 52, 12], 12, true, 2, 2]],
  [419, [[22, 4, 42, 36, 12], [22, 4, 42, 33, 14], 10, false, 5, 14]],
  [420, [[22, 4, 42, 33, 14], [22, 4, 42, 30, 10], 10, true, 14, 10]],
  [430, [[22, 4, 24, 21, 12], [22, 4, 21, 21, 6], 6, true, 2, 6]],
]);
const rows = new Map();
const input = createReadStream(join(process.argv[2], 'RE86/native.jsonl.audit.jsonl.gz'));
for await (const line of createInterface({ input: input.pipe(createGunzip()) })) {
  const row = JSON.parse(line);
  if (row.kind !== 'action') continue;
  if (row.sequence >= 411 && row.sequence < 430) assert.equal(row.publicAfter.frame[20][9], 2);
  if (!cases.has(row.sequence)) continue;
  assert.equal(row.sourceSha, source);
  assert.equal(row.level, 8);
  assert(!rows.has(row.sequence));
  rows.set(row.sequence, row);
}
assert.deepEqual([...rows.keys()], [...cases.keys()]);

function border([x, y, right, bottom]) {
  const cells = [];
  for (let j = y; j <= bottom; j++) for (let i = x; i <= right; i++) {
    if (i === x || i === right || j === y || j === bottom) cells.push([i, j]);
  }
  return cells;
}

// The projection supplies the region to check, never the observed ink.
// Check every edge pixel and the white cursor against the returned public grid.
function measure(frame, scene) {
  const [other, selected] = scene.pieces;
  assert.equal(scene.active, 1);
  const [x, y, right, bottom] = selected.shape.box;
  const cx = Math.ceil((x + right) / 2), cy = Math.ceil((y + bottom) / 2);
  assert.equal(frame[cy][cx], 0);
  const ink = frame[y][x], outline = border(selected.shape.box);
  assert.equal(outline.length, 48);
  for (const [i, j] of outline) assert.equal(frame[j][i], ink);
  // The selected outline partly hides the cyan piece at A411.
  for (const [i, j] of border(other.shape.box)) {
    if (!outline.some(([a, b]) => i === a && j === b)) assert.equal(frame[j][i], other.color);
  }
  return [right - x + 1, bottom - y + 1, cx + 1, cy + 1, ink];
}

for (const [n, row] of rows) {
  const { before, expected } = row.rawChoice.facts;
  const pre = row.publicBefore.frame, post = row.publicAfter.frame, check = row.receipt.nativeCheck;
  assert(row.decisionRef.endsWith(':frame:' + digest(pre)));
  assert(check.observationRef.endsWith(':frame:' + digest(post)));
  assert.deepEqual(before.pieces[0], expected.pieces[0]);
  const point = n === 419 || n === 420 ? [31, 30] : [9, 20];
  const [x, y] = point;
  const result = [measure(pre, before), measure(post, expected),
    expected.pieces[1].color, check.matched, pre[y][x], post[y][x]];
  assert.deepEqual(result, cases.get(n));
}

const fit = rows.get(411).rawChoice.facts.display.temporaryFit;
assert.deepEqual([fit.kind, fit.moves, fit.edge, fit.source.color], ['acquire', 20, [9, 20], 6]);
const revision = rows.get(420).rawChoice.facts.display.materialRevision;
assert.deepEqual(revision, { actual: 14, expected: 10, ref: rows.get(419).receipt.nativeCheck.observationRef });
assert.equal(rows.get(420).decisionRef, revision.ref);

// Exchange only the measured returns. Leave the decision, identifiers and predicted colors untouched.
for (const [n, donor] of [[411, 430], [430, 411], [419, 420], [420, 419]]) {
  const swapped = rows.get(donor).publicAfter.frame;
  const expected = rows.get(n).rawChoice.facts.expected;
  assert.throws(() => assert.deepEqual(measure(swapped, expected), cases.get(n)[1]),
    { code: 'ERR_ASSERTION' });
}
console.log('RE86 L8: 4 physical returns verified, 4 swapped returns rejected.');
