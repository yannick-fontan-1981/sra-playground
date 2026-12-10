import assert from 'node:assert/strict';
import test from 'node:test';
import { legendRecolorRegionChoice, type LegendRecolorChoiceFacts } from '../src/sic/choice-legend-recolor-rationale.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { createSicLegendRecolor } from '../src/sic/legend-recolor.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';

const ref = 'legend-proof:epoch:1:revision:4:frame:abcd0001';
const instant = { observationRef: ref, sequence: 4, level: 1, stepIndex: 0 };
const palette = ['#000000', '#ff0000', '#00ff00', '#0000ff'];
const base: LegendRecolorChoiceFacts = {
  relation: 'shell', pockets: 2, partialTopology: false, target: 3, active: 2, retainedActive: 2,
  selecting: true, shellPriority: true, unfinished: 5, pending: 2,
  regionBounds: [10, 2, 15, 7], regionAnchor: [11, 2], regionCells: [[11, 2], [12, 2], [11, 3]],
  exampleBounds: [2, 2, 4, 4], swatchBounds: [18, 26, 19, 27], field: [8, 0, 31, 22], legend: [0, 0, 6, 22],
  click: [18, 26], topologyEvidence: { pocket_count: 2, complete_object_topology: true },
};
const compose = (facts: LegendRecolorChoiceFacts) => {
  const value = legendRecolorRegionChoice(facts, [ref]);
  assert.ok(captureChoiceRationale(value, instant));
  return { value, why: renderSentence(value.clause, palette), expected: renderSentence(value.expected!, palette) };
};

test('selecting the example color identifies the actual region, example and swatch, and keeps the field unchanged', () => {
  const original = structuredClone(base), { value, why, expected } = compose(base);
  assert.match(why, /region containing pixel \(12, 3\) and the matching example at pixel \(3, 3\) have 2 enclosed spaces/);
  assert.match(why, /example at pixel \(3, 3\) uses blue for the corresponding outline/);
  assert.match(why, /green active pigment differs from the blue pigment/);
  assert.match(why, /Select the blue swatch at pixel \(19, 27\) to prepare the recoloring of the region containing pixel \(12, 3\)/);
  assert.match(expected, /selection border marks the blue swatch at pixel \(19, 27\)/);
  assert.match(expected, /field at pixel \(9, 1\) stays unchanged/);
  assert.doesNotMatch(expected, /region.*becomes blue/);
  assert.deepEqual(value.facts.regionAnchor, [11, 2]);
  assert.deepEqual(base, original);
});

test('painting the ready region preserves other assigned colors without prohibiting same-color automatic fills', () => {
  const { why, expected } = compose({ ...base, active: 3, retainedActive: 3, selecting: false, click: [11, 2] });
  assert.match(why, /blue active pigment matches the color of the matching example/);
  assert.match(why, /Use Click at pixel \(12, 3\) to paint the region containing pixel \(12, 3\) with blue/);
  assert.match(why, /5 unfinished regions need the matching colors of their examples/);
  assert.match(expected, /region containing pixel \(12, 3\) becomes blue/);
  assert.match(expected, /each other region stays unchanged if the color of its example differs from blue/);
  assert.doesNotMatch(expected, /all.*stay unchanged|field.*stays unchanged/);
});

test('outline priority names the pending set without inventing a first rank among all unfinished regions', () => {
  const { why } = compose(base);
  assert.match(why, /SIC gives priority to 2 unfinished outlines/);
  assert.match(why, /5 unfinished regions/);
  assert.doesNotMatch(why, /ranks first|first among|five outlines|5 unfinished outlines/);
});

test('a clipped outline retains its visible pockets but does not claim complete object topology', () => {
  const { why, value } = compose({ ...base, pockets: 5, partialTopology: true,
    topologyEvidence: { pocket_count: 5, complete_object_topology: false, scope: 'closed_visible_pockets_only' } });
  assert.match(why, /visible outline.*touches the edge of the field/);
  assert.match(why, /region containing pixel \(12, 3\) has 5 closed spaces/);
  assert.match(why, /current model matches the region.*to the matching example/);
  assert.match(why, /complete outline.*remains unconfirmed/);
  assert.doesNotMatch(why, /region.*and the matching example.*have 5/);
  assert.deepEqual(value.facts.topologyEvidence, { pocket_count: 5, complete_object_topology: false, scope: 'closed_visible_pockets_only' });
});

