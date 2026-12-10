import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale, choiceReasonClause, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { windowCoverageChoice, legendRecolorChoice, contrastControlsChoice, displayCouplingChoice, cascadeChoice,
  surfaceCopyChoice, sharedArrivalChoice, occurrenceRecallChoice, queuedPlacementChoice,
  populationPlacementChoice, previewPlacementChoice, profileTransferChoice, panelMatchingChoice } from '../src/sic/choice-visual-rationales.ts';

const prior = 'visual-choice:epoch:1:revision:2:frame:abcdef01';
const current = 'visual-choice:epoch:1:revision:4:frame:abcdef02';
const future = 'visual-choice:epoch:1:revision:5:frame:abcdef03';
const evidence = [current, prior];
const at = { observationRef: current, sequence: 3, level: 1, stepIndex: 0 };
const palette = ['#000000', '#ff0000', '#00ff00', '#0000ff'];
const text = (choice: ChoiceRationale, instant = at) => {
  const captured = captureChoiceRationale(choice, instant);
  assert.ok(captured, 'The source certificate must be admissible before presentation');
  const rendered = resolutionSentence(choiceReasonClause(captured), palette, captured);
  assert.ok(rendered, 'The source certificate must survive the Resolution Summary renderer');
  return rendered;
};
const assertSource = (choice: ChoiceRationale) => {
  const captured = captureChoiceRationale(choice, at);
  assert.ok(captured, text(choice));
  assert.deepEqual(captured.facts, choice.facts);
  assert.deepEqual(captured.evidence, evidence);
  return captured;
};

test('coverage: a pending capacity enables a covering model; the same prepared model needs a launch test', () => {
  const facts = { units: 4, captures: 4, paints: 0, cost: 2, eligibleCosts: [2, 3], linked: false,
    edit: { field: 'capacity', current: 1, desired: 2, expected: 2, reused: true } };
  const prepare = windowCoverageChoice(facts, evidence);
  const launch = windowCoverageChoice({ ...facts, cost: 1, eligibleCosts: [1, 3], edit: null }, evidence);
  assert.match(text(prepare), /requires 2 slots.*from 1 slot to 2 slots.*model predicts.*all 4 pieces.*minimizes.*2 commands/);
  assert.match(text(prepare), /route of 2 commands includes 1 launch/);
  assert.match(text(prepare), /earlier return supported/);
  assert.match(text(launch), /current settings match the modeled arrangement.*4 captures for all 4 pieces.*launch tests the prediction/i);
  const checkLaunch = resolutionSentence(launch.expected, palette);
  assert.match(checkLaunch, /check whether the receivers process all 4 pieces.*check whether the level advances/i);
  assert.doesNotMatch(text(launch), /level advanced|captured all/i);
  assert.notEqual(text(prepare), text(launch));
  assertSource(prepare); assertSource(launch);
});

test('legend: topology and an unselected pigment explain preparation, while a witnessed selected pigment enables painting', () => {
  const facts = { relation: 'shell' as const, pockets: 2, partialTopology: false, target: 2, active: 1,
    selecting: true, shellPriority: true, unfinished: 3, pending: 2 };
  const select = legendRecolorChoice(facts, evidence);
  const apply = legendRecolorChoice({ ...facts, active: 2, selecting: false }, evidence);
  const pocket = legendRecolorChoice({ ...facts, relation: 'pocket', pockets: null, shellPriority: false }, evidence);
  assert.match(text(select), /both.*have 2 pockets|region.*example.*have 2 pockets/);
  assert.match(text(select), /active pigment differs.*green pigment.*swatch can prepare/);
  assert.match(text(apply), /active pigment matches.*command can paint/);
  assert.match(text(pocket), /enclosed pocket contains.*within the example/);
  assertSource(select); assertSource(apply); assertSource(pocket);
});

