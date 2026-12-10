import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { chooseStagedMarkStep } from '../src/sic/staged-marks.ts';
import {
  actuatorChoiceRationale, carrierChoiceRationale, coupledNetworkRationale, facetGrowthRationale, linePlacementRationale,
  markerChoiceRationale, patternLayoutRationale, polePairRationale, prefixQuotaRationale, relayChoiceRationale,
  sharedRelationRationale, slotTransferRationale, spanChoiceRationale, stagedMarkRationale, stopMarkerRationale,
  type ActuatorChoiceFacts, type CarrierChoiceFacts, type CoupledNetworkFacts, type FacetGrowthFacts,
  type LinePlacementFacts, type MarkerChoiceFacts, type PatternLayoutFacts, type RelayChoiceFacts,
  type SpanChoiceFacts, type StopMarkerFacts,
} from '../src/sic/choice-structure-rationales.ts';
import type { NativeBox, NativePoint } from '../src/logos-engine/v6-native-types.ts';

const earlier = 'structure-test:epoch:1:revision:2:frame:abcdef01';
const current = 'structure-test:epoch:1:revision:4:frame:abcdef02';
const evidence = [current, earlier];
const point = (x: number, y: number): NativePoint => [x, y];
const sentence = (choice: ChoiceRationale) => {
  const captured = captureChoiceRationale(choice, { observationRef: current, sequence: 3, level: 1, stepIndex: 0 });
  assert.ok(captured, `${choice.criterion} must be capturable before the action`);
  assert.deepEqual(captured.evidence, evidence);
  const rendered = renderSentence(choice.clause, ['#000000', '#ff0000', '#00ff00', '#0000ff']);
  assert.doesNotMatch(rendered, /undefined|unavailable/);
  assert.equal(resolutionSentence(captured.clause, ['#000000', '#ff0000', '#00ff00', '#0000ff'], captured), rendered,
    'the same certified reason must survive the final Resolution Summary language gate');
  return rendered;
};

test('the same quota tube is extended or cut according to the unique constrained length', () => {
  const facts = { before: [3, 2], desired: [5, 2], chain: 0, rowMarks: [2, 1, 2], columnMarks: [3, 4],
    additionObserved: true, cutObserved: true, expected: [5, 2] };
  const extend = prefixQuotaRationale(facts, evidence), cut = prefixQuotaRationale({ ...facts, desired: [1, 2], expected: [1, 2] }, evidence);
  assert.match(sentence(extend), /observed edit can extend/);
  assert.match(sentence(cut), /observed edit can shorten/);
  assert.match(sentence(extend), /row.*column/);
  facts.desired[0] = 99;
  assert.deepEqual(extend.facts.desired, [5, 2], 'the choice retains a decision-time copy');
  assert.notEqual(extend.criterion, cut.criterion);
});

test('slot preparation, a selected matching token, and an untested submit command have different premises', () => {
  const base = { contents: [null, 2], targets: [1, 2], slot: 0, submit: 'ACTION5' };
  const select = slotTransferRationale({ ...base, stage: 'select_matching_token', active: null, matchingSources: [0, 3], source: 0 }, evidence);
  const place = slotTransferRationale({ ...base, stage: 'place_selected_token', active: 0, source: 0 }, evidence);
  const submit = slotTransferRationale({ ...base, contents: [1, 2], stage: 'submit_completed_sequence', active: null }, evidence);
  const known = slotTransferRationale({ ...base, contents: [1, 2], stage: 'submit_completed_sequence', active: null, repeated: true }, evidence);
  assert.match(sentence(select), /Select.*available tile to prepare the transfer/);
  assert.match(sentence(place), /Transfer the selected.*tile to the empty slot/);
  assert.match(sentence(submit), /slots match the reference.*Space can test the submission/);
  assert.match(sentence(known), /earlier return supports/);
  assert.notEqual(sentence(submit), sentence(known));
});

