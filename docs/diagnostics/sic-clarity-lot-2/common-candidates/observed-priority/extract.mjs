/** Read-only extraction of five decisions and the earlier compartment layout.
 * node extract.mjs /path/to/extracted-artifact > cases.json
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {gzipSync, gunzipSync} from 'node:zlib';

const dir = process.argv[2];
assert.ok(dir, 'Pass the extracted native archive root.');
const source = '046ec049d8e29055889336e6fa86f8b0a376edd1';
const digest = x => createHash('sha256').update(x).digest('hex');
const pack = x => gzipSync(JSON.stringify(x), { level: 9 }).toString('base64');
const read = name => readFileSync(join(dir, name));
const report = JSON.parse(read('report.json'));
assert.equal(read('source.sha').toString().trim(), source);
assert.equal(report.sourceSha,source);
assert.equal(Number(report.runId),48470168870);
const rows = JSON.parse(read('review-rows.json'));
const records = [];
let calibration;
for (const [game, ids] of Object.entries({ R11L:[42,43,44], UPST:[28], CATR:[111] })) {
  const entry = report.results.find(x => x.code === game);
  assert.ok(entry.sameFTrace && entry.status === 'verified');
  const stream = gunzipSync(read(game + '/native.jsonl.audit.jsonl.gz'));
  for (let start=0; start<stream.length;) {
    const next = stream.indexOf(10,start)+1;
    assert.ok(next>start);
    const line = stream.subarray(start,next);
    const location = { offset:start, length:line.length, sha256:digest(line) };
    start=next;
    const r = JSON.parse(line);
    if (r.kind!=='action') continue;
    if (game==='UPST' && r.sequence===25) {
      calibration = { game, sequence:r.sequence, ref:r.decisionRef, afterRef:r.receipt.nativeCheck.observationRef, location,
        beforeSha256:digest(JSON.stringify(r.publicBefore.frame)), frameGzip:pack(r.publicBefore.frame) };
    }
    if (!ids.includes(r.sequence)) continue;
    const review = rows.find(x=>x.game===game && x.sequence===r.sequence);
    assert.equal(r.sourceSha,source);
    assert.equal(review.sourceSha,source);
    const choice = r.decision.resolutionEvidence.choice;
    assert.equal(digest(JSON.stringify(choice.facts)),review.factsSha256);
    assert.deepEqual(choice,r.summary.choice);
    const result = r.acquiredState.trace.flatMap(x=>x.recorded_returns ?? []).find(x=>x.action===r.sequence);
    assert.equal(result.before,r.decisionRef);
    assert.equal(result.after,r.receipt.nativeCheck.observationRef);
    assert.equal(result.effect,review.inherited.observed);
    const {frame:before,palette}=r.publicBefore, {frame:after,frames}=r.publicAfter;
    assert.equal(digest(JSON.stringify(before)),review.proof.beforeSha256);
    assert.equal(digest(JSON.stringify(after)),review.proof.afterSha256);
    assert.equal(r.publicBefore.level,r.publicAfter.level);
    assert.equal(r.summary.controlHoldingClaim,undefined);
    records.push({game,sequence:r.sequence,level:r.level,criterion:choice.criterion,
      command:review.command,beforeRef:result.before,afterRef:result.after,
      location, factsSha256:review.factsSha256,beforeSha256:review.proof.beforeSha256,afterSha256:review.proof.afterSha256,
      observed:{inherited:review.inherited.observed,alternatives:review.composed.observed},
      check:r.summary.check, tracked:result.animation, rawGzip:pack({decision:r.decision,receipt:r.receipt,
        before,after,frames,palette,reasoningFinding:r.summary.reasoning.finding,boardFinding:r.summary.boardFinding}) });
  }
}
assert.equal(records.length,5);
assert.ok(calibration);
process.stdout.write(JSON.stringify({schema:'sic.lot2.observed.priority.witness.v1',source,run:48470168870,
  artifact:16365213889,artifactSha256:'b9bbbd6531efbaaeda8449283f4c4f64185340f293674cc0e4ff31c514e1bd54',
  calibration,records},null,2)+'\n');
