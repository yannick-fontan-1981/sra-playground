import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import test from 'node:test';
import { captureChoiceRationale, choiceReasonClause, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { fieldRepairChoice, traceCoverageChoice, lightRouteChoice, pairedPassageChoice, cascadeChoice,
  layeredFitChoice, highlightedRouteChoice, nestedPassageChoice } from '../src/sic/choice-spatial-rationales.ts';
import { measureNativeObservation, ObservedInputDomain } from '../src/logos-engine/v6-native-observer.ts';
import { measureTraceField } from '../src/logos-engine/v6-trace-field-observation.ts';
import { constructTraceField } from '../src/logos-engine/v6-trace-field-mechanics.ts';
import { createSicFieldRepair } from '../src/sic/field-repair.ts';
import { traceChoiceFromScene } from '../src/sic/trace-coverage.ts';
import { createSicNestedPassage } from '../src/sic/nested-passage.ts';
import { createSicPairedPassage } from '../src/sic/paired-passage.ts';
import { pairedPassageRoom } from './helpers/sic-paired-passage-room.ts';
import { chooseSharedColorMove, type SharedColorPanes } from '../src/sic/shared-color-panes.ts';

const current = 'spatial-choice:epoch:2:revision:9:frame:abcdef01';
const prior = 'spatial-choice:epoch:2:revision:6:frame:abcdef02';
const refs = [current, prior];
const frameHash = (rows: readonly (readonly number[])[]) => createHash('sha256').update(JSON.stringify(rows)).digest('hex');
const instant = { observationRef: current, sequence: 9, level: 2, stepIndex: 0 };
function text(choice: ChoiceRationale, at = instant) {
  const captured = captureChoiceRationale(choice, at);
  assert.ok(captured, JSON.stringify(choice));
  assert.deepEqual(captured.facts, choice.facts);
  const result = resolutionSentence(choiceReasonClause(captured), [], captured);
  assert.ok(result, 'The captured source clause must cross the actual Resolution Summary boundary');
  assert.doesNotMatch(result, /unavailable|undefined|NaN/);
  return result;
}

const repair: Parameters<typeof fieldRepairChoice>[0] = { point: [4, 7], before: 3, expected: 5, fits: 3, support: 2,
  sources: [{ point: [1, 7], value: 5 }, { point: [7, 7], value: 5 }], effectKnown: false, priorRewrites: [],
  candidates: [{ point: [4, 7], support: 2 }, { point: [4, 2], support: 1 }], continuation: false,
  unchangedSources: true, modelInputs: { symmetries: ['horizontal', 'vertical'] } };
test('repair: geometric consensus remains a command-effect test until independent local rewrites exist', () => {
  const unmeasured = text(fieldRepairChoice(repair, refs));
  assert.match(unmeasured, /All 3 supported patterns predict/);
  assert.match(unmeasured, /[Cc]heck whether this click restores the correspondence in place/);
  const earlier = 'spatial-choice:epoch:2:revision:5:frame:abcdef03';
  const acquired = text(fieldRepairChoice({ ...repair, effectKnown: true,
    priorRewrites: [{ address: '1,1', ref: prior, expected: 5 }, { address: '3,1', ref: earlier, expected: 5 }] }, [...refs, earlier]));
  assert.match(acquired, /Both independent returns showed color 5/);
  assert.doesNotMatch(acquired, /[Cc]heck whether (?:the|this) click/);
});
test('repair: a second field gives a different source value and support order, with no invented rewrite result', () => {
  const a = fieldRepairChoice(repair, refs);
  const b = fieldRepairChoice({ ...repair, expected: 8, sources: [{ point: [6, 1], value: 8 }], support: 1,
    candidates: [{ point: [6, 5], support: 1 }], continuation: true }, refs);
  assert.notEqual(text(a), text(b));
  assert.match(text(a), /repair has the highest support among 2 eligible repairs/);
  assert.doesNotMatch(text(b), /ranks.*first/);
  assert.match(text(b), /unchanged source without the edited cell/);
});
test('repair: equal support explicitly falls back to the recorded column-then-row order', () => {
  const ranked = text(fieldRepairChoice(repair, refs));
  const tied = text(fieldRepairChoice({ ...repair, candidates: [{ point: [4, 7], support: 2 }, { point: [6, 3], support: 2 }] }, refs));
  assert.match(tied, /first among 2 tied repairs/);
  assert.match(tied, /Column-then-row order ranks/);
  assert.doesNotMatch(ranked, /column-then-row/i);
});

const trace: Parameters<typeof traceCoverageChoice>[0] = { covered: 3, total: 6, measuredExtensions: 0,
  endpoint: [2, 1], path: [[0, 0], [1, 0], [2, 0], [2, 1]], chosen: [1, 1],
  alternatives: [{ point: [0, 0], reason: 'visited' }, { point: [2, 1], reason: 'endpoint', remaining: 2 }],
  allowedEdges: [[[0, 0], [1, 0]]], forbiddenEdges: [] };
test('trace: used cells and premature endpoint contact are different exclusions', () => {
  const a = text(traceCoverageChoice(trace, refs));
  assert.match(a, /repeat.*earlier visit/);
  assert.match(a, /endpoint before 2 unvisited cells/);
  const b = text(traceCoverageChoice({ ...trace, alternatives: [{ point: [0, 1], reason: 'closed' }] }, refs));
  assert.match(b, /current model excludes.*wider separator/);
  assert.doesNotMatch(b, /earlier visit|before 2 unvisited/);
});
test('trace: a degree failure cites the missing links, while a viable alternative leaves a first-found tie', () => {
  const degree = text(traceCoverageChoice({ ...trace, measuredExtensions: 2, alternatives: [
    { point: [1, 0], reason: 'degree', stranded: [0, 1], links: 1, required: 2 }] }, refs));
  assert.match(degree, /1 remaining connection.*needs 2 connections/);
  const tie = text(traceCoverageChoice({ ...trace, alternatives: [{ point: [1, 0], reason: 'first_complete' }] }, refs));
  assert.match(tie, /search found the complete route first/);
  assert.doesNotMatch(tie, /only|needs 2 connections/);
});
test('trace: the final endpoint and an inherited local extension do not invent an acquired terminal law', () => {
  const final = text(traceCoverageChoice({ ...trace, covered: 5, total: 6, alternatives: [], transferredEffect: true }, refs));
  assert.match(final, /endpoint remains after 5 covered cells/);
  assert.match(final, /earlier return supported the compatible extension/);
  assert.doesNotMatch(final, /wins|confirmed.*completion|game.*requires/);
});

const light: Parameters<typeof lightRouteChoice>[0] = { kind: 'ranked', lit: 2, toward: 4, routeLength: 3,
  samples: 0, period: null, compared: [{ lit: 2, toward: 4, length: 3 }, { lit: 8, toward: 2, length: 2 }],
  failedSites: [], exposedSites: [], interrupted: false, scene: { tiles: [[3, 4]] }, timing: null, route: [[3, 4]] };
test('light: changing the competing exposure changes the separating criterion to remaining distance', () => {
  const exposed = text(lightRouteChoice(light, refs));
  const tied = text(lightRouteChoice({ ...light, compared: [{ lit: 2, toward: 4, length: 3 }, { lit: 2, toward: 6, length: 2 }] }, refs));
  assert.match(exposed, /minimizes the exposure/);
  assert.match(tied, /minimizes the remaining distance among the compared routes with the same exposure/);
  assert.notEqual(exposed, tied);
});
test('light: an unconfirmed cycle requests samples, a measured cycle supports a timed crossing', () => {
  const sampled = text(lightRouteChoice({ ...light, kind: 'sample', samples: 14 }, refs));
  assert.match(sampled, /14 consecutive observations did not reveal the verified period/);
  const timed = text(lightRouteChoice({ ...light, kind: 'timed_route', samples: 18, period: 18 }, refs));
  assert.match(timed, /measured cycle predicts/);
  assert.doesNotMatch(sampled, /predicts/);
  const interrupted = text(lightRouteChoice({ ...light, kind: 'refuge', interrupted: true, lit: 0,
    failedSites: [[3, 4]], exposedSites: ['3,4'] }, refs));
  assert.match(interrupted, /excludes 1 failed site/);
  assert.match(interrupted, /earlier interruption revised/);
});
test('light: direct visible clearance differs from a continuation conditional on its current guard', () => {
  const direct = text(lightRouteChoice({ ...light, kind: 'direct', lit: 0 }, refs));
  const guarded = text(lightRouteChoice({ ...light, kind: 'finish', lit: 0 }, refs));
  assert.match(direct, /shortest route has 3 unlit tiles/);
  assert.match(guarded, /when the current guard confirms 3 unlit tiles/);
  const wait = text(lightRouteChoice({ ...light, kind: 'timed_wait', period: 18, samples: 18 }, refs));
  const move = text(lightRouteChoice({ ...light, kind: 'timed_route', period: 18, samples: 18 }, refs));
  assert.match(wait, /pause prepares the safe window/);
  assert.match(move, /crossing uses the safe window/);
});

const passage: Parameters<typeof pairedPassageChoice>[0] = { kind: 'cross', confirmedPair: false, neutral: false,
  completeCoverage: false, switching: false, remainingVisits: 2, routeLength: 3, switchDistances: [], rejected: [],
  route: ['walk', 'cross'], pairs: [[[1, 2], [5, 2]]], markings: { shared: 'border' } };
test('passage: matching openings suggest a transfer until a prior crossing confirms the pair', () => {
  const hypothesis = text(pairedPassageChoice(passage, refs));
  assert.match(hypothesis, /2 paired openings share/);
  assert.match(hypothesis, /[Cc]heck whether the entry transfers/);
  const acquired = text(pairedPassageChoice({ ...passage, confirmedPair: true }, refs));
  assert.match(acquired, /earlier return confirmed the pairing/);
  assert.doesNotMatch(acquired, /[Cc]heck whether the entry/);
});
test('passage: a failed coverage search makes the nearest untested switch a reconfiguration experiment', () => {
  const switched = text(pairedPassageChoice({ ...passage, kind: 'switch', switching: true, switchDistances: [2, 5] }, refs));
  assert.match(switched, /search did not find the complete route/);
  assert.match(switched, /[Cc]heck whether the planned contact changes the current pairing/);
  assert.match(switched, /among 2 untested sites/);
  assert.doesNotMatch(text(pairedPassageChoice({ ...passage, kind: 'exit', remainingVisits: 0 }, refs)), /changes the current pairing/);
});

const cascade: Parameters<typeof cascadeChoice>[0] = { kind: 'guard', routeLength: 2, competingLength: 3, branchLength: 6,
  guards: 1, forcedJunction: false, targets: 1, priorAdvance: null, revealed: false, covered: false,
  focusKnown: false, setup: null, scene: { junction: [4, 4] }, selectedStep: { kind: 'guard' } };
test('cascade: a competing early arrival calls for a guard, a missing link calls for a relay', () => {
  assert.match(text(cascadeChoice(cascade, refs)), /3 competing connections are less than 6 required connections/);
  const relay = text(cascadeChoice({ ...cascade, kind: 'relay', competingLength: null }, refs));
  assert.match(relay, /relay may connect.*modeled route has the gap/);
  assert.doesNotMatch(relay, /earlier arrival/);
  const junction = text(cascadeChoice({ ...cascade, kind: 'relay', forcedJunction: true, targets: 2 }, refs));
  assert.match(junction, /occupied junction/);
  assert.notEqual(relay, junction);
});
test('cascade: a prior changed branch and a prior activated target authorize different continuations', () => {
  const chain = text(cascadeChoice({ ...cascade, kind: 'continue', priorAdvance: { links: 3, activated: 0, remaining: 2, effect: false } }, refs));
  const target = text(cascadeChoice({ ...cascade, kind: 'continue', priorAdvance: { links: 0, activated: 1, remaining: 0, effect: false } }, refs));
  assert.match(chain, /earlier advance changed 3 cells/);
  assert.match(chain, /2 remaining receivers need/);
  assert.match(target, /earlier advance changed 1 receiver/);
  assert.match(target, /[Cc]heck whether.*completion/);
  assert.notEqual(chain, target);
});
test('cascade: uncovering, clearing and taking control explain different preparation prerequisites', () => {
  const hidden = text(cascadeChoice({ ...cascade, kind: 'expose_link', covered: true }, refs));
  const blocked = text(cascadeChoice({ ...cascade, kind: 'clear_route' }, refs));
  const focus = text(cascadeChoice({ ...cascade, kind: 'focus' }, refs));
  const contact = text(cascadeChoice({ ...cascade, kind: 'contact' }, refs));
  assert.match(hidden, /covers the candidate connection/);
  assert.match(blocked, /occupies the required route/);
  assert.match(focus, /[Cc]heck whether the selection transfers the control/);
  assert.match(contact, /[Cc]heck whether the contact transfers the control/);
  assert.notEqual(hidden, blocked);
});
test('cascade: a revealed link replaces the hidden-link hypothesis before launching', () => {
  const launch = text(cascadeChoice({ ...cascade, kind: 'launch', competingLength: null, revealed: true }, refs));
  const projected = text(cascadeChoice({ ...cascade, kind: 'launch', competingLength: null, revealed: false }, refs));
  assert.match(launch, /earlier movement revealed the missing connection/);
  assert.doesNotMatch(projected, /revealed/);
  assert.match(projected, /modeled route reaches 1 receiver/);
});

const fit: Parameters<typeof layeredFitChoice>[0] = { stage: 'measure', shared: false, clipped: true, measuredStep: null,
  paneIndex: 0, panes: 2, independent: false, compatibleModels: 2, routeLength: 4, minimumCost: 4,
  targetCount: 9, occluded: 0, outline: [[1, 3], [2, 3]], fitBasis: { target: [[3, 3]] }, scene: { composite: true }, selected: 0 };
test('layers: an incomplete outline asks for visibility, a complete outline asks for displacement', () => {
  const clipped = text(layeredFitChoice(fit, refs));
  const complete = text(layeredFitChoice({ ...fit, clipped: false }, refs));
  assert.match(clipped, /lacks the complete outline/);
  assert.match(complete, /lacks the measured displacement/);
  assert.notEqual(clipped, complete);
});
test('layers: compatible mask projections justify fitting; hidden pixels remain a check', () => {
  const measured = text(layeredFitChoice({ ...fit, stage: 'fit', paneIndex: 1 }, refs));
  const uncertain = text(layeredFitChoice({ ...fit, stage: 'fit', paneIndex: 1, occluded: 3 }, refs));
  assert.match(measured, /2 compatible models agree.*same transform/);
  assert.match(measured, /9 required pixels/);
  assert.match(measured, /preserves 1 fitted layer/);
  assert.match(uncertain, /[Cc]heck whether 3 occluded pixels match/);
});
test('layers: selecting two pieces of one color prepares an independent union instead of a mixed-color overlap', () => {
  const shared = text(layeredFitChoice({ ...fit, stage: 'select', shared: true }, refs));
  const mixed = text(layeredFitChoice({ ...fit, stage: 'select', shared: false }, refs));
  assert.match(shared, /2 separate pieces share the same color/);
  assert.match(shared, /[Cc]heck whether the selection enables the independent movement/);
  assert.match(mixed, /reference requires the overlap between 2 layers/);
  assert.notEqual(shared, mixed);
});

const jump: Parameters<typeof highlightedRouteChoice>[0] = { kind: 'plain', known: false, atExit: false, mark: false,
  changesPhase: false, phase: null, nextPhase: null, requiredMarks: 0, confirmedMarks: 0, provisional: false,
  consumedSupports: 0, possibleSupports: 0, routeLength: 3, candidateDistances: [2, 4], offset: [4, 8], route: [[1, 3]], scene: {} };
test('jumps: a measured jump offset supports route ranking while an unmeasured click remains a test', () => {
  const first = text(highlightedRouteChoice(jump, refs));
  const measured = text(highlightedRouteChoice({ ...jump, known: true }, refs));
  assert.match(first, /minimizes the distance of the exit among 2 reachable landings/);
  assert.match(first, /[Cc]heck whether the click moves/);
  assert.doesNotMatch(measured, /[Cc]heck whether the click moves/);
});
test('jumps: a covered seal remains provisional and a possibly consumed support cannot be assumed reusable', () => {
  const provisional = text(highlightedRouteChoice({ ...jump, kind: 'collection', known: true, requiredMarks: 3,
    confirmedMarks: 1, provisional: true, possibleSupports: 2 }, refs));
  assert.match(provisional, /2 unverified marks/);
  assert.match(provisional, /[Cc]heck whether the mark does not appear after the departure/);
  assert.match(provisional, /support may disappear/);
  const verified = text(highlightedRouteChoice({ ...jump, kind: 'collection', known: true, requiredMarks: 3,
    confirmedMarks: 3, provisional: false, possibleSupports: 0, atExit: true }, refs));
  assert.doesNotMatch(verified, /unverified marks|may disappear/);
  assert.notEqual(provisional, verified);
});
test('jumps: a changed availability group and a possible remote transfer remain distinct hypotheses', () => {
  const phase = text(highlightedRouteChoice({ ...jump, kind: 'switching', changesPhase: true, phase: 5, nextPhase: 9 }, refs));
  const transfer = text(highlightedRouteChoice({ ...jump, kind: 'transfer', known: false }, refs));
  const known = text(highlightedRouteChoice({ ...jump, kind: 'transfer', known: true }, refs));
  assert.match(phase, /[Cc]heck whether the patterned tile opens the next group/);
  assert.match(transfer, /[Cc]heck whether the highlighted opening transfers/);
  assert.match(known, /route uses the verified landing/);
  assert.doesNotMatch(known, /[Cc]heck whether the highlighted opening transfers/);
});

const nested: Parameters<typeof nestedPassageChoice>[0] = { kind: 'clear_wall', shortest: true, routeLength: 4, carried: 1,
  onlyShift: false, rejected: [], opening: null, clearance: null, connection: { sourceToExit: true },
  before: { room: [2, 3] }, projected: { room: [3, 3] }, route: ['right'] };
test('rooms: a wall on the passage and a room in a later footprint require different clearances', () => {
  const wall = text(nestedPassageChoice(nested, refs));
  const room = text(nestedPassageChoice({ ...nested, kind: 'clear_room', clearance: { conflict: [2, 3, 4, 5] }, carried: 0 }, refs));
  assert.match(wall, /current wall occupies the required passage/);
  assert.match(room, /selected room overlaps the later room/);
  assert.notEqual(wall, room);
});
test('rooms: a bounded placement search never claims the breadth-first shortest guarantee', () => {
  const broad = text(nestedPassageChoice(nested, refs));
  const bounded = text(nestedPassageChoice({ ...nested, shortest: false, rejected: ['old/new'] }, refs));
  assert.match(broad, /shortest route/);
  assert.doesNotMatch(bounded, /shortest/);
  assert.match(bounded, /earlier return excluded 1 contradicted placement/);
});
test('rooms: an intermediate opening shift reports its remaining gap instead of claiming alignment', () => {
  const next = text(nestedPassageChoice({ ...nested, kind: 'opening', opening: { before: [1, 2], after: [2, 2], projected: [4, 2] } }, refs));
  const aligned = text(nestedPassageChoice({ ...nested, kind: 'opening', opening: { before: [3, 2], after: [4, 2], projected: [4, 2] } }, refs));
  assert.match(next, /projected gap of 2 pixels is less than the current gap of 3 pixels/);
  assert.doesNotMatch(next, /movement aligns/);
  assert.match(aligned, /movement aligns the opening/);
});
test('rooms: selecting a clearance room names the later footprint that the independent move frees', () => {
  const blocked = text(nestedPassageChoice({ ...nested, kind: 'select', clearance: { conflict: [2, 3, 4, 5] } }, refs));
  const opening = text(nestedPassageChoice({ ...nested, kind: 'select', opening: { before: [1, 2], after: [1, 2], projected: [4, 2] } }, refs));
  assert.match(blocked, /selected room overlaps the required footprint/);
  assert.match(opening, /projected connection requires the opening/);
});

test('source capture cannot acquire a future return or mutate its frozen facts after rendering', () => {
  const choice = cascadeChoice(cascade, refs), captured = captureChoiceRationale(choice, instant)!;
  const before = resolutionSentence(choiceReasonClause(captured), [], captured);
  const later = { matched: true, activated: 5, observationRef: 'spatial-choice:epoch:2:revision:10:frame:ffff0001' };
  assert.equal(resolutionSentence(choiceReasonClause(captured), [], captured), before);
  assert.equal(captureChoiceRationale({ ...choice, evidence: [...choice.evidence, later.observationRef] }, instant), undefined);
  cascade.scene = { mutatedAfterSelection: true };
  assert.deepEqual(captured.facts.scene, { junction: [4, 4] });
});

const fieldFixture = JSON.parse(await readFile(new URL('./fixtures/v6-field-reference.json', import.meta.url), 'utf8'));
for (const item of fieldFixture.cases.filter((candidate: { game: string }) => ['SYME', 'DNOI'].includes(candidate.game))) {
  test(`native repair source preserves the actual unanimous candidate and eligible priority on ${item.game}`, async () => {
    const packet = structuredClone(item.initial.public), domain = new ObservedInputDomain(4096);
    const observation = await measureNativeObservation(packet, 7, 'spatial-native-' + item.game);
    const family = createSicFieldRepair(fieldFixture.policy);
    const proposal = await family.propose(observation, packet.frame_rows, domain.candidates(observation), 50);
    assert.ok(proposal);
    const source = proposal.steps![0]!.resolutionExplanation!.choice!;
    assert.equal(source.criterion, 'field-repair.model-consensus-and-independent-rewrite.v1');
    assert.deepEqual(source.facts.point, proposal.repair.point);
    assert.equal(source.facts.expected, proposal.repair.expected);
    assert.equal(source.facts.effectKnown, false);
    assert.ok((source.facts.fits as number) > 0);
    assert.ok(text(source, { observationRef: observation.observation_ref, sequence: 7, level: packet.level, stepIndex: 0 }));
    const original = structuredClone(proposal.actions[0]);
    family.restore({ level: observation.level_epoch, attempts: [], known: [
      { point: [1, 1], before: proposal.repair.before, expected: proposal.repair.expected,
        ref: observation.observation_ref.replace(':revision:7:', ':revision:5:') },
      { point: [2, 1], before: proposal.repair.before, expected: proposal.repair.expected,
        ref: observation.observation_ref.replace(':revision:7:', ':revision:6:') },
    ] });
    const measured = await family.propose(observation, packet.frame_rows, domain.candidates(observation), 50);
    assert.deepEqual(measured?.actions[0], original);
    assert.equal(measured?.steps![0]!.resolutionExplanation!.choice!.facts.effectKnown, true);
    assert.notDeepEqual(measured?.steps![0]!.resolutionExplanation!.choice!.clause, source.clause);
  });
}

const traceFixture = JSON.parse(gunzipSync(await readFile(new URL('./fixtures/v6-trace-field-reference.json.gz', import.meta.url))).toString());
const traceScenes = Object.entries(traceFixture.scenes).filter(([label]) => ['controlled:horizontal_reflection', 'controlled:palette_bijection'].includes(label));
for (const [label, original] of traceScenes.slice(0, 2) as [string, any][]) {
  test(`native trace geometry supplies actual local exclusions and endpoint order on ${label}`, async () => {
    const rows = original.rows;
    const scene = measureTraceField(rows, null, { distinguishCellSupport: true })!;
    const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: frameHash(rows), level: 2, levels_completed: 1,
      state: 'NOT_FINISHED', available_action_refs: ['ACTION6'] }, 9, 'spatial-trace');
    const route = constructTraceField(scene, observation, 80, 300000, () => 0);
    assert.ok(route);
    const choice = traceChoiceFromScene(scene, route.path, scene.prefix.length, route.receipt.values.forbidden_edge_refs ?? [],
      [observation.observation_ref], { transferredEffect: true });
    assert.deepEqual(choice.facts.allowedEdges, scene.allowed_edges_hypothesis);
    assert.equal(choice.facts.covered, scene.prefix.length);
    assert.equal(choice.facts.total, route.path.length);
    assert.match(text(choice, { observationRef: observation.observation_ref, sequence: 9, level: 2, stepIndex: 0 }), /earlier return supported the compatible extension/);
  });
}

