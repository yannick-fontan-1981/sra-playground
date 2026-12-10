// Lot 5 evidence export. It does not grant editorial admission or modify the renderer.
import assert from 'node:assert/strict';
import { createReadStream, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createHash } from 'node:crypto';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import { readTurnPostReturn, composeTurnPostReturn } from '../src/sic/arrange-turn-posts-rationale.ts';
import { readFieldIsolationReturn, composeFieldIsolationReturn } from '../src/sic/field-isolation-clarity.ts';
import { readProgramOriginReturn, composeProgramOriginReturn } from '../src/sic/program-origin-explanation.ts';
import { readCascadeReturn, composeCascadeReturn } from '../src/sic/gated-cascade-clarity.ts';
import { readChartRouteReturn, composeChartRouteReturn } from '../src/sic/chart-route-explanation.ts';
import { readMatchingEdgesReturn, composeMatchingEdgesReturn } from '../src/sic/settle-matching-edges-clarity.ts';
import { readPreviewPlacementReturn, composePreviewPlacementReturn } from '../src/sic/preview-placement-clarity.ts';
import { readPeriodicProfileReturn, composePeriodicProfileReturn } from '../src/sic/periodic-profile-explanation.ts';

const path = process.argv[2];
assert.ok(path, 'Expected chronological result JSONL');
const runs = readFileSync(path, 'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse);
const comparisons = runs.map(run => {
  const reference = JSON.parse(readFileSync('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/' + run.code + '.json', 'utf8'));
  const checks = {
    source: run.sourceSha === process.env.GITHUB_SHA,
    cleanSource: run.sourceDirty === false,
    fromL1: run.startLevel === 1 && run.parallelWorkers === 1 && run.mode === 'sic',
    completed: run.reason === 'target_levels_completed' && run.levels === reference.levels,
    actions: run.actions === reference.actions,
    publicEffects: JSON.stringify(run.effects?.map(row => row.slice(0, 6))) === JSON.stringify(reference.effects.map(row => row.slice(0, 6))),
    levelPrefixes: JSON.stringify(run.levelStats?.map(row => row.prefixHash)) === JSON.stringify(reference.levelStats.map(row => row.prefixHash)),
    budgets: run.levelStats?.every(row => row.won && row.actions <= row.budget.actions && row.scoredMs <= row.budget.activeTimeMs) === true,
    auditComplete: run.rationaleAudit?.coverageComplete === true,
  };
  const item = { code: run.code, sourceSha: run.sourceSha, referenceSha: reference.sourceSha, checks,
    levels: run.levels, actions: run.actions, levelActions: run.levelStats?.map(row => row.actions),
    missingWhy: run.rationaleAudit?.missingWhy, invalidChoice: run.rationaleAudit?.invalidChoice,
    futureEvidence: run.rationaleAudit?.futureEvidence, foreignEvidence: run.rationaleAudit?.foreignEvidence,
    untraceableEvidence: run.rationaleAudit?.untraceableEvidence, sourceTreeFingerprint: run.sourceTreeFingerprint,
    trace: run.trace, verified: Object.values(checks).every(Boolean) };
  console.log('LOT5_RECEIPT ' + JSON.stringify(item));
  return item;
});
writeFileSync(path + '.comparison.json', JSON.stringify({ schema: 'sic.lot5-comparison.v1', comparisons }, null, 2) + '\n');
const pairs = [];
let offset = 0;
for await (const line of createInterface({ input: createReadStream(path + '.audit.jsonl'), crlfDelay: Infinity })) {
  const lineBytes = Buffer.byteLength(line + '\n');
  const row = JSON.parse(line);
  if (row.kind !== 'action' || !row.summary) { offset += lineBytes; continue; }
  const step = row.summary, choice = row.decision?.resolutionEvidence?.choice ?? step.choice;
  const palette = row.publicBefore?.palette ?? [];
  const render = clause => clause ? resolutionSentence(clause, palette, choice) ?? null : null;
  const beforeRef = choice?.capturedAt?.observationRef ?? row.decisionRef;
  const afterRef = row.receipt?.nativeCheck?.observationRef;
  const returned = row.receipt?.nativeCheck?.observationFacts;
  // resultClauses are alternatives, not consecutive sentences. The panel picks
  // one qualified presentation (or retains the inherited text). Keep each
  // candidate separately so this export cannot manufacture duplicated prose.
  const observedCandidates = [...new Set(resultClauses(step).map(render).filter(Boolean))];
  let candidateReturn = null, candidateSchema = null;
  for (const [read, compose] of [[readTurnPostReturn, composeTurnPostReturn],
    [readFieldIsolationReturn, composeFieldIsolationReturn], [readProgramOriginReturn, composeProgramOriginReturn],
    [readCascadeReturn, composeCascadeReturn], [readChartRouteReturn, composeChartRouteReturn],
    [readMatchingEdgesReturn, composeMatchingEdgesReturn], [readPreviewPlacementReturn, composePreviewPlacementReturn],
    [readPeriodicProfileReturn, composePeriodicProfileReturn]]) {
    const data = read(returned, beforeRef, afterRef);
    if (data) { candidateReturn = renderSentence(compose(data), palette); candidateSchema = data.schema; break; }
  }
  const entry = {
    game: row.code ?? row.game, level: row.level, action: row.sequence, command: row.command, family: row.family,
    criterion: choice?.criterion ?? null,
    inherited: { why: step.rationale ?? null, check: step.expected ?? null, observed: step.result ?? null },
    composed: { why: render(step.reasoning?.why), check: render(step.reasoning?.expected),
      observed: observedCandidates[0] ?? null },
    observedCandidates,
    proposedObserved: candidateReturn, proposedSchema: candidateSchema,
    evidence: { beforeRef, afterRef, cited: choice?.evidence ?? [], file: path + '.audit.jsonl', offset, bytes: lineBytes,
      sha256: createHash('sha256').update(line + '\n').digest('hex') },
    choiceFacts: choice?.facts ?? null, observationFacts: returned ?? null,
    proof: step.proof ? { label: step.proof.label, caption: step.proof.caption, beforeLabel: step.proof.beforeLabel,
      afterLabel: step.proof.afterLabel, focus: step.proof.focus } : null,
    status: 'unreviewed; inherited display retained; proposed Observed requires common integration',
  };
  pairs.push(entry);
  console.log('LOT5_ROW ' + JSON.stringify(entry));
  offset += lineBytes;
}
writeFileSync(path + '.pairs.json', JSON.stringify({ schema: 'sic.lot5-pairs.v1', sourceSha: process.env.GITHUB_SHA,
  policy: 'Independent per-field review required. No automatic admission or rating.', pairs }, null, 2) + '\n');
assert.ok(comparisons.every(row => row.verified), 'Native trajectory or source verification failed; preserve artifacts before further editing');
