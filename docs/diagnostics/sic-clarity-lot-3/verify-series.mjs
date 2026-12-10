/** Offline check of the archived lot 3 reviews. No game execution or admissions.
 * Run with Node 24. An editorial verdict comes only from a reviewed field.
 * A changed report, packet, summary, observation, rendering or proposal fails.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolutionSentence, resultClauses } from '../../../src/sic/resolution-language-en.ts';

const read = name => readFileSync(new URL(name, import.meta.url));
const json = name => JSON.parse(read(name));
const hash = data => createHash('sha256').update(data).digest('hex');
const digest = value => hash(JSON.stringify(value));
const channelNames = ['Why', 'Check', 'Observed'];
const proposed = new Set(['propose', 'editorial_pass_proposed_not_admitted', 'candidate_for_common_admission']);
const held = new Set(['hold_legacy', 'retain_legacy_orange', 'keep_prewritten']);
const counts = () => ({ actions: 0, fields: 0, proposed: { Why: 0, Check: 0, Observed: 0 }, totalProposed: 0, keepPrewritten: 0 });

for (const series of process.argv.length > 2 ? process.argv.slice(2) : ['03', '04']) {
  assert.match(series, /^(03|04)$/);
  const index = json('series-' + series + '-verification.json');
  const prefix = 'evidence-' + index.sourceSha.slice(0, 6) + '/';
  const manifest = json(prefix + 'manifest.json');
  for (const key of ['sourceSha', 'runId', 'artifactId', 'artifactSha256']) assert.equal(String(manifest[key]), String(index[key]));
  const files = new Map();
  for (const file of manifest.files) {
    const path = prefix + file.path;
    assert.ok(!files.has(path) && !file.path.includes('..'));
    const raw = read(path);
    assert.equal(hash(raw), file.sha256, path);
    const decoded = path.endsWith('.gz') ? gunzipSync(raw) : raw;
    assert.equal(hash(decoded), file.uncompressedSha256, path);
    files.set(path, decoded);
  }
  const report = JSON.parse(files.get(prefix + 'report.json'));
  assert.equal(report.sourceSha, index.sourceSha);
  assert.equal(report.series, 'series-' + series);
  assert.equal(report.verified, true);
  assert.deepEqual(report.games.map(g => g.code).sort(), Object.keys(index.games).sort());
  const totals = counts();
  const records = new Map(index.actions.map(row => [row.game + '-' + row.action, row]));
  assert.equal(records.size, index.actions.length);
  for (const game of report.games) {
    const g = game.code, record = index.games[g], local = counts();
    const ref = json('../sic-choice-rationale-109/candidate-f-native-receipts/' + g + '.json');
    const native = JSON.parse(files.get(prefix + game.receipt + '.gz'));
    const reading = files.get(prefix + game.reading + '.gz').toString().trim().split('\n').map(JSON.parse);
    assert.equal(native.sourceSha, index.sourceSha);
    assert.equal(native.code, g);
    assert.equal(String(report.runId), String(index.runId));
    assert.ok(game.verified && Object.values(game.comparison.checks).every(Boolean));
    assert.equal(native.sourceTreeFingerprint, report.sourceTreeFingerprint);
    assert.equal(native.sourceDirty, false);
    assert.equal(native.startLevel, 1);
    assert.equal(native.parallelWorkers, 1);
    assert.equal(native.mode, 'sic');
    assert.equal(native.reason, 'target_levels_completed');
    for (const k of ['code', 'levels', 'actions', 'trace', 'recoveries']) assert.deepEqual(native[k], ref[k], g + ' ' + k);
    assert.equal(native.levelStats.length, ref.levelStats.length);
    for (const [i, level] of native.levelStats.entries()) {
      assert.equal(level.actions, ref.levelStats[i].actions);
      assert.deepEqual(level.budget, ref.levelStats[i].budget);
      assert.ok(level.won && level.actions <= level.budget.actions && level.scoredMs <= level.budget.activeTimeMs);
    }
    assert.equal(reading.length, native.actions);
    for (const [i, row] of reading.entries()) {
      assert.equal(row.action, i + 1);
      assert.equal(row.game, g);
      assert.equal(row.proof.sourceSha, index.sourceSha);
    }
    for (const k of channelNames) assert.equal(reading.filter(row => row.candidate[k]).length, game.candidateFields[k]);
    assert.equal(hash(read(record.report)), record.reportSha256);
    const review = json(record.report);
    assert.equal(review.game, g);
    assert.equal(review.nativeSourceSha ?? review.sourceSha, index.sourceSha);
    assert.equal(String(review.runId ?? review.nativeRunId), String(index.runId));
    const actions = review.actions ?? review.fields;
    for (const row of actions) {
      const n = row.globalAction ?? row.action, id = g + '-' + n;
      const entry = records.get(id);
      assert.ok(entry && records.delete(id), id);
      assert.equal(entry.proof, prefix + g + '/action-' + n + '.json.gz');
      const packet = JSON.parse(files.get(entry.proof));
      assert.equal(packet.level, entry.level);
      assert.equal(packet.level, row.level);
      assert.equal(packet.decisionRef, row.decisionRef);
      assert.deepEqual(packet.proof, row.proof);
      for (const [k, v] of Object.entries(reading[n - 1])) assert.deepEqual(packet[k], v, id + ' ' + k);
      const { summary, before, after, proof, palette } = packet;
      assert.equal(digest(summary), proof.summarySha256);
      assert.equal(digest(before), proof.beforeSha256);
      assert.equal(digest(after), proof.afterSha256);
      assert.deepEqual(palette, before.palette);
      assert.deepEqual(packet.choice, summary.choice ?? null);
      assert.deepEqual(packet.facts, summary.choice?.facts ?? null);
      assert.deepEqual(packet.evidence, summary.choice?.evidence ?? []);
      assert.deepEqual(packet.legacy, { Why: summary.rationale ?? null, Check: summary.expected ?? null, Observed: summary.result ?? null });
      const render = clause => clause ? resolutionSentence(clause, palette, summary.choice) ?? null : null;
      assert.deepEqual(packet.candidate, {
        Why: render(summary.reasoning?.why), Check: render(summary.reasoning?.expected),
        Observed: [...new Set(resultClauses(summary).filter(Boolean).map(render).filter(Boolean))].join(' ') || null,
      });
      const passed = {};
      for (const k of channelNames) {
        const field = row.fields[k], verdict = field.review ?? field.verdict;
        assert.equal(field.legacy, packet.legacy[k], id + ' legacy ' + k);
        assert.equal(Object.hasOwn(field, 'candidate') ? field.candidate : field.composed, packet.candidate[k], id + ' composed ' + k);
        assert.ok(field.reason && (held.has(verdict) || proposed.has(verdict)), id + ' verdict ' + k);
        if (series === '04') {
          assert.ok(field.proofPaths.length);
          for (const path of field.proofPaths) {
            const parts = path.replace(/\[(\d+)\]/g, '.$1').split('.');
            let node = packet;
            if (/^A\d+$/.test(parts[0])) {
              const prior = Number(parts.shift().slice(1));
              assert.ok(prior < n && prior > 0, id + ' chronological evidence');
              node = JSON.parse(files.get(prefix + g + '/action-' + prior + '.json.gz'));
            }
            for (const part of parts) {
              assert.ok(node != null && Object.hasOwn(node, part), id + ' ' + path);
              node = node[part];
            }
          }
        }
        if (proposed.has(verdict)) {
          assert.ok(packet.candidate[k] && packet.evidence.length && packet.capturedAt.sequence < n);
          passed[k] = hash(packet.candidate[k]);
        }
      }
      assert.deepEqual(passed, entry.proposedSha256, id + ' proposed text');
      for (const count of [local, totals]) {
        count.actions++;
        count.fields += 3;
        for (const k of Object.keys(passed)) count.proposed[k]++;
        count.totalProposed += Object.keys(passed).length;
        count.keepPrewritten += 3 - Object.keys(passed).length;
      }
    }
    for (const k of Object.keys(local)) assert.deepEqual(local[k], record[k], g + ' ' + k);
  }
  assert.equal(records.size, 0);
  assert.deepEqual(totals, index.totals);
  console.log('Series', series, index.sourceSha, totals.fields, 'reviewed,', totals.totalProposed, 'proposed,', totals.keepPrewritten, 'legacy');
}
