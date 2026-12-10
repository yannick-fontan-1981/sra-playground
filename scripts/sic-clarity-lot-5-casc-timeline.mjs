// Offline regression for CASC L1 A1–A4. Requires Node 24 and unzip.
// node scripts/sic-clarity-lot-5-casc-timeline.mjs path/to/artifact-16371312545.zip
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { indexAcquiredReturns, resolveOwnReturn } from './sic-clarity-lot-5-returns.mjs';
import { gatedCascadeChoice, measureCascadeReturn, readCascadeReturn, composeCascadeReturn }
  from '../src/sic/gated-cascade-clarity.ts';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const zip = process.argv[2];
assert.ok(zip, 'Provide the original lot 5 ZIP artifact 16371312545');
const digest = data => createHash('sha256').update(data).digest('hex');
const diagnostic = name => JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-clarity-lot-5/' + name, import.meta.url)));
const run = diagnostic('validation-runs.json').verifiedRunLedger.find(row => row.artifactId === 16371312545);
const rule = diagnostic('common-integration-final.json').ownReturnRegistry.find(row => row.game === 'CASC');
assert.ok(run.comparisons.some(row => row.code === 'CASC' && row.verified));
assert.equal(digest(readFileSync(zip)), run.archiveSha256);
const stem = 'series-235-final.jsonl';
const exportData = JSON.parse(execFileSync('unzip', ['-p', zip, stem + '.pairs.json'], { maxBuffer: 32 * 1024 * 1024 }));
assert.equal(exportData.sourceSha, run.sourceSha);
const pairs = exportData.pairs.filter(pair => pair.game === 'CASC' && pair.action <= 4);
assert.deepEqual(pairs.map(p => [p.level, p.action]), [[1,1],[1,2],[1,3],[1,4]]);

// Regenerate each choice exclusively from its pre-action branch certificate.
// A3 already exists in A2's ordered plan. Its additional continuation comes
// from the immediately available cursor match, never the sealed observation.
function decision(row, prior) {
  const { capturedAt, continuation } = row.decision.resolutionEvidence.choice;
  assert.equal(capturedAt.observationRef, row.decisionRef);
  assert.equal(capturedAt.sequence, row.sequence - 1);
  if (prior) assert.equal(row.decisionRef, prior.receipt.nativeCheck.observationRef);
  const { cascadeIntent, ...facts } = row.rawChoice.facts;
  const source = gatedCascadeChoice(cascadeIntent, facts, row.rawChoice.evidence);
  assert.deepEqual(source, row.rawChoice);
  assert.deepEqual(source, row.availableDecision.proposal.steps[capturedAt.stepIndex].resolutionExplanation.choice);
  if (row.sequence === 3) {
    const { matched, reason, observationRef } = prior.receipt.nativeCheck;
    assert.deepEqual(source, prior.availableDecision.proposal.steps[1].resolutionExplanation.choice);
    assert.deepEqual(continuation, { action: 2, matched, reason, observationRef, guard: 'cascade_step_bound' });
    assert.equal(matched, true);
    assert.equal(reason, 'cursor_landing_confirmed');
    assert.equal(captureChoiceRationale(source, capturedAt, { ...continuation, matched: false }), undefined);
  } else assert.equal(continuation, undefined);
  const captured = captureChoiceRationale(source, capturedAt, continuation);
  assert.deepEqual(captured, row.decision.resolutionEvidence.choice);
  assert.deepEqual(captured, row.summary.choice);
  const why = choiceReasonClause(captured);
  assert.deepEqual(why, row.summary.reasoning.why);
  assert.deepEqual(captured.expected, row.summary.reasoning.expected);
  return { why: renderSentence(why, row.publicBefore.palette),
    check: renderSentence(captured.expected, row.publicBefore.palette) };
}

const rows = [], report = [], retained = new Map();
function result(row, through) {
  const native = row.receipt.nativeCheck;
  const request = { game: 'CASC', family: row.family, action: row.sequence, beforeRef: row.decisionRef,
    afterRef: native.observationRef, returned: native.observationFacts, publishedThrough: through };
  let calls = 0;
  const record = resolveOwnReturn(retained, rule, request, (...args) => {
    calls++;
    return readCascadeReturn(...args);
  });
  if (row.sequence === 2 && through === 2) {
    assert.equal(record.status, 'missing');
    assert.equal(calls, 0);
    return record;
  }
  assert.equal(calls, 1);
  assert.equal(record.status, row.sequence === 2 ? 'deferred' : 'immediate');
  const { scene, cascadeIntent } = row.rawChoice.facts;
  // Recompute at verification time only, against the original action's
  // frames. Never feed an offline measurement into the decision or receipt.
  const measured = measureCascadeReturn(cascadeIntent, scene.layout, row.publicBefore.frame,
    row.publicAfter.frame, row.decisionRef, native.observationRef, native.matched);
  assert.ok(measured);
  assert.deepEqual(record.data, measured);
  const pair = pairs[row.sequence - 1];
  assert.equal(renderSentence(composeCascadeReturn(measured), row.publicBefore.palette),
    pair.proposedObserved ?? pair.deferredObserved.text);
  if (record.status === 'deferred') {
    assert.deepEqual(record.retained.evidence, pair.deferredObserved.evidence);
    assert.equal(record.retained.evidence.jsonPointer, '/acquiredState/trace/14/facts');
    assert.equal(record.retained.evidence.publishedAtAction, 3);
    assert.equal(record.retained.factsSha256, pair.deferredObserved.factsSha256);
  }
  return record;
}

