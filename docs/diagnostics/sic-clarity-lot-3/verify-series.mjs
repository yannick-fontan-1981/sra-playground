/** Offline check of the archived lot 3 reviews. No game execution or admissions.
 * Run with Node 24. An editorial verdict comes only from a reviewed field.
 * A changed report, packet, summary, observation, rendering or proposal fails.
 */
import assert from 'node:assert/strict';
import { verifyLastSeries, verifyCentersSupplement } from './verify-series-07.mjs';
import { verifyStackFrames } from './verify-stck-frames.mjs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { resolutionSentence, resultClauses } from '../../../src/sic/resolution-language-en.ts';
import { explanationPresentation } from '../../../src/sic/resolution-explanation-migration.ts';

import { configuredScene } from '../../../src/logos-engine/v6-configured-arrivals.ts';
import { measureArrivalTiming, planTimedArrival, timedNetwork } from '../../../src/sic/shared-arrival-timing.ts';

const read = name => readFileSync(new URL(name, import.meta.url));
const json = name => JSON.parse(read(name));
const hash = data => createHash('sha256').update(data).digest('hex');
const digest = value => hash(JSON.stringify(value));
const channelNames = ['Why', 'Check', 'Observed'];
const proposed = new Set(['propose', 'editorial_pass_proposed_not_admitted', 'candidate_for_common_admission']);
const held = new Set(['hold_legacy', 'retain_legacy_orange', 'keep_prewritten']);
const counts = () => ({ actions: 0, fields: 0, proposed: { Why: 0, Check: 0, Observed: 0 }, totalProposed: 0, keepPrewritten: 0 });

function verifyMarkerAndArrival(files, prefix) {
  const packet = (game, n) => JSON.parse(files.get(prefix + game + '/action-' + n + '.json.gz'));
  const hues = (frame, [x, y, right, bottom]) =>
    [...new Set(frame.slice(y, bottom + 1).flatMap(row => row.slice(x, right + 1)))].sort((a, b) => a - b);
  const approach = packet('SIGN', 105), first = packet('SIGN', 270), last = packet('SIGN', 271);
  const { counter, preparation } = last.proposal.sicSituationCard;
  const markers = frame => preparation.map(box => hues(frame, box));
  const filled = frame => counter.filter(box => String(hues(frame, box)) === '0,14').length;
  assert.equal(approach.facts.markerChoice.moves - approach.facts.movesCompleted, 3);
  assert.equal(approach.facts.filled, 2);
  assert.deepEqual(approach.facts.landing, [39, 25]);
  assert.deepEqual(markers(first.before.frame), [[2, 3], [2, 3]]);
  assert.deepEqual(markers(first.after.frame), [[0, 10], [2, 3]]);
  assert.deepEqual(first.after.frame, last.before.frame);
  assert.equal(last.facts.preparation.evidence, first.receipt.nativeCheck.observationRef);
  assert.equal(last.facts.preparation.changed, 1);
  assert.equal(last.facts.preparationSlots, 2);
  assert.deepEqual(last.facts.preparation.point, last.facts.at);
  assert.equal(filled(first.before.frame), 3);
  assert.equal(filled(first.after.frame), 3);
  assert.deepEqual(markers(last.after.frames[0]), [[0, 10], [0, 10]]);
  assert.equal(filled(last.after.frames[2]), 3);
  assert.equal(filled(last.after.frames[3]), 4);

  const launch = packet('SMLP', 59);
  const { actors, receiver } = launch.facts.scene;
  assert.deepEqual([launch.facts.orders, launch.facts.matchingOrders, launch.facts.ticks], [8, 8, [24]]);
  assert.equal(actors.length, 5);
  assert.deepEqual(receiver, [31, 9]);
  assert.equal(launch.facts.scene.editRef, packet('SMLP', 58).receipt.nativeCheck.observationRef);
  assert.equal(launch.facts.scene.launchRef, packet('SMLP', 51).receipt.nativeCheck.observationRef);
  // Only newly present pixels count. One grid step here is three pixels.
  const near = frame => actors.map(([ink]) => frame.some((row, y) => row.some((v, x) =>
    v === ink && launch.before.frame[y][x] !== ink && Math.abs(x - receiver[0]) + Math.abs(y - receiver[1]) <= 3)));
  assert.ok(!near(launch.after.frames[70]).every(Boolean));
  assert.ok(near(launch.after.frames[71]).every(Boolean));
  assert.ok(!near(launch.after.frames[72]).some(Boolean));
  assert.equal(packet('SMLP', 37).candidate.Check, null);
}