test('a pocket inside a clipped shell is not itself described as touching the field edge', () => {
  const { why } = compose({ ...base, relation: 'pocket', pockets: null, partialTopology: true,
    shellPriority: false, active: 3, retainedActive: 3, selecting: false, pending: 5, click: [11, 2] });
  assert.match(why, /All pockets of the matching example at pixel \(3, 3\) are blue/);
  assert.match(why, /complete outline of the enclosing region remains unconfirmed/);
  assert.match(why, /paint the pocket containing pixel \(12, 3\)/);
  assert.doesNotMatch(why, /touches the edge|priority|have 0 pockets/);
});

test('zero pockets and a surrounding-region correspondence remain different selection reasons', () => {
  const zero = compose({ ...base, pockets: 0 });
  const surround = compose({ ...base, relation: 'surround', pockets: null, shellPriority: false, pending: 5 });
  assert.match(zero.why, /have 0 enclosed spaces/);
  assert.match(surround.why, /current model matches the region containing pixel \(12, 3\) to the enclosing region of the matching example/);
  assert.doesNotMatch(surround.why, /pockets|unfinished outlines/);
});

test('reselecting a visible target pigment reports the retained disagreement instead of inventing a visible difference', () => {
  const retained = compose({ ...base, active: 3, retainedActive: 2 });
  const unknown = compose({ ...base, active: null, retainedActive: null });
  assert.match(retained.why, /green retained pigment differs from the blue pigment/);
  assert.doesNotMatch(retained.why, /active pigment differs/);
  assert.match(unknown.why, /active pigment remains unconfirmed/);
  assert.doesNotMatch(unknown.why, /pigment differs/);
});

test('a missing example box never acquires an invented example position and all retained facts stay immutable', () => {
  const facts = structuredClone({ ...base, exampleBounds: null });
  const { value, why } = compose(facts);
  assert.match(why, /matching example of the legend at pixel \(1, 1\)/);
  assert.doesNotMatch(why, /matching example at pixel \(3, 3\)/);
  const captured = captureChoiceRationale(value, instant)!;
  facts.regionAnchor = [99, 99]; facts.target = 1;
  assert.deepEqual(captured.facts.regionAnchor, [11, 2]);
  assert.equal(captured.facts.target, 3);
  assert.equal(captureChoiceRationale({ ...value, evidence: [ref.replace('revision:4', 'revision:5')] }, instant), undefined);
});

test('the native owner binds region membership, matched example and selection state before the click', async () => {
  for (const active of [5, 3]) {
    const rows = Array.from({ length: 32 }, () => Array<number>(32).fill(0));
    const square = (left: number, top: number, size: number, ink: number, outline = false) => {
      for (let y = top; y < top + size; y++) for (let x = left; x < left + size; x++)
        if (!outline || y === top || x === left || y === top + size - 1 || x === left + size - 1) rows[y]![x] = ink;
    };
    for (let y = 0; y < 23; y++) { rows[y]!.fill(1, 0, 7); rows[y]![7] = 4; }
    rows[23]!.fill(4);
    square(2, 2, 3, 2); square(2, 9, 3, 3, true);
    square(10, 2, 6, 3); square(10, 10, 6, 2, true);
    for (const [index, ink] of [2, 3, 5].entries()) {
      const left = 2 + index * 8;
      if (ink === active) square(left - 1, 25, 4, 7);
      square(left, 26, 2, ink);
    }
    const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: await publicFrameHash(rows), level: 1,
      levels_completed: 0, state: 'NOT_FINISHED', available_action_refs: ['ACTION6'] }, 4, 'legend-native-' + active);
    const proposal = await createSicLegendRecolor().propose(observation, rows, [], 10);
    assert.ok(proposal);
    const value = proposal.steps![0]!.resolutionExplanation!.choice!;
    const facts = value.facts as unknown as LegendRecolorChoiceFacts;
    assert.equal(facts.active, active); assert.equal(facts.selecting, active === 5);
    assert.deepEqual(facts.regionBounds, proposal.body.bbox);
    assert.ok(proposal.body.cells.some(([x, y]) => x === facts.regionAnchor[0] && y === facts.regionAnchor[1]));
    assert.deepEqual(facts.exampleBounds, proposal.body.example);
    assert.deepEqual(facts.click, [proposal.actions[0]!.data.x, proposal.actions[0]!.data.y]);
    assert.ok(captureChoiceRationale(value, { ...instant, observationRef: observation.observation_ref }));
    assert.deepEqual(value.clause, legendRecolorRegionChoice(facts, value.evidence).clause);
  }
});