for (const variant of [false, true]) test('native paired-passage source preserves public marks, coverage and action on shape/color variant ' + variant, async () => {
  const room = pairedPassageRoom(variant), rows = room.frame();
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: frameHash(rows), level: 1, levels_completed: 0,
    state: 'NOT_FINISHED', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'] }, 9, 'spatial-passage-' + variant);
  const proposal = await createSicPairedPassage().propose(observation, rows, [], 20);
  assert.ok(proposal);
  assert.equal(proposal.actions[0]!.action_ref, room.forward);
  const source = proposal.steps![0]!.resolutionExplanation!.choice!;
  assert.equal(source.facts.remainingVisits, 2);
  assert.equal(source.facts.confirmedPair, false);
  assert.equal(source.facts.kind, 'approach');
  assert.match(text(source, { observationRef: observation.observation_ref, sequence: 9, level: 1, stepIndex: 0 }), /2 unverified visits/);
});

test('native shared-pane selector retains the minimum union cost, including the control switch', () => {
  const state: SharedColorPanes = { layer: 8, palette: [8], pitch: 1, area: [0, 0, 9, 8], frame: [0, 0, 7, 7], canvas: [1, 1, 6, 6],
    wanted: [[2, 3], [3, 3], [4, 3]], active: 0, marker: null, panes: [
      { points: [[1, 3], [2, 3]], box: [1, 3, 2, 3], measured: true },
      { points: [[7, 3], [8, 3]], box: [7, 3, 8, 3], measured: true },
    ] };
  const result = chooseSharedColorMove(state, [], [prior]);
  assert.ok(result?.state.fitBasis);
  assert.equal(result.state.fitBasis.cost, 6);
  assert.equal(result.state.plan?.length, 5);
  assert.deepEqual(result.state.fitBasis.plan, result.state.plan);
  assert.deepEqual(result.state.fitBasis.evidence, [prior]);
  const retained = chooseSharedColorMove(result.state, [], [current]);
  assert.deepEqual(retained?.state.fitBasis?.evidence, [prior], 'A continuation retains the observation used to choose the original transform');
  const variant = chooseSharedColorMove({ ...state, wanted: [[2, 3], [3, 3]] }, []);
  assert.ok(variant?.state.fitBasis);
  assert.notEqual(variant.state.fitBasis.cost, result.state.fitBasis.cost);
});

