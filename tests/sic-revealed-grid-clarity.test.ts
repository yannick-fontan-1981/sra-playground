import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { revealedGridChoiceRationale, type RevealedGridChoiceFacts, type GridObstacleGate } from '../src/sic/choice-revealed-grid-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
const ref = 'grid-clarity:epoch:6:revision:163:frame:abcdef63';
const earlier = 'grid-clarity:epoch:6:revision:162:frame:abcdef62';
const evidence = [ref, earlier];
function base(): RevealedGridChoiceFacts {
  return { branch: 'weighted_route', command: 'ACTION1', kind: 'move', from: [1, 5], target: [1, 4], entry: [1, 4],
    destination: [8, 1], exit: [8, 1], uncertain: false, charges: 1, unknown: 1, blocked: false, predictedDanger: false,
    currentSafe: true, waits: 0, riskCells: 3, patrolCells: 0, failedEntrances: 0,
    targetKnown: true, entryKnown: true, stepIndex: 0,
    remainingRoute: [{ target: [1, 4], known: true, cost: 1 }, { target: [2, 4], known: false, cost: 4 }], remainingUnknown: 1,
    readingRef: ref, patrols: [], reserveSites: [[55, 1]], markerDirection: null, holdingWall: null, obstacles: [[5, 3]], nextHazards: [[6, 3]],
    destinationClosed: false, pulseContext: null, remainingHold: null };
}
function render(f: RevealedGridChoiceFacts) {
  const raw = revealedGridChoiceRationale(f, evidence); assert.ok(raw);
  const choice = captureChoiceRationale(raw, { observationRef: ref, sequence: 162, level: 6, stepIndex: f.stepIndex });
  assert.ok(choice?.expected, 'both fields pass the unchanged grammar and evidence boundary');
  return { raw: choice, why: renderSentence(choice.clause), check: renderSentence(choice.expected) };
}

test('A163 leads with the next measured exit and does not recycle the previous unknown entry', () => {
  const f: RevealedGridChoiceFacts = { ...base(), branch: 'continue_guarded_route', command: 'ACTION4', stepIndex: 1,
    from: [13, 1], target: [14, 1], entry: [14, 1], destination: [14, 1], exit: [14, 1], unknown: 1,
    path: [{ target: [13, 1], cost: 2 }, { target: [14, 1], cost: 3 }],
    remainingRoute: [{ target: [14, 1], known: true, cost: 3 }], remainingUnknown: 0 };
  const { raw, why, check } = render(f);
  assert.match(why, /^The marked exit at row 2, column 15 is the next tile of the measured route\./);
  assert.match(why, /Right can reach the marked exit.*from row 2, column 14/);
  assert.doesNotMatch(why, /unverified|unconfirmed|missing knowledge/);
  assert.match(check, /controlled piece occupies the marked exit at row 2, column 15/);
  assert.match(check, /game completes this level/);
  assert.equal(raw.facts.unknown, 1); assert.equal(raw.facts.remainingUnknown, 0); assert.equal(raw.facts.exitNext, true);
});

test('a single remaining leg to a passage checks that passage, not nonexistent later cells or level completion', () => {
  const f: RevealedGridChoiceFacts = { ...base(), branch: 'weighted_safe_route', command: 'ACTION4',
    from: [3, 7], target: [4, 7], entry: [4, 7], destination: [4, 7], exit: [14, 1], unknown: 0,
    remainingRoute: [{ target: [4, 7], known: true, cost: 1 }], remainingUnknown: 0 };
  const { check } = render(f);
  assert.match(check, /controlled piece reaches the cell at row 8, column 5/);
  assert.match(check, /marked passage at row 8, column 5 remains open/);
  assert.doesNotMatch(check, /following cells|completes|exit/);
  const longer = render({ ...f, destination: [5, 7],
    remainingRoute: [{ target: [4, 7], known: true, cost: 1 }, { target: [5, 7], known: true, cost: 2 }] });
  assert.match(longer.check, /following cells of the route remain open/);
  assert.doesNotMatch(longer.check, /marked passage.*remains open/);
});

