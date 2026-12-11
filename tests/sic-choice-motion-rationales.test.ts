import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { jointSlideChoice, cavityAccessChoice, connectedMaterialChoice, branchAlignmentChoice,
  cuePreparationChoice, reactiveApproachChoice, mergeDemandChoice } from '../src/sic/choice-motion-rationales.ts';
import { planJointDelivery } from '../src/sic/joint-demand-route.ts';
import { chooseContactDemand } from '../src/sic/contact-demand.ts';
import { measureNativeObservation } from '../src/logos-engine/v6-native-observer.ts';
import { createSicCavityAccess } from '../src/sic/cavity-access.ts';

const current = 'motion-choice:epoch:2:revision:7:frame:abcdef01';
const prior = 'motion-choice:epoch:1:revision:4:frame:abcdef02';
const refs = [current, prior];
const at = { observationRef: current, sequence: 6, level: 2, stepIndex: 0 };
const text = (choice: ChoiceRationale) => {
  const captured = captureChoiceRationale(choice, at);
  assert.ok(captured, JSON.stringify(choice));
  assert.deepEqual(captured.facts, choice.facts);
  const result = resolutionSentence(captured.clause, [], captured);
  assert.ok(result, 'A source certificate must survive the actual Resolution Summary rendering boundary');
  assert.doesNotMatch(result, /unavailable|undefined|NaN/);
  return result;
};

const slide: Parameters<typeof jointSlideChoice>[0] = { goal: 'contact', multiple: false, vacates: false,
  crossesSeam: false, seamEvidence: null, moved: 1, phaseChanges: false, distance: 3,
  beforeOccupied: 0, afterOccupied: 1, obstacleCount: 0, rejectedContact: null,
  nextPlacement: null, before: { pieces: [[1, 2]] }, projected: { pieces: [[3, 2]] } };

test('joint slide: a nonwinning contact changes the question to a settled placement', () => {
  const contact = text(jointSlideChoice(slide, refs));
  const revised = jointSlideChoice({ ...slide, goal: 'settle', rejectedContact: prior }, [current]);
  assert.match(contact, /[Cc]heck whether.*crosses through.*matching opening/);
  assert.match(text(revised), /earlier contact did not advance the level.*[Cc]heck whether.*stops in the opening/);
  assert.ok(revised.evidence.includes(prior));
  assert.doesNotMatch(contact, /did not advance/);
});

test('joint slide: a crossing remains a test until an earlier animation supports it', () => {
  const hypothesis = text(jointSlideChoice({ ...slide, crossesSeam: true }, refs));
  const measured = text(jointSlideChoice({ ...slide, crossesSeam: true, seamEvidence: prior }, refs));
  assert.match(hypothesis, /[Cc]heck whether the projected slide crosses the opposite border/);
  assert.match(measured, /earlier return showed.*crossing.*opposite border/);
  assert.notEqual(hypothesis, measured);
});

test('joint slide: waiting for a patrol and vacating an occupied opening express different prerequisites', () => {
  const wait = text(jointSlideChoice({ ...slide, goal: 'settle', multiple: true, moved: 0, phaseChanges: true, obstacleCount: 1 }, refs));
  const clear = text(jointSlideChoice({ ...slide, goal: 'settle', multiple: true, vacates: true, beforeOccupied: 1, afterOccupied: 0 }, refs));
  assert.match(wait, /2 pieces stay in place while the obstacle may change the position and the orientation/);
  assert.match(clear, /placed piece may leave.*because.*other piece needs.*free opening/);
});

const cavity: Parameters<typeof cavityAccessChoice>[0] = { strategy: 'follow_timed_slide', distance: 3,
  priorTests: 0, firstTests: 2, unmeasured: 2, slots: 0, revised: false, openingEvidence: null,
  stoppingEvidence: prior, candidates: [], temporal: { alternatives: 2 }, geometry: null };

test('cavity access: agreement of timing hypotheses and a measured stopping surface are distinct grounds', () => {
  assert.match(text(cavityAccessChoice(cavity, refs)), /2 compatible hypotheses agree.*projected landing/);
  assert.match(text(cavityAccessChoice({ ...cavity, strategy: 'follow_measured_slide' }, refs)), /measured direction.*observed surface.*projected landing/);
});

