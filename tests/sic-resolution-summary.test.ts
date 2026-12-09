import assert from 'node:assert/strict';
import test from 'node:test';
import { cropCompletionWitness, measureCompletionBars, observedPatternArrival, observeFinalInputReaction,
  observeSettledWinningResponse, observedTrackedRegions } from '../src/sic/completion-evidence.ts';
import { observeDirectionalReturn, type DirectionalReturn } from '../src/sic/directional-return.ts';
import { observeInputMovement } from '../src/sic/observed-command-explanation.ts';
import { readNativeResolution, readRecordedResolutionReturns, type NativeResolution } from '../src/sic/native-resolution.ts';
import { isCompletionProof, ResolutionHistory } from '../src/sic/resolution-summary.ts';
import { observeScopedWinningReaction } from '../src/sic/observed-role-completion.ts';
import { chooseSwitchingJump, type JumpTile, type SwitchingScene } from '../src/sic/switching-jump-route.ts';
import { chooseStagedMarkStep } from '../src/sic/staged-marks.ts';
import { action, check, count, hasBoundWording, noun, relate, renderSentence, site } from '../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { observedBoardClause, projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { sicObservedRecoverableSupportRoute, sicObservedUnplannedMaterialLoss } from '../src/logos-engine/v6-native-types.ts';

test('the same clause realizes a plan, a measured result, and a causal link', () => {
  const actor = noun('actor', { ink: 1 }), landing = site(8, 3);
  const reached = action('reach', { subject: actor, object: landing, tense: 'past' });
  const matched = action('match', { subject: noun('landing'), object: noun('preview', { modifier: 'visible' }), tense: 'past' });
  assert.equal(renderSentence(check(action('reach', { subject: actor, object: landing, tense: 'can' })), ['#000000', '#50b848']),
    'Check whether the green actor can reach row 3, column 8.');
  assert.equal(renderSentence(relate('and', reached, matched), ['#000000', '#50b848']),
    'The green actor reached row 3, column 8 and the landing matched the visible preview.');
});

test('wording provenance distinguishes a fixed proposition from visibly bound terms', () => {
  const fixed = action('follow', { subject: noun('object', { modifier: 'movable' }), object: noun('actor'), tense: 'past' });
  const colored = action('follow', { ...fixed, object: noun('actor', { ink: 1 }) });
  assert.equal(renderSentence(fixed), 'The movable object followed the actor.');
  assert.equal(hasBoundWording(check(fixed)), false);
  assert.equal(hasBoundWording(colored), false);
  assert.equal(hasBoundWording(colored, ['#000000', '#50b848']), true);
  assert.equal(hasBoundWording(relate('and', fixed, action('reach', { subject: noun('actor'), object: site(3, 8) }))), true);
  const plates = action('open', { subject: noun('passage'), destination: { preposition: 'with', term: count('plate', 2, 2, undefined, 'active') } });
  assert.equal(hasBoundWording(plates), true);
  assert.equal(hasBoundWording(action('show', { subject: noun('board'), object: { ...count('mark', 2), literal: true } })), false);
});

test('summary only realizes evidence-bound propositions, even for the same outcome code', () => {
  const receipt: DirectionalReturn = {
    sessionId: 'demo', sequence: 5, command: 4, fromLevel: 1, toLevel: 1, changes: null, translation: null, stationary: null,
    nativeCheck: { family: 'sic_test_opening_sprite_contact', matched: true, reason: 'target_displaced_by_contact',
      observationRef: 'demo:epoch:1:revision:7:frame:0123456789abcdef' },
  };
  const motion = { kind: 'push', from: [1, 2, 3, 4], to: [4, 2, 6, 4],
    actor: { label: 'Visible pattern', color: 1, position: [1, 2, 3, 4], before: [[1]], after: [[1]] },
    before: [[2]], after: [[2]], evidence: { before: [[2]], after: [[2]] },
  } as const;
  const palette = ['#000000', '#50b848'];
  const sentence = (value: DirectionalReturn) => resolutionSentence(projectResolutionReasoning(value, null, false)?.finding, palette);
  assert.equal(sentence(receipt), undefined);
  assert.equal(sentence({ ...receipt, manipulation: motion }),
    'The green actor pushed the movable object from pixel (2, 3) to pixel (5, 3).');
  assert.equal(sentence({ ...receipt, manipulation: { ...motion, to: [10, 2, 12, 4] } }),
    'The green actor pushed the movable object from pixel (2, 3) to pixel (11, 3).');
  assert.equal(resolutionSentence(observedBoardClause(receipt, false), palette), undefined);
  assert.equal(resolutionSentence(observedBoardClause(receipt, true), palette), 'SIC completed level 1.');
  const pixels = { totalPixels: 14, regionCount: 2, samples: [] };
  assert.equal(resolutionSentence(observedBoardClause({ ...receipt, changes: pixels }, false), palette), '14 pixels changed.');
});

test('a reserved object is justified by its projected foothold and reachable region', () => {
  const receipt: DirectionalReturn = {
    sessionId: 'demo', sequence: 9, command: 4, fromLevel: 3, toLevel: 3, changes: null, translation: null, stationary: null,
    nativeCheck: { family: 'sic_observed_actor_composition', matched: true, reason: 'reserved_support_formed',
      observationRef: 'demo:epoch:3:revision:9:frame:0123456789abcdef' },
  };
  const access = { source: [2, 2, 4, 4], footing: [5, 2, 7, 4], landing: [8, 2, 10, 4],
    region: 'upper-right', evidence: 'demo:epoch:1:revision:43:frame:0123456789abcdef', remaining: 1, phase: 'reserve' } as const;
  const reason = (resourceAccess: NativeResolution['resourceAccess']) => resolutionSentence(
    projectResolutionReasoning(receipt, { resourceAccess } as NativeResolution, false)?.why, []);
  assert.equal(reason(access), 'The projected foothold at pixel (6, 3) can connect the route to the upper-right region at pixel (9, 3).');
  assert.equal(reason({ ...access, footing: [5, 8, 7, 10], landing: [8, 8, 10, 10] }),
    'The projected foothold at pixel (6, 9) can connect the route to the upper-right region at pixel (9, 9).');
});

test('a paired landing keeps exact return evidence, including an unconfirmed recheck', () => {
  const reference = 'demo:epoch:1:revision:7:frame:0123456789abcdef';
  const receipt: DirectionalReturn = { sessionId: 'demo', sequence: 5, command: 4, fromLevel: 1, toLevel: 1,
    translation: null, changes: null, stationary: null, nativeCheck: { family: 'sic_paired_passage',
      matched: true, reason: 'paired_landing_and_remote_markers_observed', observationRef: reference } };
  const reason = projectResolutionReasoning(receipt, null, false);
  assert.equal(reason?.evidenceRef, reference);
  assert.equal(reason && renderSentence(reason.finding), 'The sprite reached the expected position and the indicators changed.');
  const unconfirmed = projectResolutionReasoning({ ...receipt, nativeCheck: { ...receipt.nativeCheck!, matched: false,
    reason: 'expected_transfer_or_indicators_unconfirmed' } }, null, false);
  assert.match(unconfirmed && renderSentence(unconfirmed.finding) || '', /did not confirm the paired transfer/);
  assert.equal(projectResolutionReasoning({ ...receipt, sessionId: 'other-session' }, null, false), undefined);
});

test('a deposit explanation uses the same coverage and source order as the command', () => {
  const model = {
    reference: { box: [9, 0, 20, 3], mark: [12, 1, 15, 2], color: 7 },
    donors: [
      { box: [0, 7, 7, 10], mark: [2, 8, 3, 9], color: 6 },
      { box: [22, 7, 29, 10], mark: [25, 8, 26, 9], color: 6 },
    ],
    outlineHeight: 8,
  } as const;
  const local = { model: { ...model, donors: [...model.donors] }, resizeRef: null, rejected: [] };
  const covered = chooseStagedMarkStep({ preview: [13, 14, 29, 21], layers: [] }, local);
  assert.equal(covered?.input, 'ACTION5');
  assert.deepEqual(covered?.selectedMark, model.donors[1].mark);
  assert.match(covered?.alternatives?.[0]?.reason ?? '', /outside the outline.*alignment click first/);
  const bothUncovered = chooseStagedMarkStep({ preview: [4, 14, 24, 21], layers: [] }, local);
  assert.equal(bothUncovered?.input, 'ACTION6');
  assert.deepEqual(bothUncovered?.selectedMark, model.donors[0].mark);
  assert.match(bothUncovered?.alternatives?.[0]?.reason ?? '', /Both missing marks need alignment.*order it detected/);
  const measured = { box: [22, 14, 29, 21], marks: [{ box: [25, 16, 26, 17], color: 8 }] } as const;
  const oneMissing = chooseStagedMarkStep({ preview: [13, 22, 29, 29], layers: [{ ...measured, marks: [...measured.marks] }] }, local);
  assert.deepEqual(oneMissing?.selectedMark, model.donors[0].mark);
  assert.equal(oneMissing?.alternatives, undefined);
});

test('a winning arrival needs a new pattern at the destination and a change at its source', () => {
  const source = [[7, 7, 0, 0, 0, 0], [7, 0, 0, 0, 0, 0]];
  const both = [[7, 7, 0, 0, 7, 7], [7, 0, 0, 0, 7, 0]];
  const arrived = [[0, 0, 0, 0, 7, 7], [0, 0, 0, 0, 7, 0]];
  const track = { source: [0, 0, 1, 1], destination: [4, 0, 5, 1], mask: [[0, 0], [1, 0], [0, 1]], ink: 7 } as const;
  assert.equal(observedPatternArrival(source, [both], track), undefined);
  assert.equal(observedPatternArrival(both, [arrived], track), undefined);
  assert.deepEqual(observedPatternArrival(source, [both, arrived], track), { frameIndex: 1, bounds: [0, 0, 5, 1] });
});

test('a comparison needs one returned frame showing all of its measured sites', () => {
  const settled = [[7, 0, 0], [0, 0, 0], [0, 0, 4]];
  const first = [[7, 0, 0], [0, 0, 0], [0, 0, 0]];
  const comparison = [[7, 0, 0], [0, 8, 0], [0, 0, 4]];
  const focus = [{ label: 'Control', box: [0, 0, 0, 0] }, { label: 'Measured site', box: [2, 2, 2, 2] }] as const;
  assert.deepEqual(observedTrackedRegions([first, comparison], settled, focus), {
    frameIndex: 1, bounds: [0, 0, 2, 2], comparison: 'tracked_sites', focus,
  });
  assert.equal(observedTrackedRegions([first], settled, focus), undefined);
});