function verifyRecovery(files, prefix, report, review) {
  const payload = file => JSON.parse(files.get(prefix + 'SS01/' + file + '.json.gz'));
  const reset = payload('reset'), packet = n => payload('action-' + n);
  const frontier = payload('frontier');
  const { choice, knownEvidence, before, after, resultFacts, resultClause } = reset;
  assert.equal(reset.sourceSha, report.sourceSha);
  assert.equal(reset.code, 'SS01');
  assert.equal(reset.kind, 'recovery');
  assert.equal(reset.operation, 'reset');
  assert.equal(reset.sequence, 279);
  assert.equal(reset.level, 6);
  assert.equal(choice.capturedAt.sequence, reset.sequence);
  assert.equal(choice.criterion, 'recovery.reset.transport_deadlock');
  assert.equal(choice.capturedAt.observationRef, packet(279).receipt.nativeCheck.observationRef);
  assert.ok(choice.evidence.every(ref => knownEvidence.includes(ref)));
  assert.equal(choice.facts.cause.previous, packet(279).decisionRef);
  assert.equal(choice.facts.cause.configurations, 97);
  assert.deepEqual(choice.facts.cause.repair.remainingPushes, []);
  assert.equal(before.canUndo, true);
  assert.equal(choice.facts.canUndo, false);
  assert.equal(choice.facts.canReset, true);
  assert.deepEqual(before.frame, packet(279).after.frame);
  assert.equal(reset.targetAction, 251);
  assert.deepEqual(reset.targetBoard, packet(251).before.frame);
  assert.deepEqual(after.frame, reset.targetBoard);
  assert.deepEqual(after.frame, packet(280).before.frame);
  assert.equal(before.levelsCompleted, 5);
  assert.equal(after.levelsCompleted, 5);
  assert.equal(after.level, 6);
  assert.equal(resultFacts.targetMatched, true);
  assert.equal(resultFacts.changedPixels, 126);
  assert.equal(before.frame.flat().filter((x, i) => x !== after.frame[Math.floor(i / after.frame[0].length)][i % after.frame[0].length]).length, resultFacts.changedPixels);
  assert.deepEqual(packet(278).after.frame, packet(307).after.frame);
  assert.deepEqual(packet(279).before.frame, packet(308).before.frame);
  assert.equal(packet(279).command.id, 1);
  assert.equal(packet(308).command.id, 2);
  for (const [n, row] of Object.entries(frontier)) assert.deepEqual(row.proof, packet(n).proof);
  for (const n of [280, 308]) {
    const facts = frontier[n].contactFrontierForecast.afterReset;
    assert.equal(facts.excludedPush, choice.facts.cause.edge);
    assert.equal(facts.checkpoint, packet(278).receipt.nativeCheck.boardFingerprint);
    assert.equal(facts.alternativeLength, choice.facts.cause.repair.commands);
  }
  const step = packet(444).facts.step, relay = frontier[444].contactFrontierForecast.relay;
  assert.equal(step.to, relay.local);
  assert.equal(step.peerFrom, relay.remote);
  assert.equal(step.peerTo, relay.remote);
  assert.notEqual(step.to, step.peerTo);
  const event = packet(279).summary.recoveryEvents[0];
  assert.deepEqual(event.choice, choice);
  assert.deepEqual(event.resultClause, resultClause);
  const fallback = event.rationale ?? packet(279).summary.recovery;
  const evidence = new Set(knownEvidence);
  const channels = [['Why', 'reason', choice.clause, fallback], ['Check', 'expectation', choice.expected], ['Observed', 'result', resultClause]];
  for (const [name, field, clause, legacy] of channels) {
    const text = resolutionSentence(clause, before.palette, choice);
    const args = { field, choice, clause, legacy, palette: before.palette, knownEvidence: evidence };
    const shown = explanationPresentation(args);
    const record = review.fields[name];
    assert.equal(text, record.candidate);
    assert.equal(legacy ?? null, record.legacy);
    assert.deepEqual(shown, record.presentation);
    assert.equal(shown.status, name === 'Why' ? 'prewritten' : 'composed_qualified');
    if (name !== 'Why') assert.equal(shown.variant, 'recovery-f-ss01-279');
    const missing = new Set(evidence);
    missing.delete(choice.capturedAt.observationRef);
    assert.notEqual(explanationPresentation({ ...args, knownEvidence: missing }).status, 'composed_qualified');
  }
}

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