test('cavity access: a previously inconclusive direction is retried from changed geometry', () => {
  const first = text(cavityAccessChoice({ ...cavity, strategy: 'learn_slide_control' }, refs));
  const retry = text(cavityAccessChoice({ ...cavity, strategy: 'learn_slide_control', priorTests: 2, firstTests: 0 }, refs));
  assert.match(first, /unmeasured direction requires.*measurement/);
  assert.match(retry, /2 earlier tests did not establish.*slide.*changed arrangement/);
});

test('cavity access: the actual frontier comparison affects the reason while a visual slot stays a candidate', () => {
  const comparison = { probe: 'ACTION1', alternative: 'ACTION2', criterion: 'fewer_returns' as const,
    witnessedReturns: 1, alternativeReturns: 3 };
  const rank = inputChoiceRationale(comparison, 0, null, undefined, refs)!;
  const reason = text(cavityAccessChoice({ ...cavity, strategy: 'compare_access_to_slot', slots: 1 }, refs, rank));
  const changed = text(cavityAccessChoice({ ...cavity, strategy: 'compare_access_to_slot', slots: 1 }, refs,
    inputChoiceRationale({ ...comparison, witnessedReturns: 2, alternativeReturns: 4 }, 2, null, undefined, refs)!));
  assert.match(reason, /candidate opening.*[Cc]heck whether.*enters.*candidate opening/);
  assert.match(reason, /1 test is less than 3 tests/);
  assert.match(changed, /nearest arrangement.*2 observed steps.*2 tests are less than 4 tests/);
});

const material: Parameters<typeof connectedMaterialChoice>[0] = { mechanism: 'probe', shortest: null, alternatives: 2,
  obstacles: 1, clearLanding: true, ordinary: false, guardState: null, current: [1, 1], projected: [2, 1], controls: [], measuredEdges: [], removals: [] };

test('connected material: a first input, a transferred movement, and a route to an untested tile differ', () => {
  assert.match(text(connectedMaterialChoice(material, refs)), /effect.*requires.*measurement.*current tile/);
  assert.match(text(connectedMaterialChoice({ ...material, mechanism: 'repeat' }, refs)), /selected input moved.*other tile.*same connection/);
  assert.match(text(connectedMaterialChoice({ ...material, mechanism: 'frontier' }, refs)), /known tile.*untested input/);
});

test('connected material: measuring a patrol and using its phase produce different claims', () => {
  assert.match(text(connectedMaterialChoice({ ...material, mechanism: 'patrol_measure' }, refs)), /observed position.*adjacent position.*[Cc]heck whether.*patrol advances/);
  assert.match(text(connectedMaterialChoice({ ...material, mechanism: 'patrol_route' }, refs)), /model predicts.*compatible positions.*avoids.*projected position.*guard/);
  assert.match(text(connectedMaterialChoice({ ...material, mechanism: 'watch', alternatives: 3 }, refs)), /avoids 3 projected positions/);
});

test('connected material: earlier removal supports side contact while a blocked essential passage motivates diversion', () => {
  assert.match(text(connectedMaterialChoice({ ...material, mechanism: 'contact' }, refs)), /earlier contact revealed.*open tile.*[Cc]heck whether.*lateral contact clears/);
  assert.match(text(connectedMaterialChoice({ ...material, mechanism: 'diversion_prepare' }, refs)), /prepares.*escape.*guard occupies.*required passage/);
  assert.match(text(connectedMaterialChoice({ ...material, mechanism: 'diversion_awake' }, refs)), /guard may leave.*search found.*complete route/);
});

const branch: Parameters<typeof branchAlignmentChoice>[0] = { variant: 'linear', phase: 'move', total: 3,
  projected: 1, final: 3, remainingPieces: 1, moves: 2, emitting: false, deflecting: false,
  measuredControls: 4, untestedControls: 1, carried: false, model: {}, positions: [], placements: [], projection: null, minimumCost: 5 };

