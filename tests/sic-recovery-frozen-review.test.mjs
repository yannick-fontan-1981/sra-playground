import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { recomposeRecoveryDecision, verifyRecoveryRecord } from '../scripts/verify-sic-recovery-frozen-review.mjs';
import { describeRecoveryReturn } from '../src/sic/recovery-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const reference = JSON.parse(gunzipSync(readFileSync(new URL('./fixtures/sic-recovery-public-returns.json.gz', import.meta.url))));

// Contract fixtures use the authentic C pixels, with the new independent
// channels explicitly synthesized here. They are not native D receipts.
function contractFixture(original) {
  const row = structuredClone(original), choice = recomposeRecoveryDecision(row);
  row.choice = choice; row.knownEvidence = [...new Set([choice.capturedAt.observationRef, ...choice.evidence])];
  row.targetAction = row.sequence - 1; row.targetBoard = structuredClone(row.entry.frame);
  const result = describeRecoveryReturn(row.operation, row.level, row.before.frame, row.after, row.targetBoard);
  row.resultClause = result.clause; row.resultFacts = result.facts;
  const entry = { game: row.game, level: row.level, sequence: row.targetAction, before: row.entry };
  return { row, entry };
}

test('all five authentic recovery causes recompose, but original C cannot acquire invented later channels', () => {
  assert.equal(reference.examples.length, 5);
  for (const original of reference.examples) {
    const choice = recomposeRecoveryDecision(original);
    assert.deepEqual(choice.facts, original.choice.facts);
    assert.match(resolutionSentence(choice.clause, original.before.palette, choice), /SIC resets level \d+ to restore the initial arrangement because it cannot undo the last command/);
    assert.equal(original.choice.expected, undefined);
    const { row, entry } = contractFixture(original);
    assert.equal(verifyRecoveryRecord(row, original, entry).verified.immediateReturn, true);
    delete row.choice.expected;
    assert.throws(() => verifyRecoveryRecord(row, original, entry), /pre-operation facts compose/);
  }
});

test('a recovery proof cannot borrow a missing prior observation, another operation position or a later target', () => {
  const original = reference.examples.at(-1);
  const absent = contractFixture(original); absent.row.knownEvidence = [];
  assert.throws(() => verifyRecoveryRecord(absent.row, original, absent.entry), /evidence must exist before/);
  const moved = contractFixture(original); moved.row.sequence++;
  assert.throws(() => verifyRecoveryRecord(moved.row, original, moved.entry), /Exact native recovery position/);
  const later = contractFixture(original); later.row.targetAction = later.entry.sequence = original.sequence + 1;
  assert.throws(() => verifyRecoveryRecord(later.row, original, later.entry));
});

test('an altered reset return cannot keep a positive restoration certificate', () => {
  const original = reference.examples[0], fixture = contractFixture(original);
  fixture.row.after.frame[0][0] = (fixture.row.after.frame[0][0] + 1) % 16;
  assert.throws(() => verifyRecoveryRecord(fixture.row, original, fixture.entry), /immediate public return matches/);
  const target = contractFixture(original); target.row.targetBoard[0][0] = (target.row.targetBoard[0][0] + 1) % 16;
  assert.throws(() => verifyRecoveryRecord(target.row, original, target.entry), /reset target was retained/);
});

test('changing the actual fatal command or available retry budget changes the source justification', () => {
  const original = reference.examples.find(row => row.choice.criterion === 'recovery.reset.official_loss');
  const changed = structuredClone(original); changed.choice.facts.cause.command = 'ACTION1';
  const choice = recomposeRecoveryDecision(changed);
  assert.match(resolutionSentence(choice.clause, changed.before.palette, choice), /after Up/);
  assert.notEqual(resolutionSentence(choice.clause, changed.before.palette, choice), original.audit.why);
  changed.choice.facts.cause.remainingMs = 0;
  assert.throws(() => recomposeRecoveryDecision(changed), /must still authorize/);
});