test('a facet experiment remains hypothetical until the face effect is measured', () => {
  const base: FacetGrowthFacts = { strategy: 'extend_visible_side_toward_reference', compound: true, empty: false,
    side: true, knownSide: false, covered: false, rise: null, remainingUnits: 3, prefix: 2 };
  const trial = facetGrowthRationale(base, evidence), known = facetGrowthRationale({ ...base, knownSide: true }, evidence);
  assert.match(sentence(trial), /reference requires.*branch.*can test/);
  assert.match(sentence(known), /earlier return confirmed.*3 remaining pieces/);
  assert.match(sentence(facetGrowthRationale({ ...base, empty: true, compound: false, remainingUnits: 0 }, evidence)),
    /initial placement can preserve.*for the lateral faces/);
  for (const facts of [
    { ...base, empty: true, side: false }, { ...base, covered: true },
    { ...base, compound: false, side: false, strategy: 'measure_visible_extension' },
    { ...base, compound: false, side: false, strategy: 'repeat_verified_extension', rise: 4 },
  ]) sentence(facetGrowthRationale(facts, evidence));
  assert.notEqual(trial.criterion, known.criterion);
});

test('reversing a measured shared-relation sign reverses its predicted pair motion', () => {
  const facts = { selected: 1, mask: 6, flips: 2, sign: -1, pairs: 3, moved: 4, seated: 2, targets: 4,
    settings: [{ sign: 1 }, { sign: -1 }], positions: [point(1, 2)], expected: [point(2, 2)] };
  const toward = sharedRelationRationale(facts, evidence), apart = sharedRelationRationale({ ...facts, sign: 1 }, evidence);
  assert.match(sentence(toward), /may move toward/);
  assert.match(sentence(apart), /may move from/);
  assert.match(sentence(toward), /minimizes.*compared plans.*panel/);
  assert.notEqual(toward.criterion, apart.criterion);
});

test('line placements distinguish reply value, prior trials, geometric lines and fixed order', () => {
  const selected = { point: point(1, 1), value: 20, attempts: 0, windows: 4 };
  const base: LinePlacementFacts = { selected, candidates: [selected, { point: point(0, 0), value: 20, attempts: 1, windows: 5 }],
    immediate: false, ownLineLength: 0, blocks: false, vacant: 5, lineLength: 3, needsConfirmation: false, grid: [], markRoles: {} };
  const fewer = linePlacementRationale(base, evidence);
  assert.match(sentence(fewer), /minimizes the count of the earlier trials/);
  const geometric = linePlacementRationale({ ...base, candidates: [selected, { point: point(0, 0), value: 20, attempts: 0, windows: 3 }] }, evidence);
  assert.equal(geometric.criterion, 'lines.more_geometric_lines');
  const fixed = linePlacementRationale({ ...base, candidates: [selected, { ...selected, point: point(2, 2) }] }, evidence);
  assert.match(sentence(fixed), /column-then-row order/);
  const best = linePlacementRationale({ ...base, candidates: [selected, { ...selected, value: 10 }] }, evidence);
  assert.match(sentence(best), /modeled replies/);
  assert.notEqual(sentence(fewer), sentence(geometric));
  for (const facts of [{ ...base, needsConfirmation: true }, { ...base, immediate: true, ownLineLength: 3 },
    { ...base, vacant: 1 }, { ...base, blocks: true }, { ...base, restoredRef: earlier }]) sentence(linePlacementRationale(facts, evidence));
});

test('actuator calibration and measured-route selection cannot claim the same knowledge', () => {
  const base: ActuatorChoiceFacts = { kind: 'learn', selected: point(1, 1), axis: 0, goal: point(4, 1),
    unknownPieces: 1, controls: { panel: [null, 1] }, nextMarker: point(2, 1) };
  const trial = actuatorChoiceRationale(base, evidence);
  assert.match(sentence(trial), /horizontal.*unclear/);
  assert.doesNotMatch(sentence(trial), /fewest|measured route/);
  const select = actuatorChoiceRationale({ ...base, kind: 'select', piece: point(1, 1), measuredRoute: true,
    routeClicks: 2, arrangementClicks: 4, arrangementTie: true }, evidence);
  assert.match(sentence(select), /can reach.*measured effects.*minimizes.*requires the selection/);
  for (const facts of [{ ...base, kind: 'select' as const, piece: point(2, 3), goal: undefined },
    { ...base, kind: 'select' as const, piece: point(2, 3) },
    { ...base, kind: 'learn' as const, axis: 1 as const, goal: undefined },
    { ...base, kind: 'place' as const, expected: point(3, 1), routeClicks: 2 }]) sentence(actuatorChoiceRationale(facts, evidence));
});

