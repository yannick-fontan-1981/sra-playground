import test from 'node:test';
import assert from 'node:assert/strict';
import { fogGlyphChoice, framedContactChoice, observedFogGlyphReturn } from '../src/sic/fog-glyph-explanation.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { coupledChoiceRationale, framedChoiceRationale } from '../src/sic/choice-route-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref = (n: number) => 'test:epoch:1:revision:' + n + ':frame:abc';
const now = { observationRef: ref(9), sequence: 8, level: 1, stepIndex: 0 };
const glyph = { ink: 2, mask: '0,0;0,1;1,0' };
const local = {
  at: [1, 0], units: 3, glyph, hiddenInk: 0,
  target: { at: [2, 0], glyph, evidence: ref(4) },
  carry: { rotation: { evidence: ref(2), delta: 1 }, display: { box: [0, 2, 1, 3], scale: 1 },
    memory: { actor: [3], pitch: 1, reserve: { row: 4, left: 0, right: 6, active: 1, depleted: 0, cost: 2 } } },
  samples: [{ at: [1, 0], tick: 1 }, { at: [3, 0], tick: 3 }],
};
const step = { need: 'exit', to: [2, 0], target: [2, 0], distance: 1, action: 'ACTION4', effect: null, units: 2 };
function board(x: number, ink: number, moves: number) {
  const pixels = Array.from({ length: 5 }, () => Array(6).fill(0));
  pixels[0][x] = 3;
  pixels[2][0] = pixels[3][0] = pixels[2][1] = ink;
  pixels[4].fill(1, 0, moves * 2);
  return pixels;
}

test('the next move approaches a projected station, leaving the contact conditional and the refill visible', () => {
  const earlier = { ...local, units: 5, glyph: { ink: 2, mask: '0,1;1,0;1,1' } };
  const approach = { ...step, need: 'rotation', distance: 7, target: [7, 5], refills: [[3, 1]] };
  const raw = fogGlyphChoice(earlier, approach, [ref(9)], false);
  const reason = captureChoiceRationale(raw, now);
  assert.ok(reason?.expected);
  assert.deepEqual(reason.evidence, [ref(9), ref(4), ref(2)]);
  const why = renderSentence(reason.clause);
  assert.match(why, /2 contacts would align .* if the station repeats the observed turn/);
  assert.match(why, /approach the predicted position of the moving station at pixel \(8, 6\)/);
  assert.match(why, /7 moves.*5 remaining moves.*refill at pixel \(4, 2\)/);
  assert.match(renderSentence(reason.expected), /pixel \(3, 1\).*stays unchanged/);
  assert.doesNotMatch(renderSentence(reason.expected), /rotate|contact/);
  assert.equal(captureChoiceRationale({ ...raw, evidence: [...raw.evidence, ref(10)] }, now), undefined);
});

test('a successful move needs the piece, matching motif and intact gauge together in a returned frame', () => {
  const choice = captureChoiceRationale(fogGlyphChoice(local, step, [ref(9)], false), now)!;
  const before = board(1, 2, 3), after = board(2, 2, 2);
  const read = (frames: number[][][], source = choice) => observedFogGlyphReturn(source, { before, after, frames }, 1);
  assert.equal(read([]), undefined);
  const broken = structuredClone(after);
  broken[4][0] = 7;
  const both = structuredClone(after);
  both[0][1] = 3;
  assert.equal(read([board(2, 4, 2), board(1, 2, 2), broken, both]), undefined);
  for (const missing of [2, 4, 9]) assert.equal(read([after], { ...choice, evidence: choice.evidence.filter(r => r !== ref(missing)) }), undefined);
  const measured = read([before, after]);
  assert.ok(measured);
  assert.match(renderSentence(measured), /Frame 2 showed .*pixel \(3, 1\).*matched the exit.*3 moves to 2 moves.*completed level 1/);
});

