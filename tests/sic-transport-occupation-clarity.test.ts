import assert from 'node:assert/strict';
import test from 'node:test';
import { transportContactChoice } from '../src/sic/choice-access-rationales.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { measuredFinding } from '../src/sic/measured-finding.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { explainTransportOccupation } from '../src/sic/transport-occupation-clarity.ts';

function make(walk = false, shift = 0, deposit = false, learnedAccess = false) {
  const p = (x, y) => [x + shift, y + shift];
  const stance = p(1, 2), from = p(2, 2), to = p(3, 2);
  const fixed = p(3, 1), futureSite = deposit ? to : p(4, 1);
  const marks = [fixed, futureSite];
  const before = [walk ? p(1, 3) : stance, [from, fixed]];
  const predicted = [walk ? stance : from, walk ? [from, fixed] : [fixed, to]];
  const beforeRef = 'review:epoch:2:revision:8:frame:abcd', afterRef = 'review:epoch:2:revision:9:frame:efab';
  const family = learnedAccess ? 'sic_learn_transport_access' : 'sic_transport_contact';
  const base = transportContactChoice({ push: !walk, occupied: 1, projected: deposit ? 2 : 1, targets: 2,
    nextPush: true, movesToPush: Number(walk), shortest: learnedAccess ? null : deposit ? 1 : 5, onlyStart: false,
    learned: true, vacates: false, stance, from, to, futureSite }, [beforeRef]);
  const projected = explainTransportOccupation(base, { before, predicted, push: !walk }, marks, learnedAccess);
  const choice = captureChoiceRationale(projected, { observationRef: beforeRef, sequence: 7, level: 2, stepIndex: 0 });
  assert.ok(choice?.expected);
  const plan = { family, resolutionEvidence: { choice } };
  const facts = structuredClone({ schema: 'sic.transport-occupation.return.v1', family, beforeRef, afterRef,
    before, after: predicted, marks });
  const receipt = { sequence: 8, command: walk ? 1 : 4, sessionId: 'review', fromLevel: 2, toLevel: 2,
    nativeCheck: { observationRef: afterRef, boardFingerprint: 'efab', family, matched: true,
      reason: 'observed_joint_occupation', observationFacts: facts } };
  return { plan, receipt, facts, why: renderSentence(choice.clause), check: renderSentence(choice.expected),
    observed: () => measuredFinding(receipt, plan, false) };
}

test('Last approach reaches the stance, preserving all blocks without claiming a push', () => {
  const a = make(true);
  assert.match(a.why, /reach the square at row 3, column 2 directly to the left of the block at row 3, column 3 to push this block to row 3, column 4/);
  assert.match(a.why, /requires 1 move\./);
  assert.match(a.check, /reaches row 3, column 2 and the blocks stay in place/);
  assert.match(renderSentence(a.observed()), /blocks stayed in place.*behind the block at row 3, column 3/);
});

test('Push, projected destination and occupied marks remain distinct across translations', () => {
  for (const d of [0, 3, 8]) {
    const a = make(false, d);
    assert.ok(a.why.includes('destination of this block is the mark at row ' + (d + 2) + ', column ' + (d + 5)));
    assert.match(a.check, /the other block stays in place/);
    const result = renderSentence(a.observed());
    assert.ok(result.includes('The block moved from row ' + (d + 3) + ', column ' + (d + 3) + ' to row ' + (d + 3) + ', column ' + (d + 4)));
    assert.ok(result.includes('The controlled piece reached row ' + (d + 3) + ', column ' + (d + 3)));
    assert.match(result, /1 of 2 marks remained occupied/);
    assert.ok(!result.includes('column ' + (d + 5)));
  }
});

test('Deposit requires both measured blocks, not just the count or agreement', () => {
  const a = make(false, 2, true);
  assert.match(renderSentence(a.observed()), /onto the mark at row 5, column 6.*both marks are occupied/);
  for (const change of [
    x => x.facts.after[1][0][0]++, x => x.facts.after[0][1]++, x => x.facts.before[1].reverse(),
    x => x.facts.after[1].pop(), x => x.facts.marks.pop(), x => x.facts.marks[0] = x.facts.marks[1],
    x => x.facts.afterRef = x.facts.beforeRef, x => delete x.facts.beforeRef, x => x.receipt.command = 3,
    x => x.receipt.nativeCheck.matched = false, x => x.receipt.nativeCheck.reason = 'official_boundary',
    x => x.receipt.nativeCheck.family = 'sic_learn_transport_access', x => x.receipt.toLevel++,
    x => x.plan.resolutionEvidence.choice.facts.to[0]++, x => x.plan.resolutionEvidence.choice.facts.projected++,
  ]) {
    const b = make(false, 2, true);
    change(b);
    assert.equal(b.observed(), undefined);
  }
  assert.equal(measuredFinding(a.receipt, a.plan, true), undefined);
});

test('Learned access tests both positions without inferring a shortest route from induced geometry', () => {
  const a = make(true, 3, false, true);
  assert.doesNotMatch(a.why, /shortest/);
  assert.match(a.why, /directly to the left of the block at row 6, column 6/);
  assert.match(a.check, /reaches row 6, column 5 and the blocks stay in place/);
  assert.match(renderSentence(a.observed()), /behind the block at row 6, column 6/);
  delete a.plan.resolutionEvidence.choice.facts.learnedAccess;
  assert.equal(a.observed(), undefined);
  const b = make(false, 3, true, true);
  assert.match(b.check, /moves onto the mark at row 6, column 7/);
  assert.match(b.why, /Both marks should be occupied after this push\./);
  assert.match(renderSentence(b.observed()), /both marks are occupied/);
  assert.equal(measuredFinding(b.receipt, b.plan, true), undefined);
});

test('A step to the pushing side keeps the already occupied mark visible', () => {
  for (const d of [1, 5]) {
    const result = renderSentence(make(true,d).observed());
    assert.ok(result.includes('mark at row ' + (d + 2) + ', column ' + (d + 4) + ' remained occupied'));
    assert.match(result,/behind the block/);
  }
});
