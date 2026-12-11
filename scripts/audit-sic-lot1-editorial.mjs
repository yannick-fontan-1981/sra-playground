/** Cross-check installed reviews with the immutable, pending fields and source proof.
 * Usage: node scripts/audit-sic-lot1-editorial.mjs 42e7cd34 CD82 DC22 ETAG
 * This only verifies the recorded decisions. It cannot promote a candidate. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { orderedLot1Proof, operationKey } from './sic-lot1-proof-operations.mjs';
import { applyExactReview } from './install-sic-clarity-lot-1-viewer.mjs';
const [short, ...games] = process.argv.slice(2);
assert.match(short, /^[0-9a-f]{8}$/);
assert.ok(games.length > 0 && games.length === new Set(games).size);
const sha256 = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const read = path => JSON.parse(path.endsWith('.gz') ? gunzipSync(readFileSync(path)) : readFileSync(path));
const root = 'docs/diagnostics/sic-clarity-lot-1/';
const native = root+'native-'+short+'/', reviewed = root+'reviews-'+short+'/';
const installed = 'public/sic-lot-1-review/';
const archive = read(native+'artifact-index.json');
const manifest = read(installed+'viewer/manifest.json');
assert.equal(archive.sourceSha.slice(0,8), short);
for (const f of archive.files) assert.equal(sha256(native+f.path), f.sha256, f.path);
const results = [];
for (const game of games) {
  assert.match(game, /^[0-9A-Z]{4}$/);
  const proof = read(native+game+'-source-proof.json.gz');
  const path = reviewed+game+'-editorial-'+short+'.json';
  const review = read(path);
  const initial = read(native+game+'-comparisons.pending.json.gz');
  const payload = 'viewer/'+game.toLowerCase()+'.json.gz';
  assert.equal(review.sourceSha, archive.sourceSha);
  assert.equal(review.game, game);
  assert.equal(initial.examples.length, review.examples.length);
  const captured = read(native+payload);
  const operations = orderedLot1Proof(proof,captured);
  const byId = new Map(operations.map(({example})=>[operationKey(example), example]));
  const previous = new Map(initial.examples.map(e => [e.id,e]));
  for (const row of review.examples) {
    const old = previous.get(row.id);
    assert.ok(old);
    for (const key of ['game','level','sequence','channel','sourceSha','sourceDirty','criterion','clauseShapeSha256',
      'composedText','composedTextSha256','legacyText','proof','kind','operation','operationIndex','occurrence']) assert.deepEqual(row[key],old[key],row.id+' '+key);
    for (const ref of old.evidence) assert.ok(row.evidence.includes(ref), row.id+' dropped evidence');
    assert.equal(old.verdict,'pending');
    assert.ok(['approved','rejected'].includes(row.verdict));
    const ex = byId.get(operationKey(row));
    assert.ok(ex, row.id);
    if (row.verdict==='rejected' && !ex.operation) assert.ok(row.legacyText?.trim(), row.id+' missing orange fallback');
    assert.equal(ex.sequence, row.sequence);
    assert.deepEqual(row.proof.locations, ex.locations);
    assert.equal(row.proof.document,game+'-source-proof.json.gz');
    assert.ok(ex.locations.detail && (ex.operation ? ex.locations.recovery : ex.locations.executed && ex.locations.acquired));
    if (ex.operation) {
      assert.ok(ex.machineChecks.rawAndReducedEventEqual && ex.machineChecks.resultFactsRecomposed);
      assert.equal(row.operationIndex, ex.operationIndex);
    }
    if (row.verdict==='approved') {
      const ok = ex.machineChecks;
      assert.ok(ex.operation ? ok.capturedBeforeRecovery && ok.evidenceAvailableBeforeRecovery
        : ok.capturedBeforeCommand && ok.evidenceAvailableBeforeCommand);
      assert.ok(ex.machineChecks.capturedClauseRendersExactText);
      assert.ok(row.composedText!==row.legacyText);
    }
  }
  const checked = applyExactReview(captured, proof, review);
  assert.deepEqual(checked,read(installed+payload));
  for (const file of ['source-proof.json.gz','route-comparison.json','receipt.json'])
    assert.equal(sha256(native+game+'-'+file),sha256(installed+game+'-'+file));
  const receipt = read(installed+game+'-viewer-install.json');
  assert.deepEqual(manifest.games.filter(item=>item.game===game),[receipt]);
  assert.equal(sha256(path),receipt.reviewSha256);
  assert.equal(sha256(installed+game+'-editorial.json'),receipt.reviewSha256);
  assert.deepEqual(receipt.counts,checked.review.counts);
  const triplets = checked.actions.flatMap(a=>[a, ...a.recoveries??[]]).filter(a => Object.values(a.fields).every(f=>f.verdict==='approved')).length;
  results.push({game, actions:checked.actions.length, fields:review.examples.length, triplets, counts:receipt.counts,
    ...(proof.recoveryExamples?.length ? {operations:operations.length, recoveries:proof.recoveryExamples.length} : {}),
    reviewSha256:receipt.reviewSha256, proofSha256:receipt.proofSha256, viewerSha256:sha256(installed+payload)});
}
console.log(JSON.stringify({sourceSha:archive.sourceSha,runId:archive.runId,results,
  scope:'Verified correspondence of the separate decisions, evidence locations, native texts and installed viewer data. No browser run or new admission.'},null,2));
