// Replay the review using only retained artifacts. No game is run and no
// admission is created here. Run this file with Node 24 and two directories
// containing the unpacked lot 2 archives (series 17 and 18 respectively).
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { measuredFinding } from '../../../src/sic/measured-finding.ts';
import { projectResolutionReasoning } from '../../../src/sic/resolution-reasoning.ts';
import { resolutionSentence, resultClauses } from '../../../src/sic/resolution-language-en.ts';

const [s17, s18] = process.argv.slice(2);
assert.ok(s17 && s18, 'Expected extracted series 17 and 18 directories');
const accepted = JSON.parse(readFileSync(new URL('observed-comparisons.json', import.meta.url)));
const digest = board => createHash('sha256').update(JSON.stringify(board)).digest('hex');
const seen = new Set();
let comparisons = 0, negativeControls = 0;
for (const [game, dir, required] of [['R11L', s17, 73], ['UPST', s17, 1], ['CATR', s18, 36]]) {
  const report = JSON.parse(readFileSync(join(dir, 'report.json')));
  const result = report.results.find(r => r.code === game);
  assert.equal(result.status, 'verified');
  assert.equal(result.sameFTrace, true);
  const review = JSON.parse(readFileSync(join(dir, 'review-rows.json'))).filter(row => row.game === game);
  const source = gunzipSync(readFileSync(join(dir, game, 'native.jsonl.audit.jsonl.gz')));
  const rows = source.toString().trim().split('\n').map(JSON.parse).filter(x => x.kind === 'action');
  assert.equal(review.length, result.actions);
  assert.equal(rows.length, result.actions);
  let positives = 0;
  for (const [i, row] of review.entries()) {
    const x = rows[i], r = x.receipt, choice = x.decision?.resolutionEvidence?.choice;
    assert.equal(x.sequence, i+1);
    assert.equal(row.sequence, x.sequence);
    assert.equal(x.code, game);
    assert.equal(row.sourceSha, report.sourceSha);
    assert.equal(x.sourceSha, row.sourceSha);
    const key = game + ':' + row.sequence;
    const record = accepted.find(v => v.game === game && v.sequence === row.sequence);
    const boards = { before: x.publicBefore.frame, after: x.publicAfter.frame, frames: x.publicAfter.frames };
    const won = x.publicAfter.levelsCompleted > x.publicBefore.levelsCompleted;
    const finding = measuredFinding(r, x.decision, won, boards);
    if (!record) {
      assert.equal(finding, undefined, key);
      continue;
    }
    assert.equal(seen.has(key), false);
    seen.add(key);
    const check = r.nativeCheck, f = check.observationFacts;
    assert.equal(record.sourceSha, row.sourceSha);
    assert.equal(record.level, x.level);
    assert.equal(record.channel, 'result');
    assert.equal(record.criterion, choice.criterion);
    assert.equal(record.beforeRef, choice.capturedAt.observationRef);
    assert.equal(record.afterRef, check.observationRef);
    assert.equal(record.beforeRef, row.decisionRef);
    assert.equal(record.afterRef, f.afterObservationRef);
    assert.equal(digest(boards.before), row.proof.beforeSha256);
    assert.equal(digest(boards.after), row.proof.afterSha256);
    assert.equal(digest(choice.facts), row.factsSha256);
    assert.ok(record.beforeRef.endsWith(row.proof.beforeSha256.slice(0,16)));
    assert.ok(record.afterRef.endsWith(row.proof.afterSha256.slice(0,16)));
    const events = x.acquiredState.trace.filter(e => e.kind === 'sic_resolution_observation'
      && e.observation_ref === record.afterRef && e.family === check.family);
    assert.equal(events.length, 1);
    assert.deepEqual(events[0].facts, f);
    const reasoning = projectResolutionReasoning(r, x.decision, won, boards);
    assert.deepEqual(resultClauses({ reasoning }), [finding]);
    assert.equal(record.legacyText, row.inherited.observed);
    assert.equal(record.composedText, resolutionSentence(finding, x.publicBefore.palette, choice));
    assert.notEqual(record.composedText, record.legacyText);
    comparisons++;
    positives++;
    const alternate = rows[(i+1)%rows.length].receipt.nativeCheck?.observationFacts;
    const changes = [
      t => delete t.observationFacts,
      t => t.observationFacts = alternate,
      t => t.observationFacts.beforeObservationRef = record.afterRef,
      t => t.observationFacts.afterObservationRef = record.beforeRef,
      t => t.matched = !t.matched,
      t => t.family += '_other',
      t => t.observationFacts.schema += '_other',
    ];
    for (const change of changes) {
      const receipt = structuredClone(r);
      change(receipt.nativeCheck);
      assert.equal(measuredFinding(receipt, x.decision, won, boards), undefined, key);
      negativeControls++;
    }
  }
  assert.equal(positives, required);
}
assert.equal(comparisons, accepted.length);
console.log(JSON.stringify({ comparisons, negativeControls }));