test('contrast: the same observed coupling selects opposite distance extremes when the retained comparison changes', () => {
  const facts = { initial: false, index: 1, separation: 8, options: [{ index: 1, separation: 8 }, { index: 2, separation: 20 }],
    changedControls: 1, changedIndicators: 2, continuing: true, distanceOrder: 'nearest' as const };
  const close = contrastControlsChoice(facts, evidence);
  const far = contrastControlsChoice({ ...facts, index: 2, separation: 20, distanceOrder: 'farthest' }, evidence);
  const initial = contrastControlsChoice({ ...facts, initial: true, changedIndicators: 0, changedControls: 0 }, evidence);
  assert.match(text(close), /earlier return changed 1 control and 2 indicators.*nearest distance/);
  assert.match(text(far), /farthest distance.*20 pixels/);
  assert.match(text(initial), /identical appearance.*leftmost order/);
  assert.doesNotMatch(text(initial), /earlier return changed/);
  assertSource(close); assertSource(far); assertSource(initial);
});

test('display: novelty precedes distance, while a retained successful spacing changes the selecting criterion', () => {
  const facts = { spacing: null, repeated: false, distance: 10, coupled: true,
    options: [{ index: 0, repeated: true, distance: 1 }, { index: 1, repeated: false, distance: 10 }] };
  const novel = displayCouplingChoice(facts, evidence);
  const measured = displayCouplingChoice({ ...facts, spacing: { period: 2, offset: 0, fromRight: false, wanted: true } }, evidence);
  const reversed = displayCouplingChoice({ ...facts, spacing: { period: 3, offset: 1, fromRight: true, wanted: false } }, evidence);
  assert.match(text(novel), /new setting before the repeated setting.*among 1 new setting/);
  assert.match(text(measured), /successful return supported.*2 positions.*active setting/);
  assert.match(text(reversed), /3 positions.*empty setting.*leftward order/);
  assertSource(novel); assertSource(measured); assertSource(reversed);
});

test('cascade: an intermediate revisit is justified by a ranked untested setting, not by invented activation certainty', () => {
  const facts = { distance: 3, predictedActivation: 0.75, settingsCompared: 6, seen: true, hypotheses: 4, setting: 5, terminals: 2,
    ranking: { goalSetting: 7, score: 0.51, preparationCost: 0.24, skippedInaccessible: 0,
      runner: { setting: 6, distance: 2, score: 0.4, predictedActivation: 0.52 }, nextClicks: [{ index: 2, setting: 5, seen: true }] } };
  const preparatory = cascadeChoice(facts, evidence);
  const immediate = cascadeChoice({ ...facts, distance: 1, seen: false, predictedActivation: 0.25,
    ranking: { ...facts.ranking, score: 0.25, preparationCost: 0, runner: { ...facts.ranking.runner, score: 0.25, distance: 2 } } }, evidence);
  assert.match(text(preparatory), /4 compatible hypotheses give the projected score of 75 of 100 points.*both terminals.*3 clicks.*known setting/);
  assert.match(text(preparatory), /higher score of the comparison/);
  assert.match(text(immediate), /25 of 100 points.*1 click.*selected setting/);
  assert.match(text(immediate), /lower cost of the preparation/);
  assert.doesNotMatch(text(immediate), /higher score/);
  assert.doesNotMatch(text(preparatory), /will activate|confirmed activation/);
  assertSource(preparatory); assertSource(immediate);
});

test('surface: gain, informative ties and stable order each use the comparison retained at selection', () => {
  const current = [0, 2, Array<number>(10).fill(1)] as const;
  const other = { action_ref: 'ACTION2', data: {} };
  const facts = { phase: 'control' as const, color: 2, active: 2, pose: 0, desired: 2, models: 3, agreed: false,
    gain: 1, variants: 3, alternative: { command: other, gain: 0, variants: 4 }, beforeMismatch: 10, afterMismatch: null,
    attachment: false, commandsCompared: 3, remainingStrokes: 2,
    command: { action_ref: 'ACTION4', data: {} }, current, expected: null,
    predictions: [[1, 2, current[2]], [2, 2, current[2]], current] as const, goal: Array<number>(10).fill(2),
    referenceBox: [2, 2, 6, 3] as const, workBox: [10, 20, 14, 21] as const,
    swatchBox: null, attachmentBox: null, initialObservation: false };
  const gain = surfaceCopyChoice(facts, evidence);
  const information = surfaceCopyChoice({ ...facts, alternative: { command: other, gain: 1, variants: 2 } }, evidence);
  const stable = surfaceCopyChoice({ ...facts, alternative: { command: other, gain: 1, variants: 3 } }, evidence);
  assert.match(text(gain), /projected progress of Right exceeds the projected progress of Down/);
  assert.match(text(information), /Right can distinguish 3 different returns while Down can distinguish 2 different returns/);
  assert.match(text(stable), /order of the commands ranks Right first/);
  assertSource(gain); assertSource(information); assertSource(stable);
});

