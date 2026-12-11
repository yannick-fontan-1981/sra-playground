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
  assert.match(renderSentence(reason.expected), /gauge shows 4 remaining moves/);
  assert.match(why, /7 moves.*5 remaining moves.*needs the refill at pixel \(4, 2\)/);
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

test('a detour names its immediate move without claiming it closes the gap to a station', () => {
  const state = { ...local, units: 5, glyph: { ink: 2, mask: '0,1;1,0;1,1' } };
  const route = { ...step, need: 'rotation', action: 'ACTION3', to: [0, 0], distance: 4, target: [3, 1] };
  const plan = fogGlyphChoice(state, route, [ref(9)], false);
  const why = renderSentence(plan.clause);
  assert.match(why, /Left should move the piece from pixel \(2, 1\) to pixel \(1, 1\)/);
  assert.match(why, /route to the predicted position of the moving station at pixel \(4, 2\)/);
  assert.doesNotMatch(why, /approach|closer/);
  assert.match(renderSentence(plan.expected!), /reaches pixel \(1, 1\)/);
});

test('a recorded crossing needs its original witness and a new, unambiguous entry before the landing', () => {
  const state = { ...local, glyph: { ink: 2, mask: '0,1;1,0;1,1' },
    landings: { '2,0': [4, 0] }, landingEvidence: { '2,0': ref(6) } };
  const route = { ...step, need: 'rotation', effect: 'transport', transferEvidence: ref(6),
    entry: [2, 0], to: [4, 0], distance: 3, target: [5, 1] };
  const plan = fogGlyphChoice(state, route, [ref(9)], false);
  assert.match(renderSentence(plan.clause), /earlier transfer.*from pixel \(3, 1\) to pixel \(5, 1\).*entry at pixel \(3, 1\)/);
  assert.match(renderSentence(plan.expected!), /entry at pixel \(3, 1\) first.*reaches pixel \(5, 1\)/);
  const read = (x: number, units: number) => {
    const rows = board(x, 2, units);
    rows[2][0] = 0;
    rows[3][1] = 2;
    return rows;
  };
  const choice = captureChoiceRationale(plan, now)!;
  const before = read(1, 3), after = read(4, 2), entry = read(2, 2);
  const frames = [before, entry, after];
  assert.match(renderSentence(observedFogGlyphReturn(choice, { before, after, frames })!), /transfer led from pixel \(3, 1\) to the expected landing/);
  const ambiguous = read(2, 2);
  ambiguous[0][3] = 3;
  for (const images of [[], [ambiguous, after], [after, entry], [read(3, 2), entry]]) {
    assert.equal(observedFogGlyphReturn(choice, { before, after, frames: images }), undefined);
  }
  assert.equal(observedFogGlyphReturn({ ...choice, evidence: choice.evidence.filter(r => r !== ref(6)) },
    { before, after, frames }), undefined);
  assert.equal(observedFogGlyphReturn(choice, { before, after: read(5, 2), frames }), undefined);
  for (const change of [{ transferEvidence: ref(5) }, { to: [3, 0] }]) {
    const invalid = fogGlyphChoice(state, { ...route, ...change }, [ref(9)], false);
    assert.notEqual(invalid.criterion, plan.criterion);
  }
});

test('a refill on the current step needs a live tile and an actual rise in the reserve', () => {
  const state = { ...local, glyph: { ink: 2, mask: '0,1;1,0;1,1' }, units: 1, atlas: { '2,0': 'charge' }, spent: [] };
  const route = { ...step, need: 'rotation', effect: 'charge', entry: [2, 0], distance: 3,
    target: [4, 0], refills: [[2, 0]] };
  const plan = fogGlyphChoice(state, route, [ref(9)], false);
  assert.match(renderSentence(plan.clause), /refill at pixel \(3, 1\).*3 moves.*1 remaining move.*should restore/);
  assert.match(renderSentence(plan.expected!), /reserve increases.*refill disappears/);
  const choice = captureChoiceRationale(plan, now)!;
  const read = (x: number, units: number) => {
    const rows = board(x, 2, units);
    rows[2][0] = 0;
    rows[3][1] = 2;
    return rows;
  };
  const before = read(1, 1);
  assert.match(renderSentence(observedFogGlyphReturn(choice, { before, after: read(2, 3) })!), /reserve increased from 1 move to 3 moves/);
  assert.equal(observedFogGlyphReturn(choice, { before, after: read(2, 1) }), undefined);
  assert.notEqual(fogGlyphChoice({ ...state, spent: ['2,0'] }, route, [ref(9)], false).criterion, plan.criterion);
});

