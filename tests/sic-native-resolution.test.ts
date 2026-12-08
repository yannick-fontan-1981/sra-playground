import assert from 'node:assert/strict';
import { test } from 'node:test';
import { captureDecisionSprites, readNativeResolution } from '../src/sic/native-resolution.ts';
import { bindMissingControlTrial, evaluateMissingControl, missingControlWitness } from '../src/sic/missing-control-strategy.ts';
import { chooseControlEffectPrimitive } from '../src/sic/control-effect-next.ts';
import type { StrategyFact } from '../src/sic/strategy-agenda.ts';
import type { NativeProposal } from '../src/logos-engine/v6-native-types.ts';

test('the control-effect need chooses one primitive from the current evidence on each decision', () => {
  const fact = (value: boolean): StrategyFact => ({ value, evidence: ['obs'] });
  const base = { currentObservation: fact(true), objectiveDependsOnEffect: fact(true), subjectBound: fact(true),
    effectKnown: fact(false), commandAvailable: fact(true), alreadyTried: fact(false) };
  const called: string[] = [];
  const offer = (id: string) => () => { called.push(id); return id; };
  const offers = { P01: offer('P01'), P02: offer('P02'), P05: offer('P05'), P07: offer('P07') };
  const decide = (changes: Partial<Parameters<typeof chooseControlEffectPrimitive>[0]> = {}) => {
    called.length = 0;
    const { selected } = chooseControlEffectPrimitive({ ...base, ...changes }, offers);
    assert.deepEqual(called, selected ? [selected.id] : []);
    return selected?.id;
  };
  assert.equal(decide({ subjectBound: fact(false) }), 'P01');
  assert.equal(decide({ effectNeedsRevalidation: fact(true) }), 'P02');
  assert.equal(decide({ effectKnown: fact(true) }), undefined);
  assert.equal(decide({ commandAvailable: fact(false), accessCanBeSought: fact(true) }), 'P07');
  assert.equal(decide(), 'P05');
  assert.equal(decide({ alreadyTried: fact(true) }), undefined);
  assert.equal(decide({ subjectBound: { value: 'unknown' } }), undefined);
});

test('the missing-control decision relies on the need and current evidence across unrelated plan types', () => {
  const ref = 'current-observation';
  const proposal = (kind: string): NativeProposal => ({ kind, status: 'proposed', actions: [{ action_ref: 'ACTION1', data: {} }],
    binding: { observation_ref: ref } });
  const situation = { observationRef: ref, availableActions: ['ACTION1'], objectiveSupported: true, subjectBound: true,
    effectKnown: false, triedInContext: false, evidence: [ref, 'retained-objective'] };
  const first = proposal('unrelated-first'), second = proposal('unrelated-second');
  assert.equal(missingControlWitness(proposal('cavity_direction_question'), 'ACTION1', ref), undefined);
  bindMissingControlTrial(first, situation);
  bindMissingControlTrial(second, situation);
  const witness = missingControlWitness(first, 'ACTION1', ref);
  assert.equal(witness?.need, 'establish_control_effect_for_current_objective');
  assert.equal(witness?.agenda?.result, 'selected');
  assert.equal(evaluateMissingControl(first, 'ACTION1', { ...situation, evidence: [] }).applicability, 'undetermined');
  assert.equal(evaluateMissingControl(first, 'ACTION1', { ...situation, effectKnown: true }).applicability, 'inapplicable');
  assert.deepEqual(missingControlWitness(second, 'ACTION1', ref), witness);
  for (const changes of [{ objectiveSupported: false }, { effectKnown: true }, { triedInContext: true },
    { availableActions: [] }, { evidence: ['stale'] }, { observationRef: 'stale' }]) {
    const rejected = proposal('unrelated-first');
    bindMissingControlTrial(rejected, { ...situation, ...changes });
    assert.equal(missingControlWitness(rejected, 'ACTION1', ref), undefined);
  }
});
import { explainDecision, orientationAfter, strategyEpisodes, strategyLinks, strategyOutcome } from '../src/sic/decision-configurations.ts';
import type { DirectionalReturn } from '../src/sic/directional-return.ts';

