// Minimal public frames, immediate native receipts and captured choices only.
// Each fixture retains its source commit. No trace from a later action is read.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { measuredFinding } from '../src/sic/measured-finding.ts';
import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';

const cases = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-integrated-returns.json.gz', import.meta.url))));
const get = (game, sequence) => structuredClone(cases.find(x => x.game === game && x.sequence === sequence));
const find = x => measuredFinding(x.receipt, x.decision, x.won, x.boards);
const facts = x => x.receipt.nativeCheck.observationFacts;
const english = x => resolutionSentence(find(x), x.palette, x.decision.resolutionEvidence.choice);

test('native observations bind one English alternative to one command at publication', () => {
  assert.equal(cases.length, 28);
  const accepted = cases.filter(x => facts(x));
  assert.equal(accepted.length, 27);
  assert.equal(new Set(accepted.map(x => facts(x).schema)).size, 19);
  for (const x of accepted) {
    const key = x.game + x.sequence;
    const finding = find(x);
    assert.ok(finding, key);
    const reasoning = projectResolutionReasoning(x.receipt, x.decision, x.won, x.boards);
    assert.deepEqual(resultClauses({ reasoning }), [finding], key);
    assert.equal(reasoning.evidenceRef, x.receipt.nativeCheck.observationRef, key);
    assert.ok(english(x), key);
    for (const change of [
      y => y.receipt.sessionId += '-foreign',
      y => y.receipt.nativeCheck.family = 'foreign',
      y => y.receipt.nativeCheck.observationRef += '-other',
      y => y.decision.resolutionEvidence.choice.capturedAt.sequence++,
      y => facts(y).schema += '-other',
      y => delete y.receipt.nativeCheck.observationFacts,
      y => { const f = facts(y); f[f.beforeRef ? 'beforeRef' : 'beforeObservationRef'] = y.receipt.nativeCheck.observationRef; },
    ]) {
      const copy = structuredClone(x);
      change(copy);
      assert.equal(find(copy), undefined, key);
    }
  }
});

test('contradiction, selection and displacement concern three different clicks', () => {
  const refused = get('R11L', 42), selected = get('R11L', 43), moved = get('R11L', 44);
  assert.match(english(refused), /did not appear.*33, 56.*47, 45.*excluded.*20, 59/);
  assert.match(english(selected), /marker at pixel \(47, 53\) became active.*47, 45.*stayed in place/);
  assert.match(english(moved), /marker moved.*4, 51.*linked markers.*25, 44/);
  refused.receipt.nativeCheck.matched = true;
  facts(selected).stationaryCenters.pop();
  moved.receipt.nativeCheck.observationFacts = facts(selected);
  for (const x of [refused, selected, moved]) assert.equal(find(x), undefined);
});

test('new access is different from meeting a target', () => {
  const x = get('UPST', 28);
  assert.match(english(x), /additional compartment.*2 targeted pieces.*32, 35.*46, 35.*9 turns to 8 turns/);
  facts(x).targetRooms.push(9);
  assert.equal(find(x), undefined);
});

test('compare only frames tracked before the click and keep the two samples in order', () => {
  for (const [step, count] of [[44, '1 of 5'], [45, '2 of 6'], [49, '2 of 4'], [111, '5 of 7']]) {
    const x = get('CATR', step);
    assert.ok(english(x).includes(count));
    if (step === 111) assert.match(english(x), /horizontal separation.*5 pixels to 11 pixels/);
    facts(x).samplesAfter.reverse();
    assert.equal(find(x), undefined);
  }
  const x = get('CATR', 44);
  const [a,b] = facts(x).positions.filter(p => p.targetBefore && String(p.to) !== String(p.targetBefore));
  [a.targetBefore,b.targetBefore] = [b.targetBefore,a.targetBefore];
  assert.equal(find(x), undefined);
});

test('one measured shift precedes elimination and the winning animation bounds physical claims', () => {
  assert.match(english(get('GRIL', 57)), /remained unchanged/);
  assert.match(english(get('GRIL', 58)), /excluded 2 candidate arrangements/);
  const x = get('PIPE', 84);
  assert.match(english(x), /Frame 1 showed all 25 connected tiles.*completed level 6/);
  x.boards.frames = [];
  assert.equal(find(x), undefined);
});

test('a later publication cannot qualify an earlier return and a one-based animation index must exist', () => {
  const earlier = get('CASC', 2), published = get('CASC', 3);
  assert.equal(find(earlier), undefined);
  assert.ok(find(published));
  earlier.receipt.nativeCheck.observationFacts = facts(published);
  assert.equal(find(earlier), undefined);
  const final = get('VC33', 192);
  assert.ok(find(final));
  facts(final).completion.animationFrame = final.boards.frames.length + 1;
  assert.equal(find(final), undefined);
});