test('a landing can miss the expected turn, or undo a match on the way out', () => {
  const before = board(1,2,3), after = board(2,2,2);
  const route = { ...step, need:'rotation', effect:'rotation' };
  const station = { ...local, target:{...local.target,glyph:{ink:2,mask:'0,1;1,0;1,1'}} };
  const choice = captureChoiceRationale(fogGlyphChoice(station,route,[ref(9)],true),now)!;
  assert.match(renderSentence(choice.expected!), /repeat.*turn.*color and the shape.*2 remaining moves/);
  assert.match(renderSentence(observedFogGlyphReturn(choice,{before,after})!), /expected a rotation, but .*motif stayed unchanged/);
  const leaving = captureChoiceRationale(fogGlyphChoice(local,step,[ref(9)],false),now)!;
  after[3][1] = 2;
  after[2][0] = 0;
  // A half turn does not match the witnessed quarter turn.
  assert.equal(observedFogGlyphReturn(leaving,{before,after}),undefined);
  const candidates = [[2,1],[3,0]].map(([r,c])=>{
    const image = board(2,2,2);
    image[3][1]=2;
    image[r][c]=0;
    return observedFogGlyphReturn(leaving,{before,after:image});
  }).filter(Boolean);
  assert.equal(candidates.length,1);
  assert.match(renderSentence(candidates[0]!), /repeated the observed turn.*motif does not match the exit/);
});

test('an exit route separates the recorded map, next step and projected reserve', () => {
  const state = { ...local, target: { ...local.target, at: [4, 0] }, units: 5,
    atlas: { '2,0': 'floor', '4,0': 'exit' }, refs: [ref(3)] };
  const route = { ...step, target: [4, 0], entry: step.to, distance: 3 };
  const plan = fogGlyphChoice(state, route, [ref(3), ref(9)], false);
  assert.match(renderSentence(plan.clause), /remembered exit at pixel \(5, 1\).*Right should move the piece to pixel \(3, 1\).*mapped route should use 3 of 5 available moves.*Expect 2 remaining moves at the exit/);
  assert.match(renderSentence(plan.expected!), /4 remaining moves/);
  assert.doesNotMatch(renderSentence(fogGlyphChoice(state, route, [ref(9)], false).clause), /remembered|mapped route/);
  const missing = { ...state, atlas: { '4,0': 'exit' } };
  assert.doesNotMatch(renderSentence(fogGlyphChoice(missing, route, [ref(3)], false).clause), /remembered|mapped route/);
});

test('an exit prefix counts only the commands already consumed and requires a witnessed landing', () => {
  const budget = { end: 'exit', refills: [], nextSteps: 5 };
  const walk = [{ action: 'ACTION4', step: [4, 2] }, { action: 'ACTION2', step: [4, 4] }];
  const facts = { kind: 'cycle' as const, purpose: 'exit', input: 'ACTION2', contact: false,
    known: { shape: true, color: true, rotation: true }, current: [2, 2], target: [6, 8],
    step: { walk }, model: { layout: { exit: [6, 8], pitch: 2 } }, reserve: 9, distance: 5, index: 1, budget };
  const text = (plan: Parameters<typeof framedChoiceRationale>[0], refs = [ref(3)]) =>
    renderSentence(framedChoiceRationale(plan, refs).clause);
  assert.match(text(facts), /exit at pixel \(7, 9\).*Down should move the piece to pixel \(5, 5\).*4 of 8 available moves if the motif stays unchanged/);
  assert.match(text({ ...facts, reserve: 5 }), /all 4 available moves/);
  assert.doesNotMatch(text(facts, []), /Down should/);
  assert.doesNotMatch(text({ ...facts, target: [0, 0] }), /Down should/);
  assert.doesNotMatch(text({ ...facts, input: 'ACTION3' }), /should move/);
  assert.doesNotMatch(text({ ...facts, budget: { ...budget, refills: [{ steps: 3, before: 2, after: 8 }] } }), /Down should/);
  assert.doesNotMatch(text({ ...facts, step: { walk: [walk[0], { action: 'ACTION2', step: [4, 8] }] } }), /Down should/);
});