test('color contact checks the outline and describes the measured change independently of the prediction', () => {
  const current = { ...local, glyph: { ...glyph, ink: 4 } };
  const choice = captureChoiceRationale(fogGlyphChoice(current, { ...step, need: 'color', effect: 'color' }, [ref(9)], true), now)!;
  assert.match(renderSentence(choice.expected!), /outline stays unchanged/);
  const before = board(1, 4, 3);
  const actual = (ink: number) => renderSentence(observedFogGlyphReturn(choice, { before, after: board(2, ink, 2) })!);
  assert.match(actual(2), /outline stayed unchanged.*matched the exit/);
  assert.match(actual(4), /motif stayed unchanged/);
  assert.doesNotMatch(actual(4), /matched the exit/);
});

test('probe checks compare measured boxes without assuming either actor responds', () => {
  const sites = [[2, 3, 4, 5], [9, 4, 11, 6]];
  const coupled = coupledChoiceRationale({ kind: 'probe', input: 'ACTION3', previous: sites, untested: ['ACTION3'], route: null, remaining: 1 }, [ref(9)]);
  assert.match(renderSentence(coupled.expected!), /pixel \(3, 4\).*pixel \(10, 5\).*direction and the distance.*if both pieces move/);
  const control = (sites: number[][]) => framedChoiceRationale({ kind: 'initial', input: 'ACTION1', purpose: 'control',
    known: { rotation: false, shape: false, color: false }, contact: false, current: null, target: null, step: null,
    model: { pair: { sites } }, index: 0 }, [ref(9)]);
  assert.match(renderSentence(control(sites).expected!), /after Up.*whether each shape moves/);
  assert.equal(control([sites[0], sites[0]]).expected, undefined);
  assert.equal(control([]).expected, undefined);
});

test('a surface probe distinguishes an unchanged moving piece from a newly rotated display', () => {
  const rows = Array.from({ length: 8 }, () => Array(16).fill(0));
  for (const x of [1, 9]) {
    for (let y = 1; y <= 5; y++) rows[y].fill(6, x, x + 5);
    rows[2][x + 1] = rows[2][x + 2] = rows[3][x + 1] = 4;
  }
  rows[7][0] = 3;
  rows[7][1] = 5;
  const after = structuredClone(rows);
  after[7][0] = 0;
  after[7][1] = 3;
  const choice = captureChoiceRationale(framedContactChoice({ kind: 'initial', input: 'ACTION4', purpose: 'contact',
    known: { rotation: false, shape: false, color: false }, contact: false, current: { at: [0, 7], pitch: 1 },
    target: null, step: { landing: [1, 7] }, route: { target: [1, 7] },
    model: { pair: { sites: [[1, 1, 5, 5], [9, 1, 13, 5]] } }, index: 0 }, [ref(9)]), now)!;
  assert.doesNotMatch(renderSentence(choice.clause), /rotat|turn/);
  assert.match(renderSentence(choice.expected!), /both motifs/);
  const finding = () => observedFogGlyphReturn(choice, { before: rows, after });
  assert.equal(finding(), undefined);
  after[3][2] = 6;
  after[3][3] = 4;
  assert.match(renderSentence(finding()!), /kept its appearance.*quarter turn.*other motif stayed unchanged/);
  after[2][10] = 6;
  assert.equal(finding(), undefined);
});

test('an unexplored crossing cannot announce a landing or an exit before its return', () => {
  const probe = { ...step, need: 'discover_exit', entry: step.to, band: { vector: [1, 0] }, effect: 'transport' };
  const choice = captureChoiceRationale(fogGlyphChoice({ ...local, target: null }, probe, [ref(9)], false), now)!;
  assert.match(renderSentence(choice.clause), /unknown.*band at pixel \(3, 1\).*exit/);
  assert.match(renderSentence(choice.expected!), /landing.*tiles.*motif/);
  assert.equal(observedFogGlyphReturn(choice, { before: board(1, 2, 3), after: board(2, 2, 2) }), undefined);
});