test('a returned shape can change position separately from the shift shared by the other shapes', () => {
  const board = (marks: readonly (readonly [number, number, number])[]) => {
    const rows = Array.from({ length: 12 }, () => Array<number>(12).fill(0));
    for (const [color, left, top] of marks) {
      rows[top]!.fill(color, left, left + 2);
      rows[top + 1]!.fill(color, left, left + 2);
    }
    return rows;
  };
  const before = board([[1, 1, 1], [2, 5, 1], [3, 9, 8]]);
  const returned = board([[1, 1, 3], [2, 5, 3], [3, 7, 5]]);
  const sameShift = board([[1, 1, 3], [2, 5, 3], [3, 9, 10]]);
  const result = observeInputMovement(before, returned, [before, returned], ['#000000', '#00ff00', '#0000ff', '#ff0000']);
  assert.match(result?.reviewEvidence ?? '', /red shape appears 2 pixels left and 3 pixels up/);
  assert.match(result?.reviewEvidence ?? '', /2 other matched shapes share a shift of 2 pixels down/);
  assert.equal(result?.resolutionAnimation?.frameIndex, 1);
  const shared = observeInputMovement(before, sameShift, [before, sameShift], []);
  assert.match(shared?.reviewEvidence ?? '', /matched 3 shapes that all shifted 2 pixels down/);
  assert.match(shared?.reviewEvidence ?? '', /Which shape responds directly to the command remains open/);
  assert.equal(shared?.resolutionAnimation?.frameIndex, 1);
  assert.equal(shared?.resolutionAnimation?.focus?.length, 4);
  const mixedShift = board([[1, 1, 3], [2, 6, 1], [3, 7, 5]]);
  const mixed = observeInputMovement(before, mixedShift, [before, mixedShift], ['#000000', '#00ff00', '#0000ff', '#ff0000']);
  assert.match(mixed?.reviewEvidence ?? '', /matched 3 shapes with 3 different shifts/);
  assert.match(mixed?.reviewEvidence ?? '', /green shape at row 2, column 2 has a match 2 pixels down/);
  assert.match(mixed?.reviewEvidence ?? '', /blue shape at row 2, column 6 has a match 1 pixel right/);
  assert.match(mixed?.reviewEvidence ?? '', /Which shape responds directly to the command remains open/);
  assert.equal(mixed?.resolutionAnimation?.frameIndex, 1);
  assert.equal(mixed?.resolutionAnimation?.focus?.length, 4);
});

test('a scoped winning reaction shows the old board and leaves the predicted landing unverified', () => {
  const board = Array.from({ length: 8 }, () => Array<number>(8).fill(0));
  const reaction = board.map(row => [...row]);
  reaction[3]![3] = 4;
  const unrelated = reaction.map(row => [...row]);
  unrelated[0]![0] = 6;
  const next = reaction.map(row => [...row]);
  next[4]![4] = 5;
  const before = { level: 1, level_epoch: 1, levels_completed: 0 };
  const after = { level: 2, level_epoch: 2, levels_completed: 1 };
  const scope = [[2, 2, 5, 5]] as const;
  const observed = observeScopedWinningReaction(before, after, board, next, [reaction, unrelated, next], scope);
  assert.deepEqual(observed?.resolutionCompletion, { frameIndex: 0, bounds: scope[0], effectOnly: true });
  assert.match(observed?.detail ?? '', /One pixel changed at row 4, column 4/);
  assert.equal(observeScopedWinningReaction(before, after, board, next, [unrelated, next], scope), undefined);
  assert.equal(observeScopedWinningReaction(before, after, board, next, [next, next], scope), undefined);
});

test('a direct highlighted jump to the exit omits the optional route milestone', () => {
  const actor: JumpTile = { point: [4, 4], box: [4, 4, 4, 4], color: 3 };
  const goal: JumpTile = { point: [6, 5], box: [6, 5, 6, 5], color: 3 };
  const scene: SwitchingScene = {
    layout: {
      memory: { completed: 1, side: 1, actorArea: 1, goalArea: 1, ground: 3, highlight: 2, offsets: [1, 2], ref: 'start' },
      background: 0, cells: [actor, goal], goal, marker: actor, switches: [], gates: [], actorInk: 7, actorMask: [[0, 0]],
    },
    actor, moves: [goal], phase: 1, collection: 'confirmed',
  };
  assert.deepEqual(chooseSwitchingJump(scene, 1, []), { target: goal, distance: 1, phase: 1, switches: false });
});

function receipt(sequence: number, fromLevel: number, reason: string, matched: boolean | null = null): DirectionalReturn {
  return {
    sessionId: 'trial', sequence, command: 4, fromLevel, toLevel: fromLevel,
    changes: null, translation: null, stationary: null,
    nativeCheck: { reason, matched, family: 'fixture' },
  };
}

test('an unclassified return shows where the board changed and distinguishes a uniform recolor', () => {
  const before = Array.from({ length: 6 }, () => Array<number>(8).fill(0));
  const after = before.map(row => [...row]);
  after[1]![2] = 3;
  after[1]![3] = 3;
  after[4]![6] = 7;
  const summarize = (frame: number[][]) => {
    const history = new ResolutionHistory();
    history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 6, completed: false });
    history.capture(observeDirectionalReturn({ sessionId: 'trial', sequence: 1, command: 6, fromLevel: 1, toLevel: 1 }, before, frame, false), null);
    return history.within('trial')[0]?.phases[0]?.result;
  };
  assert.equal(summarize(after),
    'A patch of 2 connected pixels changed from one color to another between row 2, column 3 and row 2, column 4. 1 other region changed.');
  after[1]![3] = 4;
  assert.equal(summarize(after),
    'A patch of 2 connected pixels changed between row 2, column 3 and row 2, column 4. 1 other region changed.');
});

test('an unchanged settled board can still reveal new commands and a temporary image', () => {
  const before = Array.from({ length: 6 }, () => Array<number>(8).fill(0));
  const transient = before.map(row => [...row]);
  transient[1]![2] = 3;
  transient[1]![3] = 3;
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 6, completed: false });
  history.capture(observeDirectionalReturn({ sessionId: 'trial', sequence: 1, command: 6, fromLevel: 1, toLevel: 1 },
    before, before, false, undefined, { before: { availableActionIds: [3, 6] },
      after: { availableActionIds: [5, 6], frames: [before, transient, before] } }), null);
  const step = history.within('trial')[0]?.timeline[0];
  assert.match(step?.result ?? '', /Space became available.*Left became unavailable.*no visible change/);
  assert.match(step?.result ?? '', /animation frame 2 was temporary.*2 connected pixels changed/);
  assert.equal(step?.proof?.afterLabel, 'Animation frame 2 from the tested action');
  assert.equal(step?.check, undefined);
  history.recordEffects('trial', [{ level: 1, action: 1, effect: 'The pieces stayed in their original squares.' }]);
  const updated = history.within('trial')[0]?.timeline[0];
  assert.match(updated?.result ?? '', /Space became available.*original squares/);
  assert.equal(updated?.proof?.label, 'Observed animation');
});

test('a control probe reports the visible return when the engine only records that it sampled an input', () => {
  const before = [[0, 0], [0, 0]], after = [[0, 0], [0, 3]];
  const base = receipt(1, 1, 'observe_response_to_available_input');
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: base.command, completed: false });
  history.capture({ ...observeDirectionalReturn(base, before, after, false), nativeCheck: base.nativeCheck }, null);
  const step = history.within('trial')[0]?.timeline[0];
  assert.equal(step?.result, 'One pixel changed at row 2, column 2.');
  assert.equal(step?.check?.matched, null);
});

test('a recorded return adds new evidence without repeating a measured sentence', () => {
  const before = [[0, 0], [0, 0]], after = [[0, 0], [0, 3]];
  const base = receipt(1, 1, 'observe_response_to_available_input');
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: base.command, completed: false });
  history.capture(observeDirectionalReturn(base, before, after, false), null);
  history.recordEffects('trial', [{ level: 1, action: 1,
    effect: 'One pixel changed at row 2, column 2. The second frame shows the colored mark.' }]);

  assert.equal(history.within('trial')[0]?.timeline[0]?.result,
    'One pixel changed at row 2, column 2. The second frame shows the colored mark.');
});

test('a no-change result identifies the exact click and applies to the tested arrangement', () => {
  const before = [[0, 1], [0, 1]];
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 6, completed: false });
  history.capture(observeDirectionalReturn({ sessionId: 'trial', sequence: 1, command: 6, clickPosition: [1, 0], fromLevel: 1, toLevel: 1 },
    before, before, false, undefined, { before: { availableActionIds: [3, 6] },
      after: { availableActionIds: [6, 3], frames: [before] } }), null);
  const step = history.within('trial')[0]?.timeline[0];
  assert.match(step?.result ?? '', /click at row 1, column 2 in this arrangement.*final board and available inputs matched/);
  assert.equal(step?.check, undefined);
  assert.equal(step?.proof, undefined);
});

test('a frame that reverts still gives evidence of a temporary response to the named input', () => {
  const before = [[0, 1], [0, 1]];
  const temporary = [[0, 2], [0, 1]];
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 5, completed: false });
  history.capture(observeDirectionalReturn({ sessionId: 'trial', sequence: 1, command: 5, fromLevel: 1, toLevel: 1 },
    before, before, false, undefined, { before: { availableActionIds: [5] },
      after: { availableActionIds: [5], frames: [before, temporary, before] } }), null);
  const step = history.within('trial')[0]?.timeline[0];
  assert.match(step?.result ?? '', /animation frame 2 was temporary.*After Space in this arrangement/);
  assert.equal(step?.proof?.afterLabel, 'Animation frame 2 from the tested action');
  assert.equal(step?.check, undefined);
});