test('known immediate entry remains distinct from uncertainty farther along the route', () => {
  const { why, check } = render(base());
  assert.match(why, /cell at row 5, column 2 is a measured opening/);
  assert.match(why, /remaining route contains 1 unverified cell/);
  assert.match(why, /Up brings the controlled piece toward the marked exit/);
  assert.match(check, /following cells of the route remain open/);
  assert.match(check, /piece reaches the cell at row 5, column 2/);
  assert.doesNotMatch(check, /game completes/);
});

test('a pulse names the unknown entrance and reserve without promising a reveal size or one-unit cost', () => {
  const { raw, why, check } = render({ ...base(), branch: 'scan_before_unknown_step', command: 'ACTION5', kind: 'pulse',
    charges: 2, uncertain: true, targetKnown: false, entryKnown: false,
    remainingRoute: [{ target: [1, 4], known: false }], remainingUnknown: 1 });
  assert.match(why, /entry of the cell at row 5, column 2 remains unconfirmed/);
  assert.match(why, /reserve of the pulses at pixel \(56, 2\) has 2 pulses/);
  assert.match(why, /Space can reveal/);
  assert.match(check, /Check whether Space reveals/);
  assert.match(check, /Count the remaining pulses/);
  assert.doesNotMatch(why + check, /25|left 1|will|completed/);
  assert.equal(raw.facts.kind, 'pulse');
});

test('a closed passage changes the reason and check from a map scan to an opening experiment', () => {
  const { why, check } = render({ ...base(), branch: 'pulse_closed_passage', command: 'ACTION5', kind: 'pulse', blocked: true, uncertain: true });
  assert.match(why, /closed passage at row 5, column 2 blocks the next crossing/);
  assert.match(why, /Space can open the closed passage/);
  assert.match(check, /Check whether Space opens the passage/);
  assert.doesNotMatch(check, /reveals/);
});

test('a wait into a measured wall preserves the reserve, while an exhausted Space wait stays separate', () => {
  const waiting: RevealedGridChoiceFacts = { ...base(), branch: 'preserve_pulse_reserve', kind: 'wait', uncertain: true,
    holdingWall: [1, 4], target: [2, 5], entry: [2, 5], predictedDanger: true,
    hold: { period: 4, count: 4, proof: earlier }, remainingHold: 3 };
  const { why, check } = render(waiting);
  assert.match(why, /direction of Up points toward the known wall at row 5, column 2/);
  assert.match(why, /Up should preserve/);
  assert.match(why, /retained timing uses 4 turns between the movements of the obstacle/);
  assert.match(why, /planned pause requires 3 remaining commands/);
  assert.match(check, /piece remains at row 6, column 2/);
  assert.match(check, /reserve.*has 1 pulse/);
  const exhausted = render({ ...waiting, branch: 'wait_exhausted_reserve', command: 'ACTION5', charges: 0, holdingWall: null, hold: undefined, remainingHold: null });
  assert.match(exhausted.why, /Space tests the next position/);
  assert.match(exhausted.why, /has 0 pulses/);
  assert.doesNotMatch(exhausted.why, /wall|should preserve/);
});

test('an unknown marker landing keeps both staying and redirection open; a measured landing is specific', () => {
  const marker: RevealedGridChoiceFacts = { ...base(), uncertain: true, marker: [1, 4], markerDirection: [1, 0] };
  const unknown = render(marker);
  assert.match(unknown.why, /mark at row 5, column 2 points in the rightward direction/);
  assert.match(unknown.why, /Up tests the landing/);
  assert.match(unknown.check, /piece remains at row 5, column 2 or the controlled piece continues/);
  assert.match(unknown.check, /piece continues in the indicated direction/);
  const known = render({ ...marker, uncertain: false, knownLanding: [3, 4], target: [3, 4] });
  assert.match(known.why, /delivered the controlled piece to row 5, column 4/);
  assert.match(known.check, /observed landing at row 5, column 4/);
  assert.doesNotMatch(known.check, /remains at row 5, column 2/);
});

