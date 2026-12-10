/** Verify extracted targeted Actions evidence against the pinned F files, even
 * for earlier runs whose route report did not yet compare eventTrace.
 * Usage from repository root: node scripts/verify-sic-lot1-receipts.mjs DIR SHA GAME,GAME,GAME
 * Only applies to series without recoveries. Never admits a field. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
const [dir, sha, codes] = process.argv.slice(2);
const F = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';
const games = codes.split(',');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const json = path => JSON.parse(readFileSync(path));
const nativePath = file => join(dir, 'native', file);
const read = file => JSON.parse(file.endsWith('.gz') ? gunzipSync(readFileSync(nativePath(file))) : readFileSync(nativePath(file)));
const manifest = json(join(dir, 'manifest.json'));
const validation = json(join(dir, 'validation/code-validation.json'));
const routes = read('route-comparison.json');
assert.match(sha, /^[0-9a-f]{40}$/);
for (const doc of [manifest, manifest.frozenSource, routes, validation]) assert.equal(doc.sourceSha, sha);
assert.equal(readFileSync(join(dir, 'source-sha.txt'), 'utf8').trim(), sha);
assert.equal(manifest.request.baselineSha, F);
assert.equal(manifest.request.branch, 'codex/sic-clarity-lot-1');
assert.equal(manifest.sourceDirty, false);
assert.equal(manifest.checkoutDirty, false);
assert.deepEqual(manifest.request.games, games);
assert.deepEqual(manifest.baselines.map(b => b.code), games);
assert.deepEqual(routes.games.map(g => g.game), games);
assert.equal(routes.verified, true);
assert.deepEqual(validation.results.map(r => [r.name, r.exitCode]), [['targeted-tests', 0], ['typecheck', 0]]);
const members = ['native.jsonl','native.jsonl.audit.jsonl','native.jsonl.audit-events.jsonl'];
const fingerprints = Object.fromEntries(members.map(name => {
  const bytes = readFileSync(nativePath(name));
  return [name, { sha256: digest(bytes), bytes: bytes.length }];
}));
const receipts = readFileSync(nativePath(members[0]), 'utf8').trim().split('\n').map(s => JSON.parse(s));
assert.deepEqual(receipts.map(r => r.code), games);
const handles = members.map(name => openSync(nativePath(name), 'r'));
const checks = [];
for (const [index, code] of games.entries()) {
  assert.match(code, /^[A-Z0-9]{4}$/);
  const baseline = manifest.baselines[index];
  const ref = 'docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/' + code + '.json';
  assert.equal(baseline.path, ref);
  assert.equal(digest(readFileSync(ref)), baseline.sha256);
  const f = json(ref), r = read(code+'-receipt.json'), route = read(code+'-route-comparison.json');
  const proof = read(code+'-source-proof.json.gz'), comparisons = read(code+'-comparisons.pending.json');
  const view = read('viewer/'+code.toLowerCase()+'.json.gz'), reading = read(code+'-reading.json');
  assert.equal(f.sourceSha, F);
  assert.equal(route.baselineSha, F);
  assert.equal(route.verified, true);
  assert.deepEqual(route, routes.games[index]);
  assert.deepEqual(r, receipts[index]);
  assert.equal(r.checkoutDirty, false);
  assert.equal(r.frozenSourceTreeFingerprint, manifest.frozenSource.sourceTreeFingerprint);
  assert.equal(r.sourceTreeFingerprint, r.frozenSourceTreeFingerprint);
  assert.equal(proof.sourceTreeFingerprint, r.sourceTreeFingerprint);
  assert.equal(proof.routeVerified, true);
  assert.deepEqual(proof.files, fingerprints);
  for (const doc of [proof, comparisons, r]) assert.equal(doc.sourceDirty, false);
  for (const doc of [proof, view, comparisons, reading, route, r]) assert.equal(doc.sourceSha, sha);
  for (const key of ['code','actions','levels','target','trace','eventTrace','recoveries']) assert.deepEqual(r[key], f[key], code+' '+key);
  assert.deepEqual(r.recoveries, {reset:0, undo:0});
  assert.equal(r.startLevel, 1);
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.rationaleAudit.operations, r.actions);
  assert.equal(r.levels, r.target);
  assert.equal(r.levelStats.length, r.levels);
  const levels = [];
  for (const [i, level] of r.levelStats.entries()) {
    assert.equal(level.level, i+1);
    assert.equal(level.won, true);
    for (const key of ['level','actions','prefixHash','budget']) assert.deepEqual(level[key], f.levelStats[i][key], code+' L'+(i+1)+' '+key);
    levels.push(...Array(level.actions).fill(i+1));
  }
  for (const rows of [levels, proof.examples, view.actions, reading.chronology]) assert.equal(rows.length, r.actions);
  assert.equal(comparisons.examples.length, r.actions*3);
  for (const [i,e] of proof.examples.entries()) {
    const v = view.actions[i], line = reading.chronology[i];
    for (const row of [e,v,line]) { assert.equal(row.sequence, i+1); assert.equal(row.level, levels[i]); }
    assert.deepEqual(e.phrases, line.phrases);
    assert.deepEqual(e.legacy, line.legacy);
    assert.deepEqual(e.publicBefore.frame, v.before);
    assert.deepEqual(e.publicAfter.frame, v.after);
    assert.deepEqual(e.command, v.command);
    for (const key of ['detail','executed','acquired']) {
      const loc = e.locations[key], handle = handles[key === 'detail' ? 1 : 2];
      assert.equal(loc.member, members[key === 'detail' ? 1 : 2]);
      const bytes = Buffer.alloc(loc.bytes);
      assert.equal(readSync(handle, bytes, 0, loc.bytes, loc.offset), loc.bytes);
      assert.equal(digest(bytes), loc.sha256);
    }
    for (const [j,c] of ['reason','expectation','result'].entries()) {
      const row = comparisons.examples[3*i+j];
      assert.equal(row.id, v.fields[c].id);
      assert.equal(row.sourceSha, sha);
      assert.equal(row.channel, c);
      assert.equal(row.sequence, i+1);
      assert.equal(row.level, levels[i]);
      assert.equal(row.composedText, e.phrases[c]);
      assert.equal(row.legacyText, e.legacy[c]);
      assert.equal(row.composedTextSha256, e.phrases[c] ? digest(e.phrases[c]) : null);
      assert.deepEqual(row.proof.locations, e.locations);
      assert.equal(row.verdict, 'pending');
    }
  }
  checks.push({code, levels:r.levels, actions:r.actions, verifiedNativeLocations:3*r.actions,
    baselineReceiptSha256: baseline.sha256, trace:r.trace,eventTrace:r.eventTrace, prefixesAndBudgetsMatchF:true,
    resets:r.recoveries.reset, undos:r.recoveries.undo, pendingFields:comparisons.examples.length});
}
handles.forEach(fd => closeSync(fd));
console.log(JSON.stringify({sourceSha:sha, baselineSha:F, checks, verified:true, editorialApproval:false},null,2));