test('an action that triggers game over keeps that outcome alongside the recovery', () => {
  const before = [[0, 1], [0, 1]];
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 4, completed: false });
  history.capture(observeDirectionalReturn({ sessionId: 'trial', sequence: 1, command: 4, fromLevel: 1, toLevel: 1 },
    before, before, true, undefined, { before: { availableActionIds: [4], state: 'NOT_FINISHED' },
      after: { availableActionIds: [], frames: [before], state: 'GAME_OVER' } }), null);
  history.recordRecovery('trial', 1, 1, 'reset', 'sic_observed_game_over');
  const step = history.within('trial')[0]?.phases[0];
  assert.equal(step?.result, 'The game reported game over after this action.');
  assert.match(step?.recovery ?? '', /reset/i);
  assert.equal(step?.proof, undefined);
  history.recordEffects('trial', [{ level: 1, action: 1, effect: 'The moving shape entered the occupied square.' }]);
  assert.match(history.within('trial')[0]?.timeline[0]?.result ?? '', /game reported game over.*entered the occupied square/);
});

test('summary records a real score increase and reports incomplete explanation coverage', () => {
  const history = new ResolutionHistory();
  for (let sequence = 1; sequence <= 105; sequence++) {
    history.observe({ sessionId: 'trial', level: 1, sequence, command: 4, completed: sequence === 105 });
  }
  history.capture({ ...receipt(100, 1, 'official_boundary'), toLevel: 2 }, null);
  history.capture(receipt(101, 1, 'unsupported_pattern', false), null);
  history.capture(receipt(105, 1, 'official_boundary'), null);
  const [level] = history.within('trial');
  assert.equal(level?.actions, 105);
  assert.equal(level?.completedAt, 105);
  assert.equal(level?.checks, 1);
  assert.equal(level?.contradictions, 1);
  assert.equal(level?.omitted, 105);
  assert.equal(level?.phases.find(phase => phase.action === 100)?.result, 'The game returned a level or state boundary.');
  assert.equal(level?.phases.at(-1)?.title, 'Complete the level');
});

test('a transition with only the next board keeps the winning effect open', () => {
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 4, completed: true });
  history.capture({ ...receipt(1, 1, 'official_boundary'), toLevel: 2, frameCount: 1 }, null);
  assert.match(history.within('trial')[0]?.phases[0]?.result ?? '', /returned image shows the next level.*winning condition is still open/);
  history.recordEffects('trial', [{ level: 1, action: 1, effect: 'The plan predicted a landing on the marked tile.' }]);
  assert.match(history.within('trial')[0]?.phases[0]?.result ?? '', /only returned image shows the next level.*predicted a landing/);
});

test('summary keeps separate decisions with the same finding and keeps completed levels after progress advances', () => {
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 4, completed: false });
  history.capture(receipt(1, 1, 'crate_formed_crossing_foothold'), null);
  history.observe({ sessionId: 'trial', level: 1, sequence: 2, command: 4, completed: false });
  history.capture(receipt(2, 1, 'crate_formed_crossing_foothold'), null);
  history.observe({ sessionId: 'trial', level: 1, sequence: 3, command: 5, completed: true });
  history.observe({ sessionId: 'trial', level: 2, sequence: 4, command: 6, completed: false });
  const [completed, pending] = history.within('trial');
  assert.deepEqual(completed?.phases.map(phase => [phase.action, phase.latest, phase.count]), [[1, 1, 1], [2, 2, 1], [3, 3, 1]]);
  assert.equal(completed?.checks, 2);
  assert.equal(pending?.completedAt, undefined);
  history.observe({ sessionId: 'restart', level: 1, sequence: 1, command: 2, completed: false });
  assert.deepEqual(history.within('trial'), []);
});

test('a sealed prefix supplies earlier observations without moving them to the winning command', () => {
  const history = new ResolutionHistory();
  const seal = { kind: 'sealed_prefix', through_action: 5, acquired_actions: 4, recorded_returns: [
    { action: 2, before: 'trial:epoch:1:revision:3:frame:a', after: 'trial:epoch:1:revision:4:frame:b',
      effect: 'The red mark stayed visible.', completion: { frameIndex: 1, bounds: [1, 0, 1, 1] } },
    { action: 3, before: 'other:epoch:1:revision:4:frame:b', after: 'trial:epoch:1:revision:5:frame:c',
      effect: 'A stale observation should never appear.' },
    { action: 4, before: 'trial:epoch:1:revision:5:frame:c', after: 'trial:epoch:1:revision:6:frame:d',
      effect: 'internal_owner_tag' },
    { action: 5, before: 'trial:epoch:1:revision:6:frame:d', after: 'trial:epoch:2:revision:7:frame:e',
      effect: 'The moving piece landed on the marked platform.', completion: { frameIndex: 1, bounds: [1, 0, 1, 1], focus: [
        { label: 'Marked platform', box: [1, 0, 1, 1] }, { label: 'Outside the comparison', box: [0, 0, 0, 1] },
      ] } },
  ] };
  for (let sequence = 2; sequence <= 5; sequence++) {
    history.observe({ sessionId: 'trial', level: 1, sequence, command: 4, completed: sequence === 5 });
  }
  history.capture({ ...receipt(2, 1, 'projection_refuted', false),
    nativeCheck: { family: 'fixture', reason: 'projection_refuted', matched: false, observed: 'The red mark stayed visible' },
  }, null);
  const input = { sessionId: 'trial', sequence: 5, trace: [seal] };
  assert.deepEqual(readRecordedResolutionReturns({ ...input, sequence: 4 }), []);
  assert.deepEqual(readRecordedResolutionReturns({ ...input, trace: [seal, { kind: 'sealed_prefix' }] }), []);
  history.recordEffects('trial', readRecordedResolutionReturns(input), {
    action: 5, before: [[0, 2], [0, 2]],
    frames: [[[0, 3], [0, 3]], [[0, 4], [0, 5]], [[0, 6], [0, 6]]],
  });
  history.capture(receipt(5, 1, 'official_boundary'), null);
  const [level] = history.within('trial');
  assert.equal(level?.completedAt, 5);
  assert.equal(level?.contradictions, 1);
  assert.equal(level?.timeline[0]?.result, 'The red mark stayed visible.');
  assert.equal(level?.timeline[0]?.check?.matched, false);
  assert.equal(level?.timeline[0]?.proof, undefined);
  assert.equal(level?.timeline[1]?.recordedEffect, undefined);
  assert.equal(level?.timeline[2]?.recordedEffect, undefined);
  assert.equal(level?.timeline[3]?.result, 'The moving piece landed on the marked platform. The game recorded another completed level.');
  assert.deepEqual(level?.timeline[3]?.proof, {
    action: 5, label: 'Completion animation', beforeLabel: 'Before the winning action',
    afterLabel: 'Animation frame 2 from the winning action', before: [[2], [2]], after: [[4], [5]],
    focus: [{ label: 'Marked platform', box: [0, 0, 0, 1] }],
  });
});

test('the board that motivated the winning command survives a direct level change', () => {
  const action = 4, sessionId = 'trial', family = 'measured_contact';
  const plan = readNativeResolution({ sessionId, sequence: action - 1, level: 1, lastDecision: family,
    phase: 'authorised_not_executed', trace: [{ kind: 'proposal', family }, { kind: 'before_guard', family, index: 0, admitted: true }],
    proposal: { binding: { observation_ref: 'trial:epoch:1:revision:4:frame:before' },
      actions: [{ action_ref: 'ACTION4' }], steps: [{ resolutionExplanation: {
        why: 'The piece is beside the destination.',
        boardFocus: [{ label: 'Piece', box: [6, 0, 6, 0] }, { label: 'Destination', box: [7, 0, 7, 0] },
          { label: 'Outside this board', box: [50, 0, 50, 0] }],
      } }] },
  });
  const history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: action, command: 4, completed: true });
  const before = [[1, 0, 0, 0, 0, 0, 7, 5, 0, 0, 0, 1]];
  history.capture({ ...receipt(action, 1, 'official_boundary', true), toLevel: 2, frameCount: 1 }, plan, before);
  const step = () => history.within(sessionId)[0]?.timeline[0];
  assert.match(step()?.result ?? '', /only returned image shows the next level/i);
  assert.equal(isCompletionProof(step()?.proof?.label), false);
  assert.deepEqual(step()?.decisionBoard, {
    rows: [[0, 0, 0, 7, 5, 0, 0, 0]], origin: [3, 0],
    focus: [{ label: 'Piece', box: [3, 0, 3, 0] }, { label: 'Destination', box: [4, 0, 4, 0] }],
  });
  history.recordEffects(sessionId, [{ level: 1, action, effect: 'The piece reached the destination.',
    completion: { frameIndex: 0, bounds: [6, 0, 7, 0] } }], {
    action, before, frames: [[[1, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 1]]],
  });
  assert.equal(isCompletionProof(step()?.proof?.label), true);
  assert.equal(step()?.decisionBoard, undefined);
});

test('a recorded reference board is still available when reviewing an earlier completed level', () => {
  const family = 'chart_reference', sessionId = 'trial';
  const captureReference = (retainDecisionBoard: boolean) => {
    const plan = readNativeResolution({ sessionId, sequence: 2, level: 1, lastDecision: family,
      phase: 'authorised_not_executed', trace: [{ kind: 'proposal', family }, { kind: 'before_guard', family, index: 0, admitted: true }],
      proposal: { binding: { observation_ref: 'trial:epoch:1:revision:3:frame:chart' },
        actions: [{ action_ref: 'ACTION4' }], steps: [{ resolutionExplanation: {
          why: 'The chart shows an open link toward the matching marker.', retainDecisionBoard,
          boardFocus: [{ label: 'Matching marker on the chart', box: [2, 0, 2, 0] }],
        } }] } });
    const history = new ResolutionHistory();
    history.observe({ sessionId, level: 1, sequence: 3, command: 4, completed: false });
    const before = [[2, 1, 7, 0]];
    history.capture(receipt(3, 1, 'compared_chart_return'), plan, before);
    history.recordEffects(sessionId, [{ level: 1, action: 3, effect: 'The piece reached the next tile.',
      animation: { frameIndex: 0, bounds: [1, 0, 3, 0], comparison: 'tracked_sites' } }], {
      action: 3, before, frames: [[[2, 1, 0, 7]]],
    });
    history.observe({ sessionId, level: 2, sequence: 5, command: 4, completed: false });
    const review = history.within(sessionId)[0]?.timeline[0];
    assert.equal(review?.proof?.label, 'Observed comparison');
    return review?.decisionBoard;
  };
  assert.deepEqual(captureReference(true), {
    rows: [[2, 1, 7, 0]], origin: [0, 0], focus: [{ label: 'Matching marker on the chart', box: [2, 0, 2, 0] }],
  });
  assert.equal(captureReference(false), undefined);
});