test('branch alignment: selecting a bar is a prerequisite and launch tests a complete projection', () => {
  const select = text(branchAlignmentChoice({ ...branch, phase: 'select' }, refs));
  const launch = text(branchAlignmentChoice({ ...branch, phase: 'launch' }, refs));
  assert.match(select, /planned movement requires.*selection.*planned placement may align/);
  assert.match(launch, /modeled flow reaches all 3 openings.*[Cc]heck whether.*flow fills 3 openings/);
  assert.doesNotMatch(select, /flow fills/);
});

test('branch alignment: a carried source and a corner explain different contributions to the same opening count', () => {
  const emission = text(branchAlignmentChoice({ ...branch, variant: 'directed', emitting: true, minimumCost: null }, refs));
  const corner = text(branchAlignmentChoice({ ...branch, variant: 'directed', deflecting: true, minimumCost: null }, refs));
  assert.match(emission, /marked bar may supply.*second source/);
  assert.match(corner, /piece may redirect.*flow toward.*lateral opening/);
  assert.match(emission, /preserves.*access.*1 remaining piece/);
  assert.match(text(branchAlignmentChoice(branch, refs)), /selected layout minimizes.*cost.*5 commands/);
});

const cue: Parameters<typeof cuePreparationChoice>[0] = { variant: 'plain', kind: 'reproduce', work: null, visible: false,
  remainingMarks: 1, requiredMarks: 3, learnedMotion: false, reaches: false, beforeDistance: null, afterDistance: null,
  pathLength: null, alternateLength: null, opened: 0, openingRefs: [], oldSize: null, nextSize: null, size: null,
  selectedSample: prior, panelCell: [2, 3], pattern: [1, 2, 4], route: null, source: { demonstrationRef: prior }, nextUse: 'alignment' };

test('cue copying: an animated demonstration stays past evidence; a visible sample and remaining marks change the reason', () => {
  assert.match(text(cuePreparationChoice(cue, refs)), /earlier demonstration marked.*1 marked cell remains unchanged/);
  assert.match(text(cuePreparationChoice({ ...cue, visible: true, remainingMarks: 2 }, refs)), /visible example marks.*2 marked cells remain unchanged/);
});

test('cue preparation: a size recipe enables alignment or transfer before the remote effect is tested', () => {
  assert.match(text(cuePreparationChoice({ ...cue, variant: 'remote', kind: 'select', work: 'resize', size: 'large' }, refs)), /alignment requires.*smaller footprint/);
  assert.match(text(cuePreparationChoice({ ...cue, variant: 'linked', kind: 'select', work: 'resize', size: 'small', nextUse: 'transfer' }, refs)), /transfer requires.*wider footprint/);
  assert.match(text(cuePreparationChoice({ ...cue, variant: 'remote', kind: 'launch', work: 'launch' }, refs)), /piece aligns.*matching inset.*[Cc]heck whether.*remote effect clears/);
});

test('linked cue: changing the competing path changes shorter-route selection into the retained tie order', () => {
  const facts = { ...cue, variant: 'linked' as const, kind: 'aim', pathLength: 3, alternateLength: 5 };
  assert.match(text(cuePreparationChoice(facts, refs)), /3 moves are less than 5 moves/);
  assert.match(text(cuePreparationChoice({ ...facts, alternateLength: 3 }, refs)), /3 moves equal 3 moves.*search order ranks.*selected inset first/);
});

test('cue approach: a measured reduction in distance is distinct from testing a new command or using an opened passage', () => {
  assert.match(text(cuePreparationChoice({ ...cue, kind: 'approach' }, refs)), /route requires.*measured direction.*[Cc]heck whether/);
  assert.match(text(cuePreparationChoice({ ...cue, kind: 'approach', learnedMotion: true, beforeDistance: 8, afterDistance: 4 }, refs)), /earlier return supported.*measured displacement.*4 projected pixels are less than 8 observed pixels/);
  const opened = cuePreparationChoice({ ...cue, kind: 'exit', opened: 2, openingRefs: [prior] }, [current]);
  assert.match(text(opened), /earlier return confirmed 2 openings.*through the open passage/);
  assert.ok(opened.evidence.includes(prior));
});