test('native explanation separates the pending step, its guard, and the latest observed result', () => {
  const command = { action_ref: 'ACTION1' };
  const rows = [8, 9, 10, 11, 12, 13, 14];
  const sites = (column: number) => rows.map(row => `row ${row}, column ${column}`).join(' · ');
  const observed = `7 passages opened at ${sites(13)}. 7 passages closed at ${sites(7)}.`;
  const info = readNativeResolution({
    sessionId: 's', sequence: 2, level: 1, lastDecision: 'morphology', phase: 'authorised_not_executed',
    proposal: { kind: 'morphology_probe', actions: [command, command],
      binding: { observation_ref: 's:epoch:1:revision:2:frame:before-preparation' },
      steps: [{ expected_after: { position: [10, 15] } },
        { expected_after: null, resolutionExplanation: { citeDecisionBoard: true } }] },
    trace: [
      { kind: 'proposal', family: 'morphology' },
      { kind: 'actual_outcome', family: 'other', matched: false, observation_ref: 'old:epoch:1:revision:3:frame:1' },
      { kind: 'actual_outcome', family: 'morphology', matched: true, observed, observation_ref: 's:epoch:1:revision:3:frame:2' },
      { kind: 'before_guard', family: 'morphology', index: 1, reason: 'current_geometry_bound', admitted: true },
    ],
  });
  assert.equal(info?.guard, 'current_geometry_bound');
  assert.equal(info?.nextIndex, 1);
  assert.deepEqual(info?.steps, [{ action: 'Up', expected: 'Position (10, 15)' }, { action: 'Up', expected: null }]);
  assert.equal(info?.outcome?.matched, true);
  assert.equal(info?.outcome?.observed, observed);
  assert.deepEqual(info?.resolutionEvidence?.observations, [{
    level: 1, action: null, observationRef: 's:epoch:1:revision:3:frame:2', primary: true,
  }]);
});

test('a decisive earlier return stays visible among more recent observations', () => {
  const family = 'morphology';
  const reference = (revision: number) => `s:epoch:1:revision:${revision}:frame:a`;
  const decisive = reference(2);
  const recent = Array.from({ length: 10 }, (_, index) => reference(index + 3));
  const command = { action_ref: 'ACTION1' };
  const cited = (primaryEvidence: string | string[]) => readNativeResolution({
    sessionId: 's', sequence: 12, level: 1, lastDecision: family, phase: 'authorised_not_executed',
    trace: [{ kind: 'proposal', family }, { kind: 'before_guard', family, index: 0, admitted: true }],
    proposal: { actions: [command],
      steps: [{ action: command, resolutionExplanation: { primaryEvidence, evidence: [...recent, decisive] } }] },
  })?.resolutionEvidence?.observations.map(source => source.observationRef);

  assert.deepEqual(cited(decisive), [decisive, ...recent.slice(-7).reverse()]);
  assert.deepEqual(cited([recent[0]!, decisive]), [recent[0], decisive, ...recent.slice(-6).reverse()]);
  assert.deepEqual(cited(reference(14)), recent.slice(-8).reverse());
  assert.deepEqual(cited(decisive.replace('s:', 'other:')), recent.slice(-8).reverse());
});

test('a released plan without a morphology proposal can show its expected destination', () => {
  const command = { action_ref: 'ACTION4' };
  const state = readNativeResolution({
    sessionId: 's', sequence: 2, level: 1, lastDecision: 'support', phase: 'authorised_not_executed',
    proposal: { actions: [command, command], support_plan: { body_type: [4, 1, 1] },
      steps: [{ from: [0, 0], to: [1, 0] }, { expected_before: { body_position: [1, 0] }, expected_after: { body_position: [2, 0] } }] },
    trace: [{ kind: 'proposal', family: 'support' },
      { kind: 'why_act_release', admitted: true, decision_revision: 5 },
      { kind: 'before_guard', family: 'support', index: 1, admitted: true }],
  })!;
  const receipt = captureDecisionSprites(state, [[0, 4, 0]], [[4, 0, 0]]);
  assert.equal(receipt.planRevision, 5);
  assert.equal(receipt.steps[0]?.expected, 'Position (2, 0)');
  assert.deepEqual(receipt.sprites.find(sprite => sprite.label === 'Predicted destination')?.after, [[0]]);
});