test('surface: a preparatory swatch differs from a modeled footprint, whose mismatch is never silently assumed to decrease', () => {
  const current = [0, 1, [0, 0, 0, 0, 0, 1, 1, 1, 1, 1]] as const;
  const facts = { phase: 'swatch' as const, color: 2, active: 1, pose: 0, desired: 0, models: 1, agreed: false,
    gain: null, variants: null, alternative: null, beforeMismatch: 5, afterMismatch: 5,
    attachment: false, commandsCompared: 4, remainingStrokes: 2,
    command: { action_ref: 'ACTION6', data: { x: 21, y: 3 } }, current, expected: [0, 2, current[2]] as const,
    predictions: [], goal: [2, 2, 2, 2, 2, 1, 1, 1, 1, 1],
    referenceBox: [2, 2, 6, 3] as const, workBox: [10, 20, 14, 21] as const,
    swatchBox: [20, 2, 22, 4] as const, attachmentBox: null, initialObservation: false };
  const swatch = surfaceCopyChoice(facts, evidence);
  const stamp = surfaceCopyChoice({ ...facts, phase: 'stamp', active: 2, current: [0, 2, current[2]],
    expected: [0, 2, [2, 0, 0, 0, 0, 2, 2, 2, 1, 1]], afterMismatch: 7, attachment: true,
    attachmentBox: [22, 20, 24, 22], swatchBox: null }, evidence);
  assert.match(text(swatch), /next mark needs the green pigment.*red active pigment differs/);
  assert.match(text(stamp), /mark leaves 7 mismatches.*modeled plan uses the mark before the remaining marks/);
  assert.doesNotMatch(text(stamp), /reduces|confirmed/);
  assertSource(swatch); assertSource(stamp);
});

test('arrival: stronger timing support and an equally supported no-edit launch have different causal explanations', () => {
  const facts = { timed: true, edited: true, ready: false, lengths: [], eligibleEdits: 0, projectedLength: null,
    matchingOrders: 3, orders: 4, edits: 2, baselineMatching: 1, launchTie: false, ticks: [7], observed: [4, 6] };
  const edit = sharedArrivalChoice(facts, evidence);
  const launch = sharedArrivalChoice({ ...facts, edited: false, ready: true, edits: 0, matchingOrders: 4, baselineMatching: 4, launchTie: true }, evidence);
  assert.match(text(edit), /3 of 4 compatible orders predict.*3 selected orders exceed 1 initial order/);
  assert.match(text(edit), /highest support before the least cost/);
  assert.match(text(launch), /launch avoids the preparatory change.*same support/);
  assertSource(edit); assertSource(launch);
});

test('arrival: equal route lengths remain a timing hypothesis until the launch return', () => {
  const facts = { timed: false, edited: true, ready: false, lengths: [5, 6], eligibleEdits: 1, projectedLength: 5,
    matchingOrders: null, orders: null, edits: 1, baselineMatching: null, launchTie: false, ticks: [], observed: [5, 6] };
  const edit = sharedArrivalChoice(facts, evidence);
  const ready = sharedArrivalChoice({ ...facts, edited: false, ready: true, lengths: [5, 5], edits: 0 }, evidence);
  assert.match(text(edit), /may produce the same distance of both routes/);
  assert.match(text(ready), /both routes have 5 steps.*check whether.*synchronize/i);
  assert.doesNotMatch(text(edit), /identical routes/);
  assertSource(edit); assertSource(ready);
});