const reactive: Parameters<typeof reactiveApproachChoice>[0] = { kind: 'tracked', mechanism: 'search', verified: false, contact: false,
  beforePeers: 2, afterPeers: 2, routeLength: 4, alternatives: 2, rejected: 0, held: false, projectedHeld: false,
  blocksRetreat: false, freeExits: null, occupiedExits: null, beforeDistance: null, afterDistance: null, previousEdge: null,
  revision: null, routeGoal: 'contact', visits: null, rank: null, before: {}, projected: {}, forecast: [], milestone: null,
  selectionScore: null, alternateScore: null };

test('reactive grip: the same release either blocks a future retreat or frees the actor to move alone', () => {
  const fields = { ...reactive, kind: 'grip' as const, mechanism: 'release', held: true };
  assert.match(text(reactiveApproachChoice({ ...fields, blocksRetreat: true }, refs)), /modeled obstacle may prevent.*next retreat/);
  assert.match(text(reactiveApproachChoice(fields, refs)), /controlled piece can continue without.*held obstacle/);
  assert.match(text(reactiveApproachChoice({ ...fields, mechanism: 'pick', held: false, projectedHeld: true }, refs)), /[Cc]heck whether.*carries.*adjacent obstacle.*route requires.*held obstacle/);
});

test('reactive approach: a measurement is not claimed for an untested retreat model and contradiction retains its source', () => {
  assert.match(text(reactiveApproachChoice(reactive, refs)), /current hypothesis supports.*shortest route/);
  assert.match(text(reactiveApproachChoice({ ...reactive, kind: 'chase', verified: true }, refs)), /measured pattern supports.*shortest route/);
  const revised = reactiveApproachChoice({ ...reactive, revision: prior }, [current]);
  assert.match(text(revised), /earlier return contradicted.*predicted response.*current observation revises.*projected route/);
  assert.ok(revised.evidence.includes(prior));
});

test('reactive approach: an exact earlier pair return is distinguished from the first untested direction', () => {
  assert.match(text(reactiveApproachChoice({ ...reactive, previousEdge: prior }, refs)), /selected input can repeat.*displacement of 2 pieces.*same arrangement/);
  assert.match(text(reactiveApproachChoice({ ...reactive, mechanism: 'first_untested', routeLength: null }, refs)), /unmeasured response requires.*test.*observed order ranks.*untested direction first/);
});

test('sampled pursuit: reply coverage and the real weighted score both survive composition', () => {
  const all = text(reactiveApproachChoice({ ...reactive, kind: 'sampled', mechanism: 'all_measured_escape_directions', selectionScore: 4, alternateScore: 6 }, refs));
  const fit = text(reactiveApproachChoice({ ...reactive, kind: 'sampled', mechanism: 'calibrated_response', alternatives: 1 }, refs));
  assert.match(all, /2 projected replies allow.*later contact.*4 selected scores are less than 6 other scores/);
  assert.match(all, /score combines.*length.*cost.*hypothesis.*repeated test/);
  assert.match(fit, /measured response supports.*fitted model/);
});

const merge: Parameters<typeof mergeDemandChoice>[0] = { variant: 'single', intent: 'merge', criterion: 'rank_then_gap',
  recipeKnown: true, recipeInduced: false, matchingDemand: false, compatibleInputs: true, gap: 3, reach: 6,
  beforeClearance: null, projectedClearance: null, reserved: 0, excluded: 0, requested: 1, available: 0,
  affected: 2, totalPieces: 2, completeIn: null, selectedCost: null, alternateCost: null, before: [], projected: [], selection: {}, recipe: {}, demand: {} };

test('material demand: a measured recipe, an unknown merge, and an out-of-range pair produce different explanations', () => {
  assert.match(text(mergeDemandChoice(merge, refs)), /earlier effect produced.*next material.*measured recipe can prepare/);
  assert.match(text(mergeDemandChoice({ ...merge, recipeKnown: false }, refs)), /[Cc]heck whether.*matching pair produces.*next material/);
  assert.match(text(mergeDemandChoice({ ...merge, intent: 'approach', gap: 9 }, refs)), /9 pixels exceed 6 pixels/);
});

