// Run from the repository root. Reconcile each reviewed field with its own
// decision, including the cross-action references used in hindsight by reviewers.
// No replay, text generation or editorial admission.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const root = 'docs/diagnostics/sic-clarity-lot-1/';
const read = path => JSON.parse(readFileSync(root + path));
const sha256 = data => createHash('sha256').update(data).digest('hex');
const canonical = value => !value || typeof value !== 'object' ? value
  : Array.isArray(value) ? value.map(canonical)
    : Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
const hash = value => sha256(JSON.stringify(canonical(value)));
const channels = ['reason', 'expectation', 'result'];

// FUIT stores a snapshot of the facts themselves, instead of an array of paths.
function snapshot(a, channel) {
  if (channel === 'result') return { nativeCheck: a.receipt.nativeCheck,
    publicAfterSha256: a.publicAfterSha256, officialCompletion: a.officialCompletion };
  const f = a.choice.facts, p = f.projected;
  return { mechanism: f.mechanism, milestone: f.milestone, routeLength: f.routeLength,
    projectedActor: p.actor, projectedTargets: p.peers ?? [p.peer], projectedHeld: p.held ?? null,
    capturedAt: a.choice.capturedAt.observationRef };
}

function resolve(rows, a, row, path) {
  // A8 refers to action 8. examples[8] is the ninth proof record.
  const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.');
  let sequence = a.sequence;
  if (/^A\d+$/.test(parts[0])) sequence = Number(parts.shift().slice(1));
  else if (parts[0] === 'examples') { parts.shift(); sequence = Number(parts.shift()) + 1; }
  let part = rows[sequence - 1];
  assert.equal(part?.sequence, sequence, row.id + ' ' + path);
  assert.ok(parts.length > 0);
  for (const key of parts) {
    assert.ok(part != null && Object.hasOwn(part, key), row.id + ' ' + path);
    part = part[key];
  }
  // Some rejected Observed entries explain why the following decision is
  // hard to follow. These links are review notes, never grounds for admission.
  if (sequence > a.sequence)
    assert.deepEqual([row.channel, row.verdict], ['result', 'rejected'], row.id);
  return sequence;
}

function checkSecondSteps(rows) {
  const walks = rows.filter(a => a.choice.facts.kind === 'walk');
  const seconds = walks.filter(a => a.choice.capturedAt.stepIndex === 1);
  const numbers = values => values.map(a => a.sequence);
  assert.deepEqual(numbers(seconds), [126, 131, 134, 137, 147, 149, 151]);
  assert.deepEqual(numbers(walks.filter(a => a.receipt.nativeCheck.matched === false)), numbers(seconds));
  const meter = frame => frame[62].slice(16, 43).filter(ink => ink === 6).length;
  return seconds.map(a => {
    const first = rows[a.sequence - 2];
    assert.equal(first.choice.capturedAt.stepIndex, 0);
    const start = first.receipt.decision, next = a.receipt.decision;
    assert.equal(start.planRevision, first.sequence);
    assert.equal(next.planRevision, start.planRevision);
    assert.deepEqual([start.stepIndex, next.stepIndex], [0, 1]);
    assert.ok(start.steps.length >= 2);
    assert.deepEqual(next.steps, start.steps.slice(1));
    const reserve = [first.publicBefore.frame, a.publicBefore.frame, a.publicAfter.frame].map(meter);
    assert.deepEqual(reserve, [first.choice.facts.beforeEnergy, a.choice.facts.beforeEnergy, a.choice.facts.afterEnergy]);
    assert.deepEqual(reserve, [reserve[0], reserve[0] - 1, reserve[0] - 2]);
    assert.equal(a.receipt.nativeCheck.reason, 'inventory_route_return_contradicted');
    return { action: a.sequence, reserve };
  });
}