test('an observed submission shows the prepared board without borrowing a later animation frame', () => {
  const sessionId = 'trial', action = 4;
  const history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: action, command: 5, completed: true });
  const recorded = readRecordedResolutionReturns({ sessionId, sequence: action, trace: [{
    kind: 'sealed_prefix', through_action: action, acquired_actions: 1, recorded_returns: [{
      action, before: 'trial:epoch:1:revision:4:frame:prepared', after: 'trial:epoch:2:revision:5:frame:next',
      effect: 'The submitted arrangement matched the visible reference.',
      completion: { frameIndex: null, bounds: [1, 0, 2, 0], focus: [
        { label: 'Sample', box: [1, 0, 1, 0] }, { label: 'Matching region', box: [2, 0, 2, 0] },
        { label: 'Outside the submitted region', box: [0, 0, 0, 0] },
      ] },
    }],
  }] });
  history.recordEffects(sessionId, recorded, { action, before: [[0, 1, 2]], frames: [[[9, 9, 9]]] });
  assert.deepEqual(history.within(sessionId)[0]?.timeline[0]?.proof, {
    action, label: 'Submitted arrangement', beforeLabel: 'Board at submission', before: [[1, 2]], after: null,
    focus: [{ label: 'Sample', box: [0, 0, 0, 0] }, { label: 'Matching region', box: [1, 0, 1, 0] }],
  });
});

test('the last observed arrangement stays distinct from proof of the completed condition', () => {
  const sessionId = 'trial', action = 4;
  const history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: action, command: 4, completed: true });
  const recorded = readRecordedResolutionReturns({ sessionId, sequence: action, trace: [{
    kind: 'sealed_prefix', through_action: action, acquired_actions: 1, recorded_returns: [{
      action, before: 'trial:epoch:1:revision:4:frame:prepared', after: 'trial:epoch:2:revision:5:frame:next',
      effect: 'The pushed piece was lined up with the empty mark, whose occupancy remains unverified.',
      completion: { frameIndex: null, effectOnly: true, bounds: [1, 0, 2, 0],
        projectedMove: { label: 'Projected push into the last empty mark', from: [1, 0], to: [2, 0] },
        focus: [{ label: 'Piece before the push', box: [1, 0, 1, 0] }, { label: 'Last empty mark', box: [2, 0, 2, 0] }] },
    }],
  }] });
  history.recordEffects(sessionId, recorded, { action, before: [[0, 1, 2]], frames: [[[9, 9, 9]]] });
  const proof = history.within(sessionId)[0]?.timeline[0]?.proof;
  assert.deepEqual(proof, {
    action, label: 'Last observed arrangement', beforeLabel: 'Board before the winning action', before: [[1, 2]], after: null,
    projectedMove: { label: 'Projected push into the last empty mark', from: [0, 0], to: [1, 0] },
    focus: [{ label: 'Piece before the push', box: [0, 0, 0, 0] }, { label: 'Last empty mark', box: [1, 0, 1, 0] }],
  });
  assert.equal(isCompletionProof(proof?.label), false);
});

test('a projected finish can cite a visible earlier placement from the same prefix', () => {
  const sessionId = 'trial';
  const placed = 'trial:epoch:1:revision:2:frame:placed';
  const next = 'trial:epoch:2:revision:3:frame:next';
  const read = (supportingObservationRef: string) => readRecordedResolutionReturns({ sessionId, sequence: 2, trace: [{
    kind: 'sealed_prefix', through_action: 2, acquired_actions: 2, recorded_returns: [
      { action: 1, before: 'trial:epoch:1:revision:1:frame:start', after: placed, effect: 'A piece filled a mark.',
        animation: { frameIndex: 0, bounds: [0, 0, 0, 0], comparison: 'tracked_sites' } },
      { action: 2, before: placed, after: next, effect: 'The last mark remains unverified in this return.',
        completion: { frameIndex: null, bounds: [0, 0, 0, 0], effectOnly: true, supportingObservationRef } },
    ],
  }] });
  const history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: 1, command: 4, completed: false });
  history.observe({ sessionId, level: 1, sequence: 2, command: 4, completed: true });
  const returns = read(placed);
  history.recordEffects(sessionId, [returns[0]!], { action: 1, before: [[1]], frames: [[[2]]] });
  history.recordEffects(sessionId, [returns[1]!], { action: 2, before: [[2]], frames: [[[9]]] });
  const [prior, finish] = history.within(sessionId)[0]!.timeline;
  assert.equal(prior?.proof?.label, 'Observed comparison');
  assert.equal(finish?.proof?.label, 'Last observed arrangement');
  assert.deepEqual(finish?.evidence, [{ level: 1, action: 1, primary: true, supportsReturn: true }]);
  assert.equal(read(next)[1]?.completion?.supportingObservationRef, undefined);
  assert.equal(read(placed.replace('trial', 'other'))[1]?.completion?.supportingObservationRef, undefined);
});

test('a measured comparison can cite the earlier return that supports it', () => {
  const sessionId = 'trial';
  const acquired = 'trial:epoch:1:revision:2:frame:acquired';
  const cleared = 'trial:epoch:1:revision:3:frame:cleared';
  const read = (supportingObservationRef: string) => readRecordedResolutionReturns({ sessionId, sequence: 2, trace: [{
    kind: 'sealed_prefix', through_action: 2, acquired_actions: 2, recorded_returns: [
      { action: 1, before: 'trial:epoch:1:revision:1:frame:start', after: acquired, effect: 'The slot gained cyan.' },
      { action: 2, before: acquired, after: cleared, effect: 'The cyan boundary cleared.',
        animation: { frameIndex: 0, bounds: [0, 0, 0, 0], comparison: 'tracked_sites', supportingObservationRef } },
    ],
  }] });
  const history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: 1, command: 1, completed: false });
  history.observe({ sessionId, level: 1, sequence: 2, command: 2, completed: false });
  history.recordEffects(sessionId, read(acquired), { action: 2, before: [[1]], frames: [[[0]]] });
  const crossing = history.within(sessionId)[0]?.timeline.find(step => step.action === 2);
  assert.equal(crossing?.proof?.label, 'Observed comparison');
  assert.deepEqual(crossing?.evidence, [{ level: 1, action: 1, primary: true, supportsReturn: true }]);
  assert.equal(read(cleared)[1]?.animation?.supportingObservationRef, undefined);
  assert.equal(read(acquired.replace('epoch:1', 'epoch:2'))[1]?.animation?.supportingObservationRef, undefined);
  assert.equal(read(acquired.replace('trial', 'other'))[1]?.animation?.supportingObservationRef, undefined);
});

test('a completion can compare the settled group to the cleared field in the same animation', () => {
  const sessionId = 'trial', action = 3;
  const history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: action, command: 2, completed: true });
  const reviewEvidence = [
    'The selected control released the group from the upper shelf after the pieces reached the same row.',
    'The first animation frame shows the group together and the second shows the three marked cells clear.',
    'The game recorded completion after the group cleared these cells.',
    'The remaining pieces stayed in their original positions throughout the two observed frames.',
  ].join(' ');
  assert.ok(reviewEvidence.length > 320);
  const sealedReturn = {
    action, before: 'trial:epoch:1:revision:3:frame:prepared', after: 'trial:epoch:2:revision:4:frame:next',
    effect: reviewEvidence,
    completion: { frameIndex: 1, beforeFrameIndex: 0, effectOnly: true, bounds: [0, 0, 2, 0],
      focus: [{ label: 'Marked cells', box: [0, 0, 2, 0] }] },
  };
  const project = (entry: typeof sealedReturn) => readRecordedResolutionReturns({ sessionId, sequence: action, trace: [{
    kind: 'sealed_prefix', through_action: action, acquired_actions: 1, recorded_returns: [entry],
  }] });
  const recorded = project(sealedReturn);
  assert.equal(recorded[0]?.effect, reviewEvidence);
  history.recordEffects(sessionId, recorded, { action, before: [[1, 1, 0]], frames: [[[1, 1, 1]], [[0, 0, 0]]] });
  assert.deepEqual(history.within(sessionId)[0]?.timeline[0]?.proof, {
    action, label: 'Completion animation', beforeLabel: 'Animation frame 1 from the winning action',
    afterLabel: 'Animation frame 2 from the winning action', caption: 'Visible reaction before the level changed',
    before: [[1, 1, 1]], after: [[0, 0, 0]],
    focus: [{ label: 'Marked cells', box: [0, 0, 2, 0] }],
  });
  const outOfOrder = { ...sealedReturn, completion: { ...sealedReturn.completion, beforeFrameIndex: 2 } };
  assert.equal(project(outOfOrder)[0]?.completion, undefined);
});

test('a measured animation stays attached to the intermediate action that produced it', () => {
  const sessionId = 'trial', action = 2, history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: action, command: 6, completed: false });
  history.observe({ sessionId, level: 1, sequence: 3, command: 6, completed: true });
  history.capture({ ...receipt(action, 1, 'scope_unresolved', false),
    nativeCheck: { family: 'fixture', reason: 'scope_unresolved', matched: false, experimentVerdict: 'undecided' },
  }, null);
  const returns = readRecordedResolutionReturns({ sessionId, sequence: 3, trace: [{
    kind: 'sealed_prefix', through_action: 3, acquired_actions: 2, recorded_returns: [{
      action, before: 'trial:epoch:1:revision:2:frame:before', after: 'trial:epoch:1:revision:3:frame:after',
      effect: 'The response remained within the selected group.',
      animation: { frameIndex: 1, bounds: [0, 0, 1, 0] },
    }],
  }] });
  history.recordEffects(sessionId, returns, { action, before: [[2, 2]], frames: [[[0, 0]], [[1, 2]]] });
  const [level] = history.within(sessionId);
  assert.deepEqual(level?.timeline[0]?.proof, {
    action, label: 'Observed animation', beforeLabel: 'Before the tested action',
    afterLabel: 'Animation frame 2 from the tested action', before: [[2, 2]], after: [[1, 2]],
  });
  assert.equal(level?.timeline[0]?.completed, undefined);
  assert.equal(level?.timeline[0]?.check?.experimentVerdict, 'undecided');
  assert.equal(level?.contradictions, 0);
  assert.equal(level?.timeline[1]?.proof, undefined);
});