test('material demand: a witnessed intermediate recipe is not asserted to satisfy the final request', () => {
  const facts = { ...merge, selection: { selectedRank: 0, demandRank: 3 },
    recipe: { input: 10, inputSide: 1, output: 6, outputSide: 2 }, demand: { color: 11, side: 4 } };
  const intermediate = text(mergeDemandChoice(facts, refs));
  const final = text(mergeDemandChoice({ ...facts, demand: { color: 6, side: 2 } }, refs));
  assert.match(intermediate, /earlier effect produced the next material.*measured recipe can prepare.*0 selected ranks are less than 3 required ranks/);
  assert.doesNotMatch(intermediate, /produced the required material|recipe can supply/);
  assert.match(final, /earlier effect produced the required material.*recipe can supply/);
  assert.notEqual(intermediate, final);
});

test('material demand: retained distance order must not replace observed stock order or a protective diversion', () => {
  assert.match(text(mergeDemandChoice({ ...merge, variant: 'split', intent: 'deliver', criterion: 'nearest_assignment', reserved: 2 }, refs)), /selected assignment minimizes.*distance.*eligible assignment.*preserves 2 reserved pieces/);
  assert.match(text(mergeDemandChoice({ ...merge, intent: 'deliver', criterion: 'stock_order_farthest_click' }, refs)), /observed order ranks.*matching piece first/);
  assert.match(text(mergeDemandChoice({ ...merge, variant: 'protect', intent: 'divert', criterion: 'maximum_clearance', beforeClearance: 2, projectedClearance: 8, reserved: 1 }, refs)), /requires 1 reserved piece.*planned click would leave a gap of 2 pixels.*should increase the clearance to 8 pixels/);
});

test('joint material demand: a quiet command uses autonomous motion; a pull and a complete modeled return have other reasons', () => {
  const facts = { ...merge, variant: 'joint' as const, intent: 'deliver_glyph', criterion: 'complete_joint_return', completeIn: 3, totalPieces: 3 };
  assert.match(text(mergeDemandChoice({ ...facts, affected: 0 }, refs)), /autonomous piece beyond.*measured radius/);
  assert.match(text(mergeDemandChoice({ ...facts, affected: 1 }, refs)), /modeled click pulls 1 of 3 pieces.*3 modeled pieces may occupy.*same return/);
  assert.match(text(mergeDemandChoice({ ...facts, completeIn: null }, refs)), /search minimizes.*distance.*length/);
});

test('source chronology: mutating later observations does not rewrite a captured choice; future evidence is rejected', () => {
  const input = { ...reactive, before: { peer: [2, 3] }, projected: { peer: [4, 3] } };
  const choice = reactiveApproachChoice(input, refs), before = text(choice);
  input.projected.peer[0] = 99;
  input.before.peer[0] = 88;
  assert.equal(text(choice), before);
  assert.deepEqual(choice.facts.projected, { peer: [4, 3] });
  assert.equal(captureChoiceRationale({ ...choice, evidence: [...refs, 'motion-choice:epoch:2:revision:8:frame:abcdef03'] }, at), undefined);
});

test('source joint delivery retains the winning modeled return and does not call a beam search globally shortest', () => {
  const step = planJointDelivery([[6, 6, 8, 8], [23, 6, 25, 8], [13, 22, 15, 24]], [1, 1, 30, 30],
    [[5, 5, 9, 9], [17, 5, 21, 9], [12, 19, 16, 23]], { radius: 6, stride: 3, ticks: 4, pursuit: 2 }, () => false, () => false);
  assert.ok(step);
  assert.deepEqual(step.affected, [false, true, false]);
  assert.equal(step.choiceFacts?.criterion, 'complete_joint_return');
  assert.equal(step.choiceFacts?.depth, step.receiverTurns);
  assert.deepEqual(step.choiceFacts?.projected, step.anchors);
});

