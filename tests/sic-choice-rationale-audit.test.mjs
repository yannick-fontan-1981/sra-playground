import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, readFileSync, rmSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { auditChoice, summarizeAudits, finishAuditJournal, readAuditJournal, ChoiceRationaleRecorder } from '../scripts/sic-choice-rationale-audit.mjs';
import { action, noun, site, relate, reference } from '../src/sic/reasoning-english.ts';

const current = 'trial:epoch:2:revision:8:frame:current';
const older = 'trial:epoch:1:revision:3:frame:older';
const goal = action('reach', { object: site(3, 4) });
const why = relate('because', action('require', { subject: noun('route'), object: noun('actor'), location: site(3, 4) }),
  action('open', { subject: noun('passage'), tense: 'past', destination: { preposition: 'after', term: reference('action', 2) } }));
const choice = { schema: 'sic.choice.v1', criterion: 'fixture_verified_access', clause: why,
  facts: { passageOpen: true, requiredActor: 1 }, evidence: [older, current] };
const reviewedFixture = { fixture_verified_access: { variants: [{ id: 'retained_open_passage', reviewed: true,
  match: { path: 'passageOpen', eq: true }, tests: ['synthetic counterfactual fixture'], sourceFingerprints: [],
  actionReview: { sourceSha: 'synthetic-source', game: 'FIXTURE', level: 2, sequence: 3 } }] } };
const fixture = (overrides = {}) => ({ step: { rationale: 'The earlier return opened the route.', reasoning: { goal, why } },
  decision: { resolutionEvidence: { choice } }, decisionRef: current, knownEvidence: new Set([older]),
  reviewedCriteria: reviewedFixture, ...overrides });

test('every action without Why is counted, including the silent baseline UI case', () => {
  const silent = auditChoice({ step: {}, decisionRef: current });
  assert.equal(silent.missingWhy, true);
  assert.equal(silent.unavailable, false);
  assert.equal(silent.qualified, false);
  const visible = auditChoice({ step: { rationale: 'Legacy only' }, decisionRef: current });
  assert.equal(visible.unavailable, true);
  assert.deepEqual(summarizeAudits([{ kind: 'action', audit: silent }, { kind: 'action', audit: visible }]), {
    actions: 2, unavailable: 1, missingWhy: 2, restatedPlan: 0, missingChoice: 2, invalidChoice: 0,
    untraceableEvidence: 0, futureEvidence: 0, foreignEvidence: 0, unreviewed: 2, qualified: 0, gaps: 2,
  });
});

test('a clause bound only by coordinates is not a certified choice', () => {
  const result = auditChoice(fixture({ decision: null, reviewedCriteria: {} }));
  assert.equal(result.missingWhy, false);
  assert.equal(result.missingChoice, true);
  assert.equal(result.qualified, false);
});

test('restating the plan at another position remains a gap', () => {
  const repeated = action('reach', { object: site(30, 40) });
  const result = auditChoice(fixture({ step: { reasoning: { goal, why: repeated } },
    decision: { resolutionEvidence: { choice: { ...choice, clause: repeated } } } }));
  assert.equal(result.restatedPlan, true);
  assert.equal(result.qualified, false);
});

test('certification requires retained source facts, real evidence and a reviewed causal criterion', () => {
  assert.equal(auditChoice(fixture()).qualified, true);
  const unreviewed = auditChoice(fixture({ reviewedCriteria: {} }));
  assert.equal(unreviewed.unreviewed, true);
  assert.equal(unreviewed.qualified, false);
  const noFacts = auditChoice(fixture({ decision: { resolutionEvidence: { choice: { ...choice, facts: {} } } } }));
  assert.equal(noFacts.invalidChoice, true);
  assert.equal(noFacts.qualified, false);
});

test('foreign, future and unavailable evidence remain distinct failures', () => {
  for (const [ref, flag] of [['trial:epoch:2:revision:9:frame:future','futureEvidence'],
    ['another:epoch:1:revision:3:frame:older','foreignEvidence'],
    ['trial:epoch:1:revision:2:frame:unknown','untraceableEvidence']]) {
    const result = auditChoice(fixture({ decision: { resolutionEvidence: { choice: { ...choice, evidence: [ref] } } } }));
    assert.equal(result[flag], true);
    assert.equal(result.qualified, false);
  }
});

test('a rendered reason differing from the retained source clause is not certified', () => {
  const different = action('rank', { subject: noun('command'), state: 'first', location: site(1, 1) });
  const result = auditChoice(fixture({ step: { reasoning: { goal, why: different } } }));
  assert.ok(result.reasons.includes('source_clause_differs_from_rendered_why'));
  assert.equal(result.qualified, false);
});

test('the return of the current action cannot supply its choice facts', () => {
  const supported = auditChoice(fixture({ step: { reasoning: { goal, why }, check: { matched: true } } }));
  const contradicted = auditChoice(fixture({ step: { reasoning: { goal, why }, check: { matched: false } } }));
  assert.equal(supported.why, contradicted.why);
  assert.equal(supported.qualified, contradicted.qualified);
});