test('reference placement shows both supporting positions and distinguishes a predicted color change', () => {
  const family = 'sic_verify_reference_placement';
  const decision = readNativeResolution({
    sessionId: 's', sequence: 10, level: 5, lastDecision: family, phase: 'authorised_not_executed',
    trace: [{ kind: 'proposal', family },
      { kind: 'sic_native_plan', family, authority: 'sicOnly', strategy: 'P07', observationRef: 's:epoch:5:revision:10:frame:a' },
      { kind: 'before_guard', family, index: 0, admitted: true }],
    proposal: { actions: [{ action_ref: 'ACTION4', data: {} }], binding: { observation_ref: 's:epoch:5:revision:10:frame:a' },
      sicSituationCard: { strategy: 'P07', need: 'Match the reference', mode: 'solving', situation: 'Place a supporting piece',
        piece: [0, 0, 0, 0], target: [1, 0, 1, 0], reference: [3, 0, 3, 0],
        supportingPlacement: true, predictedNeighbors: [[2, 0, 2, 0]], supportPositions: [[1, 0, 1, 0], [2, 1, 2, 1]] } },
  })!;
  const receipt = captureDecisionSprites(decision, [[4, 0, 7, 8], [0, 0, 0, 0]], [[0, 4, 8, 8], [0, 0, 0, 0]]);
  assert.equal(receipt.sprites.filter(sprite => sprite.label === 'Supporting position beside the reference').length, 1);
  assert.deepEqual(receipt.sprites.find(sprite => sprite.label === 'Position beside the reference')?.after, [[4]]);
  assert.deepEqual(receipt.sprites.find(sprite => sprite.label === 'Neighbor expected to change color')?.before, [[7]]);
});

test('capture through paired marks shows the addressed entry and the observed exit separately', () => {
  const family = 'sic_verify_capture_route', ref = 's:epoch:5:revision:4:frame:a';
  const decision = readNativeResolution({
    sessionId: 's', sequence: 3, level: 5, lastDecision: family, phase: 'authorised_not_executed',
    trace: [{ kind: 'proposal', family },
      { kind: 'sic_native_plan', family, authority: 'sicOnly', strategy: 'P05', observationRef: ref },
      { kind: 'before_guard', family, index: 0, admitted: true }],
    proposal: { actions: [{ action_ref: 'ACTION6', data: { x: 2, y: 0 } }], binding: { observation_ref: ref },
      sicSituationCard: { strategy: 'P05', need: 'Reduce the population', mode: 'exploration', situation: 'Test the paired marks',
        focus: [0, 0, 0, 0], victim: [1, 0, 1, 0], target: [2, 0, 2, 0], portalExit: [3, 0, 3, 0] } },
  })!;
  const receipt = captureDecisionSprites(decision, [[4, 4, 6, 6]], [[0, 0, 6, 4]]);
  assert.deepEqual(receipt.sprites.find(sprite => sprite.label === 'Entry to click')?.after, [[6]]);
  assert.deepEqual(receipt.sprites.find(sprite => sprite.label === 'Paired exit')?.after, [[4]]);
  assert.deepEqual(receipt.sprites.find(sprite => sprite.label === 'Piece to capture')?.after, [[0]]);
});