test('a tracked comparison keeps the same labeled locations on both cropped frames', () => {
  const sessionId = 'trial', action = 2, history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: action, command: 6, completed: false });
  const returns = readRecordedResolutionReturns({ sessionId, sequence: action, trace: [{
    kind: 'sealed_prefix', through_action: action, acquired_actions: 1, recorded_returns: [{
      action, before: 'trial:epoch:1:revision:2:frame:before', after: 'trial:epoch:1:revision:3:frame:after',
      effect: 'The passage changed while the control stayed in place.',
      animation: { frameIndex: 0, bounds: [2, 1, 4, 2], comparison: 'tracked_sites', focus: [
        { label: 'Control', box: [2, 1, 2, 1] }, { label: 'Passage', box: [3, 2, 4, 2] },
        { label: 'Outside the crop', box: [0, 0, 0, 0] },
      ] },
    }],
  }] });
  const before = [[0, 0, 0, 0, 0], [0, 0, 6, 0, 0], [0, 0, 0, 2, 2]];
  const after = [[0, 0, 0, 0, 0], [0, 0, 6, 0, 0], [0, 0, 0, 3, 3]];
  history.recordEffects(sessionId, returns, { action, before, frames: [after] });
  assert.deepEqual(history.within(sessionId)[0]?.timeline[0]?.proof, {
    action, label: 'Observed comparison', caption: 'Compare the tracked sites', beforeLabel: 'Before the tested action',
    afterLabel: 'Animation frame 1 from the tested action', before: [[6, 0, 0], [0, 2, 2]], after: [[6, 0, 0], [0, 3, 3]],
    focus: [{ label: 'Control', box: [0, 0, 0, 0] }, { label: 'Passage', box: [1, 1, 2, 1] }],
  });
});

test('a settled comparison uses the returned board even when the animation differs', () => {
  const sessionId = 'trial', action = 2, history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: action, command: 4, completed: false });
  const returns = readRecordedResolutionReturns({ sessionId, sequence: action, trace: [{
    kind: 'sealed_prefix', through_action: action, acquired_actions: 1, recorded_returns: [{
      action, before: 'trial:epoch:1:revision:2:frame:before', after: 'trial:epoch:1:revision:3:frame:after',
      effect: 'The settled playing surface stayed the same.',
      animation: { frameIndex: null, bounds: [0, 0, 1, 0], comparison: 'settled_board',
        focus: [{ label: 'Playing surface', box: [0, 0, 1, 0] }] },
    }],
  }] });
  const before = [[2, 2]], settled = [[2, 2]];
  history.recordEffects(sessionId, returns, { action, before, frames: [[[2, 5]]], settled });
  const proof = history.within(sessionId)[0]?.timeline[0]?.proof;
  assert.equal(proof?.label, 'Settled comparison');
  assert.equal(proof?.afterLabel, 'Settled board after the tested action');
  assert.deepEqual(proof?.after, settled);
});

test('a winning action can show unchanged sites without treating them as proof of the projected effect', () => {
  const sessionId = 'trial', action = 2, history = new ResolutionHistory();
  history.observe({ sessionId, level: 1, sequence: action, command: 6, completed: true });
  const returns = readRecordedResolutionReturns({ sessionId, sequence: action, trace: [{
    kind: 'sealed_prefix', through_action: action, acquired_actions: 1, recorded_returns: [{
      action, before: 'trial:epoch:1:revision:2:frame:before', after: 'trial:epoch:2:revision:3:frame:after',
      effect: 'The selected site kept its color.', animation: { frameIndex: 0, bounds: [0, 0, 0, 0], comparison: 'tracked_sites' },
    }],
  }] });
  history.recordEffects(sessionId, returns, { action, before: [[2]], frames: [[[2]], [[4]]] });
  const step = history.within(sessionId)[0]!.timeline[0]!;
  assert.equal(step.completed, true);
  assert.equal(step.proof?.label, 'Observed comparison');
  assert.equal(isCompletionProof(step.proof?.label), false);
  assert.deepEqual(step.proof?.after, [[2]]);
});

test('key decisions retain findings, animations and a revision based on an earlier action', () => {
  const history = new ResolutionHistory(), sessionId = 'trial';
  for (let action = 1; action <= 16; action++) {
    history.observe({ sessionId, level: 1, sequence: action, command: 4, completed: action === 16 });
    const captured = action === 13 ? { ...receipt(action, 1, 'effect_repeated', true), nativeCheck: {
      family: 'fixture', reason: 'effect_repeated', matched: true, experimentVerdict: 'supported', observed: 'The change repeated on contact.',
    } } as const : receipt(action, 1, 'walk_confirmed', true);
    history.capture(captured, action === 15 ? { ...authorized(action - 1, 'revised', 0)!,
      resolutionEvidence: {
        observations: [{ level: 1, action: 6 }], alternatives: [],
        revision: { level: 1, action: 6, explanation: 'The earlier return changed the order of the turns.' },
      },
    } : null);
  }
  const returns = readRecordedResolutionReturns({ sessionId, sequence: 16, trace: [{ kind: 'sealed_prefix', through_action: 16,
    acquired_actions: 16, recorded_returns: Array.from({ length: 16 }, (_, offset) => ({
      action: offset + 1, before: `trial:epoch:1:revision:${offset + 1}:frame:before`,
      after: `trial:epoch:1:revision:${offset + 2}:frame:after`, effect: 'The piece moved one cell.',
      ...(offset === 13 ? { animation: { frameIndex: 0, bounds: [0, 0, 0, 0] } } : {}),
    })) }] });
  history.recordEffects(sessionId, returns, { action: 14, before: [[1]], frames: [[[2]]] });
  const [level] = history.within(sessionId);
  assert.equal(level?.phases.find(phase => phase.action === 13)?.check?.experimentVerdict, 'supported');
  assert.equal(level?.phases.find(phase => phase.action === 14)?.proof?.label, 'Observed animation');
  assert.equal(level?.phases.find(phase => phase.action === 15)?.revision?.action, 6);
  assert.equal(level?.timeline.length, 16);
});

test('key decisions include the observed passage change in a long placement plan', () => {
  const history = new ResolutionHistory(), sessionId = 'trial';
  for (let action = 1; action <= 16; action++) {
    history.observe({ sessionId, level: 1, sequence: action, command: 4, completed: action === 16 });
    const reason = action === 13 ? 'linked_passage_changed_under_complete_coverage' : 'walk_confirmed';
    history.capture(receipt(action, 1, reason, true), authorized(action - 1, 'place', 0));
  }
  const [level] = history.within(sessionId);
  assert.ok(level?.phases.some(phase => phase.action === 13));
  assert.equal(level?.timeline.length, 16);
});

test('the action number identifies a native return after a recovery has advanced the observation revision', () => {
  const result = readNativeResolution({ sessionId: 'trial', sequence: 5, level: 2, lastDecision: 'fixture',
    proposal: null, phase: 'acquired', trace: [
      { kind: 'actual_outcome', action: 5, observation_ref: 'trial:epoch:2:revision:8:frame:board',
        family: 'fixture', matched: true, reason: 'walk_confirmed' },
    ] });
  assert.equal(result?.outcome?.reason, 'walk_confirmed');
  assert.equal(result?.history.at(-1)?.sequence, 5);
});

test('summary attributes physical Undo and Reset to the action that consumed the reserved material', () => {
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 3, sequence: 20, command: 4, completed: false });
  history.recordRecovery('trial', 3, 20, 'undo', sicObservedUnplannedMaterialLoss);
  history.capture(receipt(20, 3, sicObservedUnplannedMaterialLoss, false), null);
  history.observe({ sessionId: 'trial', level: 3, sequence: 21, command: 4, completed: false });
  history.capture(receipt(21, 3, sicObservedUnplannedMaterialLoss, false), null);
  history.recordRecovery('trial', 3, 21, 'reset', sicObservedUnplannedMaterialLoss);
  const [level] = history.within('trial');
  assert.match(level!.phases[0]!.result, /consumed movable material/);
  assert.match(level!.phases[0]!.recovery!, /undid the command/);
  assert.match(level!.phases[1]!.recovery!, /reset the level/);
});

test('summary keeps a reset that retries the observed support route among key decisions', () => {
  const history = new ResolutionHistory();
  for (let sequence = 1; sequence <= 20; sequence++) {
    history.observe({ sessionId: 'trial', level: 3, sequence, command: 4, completed: false });
    history.capture(receipt(sequence, 3, 'wall_stayed_visible', true), null);
  }
  history.recordRecovery('trial', 3, 12, 'reset', sicObservedRecoverableSupportRoute);
  assert.equal(history.within('trial')[0]?.phases.find(step => step.action === 12)?.recovery,
    'SIC reset the level to try the route from the level entrance based on the observed foothold effect. The search from the current arrangement had reached its limit.');
});

function authorized(sequence: number, strategyId: string, index: number, hasReason = true, nativeReason?: string,
  plannedTest?: { question: string; setupCommands: number }) {
  const family = 'a_family_the_ui_does_not_register';
  const ref = 'trial:epoch:2:revision:3:frame:board';
  const strategy = 'use_measured_contact';
  return readNativeResolution({ sessionId: 'trial', sequence, level: 2, phase: 'authorised_not_executed', lastDecision: family,
    proposal: { binding: { observation_ref: ref }, actions: Array.from({ length: 3 }, () => ({ action_ref: 'ACTION4' })),
      question: { reason: 'Reach the marked cell', hypothesis_refs: ['trial:epoch:1:revision:2:frame:proof', ref, 'elsewhere:epoch:1:revision:2:frame:wrong'] },
      steps: Array.from({ length: 3 }, () => ({ expected_after: { position: [2, 3] },
        ...(nativeReason || plannedTest ? { resolutionExplanation: { why: nativeReason, plannedTest } } : {}) })),
      sicSituationCard: { strategy, situation: 'Reach the marked cell', agenda: hasReason ? [
        { id: strategy, result: 'selected', applicability: 'applicable', reason: 'This shape hit the same kind of marked cell in an earlier test.' },
        { id: 'try_original_control', result: 'no_plan', applicability: 'applicable', reason: 'The control has no measured path to this site.' },
      ] : [] } },
    trace: [{ kind: 'proposal', family }, { kind: 'before_guard', family, index, admitted: true },
      { kind: 'sic_native_plan', id: strategyId, observationRef: ref, authority: 'sicOnly', family, strategy, planned: 3 }],
  });
}

