/** Retain public operations without renumbering commands around a Reset/Undo.
 * This is proof instrumentation only; it does not choose or execute recovery.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { describeRecoveryReturn } from '../src/sic/recovery-return.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const canonical = value => value === null || typeof value !== 'object' ? value : Array.isArray(value)
  ? value.map(canonical) : Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
const digest = value => createHash('sha256').update(JSON.stringify(canonical(value ?? null))).digest('hex');
// Compare hashes so a malformed board cannot make an assertion build a huge
// textual pixel diff. The complete before/after values remain in the artifact.
const same = (a, b, label) => assert.equal(digest(a), digest(b), label);
const counts = value => ({ reset: value?.reset ?? 0, undo: value?.undo ?? 0 });
const total = value => value.reset + value.undo;

export class Lot1OperationLedger {
  constructor(code, sourceSha) {
    this.code = code; this.sourceSha = sourceSha; this.actions = 0;
    this.operations = []; this.recoveries = []; this.stops = [];
    this.eventHash = createHash('sha256'); this.actionHash = createHash('sha256');
    this.lastReturn = null;
  }
  accept(row, location) {
    if (!['executed', 'recovery', 'stop'].includes(row.kind)) return;
    assert.equal(row.game ?? row.code, this.code); assert.equal(row.sourceSha, this.sourceSha);
    if (row.kind === 'stop') {
      assert.equal(row.sequence, this.actions, 'A stop keeps the last command number');
      this.eventHash.update(JSON.stringify(['stop', row.level, row.sequence, row.reason]));
      this.stops.push({ sequence: row.sequence, level: row.level, reason: row.reason, location });
      return;
    }
    if (this.lastReturn) same(row.before, this.lastReturn, 'The next public operation starts from the last actual return');
    const after = row.after;
    assert.ok(after?.frame && Array.isArray(after.frames), 'Every public operation retains its actual return');
    if (row.kind === 'executed') {
      assert.equal(row.sequence, this.actions + 1, 'Commands retain consecutive public numbers');
      const publicReturn = [row.command, after.frame, after.frames, after.level, after.levelsCompleted, after.state];
      this.actionHash.update(JSON.stringify(publicReturn));
      this.eventHash.update(JSON.stringify(['action', ...publicReturn]));
      this.actions++;
      this.operations.push({ kind: 'action', sequence: row.sequence, level: row.level,
        operationIndex: this.operations.length + 1, location });
    } else {
      assert.ok(['reset', 'undo'].includes(row.operation), 'Only the recorded recovery operation is accepted');
      assert.equal(row.sequence, this.actions, 'A recovery does not consume a command number');
      const occurrence = this.recoveries.filter(item => item.sequence === row.sequence).length + 1;
      const entry = { kind: 'recovery', operation: row.operation, sequence: row.sequence, level: row.level,
        occurrence, operationIndex: this.operations.length + 1, location };
      this.operations.push(entry); this.recoveries.push({ ...entry, row });
      this.eventHash.update(JSON.stringify([row.operation, after.frame, after.frames, after.level, after.levelsCompleted, after.state]));
    }
    this.lastReturn = row.after;
  }
  verify(result, baseline) {
    const recoveries = counts();
    for (const entry of this.recoveries) recoveries[entry.operation]++;
    assert.equal(this.actions, result.actions, 'Every actual command is retained');
    same(recoveries, counts(result.recoveries), 'Every actual reset/undo is retained');
    assert.equal(this.operations.length, result.rationaleAudit.operations, 'The audit denominator includes recovery');
    assert.equal(this.recoveries.length, result.rationaleAudit.recoveryEvents, 'Recovery audit denominator');
    const trace = this.actionHash.copy().digest('hex'), eventTrace = this.eventHash.copy().digest('hex');
    assert.equal(trace, result.trace, 'Raw public commands reproduce the native trace');
    assert.equal(eventTrace, result.eventTrace, 'Raw actions, recoveries and stops reproduce the native event trace');
    const expectedRecoveries = counts(baseline.recoveries);
    const comparison = { actions: this.actions, operations: this.operations.length, recoveries,
      eventTrace, expectedEventTrace: baseline.eventTrace,
      sameEventTrace: eventTrace === baseline.eventTrace,
      expectedRecoveries, sameRecoveries: JSON.stringify(recoveries) === JSON.stringify(expectedRecoveries),
      expectedOperations: baseline.operations ?? baseline.actions + total(expectedRecoveries),
      stops: this.stops };
    comparison.sameOperations = comparison.operations === comparison.expectedOperations;
    comparison.verified = comparison.sameEventTrace && comparison.sameRecoveries && comparison.sameOperations;
    return comparison;
  }
}

/** An action's attached recovery event supplies only that operation's inherited
 * wording. Its Check/Observed must never be copied from the action it follows.
 */