test('a continued detour attributes observed occupancy to its initial move, not a new forecast or current safety', () => {
  const { why, check } = render({ ...base(), branch: 'continue_guarded_route', stepIndex: 1,
    from: [10, 4], target: [10, 3], entry: [10, 3], destination: [14, 1], exit: [14, 1],
    currentSafe: false, obstacles: [[11, 3]], nextHazards: [[11, 4]],
    avoided: { target: [11, 3], blocked: false, threatened: true },
    avoidedGate: { mode: 'timed', capturedRef: ref, checked: [[11, 3]], occupied: [[11, 3]], patrol: [], projected: [],
      approaching: false, neighborRequired: true, motions: [] } });
  assert.match(why, /observed obstacle occupied the unselected crossing at row 4, column 12/);
  assert.match(why, /initial move of the selected route avoided the unselected cell at row 4, column 12/);
  assert.doesNotMatch(why, /next crossing at row 4, column 12|earlier landing|route avoids/);
  assert.match(why, /cell at row 4, column 11 is a measured opening/);
  assert.match(check, /piece reaches the cell at row 4, column 11/);
  assert.doesNotMatch(why, /projected obstacle|current position.*safe/);
});

test('an unverified approach to a closed destination explains retaining an available pulse', () => {
  const { why } = render({ ...base(), branch: 'weighted_safe_route', uncertain: true, targetKnown: false, entryKnown: false,
    destination: [4, 7], charges: 3, destinationClosed: true,
    pulseContext: { crossed: 0, nearbyScans: 0, unknownNextFive: 5, atRecordedRisk: false, currentThreatened: false } });
  assert.match(why, /Up tests the entry/);
  assert.match(why, /has 3 pulses/);
  assert.match(why, /This move preserves the reserve.*to test the closed passage at row 8, column 5/);
});

test('an initial detour names the rejected crossing separately from its next selected cell', () => {
  const { why, check } = render({ ...base(), command: 'ACTION3', kind: 'move', stepIndex: 0,
    from: [13, 7], target: [12, 7], entry: [12, 7], destination: [14, 1], exit: [14, 1],
    uncertain: false, targetKnown: true, entryKnown: true, obstacles: [], patrols: [[13, 6]], nextHazards: [],
    avoided: { target: [13, 6], blocked: false, threatened: true },
    avoidedGate: { mode: 'timed', capturedRef: ref, checked: [[13, 6]], occupied: [], patrol: [[13, 6]],
      projected: [], approaching: false, neighborRequired: true, motions: [] },
    remainingRoute: [{ target: [12, 7], known: true }], remainingUnknown: 0 });
  assert.match(why, /observed patrol occupies the unselected crossing at row 7, column 14/);
  assert.doesNotMatch(why, /next crossing at row 7, column 14|earlier landing|patrol occupied/);
  assert.match(why, /initial move of the selected route avoids the unselected cell at row 7, column 14/);
  assert.match(why, /cell at row 8, column 13 is a measured opening/);
  assert.match(check, /piece reaches the cell at row 8, column 13/);
});

test('missing source support cannot turn an unknown cell into a measured opening or a zero reserve into a pulse', () => {
  assert.equal(revealedGridChoiceRationale({ ...base(), targetKnown: false }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...base(), kind: 'pulse', command: 'ACTION5', charges: 0 }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...base(), remainingUnknown: 2 }, evidence), undefined);
  const f = base(); const { raw, why } = render(f);
  (f.from as number[])[0] = 8;
  assert.deepEqual(raw.facts.from, [1, 5]); assert.equal(renderSentence(raw.clause), why);
});

