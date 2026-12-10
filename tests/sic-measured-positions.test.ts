import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { observedCarryContact } from '../src/sic/carry-contact-return.ts';
import { preparedPhysicalReturn } from '../src/sic/prepared-physical-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

function archived(code: string, action: number) {
  const file = '../docs/diagnostics/sic-clarity-lot-3/series-16-' + code + '-' + Math.ceil(action / 12) + '.json.gz';
  const p = JSON.parse(gunzipSync(readFileSync(new URL(file, import.meta.url))).toString()).find((v: any) => v.action === action);
  const choice = p.summary.choice;
  const boards = { before: p.before.frame, after: p.after.frame, frames: p.after.frames };
  const read = () => code === 'SS05' ? observedCarryContact(choice, p.receipt, false, boards)
    : preparedPhysicalReturn(p.receipt, choice, false, boards);
  const show = () => resolutionSentence(read(), p.before.palette, choice);
  return { choice, boards, read, show, receipt: p.receipt };
}

test('capture only measured centers in the predicted cell, with the original object still present', () => {
  const p = archived('SS01', 56);
  assert.match(p.show()!, /22.5, 43.*3 pixels.*21.5, 43.*21.5, 39.5/);
  p.choice.facts.step.to[0] -= 6;
  assert.equal(p.read(), undefined);
  const other = archived('SS01', 56);
  other.boards.after[38][20] ^= 1;
  assert.equal(other.read(), undefined);
});

test('selection exchanges one mark and keeps both pieces in place', () => {
  const p = archived('SS01', 434);
  p.choice.facts.leg = { source: [38,41,40,43], target: [44,23,46,25] };
  assert.match(p.show()!, /mark moved from row 15, column 14 to row 9, column 16.*pieces stayed in place/);
  p.boards.after[0][0] ^= 1;
  p.boards.frames[0] = p.boards.after;
  assert.equal(p.read(), undefined);
});

test('a chain needs both translations in every frame and the original carry evidence', () => {
  const p = archived('SS05', 90);
  p.choice.facts.chain = true;
  assert.match(p.show()!, /row 11, column 13 to row 10, column 13.*row 12, column 13 to row 11, column 13/);
  const evidence = p.choice.evidence;
  p.choice.evidence = evidence.filter((x: string) => x !== p.choice.facts.witness);
  assert.equal(p.read(), undefined);
  p.choice.evidence = evidence;
  p.boards.frames[0][35][39] ^= 1;
  assert.equal(p.read(), undefined);
});

test('the first solo move can cite only the immediately preceding return', () => {
  const p = archived('SS05', 140);
  p.choice.facts.solo = true;
  assert.match(p.show()!, /row 9, column 16 to row 8, column 16/);
  p.choice.facts.direction.ref = p.choice.evidence[1];
  assert.equal(p.read(), undefined);
});

test('a single starting pixel needs a complete returned silhouette', () => {
  const p = archived('SS01', 376);
  p.choice.facts.leg = { source: [38,29,40,31], target: [35,29,37,31], actor: '524c84acc9ad5eca57fd7923', single: 12 };
  assert.match(p.show()!, /1 orange pixel.*complete outline.*row 11, column 13/);
  p.boards.after[30][36] = 3;
  p.boards.frames[0] = p.boards.after;
  assert.equal(p.read(), undefined);
});

test('a confirmed push cannot prove the parked piece stayed if that cell changed', () => {
  const p = archived('SS01', 438);
  p.choice.facts.leg = { source: [38,26,40,28], target: [38,23,40,25], actor: '524c84acc9ad5eca57fd7923',
    destination: [38,20,40,22], fixed: [38,41,40,43] };
  assert.match(p.show()!, /row 8, column 14.*row 9, column 14.*row 15, column 14/);
  p.boards.after[42][39] ^= 1;
  p.boards.frames[0] = p.boards.after;
  assert.equal(p.read(), undefined);
});
