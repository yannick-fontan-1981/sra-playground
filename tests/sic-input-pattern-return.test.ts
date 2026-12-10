import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { measureChangedRegions, previewChangedRegions } from '../src/logos-engine/v6-public-return-visuals.ts';
import { readInputReturn } from '../src/sic/input-return.ts';
import { observedInputPatternReturn } from '../src/sic/input-pattern-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';

function archived(index: number) {
  const path = '../docs/diagnostics/sic-clarity-lot-3/evidence-7bd42b/SMLP/action-' + index + '.json.gz';
  const row = JSON.parse(gunzipSync(readFileSync(new URL(path, import.meta.url))).toString());
  const { choice, receipt } = row, check = receipt.nativeCheck;
  const f = readInputReturn(check.observationFacts, row.decisionRef, check.observationRef);
  assert.ok(f);
  const boards = { before: row.before.frame, after: row.after.frame, frames: row.after.frames };
  const read = () => observedInputPatternReturn(f, choice, receipt, row.completed, boards);
  const projected = projectResolutionReasoning(receipt, { family: check.family, resolutionEvidence: { choice } } as never, row.completed, boards);
  assert.ok(projected?.findingCoversObservation);
  assert.deepEqual(projected.finding, read());
  const text = resolutionSentence(projected.finding, row.palette);
  assert.ok(text);
  return { row, boards, receipt, text, read };
}

test('a changed outline is preserved alongside the transformation of the clicked strips', () => {
  assert.match(archived(4).text, /177 connected pixels.*\(3, 2\).*\(62, 6\).*outline became red.*51 dark gray pixels became lavender/);
  const { text } = archived(28);
  assert.match(text, /177 connected pixels.*red outline became dark gray.*51 lavender pixels became dark gray/);
  assert.match(text, /9 connected pixels.*\(52, 30\).*\(54, 32\).*Both orange columns became dark gray.*\(53, 30\).*\(53, 32\)/);
  assert.doesNotMatch(text, /opened|closed|timer|progress|supported|control/);
  assert.match(archived(29).text, /\(36, 38\).*\(38, 40\).*orange appeared at pixel \(37, 38\) and pixel \(37, 40\)/);
  assert.match(archived(30).text, /\(44, 38\).*\(46, 40\).*orange appeared at pixel \(45, 38\) and pixel \(45, 40\)/);
});

test('missing regions, altered clicks and a different last image prevent the physical description', () => {
  const a = archived(28), b = archived(30), c = archived(4);
  a.receipt.changes.samples.pop();
  b.receipt.clickPosition[0]++;
  c.boards.frames[c.boards.frames.length - 1] = c.boards.before;
  for (const sample of [a, b, c]) assert.equal(sample.read(), undefined);
});

test('the full-resolution image controls the description even between sampled coordinates', () => {
  const { row, boards, read, receipt } = archived(4);
  const [left, top, right, bottom] = receipt.changes.samples[0].box;
  const replacement = boards.before[top + 1][left + 2];
  for (const frame of [boards.after, boards.frames.at(-1)]) frame[top + 1][left + 2] = replacement;
  assert.equal(read(), undefined);
  for (const frame of [boards.after, boards.frames.at(-1)]) {
    for (let y = top + 1; y < bottom; y++) for (let x = left + 1; x < right; x++) {
      if (frame[y][x] === 15) frame[y][x] = 11;
    }
    frame[top + 1][left + 2] = 11;
  }
  receipt.changes = previewChangedRegions(boards.before, boards.after, measureChangedRegions(boards.before, boards.after));
  assert.match(resolutionSentence(read(), row.palette)!, /51 dark gray pixels became yellow/);
});