function verifyTiming(files, prefix, reading) {
  const packet = n => JSON.parse(files.get(prefix + 'SMLP/action-' + n + '.json.gz'));
  const previous = gunzipSync(read('evidence-804e4e/SMLP/chronological-reading.jsonl.gz')).toString().trim().split('\n').map(JSON.parse);
  const ref = n => packet(n).receipt.nativeCheck.observationRef;
  const changes = [], paired = [];
  let timing, delays, launch, grid, effects;
  for (const [i, current] of reading.entries()) {
    const n = i + 1, p = packet(n), { facts: f, command, before, after } = p;
    const prior = previous[i];
    for (const k of ['level', 'command', 'legacy', 'decisionRef', 'evidence', 'capturedAt']) assert.deepEqual(current[k], prior[k]);
    for (const k of ['beforeSha256', 'afterSha256']) assert.equal(current.proof[k], prior.proof[k]);
    assert.equal(current.candidate.Observed, prior.candidate.Observed);
    if (!f.proof) {
      assert.deepEqual(current.candidate, prior.candidate);
      if (current.criterion === 'shared-arrival.measure' && f.timed) {
        const scene = configuredScene(before.frame) ?? configuredScene(before.frame, grid);
        grid = scene.grid;
        timing = measureArrivalTiming(scene, timedNetwork(scene), after.frames, delays);
        assert.ok(timing);
        launch = n;
        effects = delays ? {} : undefined;
        delays = timing.delays;
      }
      continue;
    }
    changes.push(n);
    assert.equal(prior.candidate.Check, null);
    assert.ok(current.candidate.Check && current.candidate.Why !== prior.candidate.Why);
    const scene = configuredScene(before.frame) ?? configuredScene(before.frame, grid);
    const network = timedNetwork(scene);
    assert.deepEqual(f.proof.start, scene.actors);
    assert.deepEqual(f.scene.actors, packet(launch).facts.scene.actors);
    assert.deepEqual(f.proof.receiver, scene.target);
    assert.deepEqual(f.proof.gates, network.gates.map(({ point, open }) => ({ point, open })));
    assert.equal(f.scene.launchRef, ref(launch));
    assert.equal(p.decisionRef, ref(n - 1));
    if (n > launch + 1) {
      assert.equal(f.proof.previous.ref, ref(n - 1));
      const old = packet(n - 1).facts.proof.gates;
      assert.deepEqual(f.proof.previous.changes, f.proof.gates.filter(g =>
        old.some(prev => String(prev.point) === String(g.point) && prev.open !== g.open)));
    }
    const comparison = { eligible: new Set(), byFirstEdit: new Map() };
    const best = planTimedArrival(scene, network, timing, 96, effects, [], () => false, comparison);
    assert.equal(f.orders, timing.orders.length);
    assert.deepEqual(f.observed, timing.observed);
    assert.deepEqual(f.proof.plan, best.edits);
    assert.equal(f.matchingOrders, best.matchingOrders);
    assert.equal(f.baselineMatching, comparison.current.matchingOrders);
    assert.deepEqual(f.ticks, best.ticks);
    assert.deepEqual(f.proof.options, [...comparison.byFirstEdit].map(([first, v]) => ({ first, matches: v.matchingOrders, edits: v.edits })));
    if (command.id === 6) {
      assert.deepEqual([command.data.x, command.data.y], best.edits[0].point);
      const returned = configuredScene(after.frame, grid);
      assert.deepEqual(returned.actors, scene.actors);
      assert.deepEqual(returned.target, scene.target);
      const next = timedNetwork(returned);
      const toggles = network.gates.filter(g => next.gates.some(q =>
        String(g.point) === String(q.point) && g.open !== q.open)).map(g => g.point);
      assert.deepEqual(toggles, best.edits[0].toggles);
      if (toggles.length === 2) paired.push(n);
      if (effects) effects[String(best.edits[0].point)] = toggles;
    } else {
      assert.equal(n, 37);
      assert.equal(command.id, 5);
      assert.deepEqual([f.orders, f.matchingOrders, f.ticks, f.edits], [12, 8, [18], 0]);
      assert.ok(f.proof.options.some(o => o.matches === 8 && o.edits > 0));
    }
  }
  assert.deepEqual(paired, [42, 48, 56]);
  assert.deepEqual(changes, [33,34,35,36,37,39,40,41,42,43,46,47,48,49,52,53,54,55,56,57,58]);
}

