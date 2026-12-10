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

function verifySlotRevision(files, prefix, reading, review) {
  const packet = n => JSON.parse(files.get(prefix + 'LP85/action-' + n + '.json.gz'));
  const measured = JSON.parse(files.get(prefix + 'LP85/measurements.json.gz'));
  const previous = gunzipSync(read('evidence-b6a4e4/LP85/chronological-reading.jsonl.gz')).toString().trim().split('\n').map(JSON.parse);
  const changed = { Why: [], Check: [], Observed: [] };
  assert.equal(reading.length, previous.length);
  for (const [i, current] of reading.entries()) {
    const prior = previous[i];
    for (const k of ['level', 'command', 'legacy', 'evidence', 'capturedAt', 'decisionRef', 'continuation']) assert.deepEqual(current[k], prior[k]);
    for (const k of ['beforeSha256', 'afterSha256']) assert.equal(current.proof[k], prior.proof[k]);
    for (const k of channelNames) if (current.candidate[k] !== prior.candidate[k]) changed[k].push(i + 1);
  }
  assert.deepEqual(changed, review.verified.changedCandidatesAgainstSeries04);
  assert.deepEqual(changed.Why, [12, 82, 183, 184, 185]);
  assert.deepEqual(changed.Observed, []);
  for (const n of [61, 182, 189]) assert.deepEqual(packet(n).candidate, previous[n - 1].candidate);
  const ref = n => packet(n).receipt.nativeCheck.observationRef;
  const control = n => packet(n).facts.control;
  const model = (n, tested) => measured[n].models[JSON.stringify(control(tested))];
  function colors(n, frame) {
    const { positions, size } = measured[n].board;
    return positions.map(([x, y]) => {
      const value = frame[y][x];
      for (let dx = 0; dx < size; dx++) for (let dy = 0; dy < size; dy++) assert.equal(frame[y + dy][x + dx], value);
      return value;
    });
  }
  for (const [n, source] of Object.entries(measured)) assert.deepEqual(source.proof, packet(n).proof);
  assert.deepEqual(control(10), control(12));
  assert.notDeepEqual(control(11), control(12));
  assert.equal(packet(12).facts.modelRef, ref(10));
  assert.equal(model(12, 10).permutations.length, 2);
  assert.equal(model(13, 12).permutations.length, 1);
  const failed = packet(182), before = colors(182, failed.before.frame), actual = colors(182, failed.after.frames[0]);
  const options = model(182, 182).permutations;
  assert.equal(options.length, 1);
  const projected = options[0].map(i => before[i]);
  assert.deepEqual(projected, failed.proposal.route[failed.capturedAt.stepIndex].prediction);
  const firstMismatch = projected.findIndex((v, i) => v !== actual[i]);
  assert.ok(firstMismatch >= 0);
  assert.deepEqual(failed.facts.projection.focus.point, measured[182].board.positions[firstMismatch]);
  assert.equal(failed.receipt.nativeCheck.matched, false);
  assert.equal(failed.facts.revision, undefined);
  for (const n of [183, 184, 185]) {
    const { facts, evidence, proposal } = packet(n), r = facts.revision;
    assert.equal(r.layout, measured[182].layout);
    assert.equal(r.layout, measured[n].layout);
    assert.deepEqual(r.control, control(182));
    assert.deepEqual(r.point, failed.facts.projection.focus.point);
    assert.deepEqual([r.predicted, r.observed], [projected[firstMismatch], actual[firstMismatch]]);
    assert.deepEqual([r.predicted, r.observed], [11, 1]);
    assert.equal(r.remaining, 0);
    assert.equal(model(n, 182).permutations.length, 0);
    assert.equal(model(n, 182).evidence, ref(182));
    assert.equal(r.returnRef, ref(182));
    assert.ok(evidence.includes(r.returnRef));
    assert.equal(measured[n].routeSupported, n === 185);
    assert.deepEqual(r.path, n === 185 ? proposal.route.map(l => l.control) : []);
    assert.equal(r.measurements.length, n - 183);
    for (const [index, m] of r.measurements.entries()) {
      const k = 183 + index, source = model(n, k), trial = packet(k);
      assert.deepEqual(m, { control: control(k), returnRef: ref(k) });
      assert.ok(evidence.includes(m.returnRef));
      assert.equal(source.evidence, ref(k));
      assert.equal(source.permutations.length, 1);
      const prior = colors(k, trial.before.frame);
      assert.deepEqual(source.permutations[0].map(i => prior[i]), colors(k, trial.after.frames[0]));
      if (n === 185) assert.ok(r.path.some(c => digest(c) === digest(m.control)));
    }
  }
  assert.equal(packet(185).facts.routeLength, 5);
  assert.equal(packet(185).facts.compared.filter(o => o.clicks === 5).length, 2);
  assert.equal(packet(186).facts.revision, undefined);
  const final = colors(189, packet(189).after.frames[0]);
  assert.deepEqual(measured[189].board.targetValues.map(([slot]) => final[slot]), [11, 11, 11]);
}

for (const series of process.argv.length > 2 ? process.argv.slice(2) : ['03', '04', '04b']) {
  assert.match(series, /^(03|04|04b)$/);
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
    if (series === '04b') verifySlotRevision(files, prefix, reading, review);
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
        if (series !== '03') {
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