function check(short, sourceSha, { game, actions, reviewSha256, proofSha256 }) {
  const blob = readFileSync(root + 'native-' + short + '/' + game + '-source-proof.json.gz');
  const editorial = readFileSync(root + 'reviews-' + short + '/' + game + '-editorial-' + short + '.json');
  assert.equal(sha256(blob), proofSha256);
  assert.equal(sha256(editorial), reviewSha256);
  const proof = JSON.parse(gunzipSync(blob)), review = JSON.parse(editorial);
  for (const file of [proof, review]) {
    assert.equal(file.sourceSha, sourceSha);
    assert.equal(file.sourceDirty, false);
  }
  assert.equal(proof.examples.length, actions);
  const fields = new Map(review.examples.map(row => [row.sequence + '/' + row.channel, row]));
  assert.equal(fields.size, 3 * actions);
  assert.equal(fields.size, review.examples.length);
  const counts = { paths: 0, snapshotValues: 0, earlier: 0, laterReviewOnly: 0 };
  const approved = { reason: 0, expectation: 0, result: 0 };
  for (const [i, a] of proof.examples.entries()) {
    assert.equal(a.sequence, i + 1);
    assert.equal(a.choice.capturedAt.sequence, i);
    assert.equal(hash(a.publicBefore), a.publicBeforeSha256);
    assert.equal(hash(a.publicAfter), a.publicAfterSha256);
    if (i) assert.equal(proof.examples[i - 1].publicAfterSha256, a.publicBeforeSha256);
    for (const channel of channels) {
      const row = fields.get(a.sequence + '/' + channel);
      assert.equal(row.level, a.level);
      assert.equal(row.sourceSha, sourceSha);
      assert.equal(row.composedText, a.phrases[channel]);
      assert.equal(row.legacyText, a.legacy[channel]);
      if (row.verdict === 'approved') {
        assert.ok(a.machineChecks.capturedBeforeCommand && a.machineChecks.evidenceAvailableBeforeCommand);
        assert.ok(a.machineChecks.capturedClauseRendersExactText);
        assert.ok(row.composedText?.trim());
        ++approved[channel];
      } else {
        assert.equal(row.verdict, 'rejected');
        assert.ok(row.legacyText?.trim());
      }
      const refs = row.reviewedSourceFacts;
      if (game === 'FUIT') {
        assert.deepEqual(refs, snapshot(a, channel), row.id);
        counts.snapshotValues += Object.keys(refs).length;
        continue;
      }
      assert.ok(Array.isArray(refs) && refs.length > 0, row.id);
      for (const path of new Set(refs)) {
        const seq = resolve(proof.examples, a, row, path);
        if (seq < a.sequence) ++counts.earlier;
        if (seq > a.sequence) ++counts.laterReviewOnly;
        ++counts.paths;
      }
    }
  }
  return { game, actions, fields: fields.size, approved, hashes: actions * 2, joins: actions - 1, ...counts,
    ...(game === 'KEYD' ? { secondStepDisagreements: checkSecondSteps(proof.examples) } : {}) };
}

const series = ['42e7cd34', '17ead5ea', '1cbf184b', '73aa8ed0'].map(short => {
  const { sourceSha, runId, results } = read('reviews-' + short + '/audit.json');
  assert.equal(sourceSha.slice(0, 8), short);
  return { sourceSha, runId, games: results.map(r => check(short, sourceSha, r)) };
});
const games = series.flatMap(s => s.games);
assert.equal(new Set(games.map(g => g.game)).size, 12);
const totals = Object.fromEntries(['actions', 'fields', 'hashes', 'joins', 'paths', 'snapshotValues', 'earlier', 'laterReviewOnly']
  .map(key => [key, games.reduce((sum, g) => sum + g[key], 0)]));
totals.approved = Object.fromEntries(channels.map(c => [c, games.reduce((sum, g) => sum + g.approved[c], 0)]));
totals.inherited = totals.fields - Object.values(totals.approved).reduce((a,b) => a+b, 0);
console.log(JSON.stringify({ totals, series }, null, 2));