function verifyTimingText(files, prefix, reading, review, series) {
  const previous = gunzipSync(read('evidence-4d1632/SMLP/chronological-reading.jsonl.gz')).toString().trim().split('\n').map(JSON.parse);
  const changes = [];
  const corrected = series === '05d';
  const priorSeries = corrected && gunzipSync(read('evidence-538305/SMLP/chronological-reading.jsonl.gz')).toString().trim().split('\n').map(JSON.parse);
  for (const [i, row] of reading.entries()) {
    const n = i + 1;
    const prior = previous[i];
    const packet = JSON.parse(files.get(prefix + 'SMLP/action-' + n + '.json.gz'));
    const earlier = JSON.parse(gunzipSync(read('evidence-4d1632/SMLP/action-' + n + '.json.gz')));
    assert.deepEqual(packet.facts, earlier.facts);
    if (corrected) {
      const old = priorSeries[i];
      for (const k of ['level', 'command', 'legacy', 'decisionRef', 'evidence', 'capturedAt', 'continuation']) assert.deepEqual(row[k], old[k]);
      for (const k of ['beforeSha256', 'afterSha256']) assert.equal(row.proof[k], old.proof[k]);
      for (const k of ['Check', 'Observed']) assert.equal(row.candidate[k], old.candidate[k]);
      if (row.criterion !== 'shared-arrival.prepare-timing') assert.equal(row.candidate.Why, old.candidate.Why);
      else assert.notEqual(row.candidate.Why, old.candidate.Why);
    }
    for (const k of ['Check', 'Observed']) assert.equal(row.candidate[k], prior.candidate[k]);
    if (row.criterion !== 'shared-arrival.prepare-timing') {
      assert.equal(row.candidate.Why, prior.candidate.Why);
      continue;
    }
    changes.push(n);
    const goal = resolutionSentence(packet.choice.goal, packet.palette, packet.choice);
    assert.ok(goal);
    assert.ok(row.candidate.Why !== prior.candidate.Why);
    const verdict = review.actions.find(a => a.globalAction === n).fields.Why.review;
    if (!corrected) {
      assert.ok(row.candidate.Why.endsWith(goal + ' ' + goal));
      assert.equal(verdict, 'hold_legacy');
      continue;
    }
    assert.equal(row.candidate.Why.split(goal).length, 2, 'single goal at A' + n);
    assert.equal(verdict, 'propose');
    const edit = packet.facts.proof.plan[0];
    if (edit.toggles.length === 2) {
      const next = reading[i + 1].candidate.Why;
      const other = edit.toggles.find(point => String(point) !== String(edit.point));
      assert.ok(row.candidate.Why.includes('The same click would close the passage at pixel (' + (other[0]+1) + ', ' + (other[1]+1) + ').'));
      for (const [x, y] of edit.toggles) {
        const point = 'pixel (' + (x+1) + ', ' + (y+1) + ')';
        assert.ok(row.candidate.Why.includes(point) && next.includes(point));
      }
    }
  }
  assert.deepEqual(changes, [33,34,35,36,39,40,41,42,43,46,47,48,49,52,53,54,55,56,57,58]);
}