test('arrival: missing animation times do not become an assertion about observed timing', () => {
  const facts = { timed: false, edited: true, ready: false, lengths: [13, 17], eligibleEdits: 1, projectedLength: 17,
    matchingOrders: null, orders: null, edits: 1, baselineMatching: null, launchTie: false, ticks: [], observed: [] };
  const geometric = text(sharedArrivalChoice(facts, evidence));
  const witnessed = text(sharedArrivalChoice({ ...facts, observed: [12, 16] }, evidence));
  assert.doesNotMatch(geometric, /observed timing differs/);
  assert.match(geometric, /length of both routes differs/);
  assert.match(witnessed, /observed timing differs/);
  assert.notEqual(geometric, witnessed);
});

test('occurrence: the previous chosen and unchosen figures are different evidence; a rotation remains a test until supported', () => {
  const facts = { mode: 'supported' as const, minimum: 2, relation: 'chosen' as const, withColor: true, candidates: 1,
    rules: 2, supports: 3, rotationVerified: false, scaleVerified: false, color: 2 };
  const chosen = occurrenceRecallChoice(facts, evidence);
  const unchosen = occurrenceRecallChoice({ ...facts, relation: 'unchosen' }, evidence);
  const trial = occurrenceRecallChoice({ ...facts, mode: 'rotation_test' }, evidence);
  const confirmed = occurrenceRecallChoice({ ...facts, rotationVerified: true }, evidence);
  assert.match(text(chosen), /appearance of the selected piece/);
  assert.match(text(unchosen), /appearance of the other piece/);
  assert.match(text(trial), /check whether the rotation preserves the rule/);
  assert.match(text(confirmed), /earlier return supported the rotation/);
  assert.doesNotMatch(text(trial), /earlier return supported the rotation/);
  for (const choice of [chosen, unchosen, trial, confirmed]) assertSource(choice);
});

test('queued placement: robust clear forecasts precede command cost, and an ambiguity probe is a separate decision', () => {
  const facts = { phase: 'prepare' as const, control: 'translate', ambiguity: 0, eligibleProbes: 0, measured: true,
    rules: 3, clearingRules: 3, rank: [4, 5, -2], alternativeRank: [3, 7, -1], horizon: null,
    currentColumn: 1, nextColumn: 2, placementColumn: 3, beforeValues: [1, 2], afterValues: [1, 2] };
  const robust = queuedPlacementChoice(facts, evidence);
  const shorter = queuedPlacementChoice({ ...facts, alternativeRank: [4, 5, -3] }, evidence);
  const probe = queuedPlacementChoice({ ...facts, phase: 'probe', control: 'reorder', ambiguity: 3, eligibleProbes: 1 }, evidence);
  assert.match(text(robust), /worst-case model predicts 4 clears.*4 selected cells exceed 3 other cells/);
  assert.match(text(shorter), /2 selected commands are less than 3 other commands/);
  assert.match(text(probe), /3 different orders fit.*test can distinguish/);
  assertSource(robust); assertSource(shorter); assertSource(probe);
});

test('population: closest selection, access-preserving order and an unconfirmed selection require distinct reasons', () => {
  const facts = { phase: 'select' as const, cell: [2, 2], slot: [3, 2], expected: null, ordered: false, order: null,
    retainsSlot: false, support: false, inquiry: false, changedNeighbors: 0, controls: 2, available: 4,
    emptySlots: 2, distances: [1, 4], selectedDistance: 1, constrained: false, active: true };
  const nearest = populationPlacementChoice(facts, evidence);
  const access = populationPlacementChoice({ ...facts, phase: 'move', expected: [3, 2], ordered: true, order: 'keep_access' }, evidence);
  const vacancy = populationPlacementChoice({ ...facts, phase: 'move', expected: [3, 2], ordered: true, order: 'move_vacancy' }, evidence);
  const unconfirmed = populationPlacementChoice({ ...facts, phase: 'probe', expected: [3, 2], active: false }, evidence);
  assert.match(text(nearest), /does not occupy.*minimizes the distance.*1 cell/);
  assert.match(text(access), /preserves the access to 2 remaining slots/);
  assert.match(text(vacancy), /opens the slot.*move the remaining piece/);
  assert.match(text(unconfirmed), /movement needs the verified selection.*check whether/);
  for (const choice of [nearest, access, vacancy, unconfirmed]) assertSource(choice);
});