let frozen, offset = 0;
const stream = spawn('unzip', ['-p', zip, stem + '.audit.jsonl'], { stdio: ['ignore', 'pipe', 'inherit'] });
const exited = once(stream, 'close');
for await (const line of createInterface({ input: stream.stdout, crlfDelay: Infinity })) {
  const raw = line + '\n', bytes = Buffer.byteLength(raw);
  const pair = pairs[rows.length];
  if (pair && offset === pair.evidence.offset) {
    const row = JSON.parse(line), n = row.sequence, prior = rows.at(-1);
    assert.equal(row.kind, 'action');
    assert.equal(row.code, 'CASC');
    assert.equal(row.level, 1);
    assert.equal(row.sourceSha, run.sourceSha);
    assert.equal(n, rows.length + 1);
    const locator = { file: 'lot5-artifacts/' + stem + '.audit.jsonl', offset, bytes, sha256: digest(raw) };
    for (const [k,v] of Object.entries(locator)) assert.equal(pair.evidence[k], v);
    if (n === 3) {
      assert.equal(row.availableDecision.trace.some(item => item.facts?.afterRef === prior.receipt.nativeCheck.observationRef), false);
      result(prior, 2);
    }
    const before = decision(row, prior);
    assert.deepEqual(before, { why: pair.composed.why, check: pair.composed.check });
    if (n === 2) {
      assert.equal(row.receipt.nativeCheck.observationFacts, undefined);
      frozen = structuredClone({ choice: row.rawChoice, nativeCheck: row.receipt.nativeCheck, before });
      const future = { ...row.rawChoice, evidence: [...row.rawChoice.evidence, row.receipt.nativeCheck.observationRef] };
      assert.equal(captureChoiceRationale(future, row.summary.choice.capturedAt), undefined);
      // Both foreign fields are valid English clauses. Neither is A2's.
      const later = row.availableDecision.proposal.steps[1].resolutionExplanation.choice;
      for (const [field, key] of [['why','clause'], ['expected','expected']]) {
        const swapped = structuredClone(row);
        swapped.summary.reasoning[field] = later[key];
        assert.throws(() => decision(swapped, prior), assert.AssertionError);
      }
    }
    rows.push(row);
    indexAcquiredReturns(retained, row, locator);
    const current = result(row, n);
    if (n >= 3) {
      const a2 = rows[1];
      result(a2, 2); // Even with a populated index, A2 cannot read its future trace.
      result(a2, n);
      assert.deepEqual({ choice: a2.rawChoice, nativeCheck: a2.receipt.nativeCheck, before: decision(a2, rows[0]) }, frozen);
    }
    report.push({ action: n, input: row.command, evidence: pair.evidence, inherited: pair.inherited, ...before,
      activeObserved: pair.composed.observed, statusAtAction: current.status,
      measuredCandidate: pair.proposedObserved ?? pair.deferredObserved.text,
      publishedAtAction: pair.deferredObserved?.evidence.publishedAtAction ?? n });
  }
  offset += bytes;
}
assert.equal((await exited)[0], 0);
assert.equal(rows.length, 4);
console.log(JSON.stringify({ schema: 'sic.lot5-casc-timeline.v1', sourceSha: run.sourceSha, runId: run.runId,
  artifactId: run.artifactId, archiveSha256: run.archiveSha256,
  scope: 'Offline receipt check on the first four actions only. No UI admission or replay.',
  action2Publication: pairs[1].deferredObserved.evidence, action3Continuation: rows[2].summary.choice.continuation,
  checks: { regeneratedChoices: 4, remeasuredPublicReturns: 4, prematureReaderCalls: 0, frozenAction2Unchanged: true,
    futureEvidenceRejected: true, swappedWhyRejected: true, swappedCheckRejected: true, contradictedContinuationRejected: true },
  timeline: report }, null, 2));