function verifyStackReplay(files, prefix, reading, series) {
  const packet = n => JSON.parse(files.get(prefix + 'STCK/action-' + n + '.json.gz'));
  verifyStackFrames(packet, series);
  assert.equal(reading.length, 52);
  const firstRun = packet(50);
  assert.equal(firstRun.facts.round.editCount, 9);
  assert.equal(firstRun.facts.round.initialLayers, packet(41).facts.round.initialLayers);
  if (series === '06b') {
    assert.match(firstRun.candidate.Why, /other stacks have 20 layers/);
    return;
  }
  const old = gunzipSync(read('evidence-57d961/STCK/chronological-reading.jsonl.gz')).toString().trim().split('\n').map(JSON.parse);
  const changes = { Why: [], Check: [], Observed: [] };
  for (const [i, current] of reading.entries()) {
    const prior = old[i];
    for (const k of ['level', 'command', 'legacy', 'decisionRef', 'evidence', 'capturedAt', 'continuation']) assert.deepEqual(current[k], prior[k]);
    for (const k of ['beforeSha256', 'afterSha256']) assert.equal(current.proof[k], prior.proof[k]);
    for (const k of channelNames) if (current.candidate[k] !== prior.candidate[k]) changes[k].push(i+1);
  }
  assert.deepEqual(changes, { Why: [7,8,9,10,50], Check: [9,10], Observed: [] });
  assert.match(firstRun.candidate.Why, /other stacks had 20 layers before the first edit/);
  for (const n of [7,8]) {
    const p = packet(n);
    assert.deepEqual(p.facts.point, [p.command.data.x,p.command.data.y]);
    assert.equal(p.facts.interaction, true);
    assert.equal(p.facts.cost.edits, 9-n);
    assert.equal(p.facts.cost.runs, 2);
    assert.match(p.candidate.Why, /Insert the instruction at pixel \(47, 57\).*when the stacks touch/);
  }
}