test('same obstacle position produces approaching or departed reasoning only from the retained earlier movement', () => {
  const gate: GridObstacleGate = { mode: 'classic', capturedRef: ref, checked: [[4, 2]], occupied: [], patrol: [], projected: [],
    approaching: true, neighborRequired: true, motions: [{ from: [4, 4], at: [4, 3], beforeRef: earlier, afterRef: ref }] };
  const f: RevealedGridChoiceFacts = { ...base(), kind: 'wait', branch: 'wait_approaching_obstacle', command: 'ACTION5',
    from: [3, 2], target: [4, 2], entry: [4, 2], charges: 0, obstacles: [[4, 3]], nextHazards: [], obstacleGate: gate };
  const approaching = render(f);
  assert.match(approaching.why, /tracked obstacle moved from row 5, column 5 to row 4, column 5/);
  assert.match(approaching.why, /retained motion projects the obstacle onto the next crossing at row 3, column 5/);
  const departed = render({ ...f, kind: 'move', command: 'ACTION4', branch: 'weighted_route', waits: 3,
    obstacleGate: { ...gate, approaching: false, motions: [{ ...gate.motions[0]!, from: [4, 2] }] } });
  assert.match(departed.why, /tracked obstacle moved from row 3, column 5 to row 4, column 5/);
  assert.match(departed.why, /retained motion does not project the obstacle onto the next crossing/);
  assert.match(departed.why, /No observed obstacle occupies the next crossing/);
  assert.ok(departed.raw.evidence.includes(earlier));
  assert.equal(revealedGridChoiceRationale({ ...f, obstacleGate: { ...gate, approaching: false } }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...f, obstacleGate: { ...gate,
    motions: [{ ...gate.motions[0]!, beforeRef: 'uncaptured-motion' }] } }, evidence), undefined);
});

test('current obstacle, current patrol and forecast occupancy remain different reasons even under the same branch', () => {
  const gate: GridObstacleGate = { mode: 'timed', capturedRef: ref, checked: [[5, 6]], occupied: [[5, 6]], patrol: [], projected: [],
    approaching: false, neighborRequired: true, motions: [] };
  const f: RevealedGridChoiceFacts = { ...base(), kind: 'wait', command: 'ACTION5', branch: 'wait_predicted_hazard',
    from: [5, 7], target: [5, 6], entry: [5, 6], obstacles: [[5, 6]], nextHazards: [], obstacleGate: gate };
  const occupied = render(f);
  assert.match(occupied.why, /observed obstacle occupies the next crossing at row 7, column 6/);
  assert.doesNotMatch(occupied.why, /projected obstacle threatens/);
  const patrol = render({ ...f, obstacles: [], patrols: [[5, 6]], obstacleGate: { ...gate, occupied: [], patrol: [[5, 6]] } });
  assert.match(patrol.why, /observed patrol occupies the next crossing/);
  assert.doesNotMatch(patrol.why, /projected obstacle threatens/);
  const projected = render({ ...f, obstacles: [], nextHazards: [[5, 6]],
    obstacleGate: { ...gate, occupied: [], projected: [[5, 6]] } });
  assert.match(projected.why, /projected obstacle threatens the next crossing/);
  assert.doesNotMatch(projected.why, /observed obstacle occupies/);
  assert.equal(revealedGridChoiceRationale({ ...f, obstacleGate: { ...gate, occupied: [], projected: [[5, 6]] } }, evidence), undefined);
});

