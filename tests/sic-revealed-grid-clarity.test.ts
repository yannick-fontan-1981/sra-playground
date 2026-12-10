import assert from 'node:assert/strict';
import test from 'node:test';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { revealedGridChoiceRationale, type RevealedGridChoiceFacts } from '../src/sic/choice-revealed-grid-rationale.ts';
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
    reserveSites: [[55, 1]], markerDirection: null, holdingWall: null, obstacles: [[5, 3]], nextHazards: [[6, 3]],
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

test('known immediate entry remains distinct from uncertainty farther along the route', () => {
  const { why, check } = render(base());
  assert.match(why, /cell at row 5, column 2 is a measured opening/);
  assert.match(why, /remaining route contains 1 unverified cell/);
  assert.match(why, /This move reduces the distance of the marked exit/);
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
  assert.match(why, /closed passage at row 5, column 2 blocks the approach/);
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
  assert.match(why, /period of 4 turns/);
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
  assert.match(unknown.check, /piece remains at row 5, column 2/);
  assert.match(unknown.check, /piece continues in the indicated direction/);
  const known = render({ ...marker, uncertain: false, knownLanding: [3, 4], target: [3, 4] });
  assert.match(known.why, /delivered the controlled piece to row 5, column 4/);
  assert.match(known.check, /observed landing at row 5, column 4/);
  assert.doesNotMatch(known.check, /remains at row 5, column 2/);
});

test('a continued detour attributes the avoided threat to its initial move and keeps the current landing concrete', () => {
  const { why, check } = render({ ...base(), branch: 'continue_guarded_route', stepIndex: 1,
    from: [10, 4], target: [10, 3], entry: [10, 3], destination: [14, 1], exit: [14, 1],
    currentSafe: false, avoided: { target: [11, 3], blocked: false, threatened: true } });
  assert.match(why, /projected obstacle threatened the earlier landing at row 4, column 12/);
  assert.match(why, /initial move of the selected route avoids the projected hazard/);
  assert.match(why, /cell at row 4, column 11 is a measured opening/);
  assert.match(check, /piece reaches the cell at row 4, column 11/);
  assert.doesNotMatch(why, /current position.*safe/);
});

test('an unverified approach to a closed destination explains retaining an available pulse', () => {
  const { why } = render({ ...base(), branch: 'weighted_safe_route', uncertain: true, targetKnown: false, entryKnown: false,
    destination: [4, 7], charges: 3, destinationClosed: true,
    pulseContext: { crossed: 0, nearbyScans: 0, unknownNextFive: 5, atRecordedRisk: false, currentThreatened: false } });
  assert.match(why, /Up tests the entry/);
  assert.match(why, /has 3 pulses/);
  assert.match(why, /This move preserves the reserve.*to test the closed passage at row 8, column 5/);
});

test('missing source support cannot turn an unknown cell into a measured opening or a zero reserve into a pulse', () => {
  assert.equal(revealedGridChoiceRationale({ ...base(), targetKnown: false }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...base(), kind: 'pulse', command: 'ACTION5', charges: 0 }, evidence), undefined);
  assert.equal(revealedGridChoiceRationale({ ...base(), remainingUnknown: 2 }, evidence), undefined);
  const f = base(); const { raw, why } = render(f);
  (f.from as number[])[0] = 8;
  assert.deepEqual(raw.facts.from, [1, 5]); assert.equal(renderSentence(raw.clause), why);
});