test('an authorized proposal keeps its objective, operation and bounded native sprite evidence', () => {
  const snapshot = {
    sessionId: 's', sequence: 5, level: 2, lastDecision: 'morphology', phase: 'authorised_not_executed',
    trace: [{ kind: 'proposal', family: 'morphology' }, { kind: 'before_guard', family: 'morphology', index: 0, admitted: true }],
    proposal: { actions: [{ action_ref: 'ACTION1' }], binding: { observation_ref: 's:epoch:2:revision:6:frame:b' },
      bundle_template: { objective_ref: 'G_official_completion', operation_key: 'OP18', composition_ref: 'composition:morphology:test' },
      morphology_plan: { pair: { sites: [[0, 0, 1, 1], [12, 12, 15, 15]] }, steps: [{ from: [1, 1] }], size: [2, 2],
        access_phase: 'contact', physical_effect: 'modifier', entry_model: { residual: 2, entry_delta: 1, observation_ref: 's:epoch:2:revision:6:frame:b',
          evidence: ['s:epoch:2:revision:6:frame:b', 's:epoch:2:revision:4:frame:a', 's:epoch:1:revision:2:frame:z'] } } },
  };
  const decision = readNativeResolution(snapshot)!;
  assert.equal(decision.objectiveSource, 'native');
  assert.equal(decision.operation, 'OP18');
  const captured = captureDecisionSprites(decision, [[0, 1, 2], [1, 2, 3], [2, 3, 4]], null);
  assert.equal(captured.sprites.length, 2);
  assert.deepEqual(captured.sprites[0]?.before, [[0, 1], [1, 2]]);
  assert.equal(captured.sprites[0]?.after, null);
  assert.deepEqual(captured.context?.entryActions, [3]);
  assert.deepEqual(explainDecision(captured).map(rule => rule.when), ['orientationContact', 'levelObjective']);
  assert.equal(readNativeResolution({ ...snapshot, level: 3 })?.subjects.length, 0);
  const withoutObjective = readNativeResolution({ ...snapshot, proposal: {
    actions: snapshot.proposal.actions, question: { reason: 'Find a route to the next known position' },
  } })!;
  assert.equal(withoutObjective.objectiveSource, 'question');
  assert.equal(withoutObjective.objective, 'Find a route to the next known position');
});