test('relay choices separate unknown mapping, recognized heading and the actual turn comparison', () => {
  const base: RelayChoiceFacts = { strategy: 'identify_relay_control', command: 'ACTION6', slot: 0, linked: false, bound: false,
    legs: 2, phase: null, direction: null, bindings: {}, directions: {}, route: [] };
  assert.match(sentence(relayChoiceRationale(base, evidence)), /first among the unmeasured controls/);
  assert.match(sentence(relayChoiceRationale({ ...base, bound: true }, evidence)), /earlier selection identified/);
  assert.match(sentence(relayChoiceRationale({ ...base, linked: true }, evidence)), /visible line connects/);
  const rotate = { ...base, strategy: 'align_relay_with_receiver', command: 'ACTION3', chosenTurns: 1, otherTurns: 3 };
  assert.match(sentence(relayChoiceRationale({ ...base, strategy: 'launch_configured_relay_route' }, evidence)), /launch can test the planned route/);
  const shorter = relayChoiceRationale(rotate, evidence), tie = relayChoiceRationale({ ...rotate, chosenTurns: 2, otherTurns: 2 }, evidence);
  assert.match(sentence(shorter), /1 turn is less than 3 turns/);
  assert.match(sentence(tie), /2 turns equal 2 turns/);
  for (const facts of [{ ...base, strategy: 'find_observed_relay_phase' }, { ...base, strategy: 'launch_configured_relay_route' },
    { ...base, strategy: 'launch_configured_relay_route', legs: 0 }]) sentence(relayChoiceRationale(facts, evidence));
});

test('the staged-mark producer retains why the covered source wins before any deposit return', () => {
  const box = (a: number, b: number, c: number, d: number): NativeBox => [a, b, c, d];
  const model = { reference: { box: box(20, 0, 30, 4), mark: box(23, 1, 26, 2), color: 4 },
    donors: [{ box: box(0, 10, 10, 14), mark: box(2, 11, 3, 12), color: 2 },
      { box: box(40, 10, 50, 14), mark: box(43, 11, 44, 12), color: 2 }], outlineHeight: 10 };
  const local = { model, resizeRef: null, rejected: [] };
  const ready = chooseStagedMarkStep({ preview: box(0, 18, 12, 27), layers: [] }, local)!;
  const unaligned = chooseStagedMarkStep({ preview: box(20, 18, 32, 27), layers: [] }, local)!;
  assert.equal(ready.input, 'ACTION5');
  assert.equal(unaligned.input, 'ACTION6');
  assert.equal(ready.choiceFacts!.kind, 'deposit');
  assert.equal(unaligned.choiceFacts!.kind, 'align_missing');
  assert.match(sentence(stagedMarkRationale(ready.choiceFacts!, evidence)), /outline covers.*can test.*avoids/);
  assert.match(sentence(stagedMarkRationale(unaligned.choiceFacts!, evidence)), /does not cover.*alignment prepares/);
  for (const kind of ['align_reference', 'combine', 'narrow', 'advance'] as const) {
    sentence(stagedMarkRationale({ ...ready.choiceFacts!, kind, contributors: 2, missing: 0, previewWidth: 30 }, evidence));
  }
  assert.match(sentence(stagedMarkRationale({ ...ready.choiceFacts!, kind: 'advance', contributors: 2, missing: 0 }, evidence)),
    /both contributions.*outline covers.*whether.*placement may complete/);
});

test('span alignment changes its explanation after a refused click, while load sharing stays predicted', () => {
  const base: SpanChoiceFacts = { kind: 'align', width: 4, targetWidth: 4, x: 1, targetX: 5, refused: false,
    click: true, sharesLoad: false, target: {}, plan: [] };
  const click = spanChoiceRationale(base, evidence), revised = spanChoiceRationale({ ...base, refused: true, click: false }, evidence);
  assert.match(sentence(click), /click can avoid/);
  assert.match(sentence(revised), /earlier return did not confirm/);
  const supported = spanChoiceRationale({ ...base, kind: 'place', x: 5, sharesLoad: true }, evidence);
  assert.match(sentence(supported), /modeled span can share.*between 2 lateral bearings/);
  for (const facts of [{ ...base, kind: 'resize' as const, width: 6 }, { ...base, kind: 'resize' as const, width: 2 },
    { ...base, kind: 'place' as const, x: 5 }, { ...base, click: false, x: 4 }]) sentence(spanChoiceRationale(facts, evidence));
});