test('preview: unique partition, compared cost and an unresolved control stay separate', () => {
  const facts = { phase: 'select_piece_for_partition' as const, cells: 4, remainingPieces: 1,
    selectedFits: false, predictedFits: false, stepsLeft: 2, controls: 3, eligibleProbes: 1,
    assignedCells: [[1, 1], [1, 2]], selectedCells: [[2, 1], [2, 2]],
    packing: { partitions: 1, costs: [], selectedCost: null, unique: true } };
  const unique = previewPlacementChoice(facts, evidence);
  const cheaper = previewPlacementChoice({ ...facts, packing: { partitions: 3, costs: [5, 7], selectedCost: 5, unique: false } }, evidence);
  const probe = previewPlacementChoice({ ...facts, phase: 'test_preview_control' }, evidence);
  assert.match(text(unique), /layout has 1 compatible partition.*without the overlap/);
  assert.match(text(cheaper), /minimizes the cost.*among 2 compatible partitions.*5 commands/);
  assert.match(text(probe), /partition needs the measured movement.*first among 1 untested control/);
  assertSource(unique); assertSource(cheaper); assertSource(probe);
});

test('profile: matching ordered heights allow a fit while a new tool remains an experiment', () => {
  const facts = { phase: 'fit_carried_profile', held: true, focus: 0, target: 0, profile: [1, 3, 2], receiver: [1, 3, 2],
    nextProfile: null, projectedProfile: null, receiverFilled: false, movesToFit: null, probe: false,
    compareHeights: false, measured: true, preparation: false, compatibleProfiles: 1 };
  const fit = profileTransferChoice(facts, evidence);
  const probe = profileTransferChoice({ ...facts, phase: 'test_framed_profile_tool', profile: [2, 1, 3],
    probe: true, compareHeights: true, measured: false, compatibleProfiles: 0 }, evidence);
  const measured = profileTransferChoice({ ...facts, phase: 'test_framed_profile_tool', profile: [2, 1, 3],
    measured: true, compatibleProfiles: 0 }, evidence);
  assert.match(text(fit), /heights of the held profile match the heights of the open receiver/);
  assert.match(text(probe), /test can distinguish the height and the initial order/);
  assert.match(text(measured), /measured tool can prepare the fit/);
  assertSource(fit); assertSource(probe); assertSource(measured);
});

test('profile: a carry test is motivated by the matching heights or by a necessary profile preparation', () => {
  const facts = { phase: 'test_profile_carry', held: false, focus: 1, target: 0, profile: [3, 1, 4], receiver: [3, 1, 4],
    nextProfile: null, projectedProfile: null, receiverFilled: false, movesToFit: null, probe: false,
    compareHeights: false, measured: false, preparation: false, compatibleProfiles: 1 };
  const fitting = text(profileTransferChoice(facts, evidence));
  const preparing = text(profileTransferChoice({ ...facts, profile: [1, 3, 4], preparation: true, compatibleProfiles: 0 }, evidence));
  assert.match(fitting, /heights of the selected profile match.*modeled fit requires.*check whether/);
  assert.match(preparing, /profile differs.*modeled preparation requires.*check whether/);
  assert.doesNotMatch(fitting, /plan requires/);
  assert.notEqual(fitting, preparing);
});

test('panel: a matching receiver, a necessary rewrite and a stock reservation explain different prerequisites', () => {
  const facts = { mode: 'local' as const, editing: true, pause: false, job: 'burn', material: 2, output: null,
    stock: null, capacity: null, uniqueReceiver: true, ready: false, jobs: 2, turns: null, favoredRemainingWork: false,
    search: null, requirements: [] };
  const match = panelMatchingChoice(facts, evidence);
  const rewrite = panelMatchingChoice({ ...facts, job: 'rewrite', output: 1, uniqueReceiver: false }, evidence);
  const reserved = panelMatchingChoice({ ...facts, mode: 'workshop', pause: true, job: null, stock: 2, turns: 3 }, evidence);
  const transfer = panelMatchingChoice({ ...facts, mode: 'workshop', job: 'move', stock: 2, capacity: 1, turns: 3 }, evidence);
  assert.match(text(match), /material matches 1 receiver/);
  assert.match(text(rewrite), /does not match the green material.*may produce the red material/);
  assert.match(text(reserved), /pause preserves the reserved stock for the other worker/);
  assert.match(text(transfer), /destination has 1 free slot/);
  for (const choice of [match, rewrite, reserved, transfer]) assertSource(choice);
});