test('strategy configurations tie recharge and color to separate, scoped public returns', () => {
  const snapshots = (route: string, sequence: number, guardIndex: number, extra = {}, facts = {}) => readNativeResolution({
    sessionId: 's', sequence, level: 3, lastDecision: 'morphology', phase: 'authorised_not_executed',
    trace: [{ kind: 'proposal', family: 'morphology' }, { kind: 'before_guard', family: 'morphology', admitted: true, index: guardIndex }],
    proposal: { proposal_id: route, actions: [{ action_ref: 'ACTION4' }, { action_ref: 'ACTION4' }],
      binding: { observation_ref: 's:epoch:3:revision:9:frame:b' },
      morphology_plan: { route_key: route, access_phase: 'contact', pair: { sites: [[0, 0, 1, 1], [2, 0, 3, 1]] }, size: [1, 1],
        steps: [{ from: [0, 2], to: [1, 2] }, { from: [1, 2], to: [2, 2] }], ...extra },
      morphology: { measured_facts: { color_relation: 'different', pair_ref: 'pair', feature_residuals: { observed_colors: [1, 3] },
        capacity_needed: true, direct_goal_cost_lower_bound: 6,
        meter_forecast: { measured_strip: ['x', 3, 4, 'hi', 4], steps_before_empty: 2, current_units: 2, loss_per_step: 1, capacity_steps: 4 },
        feature_reaccess: { effect_after: 'old:epoch:3:revision:5:frame:a' }, ...facts } } },
  })!;
  const before = [[1, 0, 3, 0], [0, 1, 0, 3], [2, 0, 8, 0], [0, 0, 4, 4]];
  const nearing = [...before.slice(0, 3), [0, 0, 0, 4]];
  const charged = [...before.slice(0, 3), [4, 4, 4, 4]];
  const recolored = [[3, 0, 3, 0], [0, 3, 0, 3], ...nearing.slice(2)];
  const receipt = (sequence: number, decision: DirectionalReturn['decision'], sessionId = 's'): DirectionalReturn => ({
    sessionId, sequence, command: 4, fromLevel: 3, toLevel: 3, decision, changes: null, translation: null, stationary: null,
  });
  const returns = [
    receipt(9, captureDecisionSprites(snapshots('capacity_probe', 8, 0), before, nearing)),
    receipt(10, captureDecisionSprites(snapshots('capacity_probe', 9, 1), nearing, charged)),
    receipt(11, captureDecisionSprites(snapshots('feature_probe', 10, 1), before, recolored)),
    receipt(12, captureDecisionSprites(snapshots('capacity_probe', 11, 1), nearing, charged), 'other'),
  ];
  const episodes = strategyEpisodes(returns, 's');
  assert.deepEqual(episodes.map(({ configuration, first, last }) => [configuration.when, first.sequence, last.sequence]),
    [['reserveContact', 9, 10], ['colorContact', 11, 11]]);
  assert.match(strategyOutcome(episodes[0]!.configuration, returns[0]!), /Only steps/);
  assert.match(strategyOutcome(episodes[0]!.configuration, returns[1]!), /gauge rose/);
  assert.deepEqual(returns[1]!.decision?.strategyMeter, { unitsBefore: 1, unitsAfter: 4, before: [[0, 0, 0, 4]], after: [[4, 4, 4, 4]] });
  assert.deepEqual(returns[1]!.decision?.strategyTarget?.before, [[8]]);
  assert.match(strategyOutcome(episodes[1]!.configuration, returns[2]!), /changed color in place/);
  assert.match(strategyOutcome(episodes[1]!.configuration, { ...returns[2]!, toLevel: 4 }), /cannot be separated/);
  assert.equal(snapshots('managed_access', 10, 1).context?.strategy?.colorWitness, null);
  assert.deepEqual(explainDecision(snapshots('capacity_access_probe', 9, 0)).map(rule => rule.when), ['reserveAccess']);

  const aligned = { color_relation: 'equal', orientation_relation: 'aligned', feature_residuals: { observed_colors: [3, 3] },
    single_pattern_change_observation_ref: 's:epoch:3:revision:11:frame:b' };
  const exit = { ...receipt(13, captureDecisionSprites(snapshots('peer', 12, 0, {}, aligned), recolored, null)), toLevel: 4 };
  const timeline = [...returns, exit];
  const linked = strategyEpisodes(timeline, 's');
  const final = linked.at(-1)!;
  assert.deepEqual(strategyLinks(final, linked, timeline).map(link => [link.kind, link.source.sequence]),
    [['nativePattern', 10], ['color', 11]]);
  assert.match(strategyOutcome(final.configuration, exit), /advanced the game to level 4/);
  assert.deepEqual(strategyLinks(final, linked, [...returns, { ...returns[3]!, sessionId: 's', restart: {} as NonNullable<DirectionalReturn['restart']> }, exit])
    .map(link => [link.kind, link.source.sequence]), [['nativePattern', 10]]);
  const afterRecharge = { ...receipt(12, captureDecisionSprites(snapshots('peer', 11, 0, {}, {
    ...aligned, single_pattern_change_observation_ref: 'other:epoch:3:revision:11:frame:b',
    meter_forecast: { measured_strip: ['x', 3, 4, 'hi', 4], steps_before_empty: 4, current_units: 4, loss_per_step: 1, capacity_steps: 4 },
  }), [...recolored.slice(0, 3), [4, 4, 4, 4]], null)), toLevel: 4 };
  const history = [...returns, afterRecharge];
  const episodesAfterRecharge = strategyEpisodes(history, 's');
  assert.deepEqual(strategyLinks(episodesAfterRecharge.at(-1)!, episodesAfterRecharge, history).map(link => [link.kind, link.source.sequence]),
    [['gauge', 10], ['color', 11]]);
  assert.equal(orientationAfter(returns[2]!, history), 'aligned');
  assert.equal(orientationAfter(returns[2]!, [...returns, { ...afterRecharge, sessionId: 'other' }]), null);
});