export function captureLot1Recovery(entry, detail, anchor, targetBefore) {
  const row = entry.row, source = detail.row;
  same(row, source, 'The reduced recovery equals its complete raw event');
  assert.equal(anchor?.sequence, row.sequence, 'A retained recovery has its exact preceding action');
  const inherited = anchor.summary?.recoveryEvents?.[entry.occurrence - 1];
  assert.ok(inherited, 'The recovery remains attached to its original action summary');
  assert.equal(inherited.method, row.operation); assert.equal(inherited.reason, row.reason);
  same(inherited.choice, row.choice, 'Summary recovery choice matches the native event');
  same(inherited.board, row.before.frame, 'Summary recovery before-board');
  same(inherited.afterBoard, row.after.frame, 'Summary recovery after-board');
  same(inherited.resultClause, row.resultClause, 'Summary recovery result clause');
  same(inherited.resultFacts, row.resultFacts, 'Summary recovery return facts');
  const choice = row.choice ?? null;
  if (choice) {
    assert.equal(choice.capturedAt.sequence, row.sequence, 'Recovery is captured after the preceding action');
    assert.equal(choice.capturedAt.level, row.level);
    same(captureChoiceRationale(choice, choice.capturedAt, choice.continuation), choice, 'Valid pre-recovery certificate');
  }
  const cited = [...new Set([...(choice?.evidence ?? []), choice?.continuation?.observationRef].filter(Boolean))];
  assert.ok(cited.every(ref => row.knownEvidence?.includes(ref)), 'Recovery cites only evidence already available');
  if (row.targetBoard) {
    assert.ok(Number.isSafeInteger(row.targetAction));
    assert.ok(targetBefore, 'The retained target has its original decision board');
    same(row.targetBoard, targetBefore.frame, 'The reset/undo target is the actual retained decision board');
  }
  const rebuiltReturn = describeRecoveryReturn(row.operation, row.level, row.before.frame, row.after, row.targetBoard);
  same(rebuiltReturn?.clause, row.resultClause, 'Recovery result recomposes from before, after and retained target');
  same(rebuiltReturn?.facts, row.resultFacts, 'Recovery result facts match their measured boards');
  const render = clause => clause ? resolutionSentence(clause, row.before.palette ?? [], choice) ?? null : null;
  const phrases = { reason: render(choice?.clause), expectation: render(choice?.expected), result: render(row.resultClause) };
  if (choice) assert.equal(phrases.reason, row.audit.why, 'The exact captured recovery reason is rendered');
  return { kind: 'recovery', operation: row.operation, sequence: row.sequence, level: row.level,
    occurrence: entry.occurrence, operationIndex: entry.operationIndex, choice,
    reasonClause: choice?.clause ?? null, expectedClause: choice?.expected ?? null, resultClause: row.resultClause ?? null,
    resultFacts: row.resultFacts ?? null, targetAction: row.targetAction ?? null, targetBoard: row.targetBoard ?? null,
    phrases, legacy: { reason: row.rationale ?? inherited.rationale ?? null, expectation: null, result: null },
    palette: row.before.palette ?? [], publicBefore: row.before, publicAfter: row.after, evidence: cited,
    locations: { recovery: entry.location, detail: detail.location },
    machineChecks: { capturedBeforeRecovery: Boolean(choice), evidenceAvailableBeforeRecovery: true,
      rawAndReducedEventEqual: true, actualTargetBoardVerified: Boolean(row.targetBoard),
      resultFactsRecomposed: true, sourceFactsComposeText: false, capturedClauseRendersExactText: true,
      note: 'Exact native recovery and measured return are retained. Source cause semantics and each editorial field remain unapproved.' } };
}