test('source contact selector records its actual separation terms and changes to a quiet test when the bodies are close', () => {
  const scene = { palette: [3, 6, 10], requestedRank: 1, requestedSide: 3, arena: [1, 1, 25, 25] as const,
    receivers: [{ box: [2, 2, 7, 7] as const, ink: 9 }, { box: [18, 18, 24, 24] as const, ink: 9 }] as const,
    stencil: { pixels: [[0, 0, 8]] as [number, number, number][], extent: [0, 0, 0, 0] as const },
    radius: { lower: 4, upper: 5 }, ticks: 2, mobileStride: 2 };
  const world = { square: { at: [8, 10] as const, box: [6, 8, 10, 12] as const, rank: 2, side: 5 }, mobile: { at: [18, 10] as const, visible: 5 } };
  const memory = { epoch: 1, scene: { ...scene, receivers: [...scene.receivers] as [typeof scene.receivers[0], typeof scene.receivers[1]] }, world, attempted: [], refs, contacts: 0 };
  const approach = chooseContactDemand(memory, () => false);
  assert.ok(approach);
  assert.equal(approach.choiceFacts?.criterion, 'weighted_contact_separation');
  assert.equal(approach.choiceFacts?.score, Number(approach.choiceFacts?.maximumAxisGap)
    + Number(approach.choiceFacts?.euclideanGap) * 0.125 + Number(approach.choiceFacts?.squareMotion) * 0.025);
  const close = chooseContactDemand({ ...memory, world: { ...world, mobile: { at: [11, 10], visible: 5 } } }, () => false);
  assert.equal(close?.intent, 'advance');
  assert.equal(close?.choiceFacts?.criterion, 'isolated_wait');
});

for (const [pitch, ink] of [[2, 5], [3, 11]]) test(`native cavity choice captures the prior contact refusal at pitch ${pitch} before issuing a command`, async () => {
  const rows = Array.from({ length: 8 * pitch! + 2 }, () => Array<number>(8 * pitch! + 2).fill(9));
  for (let y = 1; y < 8 * pitch! + 1; y++) for (let x = 1; x < 5 * pitch! + 1; x++) rows[y]![x] = 0;
  for (const column of [0, 4]) for (let y = 1 + 2 * pitch!; y < 1 + 3 * pitch!; y++)
    for (let x = 1 + column * pitch!; x < 1 + (column + 1) * pitch!; x++) rows[y]![x] = ink!;
  const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: 'abcdef12', level: 1,
    levels_completed: 0, available_action_refs: ['ACTION3', 'ACTION4'], state: 'NOT_FINISHED' }, 4, 'source-slide');
  const commands = ['ACTION3', 'ACTION4'].map(action_ref => ({ action_ref, data: {} }));
  const propose = async (refused: boolean) => {
    const family = createSicCavityAccess();
    await family.restore!({ epoch: observation.level_epoch, body: null, floor: null, directions: {}, recent: null, tried: [],
      packet: [], stop: null, motion: null, motionEvidence: [], transitions: {}, slots: [], slotEvidence: null,
      ...(refused ? { rejectedSlotContact: true, rejectedSlotContactRef: observation.observation_ref } : {}),
      joint: { epoch: observation.level_epoch, refs: [observation.observation_ref], inputs: [['ACTION3', [-1, 0]], ['ACTION4', [1, 0]]],
        board: { origin: [1, 1], pitch, width: 8, height: 8, colored: { at: [4, 2], ink }, paint: {},
          floor: Array.from({ length: 40 }, (_, cell) => `${cell % 5},${Math.floor(cell / 5)}`) },
        world: { pieces: [{ at: [0, 2], ink }], patrols: [] }, rules: [{ wrap: false, reverseAndMove: true, reservePreviousMask: false }] } });
    const proposal = await family.propose(observation, rows, commands, 4);
    assert.ok(proposal);
    assert.deepEqual(proposal.actions, [{ action_ref: 'ACTION4', data: {} }]);
    const choice = proposal.steps![0]!.resolutionExplanation!.choice;
    const captured = captureChoiceRationale(choice, { observationRef: observation.observation_ref, sequence: 3, level: 1, stepIndex: 0 });
    assert.ok(captured);
    assert.equal(captured.facts.goal, refused ? 'settle' : 'contact');
    return resolutionSentence(captured.clause, [], captured)!;
  };
  assert.doesNotMatch(await propose(false), /earlier contact did not advance/);
  assert.match(await propose(true), /earlier contact did not advance the level/);
});
