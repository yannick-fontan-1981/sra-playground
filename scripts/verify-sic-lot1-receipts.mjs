/** Verify extracted targeted Actions evidence against the pinned F files, even
 * for earlier runs whose route report did not yet compare eventTrace.
 * Usage from repository root: node scripts/verify-sic-lot1-receipts.mjs DIR SHA GAME,GAME,GAME
 * Checks recoveries separately from numbered commands. Never admits a field. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { orderedLot1Proof } from './sic-lot1-proof-operations.mjs';
import { Lot1OperationLedger, captureLot1Recovery } from './sic-clarity-lot-1-recovery.mjs';
import { createReadStream } from 'node:fs';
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
const fingerprints = {};
for (const name of members) {
  const hash = createHash('sha256');
  let bytes = 0;
  for await (const chunk of createReadStream(nativePath(name))) {
    hash.update(chunk); bytes += chunk.length;
  }
  fingerprints[name] = { sha256: hash.digest('hex'), bytes };
}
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
  const recoveryCount = r.recoveries.reset + r.recoveries.undo;
  const operationCount = r.actions + recoveryCount;
  assert.equal(r.rationaleAudit.recoveryEvents, recoveryCount);
  assert.equal(f.rationaleAudit.operations, operationCount);
  assert.equal(proof.recoveryExamples?.length ?? 0, recoveryCount);
  assert.equal(r.startLevel, 1);
  assert.equal(r.parallelWorkers, 1);
  assert.equal(r.reason, 'target_levels_completed');
  assert.equal(r.rationaleAudit.operations, operationCount);
  assert.equal(r.levels, r.target);
  assert.equal(r.levelStats.length, r.levels);
  const levels = [];
  for (const [i, level] of r.levelStats.entries()) {
    assert.equal(level.level, i+1);
    assert.equal(level.won, true);
    for (const key of ['level','actions','prefixHash','budget']) assert.deepEqual(level[key], f.levelStats[i][key], code+' L'+(i+1)+' '+key);
    levels.push(...Array(level.actions).fill(i+1));
  }
  for (const rows of [levels, proof.examples, view.actions]) assert.equal(rows.length, r.actions);
  assert.equal(reading.chronology.length, operationCount);
  assert.equal(comparisons.examples.length, operationCount * 3);
  const fields = new Map(comparisons.examples.map(row => [row.id, row]));
  assert.equal(fields.size, operationCount * 3);
  const ledger = recoveryCount ? new Lot1OperationLedger(code, sha) : null;
  const anchors = new Map();
  let verifiedNativeLocations = 0;
  function raw(loc, memberIndex) {
    assert.equal(loc.member, members[memberIndex]);
    const bytes = Buffer.alloc(loc.bytes);
    assert.equal(readSync(handles[memberIndex], bytes, 0, loc.bytes, loc.offset), loc.bytes);
    assert.equal(digest(bytes), loc.sha256);
    return bytes;
  }
  for (const [i,{ example:e, record:v }] of orderedLot1Proof(proof, view).entries()) {
    const line = reading.chronology[i];
    const recovery = Boolean(e.operation);
    for (const row of [e,v,line]) {
      assert.equal(row.sequence, e.sequence); assert.equal(row.level, levels[e.sequence-1]);
    }
    if (proof.chronology) {
      assert.equal(line.operationIndex, i+1); assert.equal(line.kind, e.kind);
      assert.equal(line.operation, e.operation ?? null); assert.equal(line.occurrence, e.occurrence ?? null);
    }
    assert.deepEqual(e.phrases, line.phrases);
    assert.deepEqual(e.legacy, line.legacy);
    assert.deepEqual(e.publicBefore.frame, v.before);
    assert.deepEqual(e.publicAfter.frame, v.after);
    if (!recovery) assert.deepEqual(e.command, v.command);
    const locations = recovery ? ['detail','recovery'] : ['detail','executed','acquired'];
    const bytes = Object.fromEntries(locations.map(k => [k, raw(e.locations[k], k === 'detail' ? 1 : 2)]));
    verifiedNativeLocations += locations.length;
    if (ledger) {
      const event = JSON.parse(bytes[recovery ? 'recovery' : 'executed']);
      assert.equal(event.kind, recovery ? 'recovery' : 'executed');
      assert.deepEqual(event.before, e.publicBefore); assert.deepEqual(event.after, e.publicAfter);
      ledger.accept(event, proof.chronology[i].location);
      if (recovery) {
        const target = proof.examples[event.targetAction-1];
        if (event.targetBoard) assert.ok(target && target.sequence <= event.sequence);
        const restored = captureLot1Recovery(ledger.recoveries.at(-1),
          {row:JSON.parse(bytes.detail), location:e.locations.detail}, anchors.get(e.sequence), target?.publicBefore);
        assert.deepEqual(restored, e);
      } else {
        assert.deepEqual(event.command, e.command);
        if (v.recoveries?.length) anchors.set(e.sequence, JSON.parse(bytes.detail));
      }
    }
    for (const c of ['reason','expectation','result']) {
      const row = fields.get(v.fields[c].id);
      assert.ok(row && fields.delete(row.id), 'Each field belongs to exactly one retained operation');
      assert.equal(row.sourceSha, sha); assert.equal(row.channel, c);
      assert.equal(row.sequence, e.sequence); assert.equal(row.level, e.level);
      assert.equal(row.operation, e.operation); assert.equal(row.occurrence, e.occurrence);
      if (recovery) { assert.equal(row.kind, 'recovery'); assert.equal(row.operationIndex, i+1); }
      assert.equal(row.composedText, e.phrases[c]); assert.equal(row.legacyText, e.legacy[c]);
      assert.equal(row.composedTextSha256, e.phrases[c] ? digest(e.phrases[c]) : null);
      assert.deepEqual(row.proof.locations, e.locations);
      assert.equal(row.verdict, 'pending');
    }
  }
  assert.equal(fields.size, 0);
  if (ledger) {
    for (const stop of proof.stops) {
      const event = JSON.parse(raw(stop.location, 2));
      assert.equal(event.kind, 'stop');
      ledger.accept(event, stop.location);
    }
    assert.ok(ledger.verify(r, f).verified);
  }
  checks.push({code, levels:r.levels, actions:r.actions, verifiedNativeLocations,
    ...(recoveryCount ? { operations:operationCount, recoveryLocations:2*recoveryCount,
      recoveries:proof.recoveryExamples.map(({sequence,operation,occurrence,operationIndex,level,targetAction}) =>
        ({sequence,operation,occurrence,operationIndex,level,targetAction})) } : {}),
    baselineReceiptSha256: baseline.sha256, trace:r.trace,eventTrace:r.eventTrace, prefixesAndBudgetsMatchF:true,
    resets:r.recoveries.reset, undos:r.recoveries.undo, pendingFields:comparisons.examples.length});
}
handles.forEach(fd => closeSync(fd));
console.log(JSON.stringify({sourceSha:sha, baselineSha:F, checks, verified:true, editorialApproval:false},null,2));