test('pattern layout distinguishes missing, buried, surplus and blocked pieces before choosing controls', () => {
  const base: PatternLayoutFacts = { intent: 'uncover', color: 1, selected: true, from: point(2, 2), goal: point(3, 2), next: point(3, 2),
    routeLength: 1, stack: true, knownBuried: false, goals: [] };
  const unknown = patternLayoutRationale(base, evidence), buried = patternLayoutRationale({ ...base, knownBuried: true }, evidence);
  assert.match(sentence(unknown), /may reveal the lower piece/);
  assert.match(sentence(buried), /lower layer contains the required color/);
  assert.doesNotMatch(sentence(unknown), /contains the required color/);
  for (const intent of ['align', 'park', 'clear'] as const) for (const selected of [true, false]) {
    sentence(patternLayoutRationale({ ...base, intent, selected, alternative: { color: 2, selected: false, routeLength: 2 } }, evidence));
  }
  sentence(patternLayoutRationale({ ...base, alternative: { color: 2, selected: true, routeLength: 1 } }, evidence));
});

test('coupled-piece certificates distinguish a bounded route, continuation, measurement and heuristic approach', () => {
  const base: CoupledNetworkFacts = { basis: 'direct', selecting: true, probe: false, focus: point(2, 1), length: 4, alternatives: 3,
    remaining: 12, pieces: [], expected: [], turns: [] };
  const route = coupledNetworkRationale(base, evidence), trial = coupledNetworkRationale({ ...base, basis: 'measurement', selecting: false, probe: true }, evidence);
  assert.match(sentence(route), /search found.*4 commands/);
  assert.doesNotMatch(sentence(route), /shortest|optimal/);
  assert.match(sentence(trial), /did not find.*can distinguish/);
  for (const basis of ['continuation', 'approach'] as const) sentence(coupledNetworkRationale({ ...base, basis }, evidence));
  for (const stage of [0, 1, 2] as const) sentence(polePairRationale({ stage, driver: point(1, 2), partner: point(3, 2), goal: point(0, 2),
    expected: [point(0, 2), point(5, 2)], turn: 1, priorRef: earlier, pieces: [] }, evidence));
});

test('a supported carrier jump distinguishes removal, preserved support, dock and unresolved peer behavior', () => {
  const base: CarrierChoiceFacts = { stage: 'jump', command: 'ACTION6', source: point(1, 1), landing: point(3, 1),
    intermediate: point(2, 1), dock: false, peerTrial: false, reframes: false, purpose: 'solve', beforePieces: 3,
    afterPieces: 2, retained: false, current: [], expected: [], path: [] };
  const reduce = carrierChoiceRationale(base, evidence), preserve = carrierChoiceRationale({ ...base, afterPieces: 3 }, evidence);
  assert.match(sentence(reduce), /modeled jump can reduce 3 pieces to 2 pieces/);
  assert.match(sentence(preserve), /modeled jump can preserve/);
  assert.notEqual(reduce.criterion, preserve.criterion);
  assert.match(sentence(carrierChoiceRationale({ ...base, peerTrial: true }, evidence)), /whether.*can preserve/);
  const revisedRoute = sentence(carrierChoiceRationale({ ...base, stage: 'move', purpose: 'reduce',
    knownVector: point(1, 0), pendingJump: { source: point(1, 1), landing: point(3, 1), railMoves: 2 },
    revision: { newPieces: 1, learnedPlot: false, learnedVacancy: false, entering: 0, leaving: 0 } }, evidence));
  assert.match(revisedRoute, /earlier return revealed.*and the earlier return confirmed.*2 moves can prepare the jump at row 2, column 2 to the landing at row 2, column 4/);
  assert.doesNotMatch(revisedRoute, /so the earlier return confirmed|jump of the landing/);
  for (const facts of [{ ...base, dock: true }, { ...base, stage: 'select' as const }, { ...base, stage: 'probe' as const },
    { ...base, stage: 'move' as const, reframes: true }, { ...base, stage: 'move' as const, purpose: 'survey_ingress' as const },
    { ...base, stage: 'move' as const, purpose: 'reveal' as const }, { ...base, stage: 'move' as const, purpose: 'reduce' as const,
      pendingJump: { source: point(1, 1), landing: point(3, 1), railMoves: 2 }, retained: true,
      comparison: { commandCost: 7, firstOperationCount: 3, ordering: 'command_cost' as const } },
    { ...base, revision: { newPieces: 1, learnedPlot: false, learnedVacancy: false, entering: 0, leaving: 0 },
      comparison: { commandCost: 9, firstOperationCount: 4, ordering: 'pair_alignment' as const } }]) sentence(carrierChoiceRationale(facts, evidence));
});