test('a watchdog interruption preserves the last executed action and counts its missing summary', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sic-choice-audit-'));
  try {
    const journal = join(dir, 'events.jsonl'), details = join(dir, 'details.jsonl');
    appendFileSync(journal, JSON.stringify({ code: 'TEST', kind: 'executed', sequence: 7, level: 2,
      decisionRef: current, knownEvidence: [older], decision: fixture().decision,
      command: { id: 4 }, before: { palette: [] }, after: { state: 'NOT_FINISHED' } }) + '\n');
    const result = finishAuditJournal(journal, details, 'TEST', { actions: 7, reason: 'level_wall_time_budget' });
    const rows = readFileSync(details, 'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(rows.filter(row => row.kind === 'action').length, 1);
    assert.equal(rows[0].sequence, 7);
    assert.equal(rows[0].audit.qualified, false);
    assert.ok(rows[0].audit.reasons.includes('return_not_acquired'));
    assert.ok(rows[0].audit.reasons.includes('campaign_ended_before_final_summary'));
    assert.equal(result.rationaleAudit.coverageComplete, false);
    assert.equal(result.rationaleAudit.actions, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('journal reduction streams split UTF-8 records and skips earlier game bytes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sic-choice-stream-'));
  try {
    const journal = join(dir, 'events.jsonl'), details = join(dir, 'details.jsonl');
    const earlierGame = JSON.stringify({ code: 'PREVIOUS', kind: 'executed', sequence: 1, text: 'é'.repeat(40) }) + '\n';
    appendFileSync(journal, earlierGame);
    const startOffset = Buffer.byteLength(earlierGame);
    const execution = { code: 'CURRENT', kind: 'executed', sequence: 2, decisionRef: current, knownEvidence: [older],
      decision: fixture().decision, command: { id: 4 }, before: { palette: [] }, after: { state: 'NOT_FINISHED' }, text: 'é'.repeat(40) };
    appendFileSync(journal, JSON.stringify(execution) + '\n');
    appendFileSync(journal, JSON.stringify({ code: 'CURRENT', kind: 'action', sequence: 2, audit: { qualified: false, missingWhy: true }, text: '🧩' }) + '\n');
    const scan = [...readAuditJournal(journal, { startOffset, chunkBytes: 7 })];
    assert.equal(scan.length, 2);
    assert.equal(scan[0].offset, startOffset);
    assert.equal(scan[0].event.text, execution.text);
    assert.equal(scan[1].event.text, '🧩');
    const reduced = finishAuditJournal(journal, details, 'CURRENT', { reason: 'stop' }, { startOffset, chunkBytes: 7 });
    const rows = readFileSync(details, 'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(rows.filter(row => row.kind === 'action').length, 1);
    assert.equal(rows[0].text, '🧩');
    assert.equal(reduced.rationaleAudit.actions, 1);
    assert.equal(reduced.rationaleAudit.missingWhy, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a partial last journal write remains an explicit coverage gap', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sic-choice-truncated-'));
  try {
    const journal = join(dir, 'events.jsonl'), details = join(dir, 'details.jsonl');
    appendFileSync(journal, JSON.stringify({ code: 'TEST', kind: 'audit-summary', rationaleAudit: { actions: 0, coverageComplete: true } }) + '\n');
    appendFileSync(journal, '{"code":"TEST","kind":"executed"');
    const reduced = finishAuditJournal(journal, details, 'TEST', {});
    assert.equal(reduced.rationaleAudit.coverageComplete, false);
    assert.equal(reduced.rationaleAudit.journalIssues.length, 1);
    const rows = readFileSync(details, 'utf8').trim().split('\n').map(JSON.parse);
    assert.equal(rows[0].kind, 'projection-error');
    assert.equal(rows[0].error, 'incomplete_journal_record');
    assert.equal(rows[0].audit.qualified, false);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the recorder ignores the host state emitted before the real native acquisition', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sic-choice-record-'));
  try {
    const recorder = new ChoiceRationaleRecorder({ code: 'TEST', journalPath: join(dir, 'events.jsonl'), sourceSha: 'base' });
    const board = { level: 1, levelsCompleted: 0, state: 'NOT_FINISHED', frame: [[0]], frames: [[[0]]], availableActionIds: [4], palette: ['#000'] };
    const state = { sessionId: 'trial', sequence: 0, level: 1, phase: 'authorised_not_executed',
      lastDecision: null, trace: [], proposal: null, status: 'acting', actions: 0 };
    const draft = recorder.prepared(state, { id: 4 }, board);
    recorder.executed(draft, board);
    recorder.onState({ ...state, sequence: 1, actions: 0, status: 'thinking' });
    assert.equal(draft.acquired, undefined);
    recorder.onState({ ...state, sequence: 1, actions: 1, status: 'thinking' });
    assert.equal(draft.acquired, true);
    assert.equal(recorder.history.within('trial')[0].timeline.length, 1);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a raw certificate rejected by the native reader cannot be certified by the auditor', () => {
  const result = auditChoice(fixture({ decision: null, rawChoice: choice }));
  assert.equal(result.missingChoice, true);
  assert.equal(result.invalidChoice, true);
  assert.equal(result.qualified, false);
});

test('the universal missing-Why message is counted even without legacy rationale', () => {
  const result = auditChoice({ step: {}, decisionRef: current, allMissingMessage: true });
  assert.equal(result.unavailable, true);
  assert.equal(result.missingWhy, true);
});

test('a continued prefix is audited at its current guard observation and retains the authorizing prior return', async () => {
  const { choiceReasonClause } = await import('../src/sic/choice-rationale.ts');
  const retained = { ...choice, capturedAt: { observationRef: current, sequence: 7, level: 2, stepIndex: 1 },
    continuation: { action: 7, observationRef: current, matched: true, reason: 'expected_position', guard: 'premises_hold' } };
  const result = auditChoice(fixture({ decisionRef: older, decision: { resolutionEvidence: { choice: retained } },
    step: { reasoning: { goal, why: choiceReasonClause(retained) } } }));
  assert.equal(result.futureEvidence, false);
  assert.equal(result.qualified, true);
  const missing = auditChoice(fixture({ decision: { resolutionEvidence: { choice: { ...retained, continuation: undefined } } } }));
  assert.ok(missing.reasons.includes('continuation_return_not_retained'));
  assert.equal(missing.qualified, false);
});