test('read the selected conditions, exact step and earlier evidence for an unregistered family', () => {
  const basis = authorized(2, 'first', 0)?.resolutionEvidence;
  assert.equal(basis?.purpose, 'Reach the marked cell');
  assert.match(basis?.why ?? '', /earlier test/);
  assert.equal(basis?.expected, 'Position (2, 3)');
  assert.deepEqual(basis?.observations, [
    { level: 2, action: null, observationRef: 'trial:epoch:2:revision:3:frame:board' },
    { level: 1, action: null, observationRef: 'trial:epoch:1:revision:2:frame:proof' },
  ]);
  assert.deepEqual(basis?.alternatives, [{ name: 'try_original_control', status: 'no_plan', reason: 'The control has no measured path to this site.' }]);
  assert.equal(authorized(2, 'first', 0, false)?.resolutionEvidence?.why, undefined);
});

test('retain the alternatives compared for the authorized command in its summary row', () => {
  const family = 'measured_input_frontier', ref = 'trial:epoch:2:revision:3:frame:board';
  const options = [{ id: 'Down', applicability: 'applicable', result: 'lower_priority', reason: 'There are two recorded returns for Down.' }];
  const plan = readNativeResolution({ sessionId: 'trial', sequence: 2, level: 2, phase: 'authorised_not_executed', lastDecision: family,
    proposal: { binding: { observation_ref: ref }, actions: [{ action_ref: 'ACTION4' }],
      steps: [{ resolutionExplanation: { why: 'Right has no return in this arrangement.', alternatives: options } }] },
    trace: [{ kind: 'proposal', family }, { kind: 'before_guard', family, index: 0, admitted: true },
      { kind: 'sic_native_plan', id: 'next_test', observationRef: ref, authority: 'sicOnly', family, strategy: 'compare_public_input', planned: 1 }],
  });
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', sequence: 3, level: 2, command: 4, completed: false });
  history.capture(receipt(3, 2, 'compare_public_returns'), plan);
  assert.deepEqual(history.within('trial')[0]?.timeline[0]?.alternatives,
    [{ name: 'Down', status: 'lower_priority', reason: 'There are two recorded returns for Down.' }]);
});

test('an explanation can retain several measured rules and the reason they select a unique option', () => {
  const why = [
    'The outer marks repeat in four positions. The missing card must continue that cycle.',
    'The central mark changes color after each pair, so it must have the next color in that sequence.',
    'The small marks increase by one from left to right, giving the missing card a specific number of marks.',
    'One of the available options satisfies all three rules.',
  ].join(' ');
  assert.ok(why.length > 320);
  assert.equal(authorized(2, 'first', 0, false, why)?.resolutionEvidence?.why, why);
});

test('summarize only contiguous verified steps and keep contradictions, stopping reasons and the full timeline', () => {
  const history = new ResolutionHistory();
  for (let sequence = 3; sequence <= 17; sequence++) {
    history.observe({ sessionId: 'trial', sequence, level: 2, command: 4, completed: false });
    const index = sequence - 3;
    const plan = sequence <= 5 ? authorized(sequence - 1, 'first', index) : authorized(sequence - 1, 'other', 0, false);
    history.capture(receipt(sequence, 2, 'walk_confirmed', sequence !== 5 && sequence !== 9), plan);
    history.capture(receipt(sequence, 2, 'walk_confirmed', false), plan);
  }
  history.recordStop('trial', 2, 'level_action_budget');
  const [level] = history.within('trial');
  assert.equal(level?.stop, 'SIC reached the action limit for this level.');
  assert.equal(level?.timeline.length, 15);
  assert.equal(level?.contradictions, 2);
  assert.equal(level?.reasons, 0, 'legacy intent text is not a displayed structured reason');
  assert.equal(level?.recentObjectives?.commands, 15);
  assert.equal(level?.recentObjectives?.repeated[0]?.count, 15);
  assert.deepEqual(level?.phases.slice(0, 2).map(phase => [phase.action, phase.latest]), [[3, 4], [5, 5]]);
  assert.equal(level?.phases.find(phase => phase.action === 9)?.check?.matched, false);
  assert.equal(level?.phases.at(-1)?.action, 17);
});

test('a stop cites the last verified command and the experiment that it was still preparing', () => {
  const history = new ResolutionHistory();
  const question = 'Does the marked object move under contact?';
  for (const sequence of [3, 4]) {
    history.observe({ sessionId: 'trial', level: 2, sequence, command: 4, completed: false });
    const plan = authorized(sequence - 1, 'approach', sequence - 3, true, undefined, { question, setupCommands: 5 - sequence });
    history.capture(receipt(sequence, 2, 'walk_confirmed', true), plan);
  }
  history.recordStop('trial', 2, 'level_action_budget');
  const [stopped] = history.within('trial');
  assert.equal(stopped!.phases[0]!.action, 3);
  assert.equal(stopped!.stoppedAt?.action, 4);
  assert.equal(stopped!.stoppedAt?.result, stopped!.timeline.at(-1)?.result);
  assert.deepEqual(stopped!.stoppedAt?.plannedTest, { question, setupCommands: 1 });

  history.observe({ sessionId: 'trial', level: 2, sequence: 5, command: 4, completed: false });
  assert.equal(history.within('trial')[0]!.stoppedAt, undefined);
  const interrupted = authorized(4, 'approach', 2, true, undefined, { question, setupCommands: 0 });
  history.capture(receipt(5, 2, 'walk_contradicted', false), interrupted);
  history.recordStop('trial', 2, 'level_action_budget');
  assert.equal(history.within('trial')[0]!.stoppedAt?.action, 5);
  assert.equal(history.within('trial')[0]!.stoppedAt?.plannedTest, undefined);
});

test('a stopped run shows a repeated sequence only when the commands and visible boards repeat', () => {
  const history = new ResolutionHistory();
  const add = (sequence: number, command: number, fingerprint: string) => {
    const native = readNativeResolution({ sessionId: 'trial', sequence, level: 2, phase: null, proposal: null, lastDecision: 'walk',
      trace: [{ kind: 'actual_outcome', family: 'walk', action: sequence, matched: true, reason: 'walk_confirmed',
        observation_ref: `trial:epoch:2:revision:${sequence + 1}:frame:${fingerprint}` }] });
    assert.equal(native?.outcome?.boardFingerprint, fingerprint);
    history.observe({ sessionId: 'trial', sequence, level: 2, command, completed: false });
    history.capture({ ...receipt(sequence, 2, 'walk_confirmed', true), command, nativeCheck: native!.outcome! },
      authorized(sequence - 1, 'walk', 0));
  };
  for (let sequence = 1; sequence <= 7; sequence++) {
    add(sequence, sequence % 2 ? 3 : 4, sequence % 2 ? '1111111111111111' : '2222222222222222');
  }
  history.recordStop('trial', 2, 'level_action_budget');
  assert.deepEqual(history.within('trial')[0]!.repeatedReturns, { firstAction: 1, period: 2, actions: 7 });

  add(8, 4, '3333333333333333');
  history.recordStop('trial', 2, 'level_action_budget');
  assert.equal(history.within('trial')[0]!.repeatedReturns, undefined);
});

test('a repeated sequence reports preparation only when every return leaves its test pending', () => {
  const explain = (anotherCommand: boolean) => {
    const history = new ResolutionHistory();
    for (let sequence = 1; sequence <= 6; sequence++) {
      const x = sequence % 2 ? 21 : 24;
      const boardFingerprint = sequence % 2 ? '1111111111111111' : '2222222222222222';
      const plannedTest = { question: 'How does the marked piece respond to contact?', setupCommands: 0,
        ...(anotherCommand || sequence !== 6 ? { testPending: true as const } : {}),
      };
      history.observe({ sessionId: 'trial', level: 2, sequence, command: 6, completed: false });
      history.capture({ ...receipt(sequence, 2, 'selected', true), command: 6, clickPosition: [x, 37],
        nativeCheck: { family: 'fixture', matched: true, reason: 'selected', boardFingerprint } },
      authorized(sequence - 1, 'prepare_contact', 0, false, undefined, plannedTest));
    }
    history.recordStop('trial', 2, 'level_action_budget');
    return history.within('trial')[0]!.repeatedReturns;
  };
  assert.deepEqual(explain(true), { firstAction: 1, period: 2, actions: 6, setupInputs: [6] });
  assert.deepEqual(explain(false), { firstAction: 1, period: 2, actions: 6 });
});

test('the summary gives a command with an animation its own row inside a larger plan', () => {
  const history = new ResolutionHistory();
  for (let sequence = 3; sequence <= 5; sequence++) {
    history.observe({ sessionId: 'trial', level: 2, sequence, command: 4, completed: false });
    history.capture(receipt(sequence, 2, 'walk_confirmed', true), authorized(sequence - 1, 'walk', sequence - 3));
  }
  history.recordEffects('trial', [
    { level: 2, action: 3, effect: 'The piece moved.' },
    { level: 2, action: 4, effect: 'The piece moved.', animation: { frameIndex: 0, bounds: [0, 0, 0, 0] } },
    { level: 2, action: 5, effect: 'The piece moved.' },
  ], { action: 4, before: [[7]], frames: [[[4]]] });
  const [level] = history.within('trial');
  const witness = level?.phases.find(step => step.action === 4);
  assert.equal(witness?.count, 1);
  assert.equal(witness?.proof?.action, 4);
  assert.equal(witness?.proof?.label, 'Observed animation');
});

test('a stop links to a retained loss in the current level and clears when play continues', () => {
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 1, completed: true });
  history.observe({ sessionId: 'trial', level: 2, sequence: 2, command: 1, completed: false });
  history.recordStop('trial', 2, 'no_admissible_prefix', { description: 'Up is blocked by an observed loss.', lossAction: 1 });
  assert.equal(history.within('trial')[1]?.stopEvidenceAction, undefined);
  history.recordStop('trial', 2, 'no_admissible_prefix', { description: 'Up is blocked by an observed loss.', lossAction: 2 });
  assert.equal(history.within('trial')[1]?.stopEvidenceAction, 2);
  history.observe({ sessionId: 'trial', level: 2, sequence: 3, command: 2, completed: false });
  assert.equal(history.within('trial')[1]?.stopEvidenceAction, undefined);
});

test('retain the winning test and its measurement alongside official progression', () => {
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', sequence: 3, level: 2, command: 4, completed: true });
  const result = receipt(3, 2, 'official_boundary', true);
  history.capture({ ...result, nativeCheck: { ...result.nativeCheck!, observed: 'The marked region filled.' } }, authorized(2, 'last', 0));
  const winner = history.within('trial')[0]?.timeline[0];
  assert.equal(winner?.title, 'Reach the marked cell');
  assert.equal(winner?.completed, true);
  assert.match(winner?.result ?? '', /marked region filled.*another completed level/);
});