for (const shift of [0, 1]) test('native nested-room source uses connected openings before the test, variant ' + shift, async () => {
  const rows = Array.from({ length: 64 }, () => Array<number>(64).fill(5));
  const ink = (value: number) => shift ? (value * 5 + 3) % 16 : value;
  const frame = (left: number, top: number, right: number, bottom: number, color: number, opening: number) => {
    rows[top]!.fill(ink(color), left, right + 1); rows[bottom]!.fill(ink(color), left, right + 1);
    for (let y = top + 1; y < bottom; y++) { if (y !== opening) rows[y]![left] = ink(color); rows[y]![right] = ink(color); }
  };
  if (shift) rows.forEach(row => row.fill(ink(5)));
  frame(6, 6, 57, 51, 3, 23); frame(9, 9, 50, 44, 15, 23); frame(14, 14, 22, 22, 8, 17);
  for (let y = 22; y <= 24; y++) rows[y]!.fill(ink(12), 0, 3);
  rows[17]![17] = ink(15);
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: frameHash(rows), level: 1, levels_completed: 0,
    state: 'NOT_FINISHED', available_action_refs: ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4', 'ACTION5', 'ACTION6'] }, 9, 'spatial-room-' + shift);
  const proposal = await createSicNestedPassage().propose(observation, rows, [], 40);
  assert.ok(proposal);
  assert.deepEqual(proposal.actions, [{ action_ref: 'ACTION5', data: {} }]);
  const source = proposal.steps![0]!.resolutionExplanation!.choice!;
  assert.equal(source.facts.kind, 'test');
  assert.match(text(source, { observationRef: observation.observation_ref, sequence: 9, level: 1, stepIndex: 0 }), /measured opening connects the source and the exit/);
});