test('panel: a fully prepared local configuration authorizes a joint application test', () => {
  const facts = { mode: 'local' as const, editing: false, pause: false, job: 'burn', material: null, output: null,
    stock: null, capacity: null, uniqueReceiver: false, ready: true, jobs: 3, turns: null,
    favoredRemainingWork: false, search: null, requirements: [{ material: 13, input: 13, kind: 'displayed_receiver' }] };
  const prepared = text(panelMatchingChoice(facts, evidence));
  const pending = text(panelMatchingChoice({ ...facts, editing: true, ready: false, uniqueReceiver: true }, evidence));
  assert.match(prepared, /3 selected activities match the displayed requirement of the material.*check whether the shared application/);
  assert.match(pending, /material matches 1 receiver/);
  assert.doesNotMatch(pending, /shared application/);
  assert.notEqual(prepared, pending);
});

test('source snapshots and continuation evidence cannot be rewritten by the current action return', () => {
  const facts = { units: 3, captures: 3, paints: 0, cost: 1, eligibleCosts: [1], edit: null, linked: false };
  const choice = windowCoverageChoice(facts, evidence);
  const captured = assertSource(choice);
  const original = resolutionSentence(choiceReasonClause(captured), palette, captured);
  facts.captures = 999;
  facts.eligibleCosts.push(0);
  assert.equal(resolutionSentence(choiceReasonClause(captured), palette, captured), original);
  assert.equal(captured.facts.captures, 3);
  assert.deepEqual(captured.facts.eligibleCosts, [1]);
  assert.equal(captureChoiceRationale({ ...choice, evidence: [future] }, at), undefined);
  const continued = captureChoiceRationale(choice, { ...at, stepIndex: 1 },
    { action: 3, observationRef: current, matched: true, reason: 'projected_state_observed', guard: 'next_state_confirmed' });
  assert.ok(continued);
  assert.match(resolutionSentence(choiceReasonClause(continued), palette, continued)!, /return of action 3 supported the prediction/i);
  assert.equal(continued.capturedAt.observationRef, current);
});

test('native legend producer records the deciding selected pigment before either test returns', async () => {
  const [{ createSicLegendRecolor }, { measureNativeObservation }] = await Promise.all([
    import('../src/sic/legend-recolor.ts'), import('../src/logos-engine/v6-native-observer.ts'),
  ]);
  const reasons: ChoiceRationale[] = [];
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
    const owner = createSicLegendRecolor();
    const observation = await measureNativeObservation({ frame_rows: rows, frame_hash: 'abcdef04', level: 1,
      levels_completed: 0, state: 'NOT_FINISHED', available_action_refs: ['ACTION6'] }, 1, 'source-legend-' + active);
    const proposal = await owner.propose(observation, rows, [], 10);
    assert.ok(proposal, 'The native owner must propose from the independent public legend');
    const choice = proposal.steps![0]!.resolutionExplanation!.choice as ChoiceRationale;
    assert.ok(choice, 'The source proposal itself, before any returned action, must carry the criterion');
    assert.equal(choice.criterion, 'legend-recolor.example-correspondence.v1');
    assert.equal(choice.facts.active, active);
    assert.equal(choice.facts.selecting, active === 5);
    assert.ok(choice.evidence.every(ref => !ref.includes(':revision:2:')));
    reasons.push(choice);
  }
  const nativeText = (choice: ChoiceRationale) => text(choice, {
    observationRef: choice.evidence[0]!, sequence: 0, level: 1, stepIndex: 0,
  });
  assert.notEqual(nativeText(reasons[0]!), nativeText(reasons[1]!));
  assert.match(nativeText(reasons[0]!), /pigment differs/);
  assert.match(nativeText(reasons[1]!), /pigment matches/);
});