test('a finding must belong to the exact action return before it can explain what was learned', () => {
  const observation_ref = 'trial:epoch:2:revision:4:frame:board';
  const family = 'prepared_test';
  const correct = { kind: 'sic_resolution_finding', observation_ref, family, index: 0,
    verdict: 'refuted', observed: 'The mark stayed on the first piece.' };
  const native = readNativeResolution({ sessionId: 'trial', sequence: 3, level: 2,
    lastDecision: family, proposal: null, phase: 'acquired',
    trace: [
      { kind: 'actual_outcome', observation_ref, family, index: 0, matched: null, reason: 'measure_effect' },
      correct, { ...correct, index: 1, verdict: 'supported' }, { ...correct, family: 'other_test', verdict: 'supported' },
      { ...correct, observation_ref: 'trial:epoch:2:revision:3:frame:older', verdict: 'supported' },
    ] });
  assert.equal(native?.outcome?.experimentVerdict, 'refuted');
  assert.equal(native?.outcome?.observed, correct.observed);
  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 2, sequence: 3, command: 6, completed: false });
  history.capture({ ...receipt(3, 2, 'measure_effect'), nativeCheck: native?.outcome ?? undefined }, null);
  const [level] = history.within('trial');
  assert.equal(level?.checks, 1);
  assert.equal(level?.contradictions, 1);
  assert.equal(level?.timeline[0]?.result, correct.observed);
});

test('a matched plan step can leave part of its visible effect open before the plan finishes', () => {
  const observation_ref = 'trial:epoch:2:revision:4:frame:board';
  const observed = 'One rail outline changed position in view. Another position is projected beyond the board.';
  const native = readNativeResolution({ sessionId: 'trial', sequence: 3, level: 2, lastDecision: 'rail', proposal: null,
    phase: 'acquired', trace: [{ kind: 'actual_outcome', observation_ref, family: 'rail', index: 1, matched: true,
      reason: 'visible_positions_matched', observed, experimentVerdict: 'undecided' }] });
  assert.equal(native?.outcome?.matched, true);
  assert.equal(native?.outcome?.experimentVerdict, 'undecided');
  assert.equal(native?.outcome?.observed, observed);
});

test('completion looks at the disappearing board and keeps the winning condition provisional', () => {
  const board = (tops: readonly number[]) => Array.from({ length: 24 }, (_, y) =>
    Array.from({ length: 28 }, (_, x) => {
      const index = [4, 11, 18].findIndex(left => x >= left && x < left + 3);
      return index >= 0 && y >= tops[index]! ? index + 1 : 0;
    }));
  const before = board([8, 11, 5]), aligned = board([8, 8, 8]);
  const next = before.map(row => row.map(() => 6));
  const evidence = measureCompletionBars(before, [before, aligned, next], true);
  assert.equal(evidence?.animationFrame, 2);
  assert.match(evidence?.observation ?? '', /3 vertical bars reached the same height/);
  assert.match(evidence?.possibleCondition ?? '', /possible winning condition/);
  assert.equal(measureCompletionBars(before, [before, aligned, next], false), undefined);
  assert.equal(measureCompletionBars(aligned, [aligned, next], true), undefined);
  assert.equal(measureCompletionBars(before, [next, aligned], true), undefined);
  assert.equal(measureCompletionBars(before, [before, aligned], true), undefined);
  const unequal = measureCompletionBars(before, [before, board([8, 11, 7]), next], true);
  assert.match(unequal?.observation ?? '', /One of the 3 vertical bars became shorter by 2 pixels/);
  assert.match(unequal?.possibleCondition ?? '', /remains open/);

  const history = new ResolutionHistory();
  history.observe({ sessionId: 'trial', level: 1, sequence: 1, command: 3, completed: true });
  history.capture({ ...receipt(1, 1, 'official_boundary'), completionEvidence: evidence }, null);
  const action = history.within('trial')[0]?.timeline[0];
  assert.match(action?.result ?? '', /same height.*completed level/);
  assert.match(action?.proof?.afterLabel ?? '', /Animation frame 2/);
});

test('the final input can show an added shape in motion before the next scene', () => {
  const board = (left: number, top: number, extraMark = false) => Array.from({ length: 10 }, (_, y) =>
    Array.from({ length: 12 }, (_, x) => {
      if (extraMark && x === 10 && y === 8) return 3;
      return (x === left && y === top + 1) || (y === top && (x === left || x === left + 1)) ? 7 : 0;
    }));
  const before = board(-3, -3), first = board(1, 2), second = board(6, 5);
  const next = before.map(row => row.map(() => 6));
  const observed = observeFinalInputReaction(before, [first, second, next]);
  assert.deepEqual(observed?.resolutionCompletion, { frameIndex: 1, beforeFrameIndex: 0, effectOnly: true, bounds: [1, 2, 7, 6] });
  assert.match(observed?.reviewEvidence ?? '', /same outline and color.*winning condition remains open/);
  assert.equal(observeFinalInputReaction(before, [first, next, second]), undefined);
  assert.equal(observeFinalInputReaction(before, [first, board(6, 5, true), next]), undefined);
  assert.equal(observeFinalInputReaction(before, [first, second]), undefined);
});

test('matching movement before completion stays visible alongside a small separate change', () => {
  const board = (top: number, remainingMark: boolean, extraMark = false) => Array.from({ length: 20 }, (_, y) =>
    Array.from({ length: 20 }, (_, x) => {
      if (remainingMark && x === 16 && (y === 16 || y === 17)) return 4;
      if (extraMark && x === 18 && y === 4) return 5;
      if (4 <= x && x <= 7 && top <= y && y < top + 4) return y < top + 2 ? 1 : 2;
      return 0;
    }));
  const before = board(6, true), after = board(3, false), next = before.map(row => row.map(() => 9));
  const up = { command: { action_ref: 'ACTION1' }, settledNext: next };
  const reaction = observeFinalInputReaction(before, [after, next], up);
  assert.deepEqual(reaction?.resolutionCompletion, { frameIndex: 0, effectOnly: true, bounds: [4, 3, 7, 9] });
  assert.match(reaction?.reviewEvidence ?? '', /2 shapes kept their outlines and moved 3 pixels up together/);
  assert.match(reaction?.reviewEvidence ?? '', /2-pixel region also changed.*winning condition remains open/);
  assert.equal(observeFinalInputReaction(before, [after, next], { ...up, command: { action_ref: 'ACTION2' } }), undefined);
  assert.equal(observeFinalInputReaction(before, [board(3, false, true), next], up), undefined);
  assert.equal(observeFinalInputReaction(before, [next, after], up), undefined);
});

test('a game-winning return can show observed changes on the settled board of the same level', () => {
  const before = { level_epoch: 6, levels_completed: 5, state: 'NOT_FINISHED' };
  const after = { ...before, levels_completed: 6, state: 'WIN' };
  const board = Array.from({ length: 8 }, () => Array<number>(10).fill(0));
  const settled = board.map(row => [...row]);
  settled[2]![3] = 4;
  settled[2]![4] = 4;
  const frames = [board, settled];
  const reaction = observeSettledWinningResponse(before, after, board, settled, frames)!;
  assert.deepEqual(reaction.resolutionCompletion, { frameIndex: 1, bounds: [3, 2, 4, 2], effectOnly: true, settled: true });
  assert.match(reaction.reviewEvidence, /2 connected pixels changed from one color to another.*winning condition remains open/);
  const proof = cropCompletionWitness(reaction.resolutionCompletion, board, frames);
  assert.equal(proof?.afterLabel, 'Board after the winning action');
  assert.equal(observeSettledWinningResponse(before, { ...after, level_epoch: 7 }, board, settled, frames), undefined);
  assert.equal(observeSettledWinningResponse(before, { ...after, levels_completed: 5 }, board, settled, frames), undefined);
  assert.equal(observeSettledWinningResponse(before, after, board, settled, [board]), undefined);
  assert.equal(observeSettledWinningResponse(before, after, board, board, frames), undefined);
  const moved = board.map(row => [...row]);
  moved[2]![6] = 4;
  moved[2]![7] = 4;
  moved[6]![1] = 5;
  const movement = observeSettledWinningResponse(before, after, settled, moved, [moved], { action_ref: 'ACTION4' });
  assert.match(movement?.reviewEvidence ?? '', /moved 3 pixels right.*1 pixel changed outside its old and new positions/);
});

test('a repeatable recolor near the winning click can support the observed response', () => {
  const board = (ink: number) => Array.from({ length: 12 }, (_, y) =>
    Array.from({ length: 14 }, (_, x) => x >= 6 && x <= 8 && y >= 4 && y <= 5 ? ink : 0));
  const before = board(1), changed = board(2), nextLevel = before.map(row => row.map(() => 3));
  const clicked = { command: { action_ref: 'ACTION6', data: { x: 5, y: 4 } }, palette: ['#000000', '#ef4141', '#2765d3'] };
  const observed = observeFinalInputReaction(before, [changed, before, changed, nextLevel], clicked);
  assert.deepEqual(observed?.resolutionCompletion, { frameIndex: 0, bounds: [5, 4, 8, 5], effectOnly: true });
  assert.match(observed?.reviewEvidence ?? '', /3 by 2 pixel patch near the click changed from red to blue/);
  assert.match(observed?.reviewEvidence ?? '', /winning condition remains open/);
  assert.equal(observeFinalInputReaction(before, [changed, nextLevel], clicked), undefined);
  assert.equal(observeFinalInputReaction(before, [changed, nextLevel, changed], clicked), undefined);
  assert.equal(observeFinalInputReaction(before, [changed, changed, changed], { ...clicked, settledNext: changed }), undefined);
  assert.equal(observeFinalInputReaction(before, [changed, before, changed, nextLevel], {
    ...clicked, command: { action_ref: 'ACTION6', data: { x: 0, y: 0 } },
  }), undefined);
});