for (const series of process.argv.length > 2 ? process.argv.slice(2) : ['03', '04', '04b', '05', '05b', '05c', '05d', '06', '06b', '06c', '07']) {
  assert.match(series, /^(03|04|04b|05|05b|05c|05d|06|06b|06c|07)$/);
  const index = json('series-' + series + '-verification.json');
  assert.equal(index.series, series);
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
  // Keep the failed receipt as evidence. Only the two complete runs may
  // contribute decisions. A retry has its own source, report and index.
  assert.equal(report.verified, series !== '06');
  const accepted = report.games.filter(game => game.verified);
  if (series === '06') {
    assert.equal(index.sourceSha, '8618ee8cb0427c2986d7b9effb312e741e1f1416');
    assert.equal(String(report.runId), '48573279281');
    assert.deepEqual(accepted.map(g => g.code), ['SS05', 'SU15']);
    const rejected = report.games.filter(g => !g.verified);
    assert.deepEqual(rejected.map(g => g.code), ['STCK']);
    const failed = JSON.parse(files.get(prefix + rejected[0].receipt + '.gz'));
    assert.equal(failed.sourceSha, index.sourceSha);
    assert.equal(failed.status, 'error');
    assert.match(failed.message, /^Native state requires explicit JSON values/);
    assert.deepEqual(failed.levelStats.map(l => [l.actions, l.won]), [[3, true], [4, false]]);
    assert.deepEqual(manifest.excluded, [{ code: 'STCK', reason: failed.message, actions: 7, levels: 1 }]);
    assert.deepEqual(index.excluded, manifest.excluded);
    const last = JSON.parse(files.get(prefix + 'STCK/action-7.json.gz'));
    assert.equal(last.action, 7);
    assert.deepEqual(last.command, { id: 6, data: { x: 46, y: 56 } });
    assert.deepEqual(last.candidate, { Why: null, Check: null, Observed: null });
  } else {
    assert.equal(accepted.length, report.games.length);
  }
  assert.deepEqual(accepted.map(g => g.code).sort(), Object.keys(index.games).sort());
  if (series === '05') {
    assert.equal(hash(read(index.recovery.report)), index.recovery.reportSha256);
    const recovery = json(index.recovery.report);
    assert.equal(recovery.sourceSha, index.sourceSha);
    assert.equal(recovery.runId, index.runId);
    assert.equal(hash(files.get(recovery.proof)), recovery.sha256);
    assert.equal(files.get(recovery.proof).length, recovery.bytes);
    verifyRecovery(files, prefix, report, recovery);
    verifyMarkerAndArrival(files, prefix);
    const proposal = json('ss01-source-review.json').integrationOnly;
    assert.equal(hash(read(proposal.file)), proposal.sha256);
    assert.equal(proposal.appliedToBranch, false);
  }
  const totals = counts();
  const records = new Map(index.actions.map(row => [row.game + '-' + row.action, row]));
  assert.equal(records.size, index.actions.length);
  for (const game of accepted) {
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
    if (['05b', '05c', '05d'].includes(series)) verifyTiming(files, prefix, reading);
    if (series === '07' && g === 'WEAV') {
      const extra = read('weav-centers-e88dfd.json.gz');
      assert.equal(hash(extra), '47da6f322c3991b6198d74d35dfb11c3f1c8e1521bcd561616744a9288acf9ba');
      verifyCentersSupplement(JSON.parse(gunzipSync(extra)), reading, digest);
    }
    if (series === '07') verifyLastSeries(g, n => JSON.parse(files.get(prefix + g + '/action-' + n + '.json.gz')), reading);
    if (['06b', '06c'].includes(series)) verifyStackReplay(files, prefix, reading, series);
    if (['05c', '05d'].includes(series)) verifyTimingText(files, prefix, reading, review, series);
    if (series === '04b') verifySlotRevision(files, prefix, reading, review);
    if (['05','05b','05c','05d','06','06b','06c', '07'].includes(series)) {
      assert.equal(native.eventTrace, ref.eventTrace);
      assert.equal(native.rationaleAudit.recoveryEvents, g === 'SS01' ? 1 : 0);
    }
    const actions = review.actions ?? review.fields;
    const expectedCandidates = [];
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
      if (['04b', '05', '05b', '05c', '05d', '06', '06b', '06c', '07'].includes(series)) {
        for (const key of ['command', 'criterion', 'evidence', 'capturedAt', 'continuation']) assert.deepEqual(row[key], packet[key], id + ' ' + key);
        assert.equal(row.packet, entry.proof);
        assert.equal(row.levelAction, n - game.counts.slice(0, row.level - 1).reduce((sum, count) => sum + count, 0));
      }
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
        if (['05d','06b','06c', '07'].includes(series)) {
          assert.equal(field.textSha256, packet.candidate[k] === null ? null : hash(packet.candidate[k]));
          assert.equal(field.legacySha256, packet.legacy[k] === null ? null : hash(packet.legacy[k]));
          if (k !== 'Observed') assert.ok(field.proofPaths.every(p => /^A\d+\./.test(p) || !/^(after|receipt|summary\.result)\b/.test(p)));
        }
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
          expectedCandidates.push({ game: g, level: packet.level, action: n, channel: k, sourceSha: index.sourceSha,
            criterion: packet.criterion, textSha256: passed[k] });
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
    if (['04b', '05', '05b', '05c', '05d', '06', '06b', '06c', '07'].includes(series)) {
      assert.equal(review.whiteAdmissionsAdded, 0);
      const byAction = (a, b) => a.action - b.action || a.channel.localeCompare(b.channel);
      assert.deepEqual(review.admissionCandidates.sort(byAction), expectedCandidates.sort(byAction));
      assert.deepEqual(review.countsInReviewedScope.proposedEditorialPasses, local.proposed);
      assert.equal(review.countsInReviewedScope.retainLegacy, local.keepPrewritten);
    }
    for (const k of Object.keys(local)) assert.deepEqual(local[k], record[k], g + ' ' + k);
  }
  assert.equal(records.size, 0);
  assert.deepEqual(totals, index.totals);
  console.log('Series', series, index.sourceSha, totals.fields, 'reviewed,', totals.totalProposed, 'proposed,', totals.keepPrewritten, 'legacy');
}

