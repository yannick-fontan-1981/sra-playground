import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { inventorySlotReturn } from '../src/sic/inventory-slot-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const proof = code => JSON.parse(gunzipSync(readFileSync(new URL(
  '../docs/diagnostics/sic-clarity-lot-1/native-73aa8ed0/' + code + '-source-proof.json.gz', import.meta.url)))).examples;
const slots = proof('SB26'), inventory = proof('KEYD');
const read = row => inventorySlotReturn(row.choice, row.command.id, row.publicBefore.frame, row.publicAfter.frame,
  row.command.data ? [row.command.data.x, row.command.data.y] : undefined);
const sentence = row => renderSentence(read(row).clause);

test('selection changes a complete border, placement exchanges both patches, submission is separate', () => {
  const events = slots.filter(r => !r.officialCompletion);
  assert.equal(events.length, 116);
  for (const row of events) {
    const measured = read(row);
    assert.ok(measured, 'A' + row.sequence);
    assert.equal(measured.facts.slot, row.choice.facts.slot);
    assert.notEqual(sentence(row), row.legacy.result);
  }
  assert.match(sentence(slots[43]), /border marked the square with an empty center at pixel \(53, 59\).*Slot 3 stayed empty at pixel \(32, 23\)/);
  assert.match(sentence(slots[44]), /square with an empty center moved from the inventory at pixel \(53, 59\) to slot 3 at pixel \(32, 23\)/);
  assert.equal(read(slots[8]), undefined);
});

test('a partial border, a second change, a filled hole or a copied token cannot establish transfer', () => {
  const selection = structuredClone(slots[43]), placement = structuredClone(slots[44]);
  const { sourceBox: [l, t], slotBox: [x, y] } = selection.choice.facts;
  const other = structuredClone(selection);
  other.publicAfter.frame[y][x]++;
  assert.equal(read(other), undefined);
  selection.publicAfter.frame[t - 1][l] = selection.publicBefore.frame[t - 1][l];
  assert.equal(read(selection), undefined);
  assert.equal(read({ ...placement, command: selection.command }), undefined);
  const copy = structuredClone(placement);
  copy.publicAfter.frame[t][l] = copy.publicBefore.frame[t][l];
  assert.equal(read(copy), undefined);
  placement.publicAfter.frame[y + 1][x + 1] = placement.publicAfter.frame[y][x];
  assert.equal(read(placement), undefined);
});

test('a returned empty slot refutes retention even when the route includes a later deposit', () => {
  const measured = inventory.filter(r => !r.officialCompletion && read(r));
  assert.equal(measured.length, 129);
  assert.equal(measured.filter(r => sentence(r).includes('into the passage')).length, 13);
  assert.match(sentence(inventory[131]), /passage at row 4, column 6.*pixel \(46, 61\) became empty.*contradicted the prediction.*cannot return the object to the floor/);
  assert.match(sentence(inventory[138]), /remained occupied/);
  assert.match(sentence(inventory[80]), /increased from 4 commands to 19 commands\. The model predicted 21 commands/);
  assert.match(sentence(inventory[106]), /to 18 commands\. The model predicted 22 commands/);
  assert.match(sentence(inventory[140]), /to 16 commands\. The model predicted 20 commands/);
  assert.equal(read(inventory[143]), undefined, 'occluded center');
});

test('a corrupted reserve, a partial disappearance or an unrelated return must abstain', () => {
  const crossing = inventory[131];
  const { meterAt: [x, y], slotBoxes: [[l, t]] } = crossing.choice.facts;
  const partial = structuredClone(crossing);
  partial.publicAfter.frame[t + 1][l + 1] = partial.publicBefore.frame[t + 1][l + 1];
  assert.equal(read(partial), undefined);
  const meter = structuredClone(crossing);
  meter.publicBefore.frame[y][x] = meter.publicBefore.frame[y][x - 1];
  assert.equal(read(meter), undefined);
  assert.equal(read({ ...crossing, publicAfter: inventory[138].publicAfter }), undefined);
});

test('translated and recolored observations preserve the measured slot and crossing', () => {
  const shift = rows => [Array(rows[0].length + 1).fill(0), ...rows.map(row => [0, ...row.map(x => x + 1)])];
  const translate = box => box.map(c => c + 1);
  for (const row of [inventory[131], slots[43], slots[44]]) {
    const r = structuredClone(row), f = r.choice.facts;
    r.publicBefore.frame = shift(r.publicBefore.frame);
    r.publicAfter.frame = shift(r.publicAfter.frame);
    if (f.meterAt) {
      f.meterAt = translate(f.meterAt);
      f.slotBoxes = f.slotBoxes.map(translate);
      assert.match(sentence(r), /pixel \(47, 62\) became empty/);
    } else {
      f.sourceBox = translate(f.sourceBox);
      f.slotBox = translate(f.slotBox);
      const value = f.targets[f.slot];
      f.targets[f.slot] = 'call:' + (Number(value.slice(5)) + 1);
      if (f.expectedContents[f.slot] === value) f.expectedContents[f.slot] = f.targets[f.slot];
      r.command.data.x++;
      r.command.data.y++;
      assert.match(sentence(r), /pixel \(33, 24\)/);
    }
  }
});
