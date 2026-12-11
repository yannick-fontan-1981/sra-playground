import assert from 'node:assert/strict';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { preparedChoiceRationale } from '../src/sic/choice-prepared-rationale.ts';
import { composePreparedReturn, readPreparedReturn } from '../src/sic/prepared-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { previewOutline, returnedOutline } from '../src/sic/preview-outline.ts';
import type { ReadOffer } from '../src/sic/witnessed-preview-transfer.ts';

test('bind the previous click and the present outline to their own positions and images', () => {
  for (const n of [50, 98]) {
    const packet = JSON.parse(gunzipSync(readFileSync('docs/diagnostics/sic-clarity-lot-3/evidence-e88dfd/TN36/action-' + n + '.json.gz')).toString());
    const { facts, before, after, receipt, evidence, palette, decisionRef } = packet;
    const p = { ...facts.preview, before: decisionRef };
    const choice = preparedChoiceRationale({ ...facts, witnessedPreview: p }, 0, evidence, undefined, before.frame)!;
    const why = renderSentence(choice.clause, palette), check = renderSentence(choice.expected!, palette);
    const mark = returnedOutline(p, before.frame, after.frame);
    assert.ok(mark);
    const { observationFacts: returned } = receipt.nativeCheck;
    const observation = readPreparedReturn({ ...returned, outline: mark }, decisionRef, returned.afterRef);
    assert.ok(observation);
    const observed = renderSentence(composePreparedReturn(observation), palette);
    assert.match(why, n === 50 ? /pixel \(26, 59\).*level 4/ : /pixel \(36, 59\).*level 6.*pixel \(16, 59\)/);
    assert.match(why, /matching indicator marks the button.*so test the selection of this button with a click/);
    assert.equal(why.match(/pixel/g)?.length, 2);
    assert.match(check, /blue outline at pixel \(6, 59\).*button.*symbols of both buttons/);
    assert.match(observed, /blue selection outline moved.*symbols of both buttons stayed in place/);
    assert.doesNotMatch(why + check + observed, /piece|matching pieces/);
    assert.equal(readPreparedReturn({ ...returned, outline: mark, peers: 1 }, decisionRef, returned.afterRef), undefined);
    const changed = structuredClone(after.frame);
    changed[mark.to[1] + 1][mark.to[0] + 1]++;
    assert.equal(returnedOutline(p, before.frame, changed), undefined);
  }
});

test('a differently colored hollow control transfers, a filled square or an unrelated command does not', () => {
  const rows = (a: number, b: number) => Array.from({ length: 5 }, (_, y) =>
    Array.from({ length: 12 }, (_, x) => {
      const u = x % 7;
      if (u >= 5) return 0;
      if (!u || !y || u === 4 || y === 4) return x < 5 ? a : b;
      return u === 2 && y === 2 ? 3 : 0;
    }));
  const before = rows(1, 2), after = rows(2, 1);
  const offer = { from: [4, 4], indicated: [18, 4], command: 'ACTION6:9,2', peers: [],
    witness: { command: 'ACTION6:12,2', from: [4, 4], arrived: [24, 4], indicated: [24, 4],
      fromBox: [0, 0, 4, 4], arrivedBox: [10, 0, 14, 4], peers: [] } } as ReadOffer;
  assert.equal(returnedOutline(offer, before, after)?.ink, 1);
  assert.equal(previewOutline({ ...offer, command: 'ACTION6:12,2' }, before), undefined);
  assert.equal(returnedOutline(offer, before, before), undefined);
  for (const row of before) row.fill(1, 0, 5);
  assert.equal(previewOutline(offer, before), undefined);
});