// A superseded reading is still verified above. Count one version per game
// in the current 03–07 scope. Earlier reviews and recovery are separate.
if (process.argv.length === 2) {
  const active = new Map();
  for (const series of ['03','04','04b','05','05d','06','06c','07']) {
    const index = json('series-' + series + '-verification.json');
    for (const [game, record] of Object.entries(index.games)) {
      if (active.has(game)) assert.equal({LP85:'04b', SMLP:'05d'}[game], series);
      active.set(game, record);
    }
  }
  const current = counts();
  for (const row of active.values()) {
    for (const key of ['actions','fields','totalProposed','keepPrewritten']) current[key] += row[key];
    for (const key of channelNames) current.proposed[key] += row.proposed[key];
  }
  assert.equal(active.size, 16);
  assert.deepEqual(current, {actions:577, fields:1731, proposed:{Why:194,Check:283,Observed:2},
    totalProposed:479, keepPrewritten:1252});
  console.log('Series 03–07, one version per game', current);
  (await import('./verify-updates.mjs')).verifyUpdates(active);

  const cava = json('cava-native-review-4ebc92.json');
  assert.deepEqual(cava.transferReview.map(a => a.action), [39,41,72,74,76]);
  assert.equal(cava.admissionCandidates.length, 10);
  for (const action of cava.transferReview) {
    const bytes = read(action.packet.path.split('/').slice(3).join('/'));
    const decoded = gunzipSync(bytes), packet = JSON.parse(decoded);
    assert.equal(hash(bytes), action.packet.sha256);
    assert.equal(hash(decoded), action.packet.decodedSha256);
    assert.equal(packet.proof.sourceSha, cava.nativeSourceSha);
    assert.equal(action.action, packet.action);
    assert.deepEqual(packet.proof, action.proof);
    for (const key of ['before','after','summary']) assert.equal(digest(packet[key]), packet.proof[key+'Sha256']);
    for (const key of channelNames) {
      const field = action.fields[key];
      assert.equal(field.legacy, packet.legacy[key]);
      assert.equal(field.native4ebc92, packet.candidate[key]);
      assert.equal(field.nativeTextSha256, hash(packet.candidate[key]));
      const proposal = cava.admissionCandidates.find(a => a.action === packet.action && a.channel === key);
      if (key === 'Observed') assert.equal(proposal, undefined);
      else assert.equal(proposal.textSha256, field.nativeTextSha256);
    }
  }
  const patch = json('syme-source-review.json').patch;
  assert.equal(patch.appliedToLot, false);
  assert.equal(hash(read(patch.path)), patch.sha256);
}