test('marker acquisition retains risk ranking and distinguishes measured directions from a color experiment', () => {
  const base: MarkerChoiceFacts = { mode: 'acquire', command: 'ACTION1', active: null, cursor: point(5, 5), knownSelector: false,
    complete: false, oppositeUnmeasured: false, acquiredControls: [], unmeasured: ['ACTION1', 'ACTION2'] };
  assert.match(sentence(markerChoiceRationale(base, evidence)), /highlighted pixel may mark/);
  assert.match(sentence(markerChoiceRationale({ ...base, active: 0, mode: 'calibrate' }, evidence)), /requires the measurement/);
  const probe = markerChoiceRationale({ ...base, acquisitionProjection: point(5, 4), acquisitionCandidates: [
    { input: 'ACTION1', rank: 0, risk: 0, independent: true, backgroundMatching: true },
    { input: 'ACTION2', rank: 6, risk: 1, independent: false, backgroundMatching: true },
  ] }, evidence);
  assert.match(sentence(probe), /distinguish.*following pixels.*minimizes/);
  const move: MarkerChoiceFacts = { ...base, mode: 'move', active: 0, complete: true, from: point(5, 5), next: point(6, 5),
    placement: { pose: point(7, 5), markers: 4, ink: 2 }, reducingCommands: ['ACTION1', 'ACTION2'] };
  assert.match(sentence(markerChoiceRationale(move, evidence)), /1 pixel is less than 2 pixels.*measurement/);
  const contact = markerChoiceRationale({ ...move, contact: { expected: true, color: 2, box: [6, 4, 7, 6] } }, evidence);
  assert.match(sentence(contact), /projected contact may change/);
  assert.notEqual(contact.criterion, markerChoiceRationale(move, evidence).criterion);
  for (const facts of [{ ...base, mode: 'cycle' as const }, { ...base, mode: 'cycle' as const, knownSelector: true },
    { ...base, active: 0, oppositeUnmeasured: true }, { ...move, source: [6, 4, 7, 6], routeCommands: 3, routeStarts: ['ACTION1', 'ACTION2'] }]) sentence(markerChoiceRationale(facts, evidence));
});

test('stop coverage explains preparatory movement by the required contact, without confirming it early', () => {
  const base: StopMarkerFacts = { selecting: false, beforeCovered: false, beforeMarkers: 3, incomingCovered: false,
    effect: null, knownEffect: false, color: 1, nextColor: 1, finalColor: 2, markers: 3, remainingMoves: 5,
    contactIn: 2, nextContact: 'material', finalCovered: true, retained: false, routeStarts: ['ACTION1', 'ACTION2'], before: {}, expected: {}, final: {} };
  const approach = stopMarkerRationale(base, evidence);
  assert.match(sentence(approach), /assigned placement requires.*color.*approach can reach.*contact/);
  const shape = stopMarkerRationale({ ...base, nextContact: 'shape' }, evidence);
  assert.match(sentence(shape), /different shape/);
  const trial = stopMarkerRationale({ ...base, effect: 'shape' }, evidence), measured = stopMarkerRationale({ ...base, effect: 'shape', knownEffect: true }, evidence);
  assert.match(sentence(trial), /untested contact may change/);
  assert.match(sentence(measured), /measured contact can change/);
  const intermediate = sentence(stopMarkerRationale({ ...base, effect: 'material', color: 0, nextColor: 1, finalColor: 2,
    requiredColorContactIn: 4 }, evidence));
  const direct = sentence(stopMarkerRationale({ ...base, effect: 'material', color: 0, nextColor: 2, finalColor: 2 }, evidence));
  assert.match(intermediate, /requires.*color and.*contact may change.*projected route can reach.*contact.*over 4 moves/);
  assert.match(direct, /requires.*color so.*contact may change/);
  assert.doesNotMatch(direct, /over 4 moves/);
  for (const facts of [{ ...base, selecting: true, beforeCovered: true }, { ...base, selecting: true, beforeMarkers: 0, incomingCovered: true },
    { ...base, effect: 'material' as const, nextColor: 2 }, { ...base, contactIn: undefined, retained: true,
      assignment: { cost: 9, alternatives: [{ cost: 11, colors: [2, 1] }] } }]) sentence(stopMarkerRationale(facts, evidence));
});