test('an immediate refused entry changes the next route only with its actual return, origin and model exclusion', () => {
  const rejected = { from: [5, 1] as const, target: [4, 1] as const, command: 'ACTION3',
    beforeRef: earlier, afterRef: ref, mapValue: 'wall' as const };
  const f: RevealedGridChoiceFacts = { ...base(), from: [5, 1], target: [5, 2], entry: [5, 2], entryRejection: rejected };
  const { why, raw } = render(f);
  assert.match(why, /controlled piece did not enter the cell at row 2, column 5 with Left/);
  assert.match(why, /recorded map excludes the entry at row 2, column 5 from the selected route/);
  assert.doesNotMatch(why, /permanent|impassable|is a wall/);
  assert.ok(raw.evidence.includes(earlier));
  for (const entryRejection of [{ ...rejected, afterRef: earlier }, { ...rejected, beforeRef: 'not-captured' },
    { ...rejected, from: [3, 1] as const }, { ...rejected, target: f.entry }]) {
    assert.equal(revealedGridChoiceRationale({ ...f, entryRejection }, evidence), undefined);
  }
  assert.equal(revealedGridChoiceRationale({ ...f, stepIndex: 1 }, evidence), undefined);
});

test('a map pulse prepares the next retained entry, not its current-position sentinel', () => {
  const { why, raw } = render({ ...base(), branch: 'reveal_unmapped_route', kind: 'pulse', command: 'ACTION5',
    from: [8, 7], target: [8, 7], entry: [8, 7], charges: 2, uncertain: true,
    remainingRoute: [{ target: [9, 7], known: false }, { target: [9, 6], known: true }], remainingUnknown: 1,
    pulseContext: { crossed: 1, nearbyScans: 0, unknownNextFive: 1, atRecordedRisk: false, currentThreatened: false } });
  assert.match(why, /next cells of the route include 1 unverified cell/);
  assert.match(why, /nearby layout of the piece at row 8, column 9/);
  assert.match(why, /to prepare the entry of the cell at row 8, column 10/);
  assert.doesNotMatch(why, /prepare the entry of the cell at row 8, column 9/);
  assert.deepEqual(raw.facts.target, [8, 7], 'the narrative never rewrites the chosen pulse target');
});

test('a Space wait with a positive reserve must not claim pulse preservation', () => {
  const { why, check } = render({ ...base(), kind: 'wait', branch: 'wait_approaching_obstacle', command: 'ACTION5', charges: 2 });
  assert.match(why, /reserve.*has 2 pulses/);
  assert.match(check, /Count the remaining pulses/);
  assert.doesNotMatch(why, /preserve/);
});

test('a later held command does not reassert the initial obstacle position as current', () => {
  const { why } = render({ ...base(), kind: 'wait', branch: 'hold_observed_period', stepIndex: 1,
    holdingWall: [1, 4], hold: { period: 3, count: 3, proof: earlier }, remainingHold: 2 });
  assert.match(why, /retained timing uses 3 turns between the movements of the obstacle/);
  assert.match(why, /planned pause requires 2 remaining commands/);
  assert.doesNotMatch(why, /threatens|occupies the next crossing|has the period/);
});

test('a newly open passage explains a change of crossing after waiting without inventing a rejected step', () => {
  const f: RevealedGridChoiceFacts = { ...base(), branch: 'timed_route', waits: 1, obstacles: [[2, 5]],
    waitOpening: { from: [1, 5], crossing: [2, 5], opened: [1, 4], command: 'ACTION5',
      beforeRef: earlier, afterRef: ref } };
  const { why, check } = render(f);
  assert.match(why, /earlier crossing at row 6, column 3 remains occupied, but the passage at row 5, column 2 opened after Space/);
  assert.match(why, /route with the lowest cost begins with Up/);
  assert.doesNotMatch(why, /excluded|avoided|cheaper|rejected/);
  const { waitOpening, ...without } = f;
  assert.equal(check, render(without).check);
  assert.doesNotMatch(render(without).why, /opened after Space/);
  assert.equal(revealedGridChoiceRationale(f, [ref]), undefined);
  assert.equal(revealedGridChoiceRationale({ ...f, stepIndex: 1 }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...f, obstacles: [] }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...f, blocked: true }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...f, waitOpening: { ...waitOpening!, crossing: f.target } }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...f, waitOpening: { ...waitOpening!, afterRef: earlier } }, evidence), undefined);
});