test('a color exchange is supported by the two old-board groups and their measured counts', () => {
  const before = Array.from({ length: 14 }, (_, y) => Array.from({ length: 14 }, (_, x) =>
    x === 3 && y >= 3 && y <= 8 ? 1 : x >= 8 && x <= 10 && y >= 5 && y <= 6 ? 2 : 0));
  const exchange = before.map(row => row.map(ink => ink === 1 ? 2 : ink === 2 ? 1 : ink));
  const next = before.map(row => row.map(() => 4));
  const palette = ['#000000', '#ef4141', '#2765d3'];
  const observed = observeFinalInputReaction(before, [exchange, exchange, next], { palette, settledNext: next });
  assert.deepEqual(observed?.resolutionCompletion, { frameIndex: 0, bounds: [3, 3, 10, 8], effectOnly: true });
  assert.match(observed?.reviewEvidence ?? '', /6 red pixels became blue, and 6 blue pixels became red/);
  assert.equal(observeFinalInputReaction(before, [exchange, exchange, exchange], { palette, settledNext: exchange }), undefined);
  assert.equal(observeFinalInputReaction(before, [exchange, before, next], { palette, settledNext: next }), undefined);
});

test('the final animation can identify a stable recolor across a nonrectangular outline', () => {
  const before = Array.from({ length: 14 }, (_, y) => Array.from({ length: 14 }, (_, x) =>
    (x === 4 && y >= 3 && y <= 7) || (y === 7 && x >= 5 && x <= 7) ? 1 : 0));
  const changed = before.map(row => row.map(ink => ink === 1 ? 2 : ink));
  const next = before.map(row => row.map(() => 4));
  const observed = observeFinalInputReaction(before, [changed, changed, next], { palette: ['#000000', '#ef4141', '#2765d3'] });
  assert.deepEqual(observed?.resolutionCompletion, { frameIndex: 0, bounds: [4, 3, 7, 7], effectOnly: true });
  assert.match(observed?.reviewEvidence ?? '', /red shape at column 5, row 4 became blue across its full outline/);
  const alongEdge = (rows: number[][]) => rows.map(row => [...row.slice(4), ...row.slice(0, 4)]);
  assert.equal(observeFinalInputReaction(alongEdge(before), [alongEdge(changed), alongEdge(changed), next]), undefined);
});

test('a plan change links to a real prior return in the same session', () => {
  const family = 'causal_fixture', ref = 'trial:epoch:1:revision:4:frame:current';
  const decide = (observationRef: string) => readNativeResolution({
    sessionId: 'trial', sequence: 3, level: 1, phase: 'authorised_not_executed', lastDecision: family,
    proposal: { actions: [{ action_ref: 'ACTION4' }], binding: { observation_ref: ref }, steps: [
      { resolutionExplanation: { revision: { observationRef, explanation: 'The target became inactive.' } } },
    ] },
    trace: [{ kind: 'proposal', family }, { kind: 'before_guard', family, index: 0, admitted: true },
      { kind: 'sic_native_plan', id: 'causal', observationRef: ref, authority: 'sicOnly', family, strategy: 'retake_contact', planned: 1 }],
  });
  assert.deepEqual(decide(ref)?.resolutionEvidence?.revision, { level: 1, action: null, observationRef: ref,
    explanation: 'The target became inactive.' });
  assert.equal(decide('other:epoch:1:revision:4:frame:other')?.resolutionEvidence?.revision, undefined);
  assert.equal(decide('trial:epoch:1:revision:5:frame:future')?.resolutionEvidence?.revision, undefined);
});

test('exhausted group tests explain the next approach once and keep the candidates open', () => {
  const family = 'new_approach';
  const ref = 'trial:epoch:2:revision:9:frame:current', older = 'trial:epoch:2:revision:5:frame:previous';
  const refusal = (owner: string, attempts: number, lastAttemptRef: string, group = 'group_tests') => ({
    family: owner, group, refusal: { reason: 'group_tests_exhausted', observation_ref: ref, release_authority: false,
      attempts, candidates: 6, lastAttemptRef },
  });
  const decide = (groupTests: readonly ReturnType<typeof refusal>[], index = 0) => readNativeResolution({
    sessionId: 'trial', sequence: 23, level: 2, phase: 'authorised_not_executed', lastDecision: family,
    proposal: { actions: [{ action_ref: 'ACTION4' }], binding: { observation_ref: ref }, steps: [{}, {}],
      resolutionSelection: { visited: ['group_tests', 'next_approach'], groupTests } },
    trace: [{ kind: 'proposal', family }, { kind: 'before_guard', family, index, admitted: true },
      { kind: 'sic_native_plan', id: 'causal', observationRef: ref, authority: 'sicOnly', family, planned: 2 }],
  })?.resolutionEvidence?.revision;
  const first = refusal('first_try', 4, older), latest = refusal('second_try', 4, ref);
  const irrelevant = refusal('unvisited', 10, ref, 'later_group');
  assert.deepEqual(decide([first, latest, latest, irrelevant]), {
    level: 2, action: null, observationRef: ref,
    explanation: '2 approaches used 8 clicks to test the group response. Those approaches had no further test to offer on this board. SIC moved on to the next available approach.',
    openQuestion: '6 candidates remain possible for the group response.',
    groupTests: { clicks: 8, families: ['first_try', 'second_try'] },
  });
  assert.equal(decide([first, irrelevant]), undefined);
  assert.equal(decide([first, latest], 1), undefined);
});

test('a change of approach names repeated click positions only when the entire sequence has stable board evidence', () => {
  const plan = readNativeResolution({
    sessionId: 'trial', sequence: 4, level: 1, phase: 'authorised_not_executed', lastDecision: 'next',
    proposal: { actions: [{ action_ref: 'ACTION4' }], binding: { observation_ref: 'trial:epoch:1:revision:5:frame:bbbbbbbbbbbbbbbb' },
      steps: [{}], resolutionSelection: { visited: ['group'], groupTests: [
        { family: 'first', group: 'group', refusal: { reason: 'group_tests_exhausted', release_authority: false,
          observation_ref: 'trial:epoch:1:revision:5:frame:bbbbbbbbbbbbbbbb',
          lastAttemptRef: 'trial:epoch:1:revision:3:frame:bbbbbbbbbbbbbbbb', attempts: 2, candidates: 2 } },
        { family: 'second', group: 'group', refusal: { reason: 'group_tests_exhausted', release_authority: false,
          observation_ref: 'trial:epoch:1:revision:5:frame:bbbbbbbbbbbbbbbb',
          lastAttemptRef: 'trial:epoch:1:revision:5:frame:bbbbbbbbbbbbbbbb', attempts: 2, candidates: 2 } },
      ] } },
    trace: [{ kind: 'proposal', family: 'next' }, { kind: 'before_guard', family: 'next', index: 0, admitted: true },
      { kind: 'sic_native_plan', id: 'next', observationRef: 'trial:epoch:1:revision:5:frame:bbbbbbbbbbbbbbbb',
        authority: 'sicOnly', family: 'next', strategy: 'try_different_approach', planned: 1 }],
  });
  const summary = (sameBoard: boolean) => {
    const history = new ResolutionHistory();
    for (const sequence of [1, 2, 3, 4]) {
      history.observe({ sessionId: 'trial', level: 1, sequence, command: 6, completed: false });
      const fingerprint = sameBoard || sequence < 3 ? 'bbbbbbbbbbbbbbbb' : 'cccccccccccccccc';
      history.capture({ ...receipt(sequence, 1, 'measure_scope'), command: 6, clickPosition: [sequence % 2, 1],
        nativeCheck: { family: sequence < 3 ? 'first' : 'second', matched: null, reason: 'measure_scope', boardFingerprint: fingerprint },
        publicResponse: { available: [], unavailable: [], commandsUnchanged: true } }, null);
    }
    history.observe({ sessionId: 'trial', level: 1, sequence: 5, command: 4, completed: false });
    history.capture(receipt(5, 1, 'new_approach'), plan);
    return history.within('trial')[0]!.timeline[4]!.revision?.explanation ?? '';
  };
  assert.match(summary(true), /2 clicks repeated positions already tested on this board/);
  assert.doesNotMatch(summary(false), /repeated positions/);
});

test('evidence links use the executed level and action after a transition and a reset', () => {
  const history = new ResolutionHistory(), sessionId = 'trial', family = 'causal_fixture';
  const won = 'trial:epoch:2:revision:2:frame:new-board';
  const reset = 'trial:epoch:2:revision:3:frame:restored';
  const resumed = 'trial:epoch:2:revision:4:frame:resumed';
  history.observe({ sessionId, level: 1, sequence: 1, command: 4, completed: true });
  history.observe({ sessionId, level: 2, sequence: 2, command: 4, completed: false });
  for (const [sequence, level, ref, toLevel] of [[1, 1, won, 2], [2, 2, resumed, 2]] as const) {
    const native = readNativeResolution({ sessionId, sequence, level: toLevel, phase: null, lastDecision: family,
      proposal: null, trace: [{ kind: 'actual_outcome', action: sequence, family, matched: true, observation_ref: ref }] });
    history.capture({ ...receipt(sequence, level, 'effect_observed', true), toLevel, nativeCheck: native?.outcome ?? undefined }, null);
  }
  const plan = readNativeResolution({ sessionId, sequence: 2, level: 2, phase: 'authorised_not_executed', lastDecision: family,
    trace: [{ kind: 'proposal', family }, { kind: 'before_guard', family, index: 0, admitted: true }],
    proposal: { actions: [{ action_ref: 'ACTION4' }], binding: { observation_ref: resumed }, steps: [{ resolutionExplanation: {
      why: 'The earlier test opened access.',
      evidence: [resumed, reset, won, 'trial:epoch:2:revision:5:frame:future', 'another:epoch:2:revision:2:frame:unrelated'],
      primaryEvidence: won,
      experiment: { id: 'reuse-placement', phase: 'preparation',
        transferred: [{ kind: 'weighted_access', evidence: won }] },
      revision: { observationRef: resumed, explanation: 'The restored route reached the marker.' },
    } }] },
  });
  history.observe({ sessionId, level: 2, sequence: 3, command: 4, completed: false });
  history.capture(receipt(3, 2, 'effect_observed', true), plan);
  const next = history.within(sessionId)[1]?.timeline[1];
  assert.deepEqual(next?.evidence, [{ level: 1, action: 1, primary: true, observationRef: won }, { level: 2, action: 2, observationRef: resumed }, { level: 2, action: null, observationRef: reset }]);
  assert.deepEqual(next?.revision, { level: 2, action: 2, explanation: 'The restored route reached the marker.', observationRef: resumed });
  assert.deepEqual(next?.experiment?.transferred, [{ kind: 'weighted_access', evidence: won, source: { level: 1, action: 1 } }]);
});
