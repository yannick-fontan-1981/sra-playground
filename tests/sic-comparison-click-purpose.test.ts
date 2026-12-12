import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const ref = 'scope:epoch:2:revision:12:frame:abc';
const measured = (x: number, y: number, area: number, color: number) => ({
  command: { action_ref: 'ACTION6', data: { x, y } }, box: [x, y, x + area - 1, y] as const,
  shape: { area, color }, repeated: false, marker: false,
});
const probe = 'ACTION6:5,6', alternate = 'ACTION6:1,2';
const choice = { probe, alternative: alternate, criterion: 'encounter_order' as const, witnessedReturns: 0,
  alternativeReturns: 0, otherInputs: 3, nearestAlternatives: [{ action: alternate, returns: 0, deferred: false }] };
const a = measured(5, 6, 7, 0), b = measured(1, 2, 4, 1);
const palette = ['#BAA0E8', '#8CCDAB'];
function describe(first = a, second = b, comparison = choice, depth = 0, references = [ref]) {
  const candidates = new Map([[probe, first], [alternate, second]]);
  const c = inputChoiceRationale(comparison, depth, null, candidates, references);
  return resolutionSentence(c?.clause, palette);
}

test('a direct measured click asks where the response occurs and explains the actual priority', () => {
  const text = describe()!;
  assert.match(text, /whether the lavender shape at pixel \(6, 7\) responds or the board changes elsewhere/);
  assert.match(text, /mint green shape at pixel \(2, 3\).*7 pixels exceed 4 pixels/);
  assert.match(text, /no recorded test of either click.*3 other inputs to test in this arrangement/);
  assert.equal(text.match(/\(6, 7\)/g)?.length, 1);
  assert.match(describe(measured(5, 6, 4, 1))!, /mint green.*tie at 4 pixels, so the test order ranks this click first/);
});

test('absent, conflicting, deferred, repeated or future click comparisons do not receive the new rationale', () => {
  for (const text of [
    describe({ ...a, box: [3, 1, 8, 2] }), describe(measured(6, 6, 7, 0)),
    describe(a, { ...b, repeated: true }), describe(a, b, { ...choice, nearestAlternatives: [] }),
    describe(a, b, { ...choice, alternativeReturns: 1 }), describe(a, b, choice, 1),
    describe(a, b, choice, 0, []), describe(a, b, { ...choice, nearestAlternatives: [{ action: alternate, returns: 0, deferred: true }] }),
  ]) assert.doesNotMatch(text ?? '', /board changes elsewhere|no recorded test of either click/);
  const c = inputChoiceRationale(choice, 0, null, new Map([[probe, a]]), [ref]);
  assert.doesNotMatch(resolutionSentence(c?.clause, palette)!, /board changes elsewhere/);
});

test('the transition must be bound to the current arrangement', () => {
  const read = (destination: string, evidence: string) => {
    const c = inputChoiceRationale(choice, 0, { action: 'ACTION6:8,9', destination, evidence },
      new Map([[probe, a], [alternate, b]]), [ref]);
    return resolutionSentence(c?.clause, palette)!;
  };
  assert.match(read('abc:ACTION5,ACTION6', ref), /arrangement changed after Click at pixel \(9, 10\)/);
  assert.doesNotMatch(read('def:ACTION5,ACTION6', ref), /changed after/);
  assert.doesNotMatch(read('abc:ACTION5,ACTION6', ref.replace('revision:12', 'revision:11')), /changed after/);
});

test('archived choices retain their facts, comparison, goal and check without reading a return', () => {
  let clicks = 0, opening = 0, ties = 0;
  for (let part = 1; part <= 5; part++) {
    const file = new URL('../docs/diagnostics/sic-clarity-lot-3/series-12-SMLP-' + part + '.json.gz', import.meta.url);
    for (const { summary, before } of JSON.parse(gunzipSync(readFileSync(file)).toString())) {
      const saved = summary.choice, f = saved.facts;
      if (!f.comparison) continue;
      const candidates = new Map([[f.comparison.probe, f.target], [f.comparison.alternative, f.peer]]);
      const source = inputChoiceRationale(f.comparison, f.depth, f.previousChange, candidates, saved.evidence);
      const result = captureChoiceRationale(source, saved.capturedAt);
      assert.ok(result);
      const { clause, ...kept } = result, { clause: original, ...prior } = saved;
      assert.deepEqual(kept, prior);
      if (!f.comparison.probe.startsWith('ACTION6:')) {
        if (f.comparison.witnessedReturns) {
          const text = resolutionSentence(clause, before.palette)!;
          assert.match(text, /arrangement changed after Click at pixel \(44, 39\).*Space to check whether the board responds/);
          assert.match(text, /Space and Click at pixel \(32, 8\) tie at 1 recorded test.*test order ranks Space first/);
          assert.doesNotMatch(text, /1 test equals 1 test/);
          const old = f.comparison.evidence;
          for (const evidence of [[], [old[0], old[0]], [saved.capturedAt.observationRef, old[1]]]) {
            const invalid = inputChoiceRationale({ ...f.comparison, evidence }, 0, f.previousChange, candidates, saved.evidence);
            assert.doesNotMatch(resolutionSentence(invalid?.clause, before.palette)!, /tie at 1 recorded test/);
          }
          ties++;
        } else {
          // The opening question and explicit tie break were introduced after
          // the archived series. Keep the comparison, goal, proof and Check exact.
          assert.equal(f.comparison.probe, 'ACTION5');
          assert.equal(f.comparison.alternative, 'ACTION6:31,7');
          assert.equal(f.comparison.alternativeReturns, 0);
          assert.equal(f.comparison.otherInputs, 30);
          const shared = ' Space and Click at pixel (32, 8) have no recorded test in this comparison. The test order ranks Space first';
          const remaining = '. This comparison has 30 other inputs to test.';
          assert.equal(resolutionSentence(original, before.palette),
            'The effect of Space is unknown in this arrangement.' + shared + remaining);
          assert.equal(resolutionSentence(clause, before.palette),
            'Check whether Space can change the board or produce a visible response during the animation.'
            + shared + ' to resolve the tie' + remaining);
          opening++;
        }
        continue;
      }
      const text = resolutionSentence(clause, before.palette)!;
      assert.match(text, /responds or the board changes elsewhere/);
      for (const object of [f.target, f.peer]) {
        const { x, y } = object.command.data;
        assert.equal(before.frame[y][x], object.shape.color);
        assert.equal(text.split('pixel (' + (x + 1) + ', ' + (y + 1) + ')').length, 2);
      }
      assert.equal(text.includes('arrangement changed after'), !!f.previousChange);
      clicks++;
    }
  }
  assert.deepEqual([clicks, opening, ties], [26, 1, 1]);
});
