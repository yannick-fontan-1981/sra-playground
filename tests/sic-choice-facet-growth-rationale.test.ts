import assert from 'node:assert/strict';
import test from 'node:test';
import { facetGrowthRationale, type FacetGrowthFacts } from '../src/sic/choice-facet-growth-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const ref = (n: number) => 'facet-choice:epoch:1:revision:' + n + ':frame:abc';
const evidence = [ref(5), ref(3)];
const at = { observationRef: ref(5), sequence: 5, level: 1, stepIndex: 0 };
const palette = ['#000000', '#ff0000', '#00ff00', '#0000ff'];
const base = (): FacetGrowthFacts => ({ strategy: 'measure_visible_extension', compound: false, empty: false,
  side: false, knownSide: false, covered: false, rise: null, remainingUnits: 0, prefix: 0,
  click: [20, 15], faceBox: [18, 12, 25, 18], faceColor: 2, exampleBox: [2, 2, 10, 10], referenceBox: [35, 2, 48, 25] });
function rendered(facts: FacetGrowthFacts) {
  const candidate = facetGrowthRationale(facts, evidence);
  const captured = captureChoiceRationale(candidate, at);
  assert.ok(captured);
  return { candidate, why: resolutionSentence(candidate.clause, palette, captured)!,
    check: resolutionSentence(candidate.expected, palette, captured)! };
}

test('the seed names its example and selected empty location before asking for a matching top face', () => {
  const result = rendered({ ...base(), empty: true, strategy: 'test_matching_surface' });
  assert.match(result.why, /example at pixel \(3, 3\).*empty region at pixel \(21, 16\)/);
  assert.match(result.why, /preserve the free region for the lateral faces.*test the appearance of the new shape/);
  assert.match(result.check, /top face appears at pixel \(21, 16\).*shape matches the example at pixel \(3, 3\)/);
});

test('first growth measures displacement and preserves side widths and lower edges without inventing a rise', () => {
  const result = rendered(base());
  assert.match(result.why, /green top face at pixel \(21, 16\) appeared.*height of the lateral faces is less than.*reference at pixel \(36, 3\)/);
  assert.match(result.check, /Measure the upward displacement of the green top face at pixel \(21, 16\)/);
  assert.match(result.check, /upward extension of the lateral faces equals the upward displacement/);
  assert.match(result.check, /widths of the lateral faces and the lower edges of the lateral faces stay unchanged/);
  assert.doesNotMatch(result.check, /6 pixels|confirmed|completed/);
});

test('reusing a measured extension keeps the exact rise and side invariants in separate Why and Check', () => {
  const result = rendered({ ...base(), strategy: 'repeat_verified_extension', rise: 6 });
  assert.match(result.why, /earlier click moved.*along the upward direction by 6 pixels.*lateral faces extended by 6 pixels/);
  assert.match(result.why, /Repeat the measured extension to match the reference at pixel \(36, 3\)/);
  assert.match(result.check, /upward displacement.*equals 6 pixels.*upward extension.*equals 6 pixels/);
  assert.match(result.check, /lower edges.*stay unchanged/);
});

test('a compound continuation identifies the face to use and projected visible colors without turning a logical origin into a pixel', () => {
  const result = rendered({ ...base(), compound: true, side: true, knownSide: true, strategy: 'repeat_verified_side_extension',
    prefix: 4, remainingUnits: 1, destination: [3, -2, 1], priorFaceRef: ref(3),
    expectedColoredPixels: [[18, 12, 2], [19, 12, 2], [18, 13, 3]] });
  assert.match(result.why, /earlier return confirmed.*similar face.*green lateral face at pixel \(21, 16\).*produce the next piece.*1 remaining piece/);
  assert.match(result.check, /new faces appear.*outline and the colors match the planned arrangement with green and blue at pixel \(19, 13\)/);
  assert.doesNotMatch(result.why + result.check, /pixel \(4, -1\)|confirmed the new|completed/);
  assert.deepEqual(facetGrowthRationale(result.candidate.facts as unknown as FacetGrowthFacts, result.candidate.evidence), result.candidate);
});

test('a front layer uses the visible selected face and a future face return is refused', () => {
  const result = rendered({ ...base(), covered: true, compound: true, remainingUnits: 1 });
  assert.match(result.why, /requires the new layer before the earlier layer.*Use the green top face at pixel \(21, 16\) to prepare the next placement/);
  const candidate = facetGrowthRationale({ ...base(), priorFaceRef: ref(6), compound: true }, [...evidence, ref(6)]);
  assert.equal(captureChoiceRationale(candidate, at), undefined);
});
