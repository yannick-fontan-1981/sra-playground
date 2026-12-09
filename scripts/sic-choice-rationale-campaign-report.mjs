// Verify and aggregate every action in every lot. Missing receipts never become zero gaps.
// node scripts/sic-choice-rationale-campaign-report.mjs PARTS OUT ATTEMPT SOURCE_SHA
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { artifactEntries, artifactJson as json, artifactLines as lines, artifactDigest as fileDigest } from './sic-choice-rationale-artifact.mjs';

export const countKeys = ['actions', 'unavailable', 'missingWhy', 'restatedPlan', 'missingChoice',
  'invalidChoice', 'untraceableEvidence', 'futureEvidence', 'foreignEvidence', 'unreviewed', 'qualified', 'gaps'];
const emptyCounts = () => Object.fromEntries(countKeys.map(key => [key, 0]));
const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const explanationChannels = ['reason', 'expectation', 'result'];
const explanationStatuses = ['composed_qualified', 'prewritten', 'absent'];
/** The counters are a reviewed declaration, bound to a retained proof index and
 * compiled registry. Neither the declaration nor a matching hash qualifies prose
 * on its own. A missing independent channel review always leaves the gate open. */
export async function readExplanationChannelsReview(directory) {
  const reviewPath = join(directory, 'explanation-channels-review.json');
  if (!existsSync(reviewPath)) return { review: null, validation: { verified: false, problem: 'independent_channel_review_missing' } };
  let review = null;
  try {
    review = await json(reviewPath);
    assert.equal(review.schema, 'sic.explanation-channels-review.v1', 'independent channel review schema');
    assert.match(review.sourceSha, /^[0-9a-f]{40}$/, 'review source SHA');
    for (const field of ['proofIndexSha256', 'registrySha256']) assert.match(review[field], /^[0-9a-f]{64}$/, field);
    const proofPath = join(directory, 'explanation-channels-proof-index.json');
    const registryPath = join(directory, 'explanation-channels-registry.json');
    const proof = await fileDigest(proofPath), registry = await fileDigest(registryPath);
    assert.equal(proof.sha256, review.proofIndexSha256, 'channel proof index digest');
    assert.equal(registry.sha256, review.registrySha256, 'channel compiled registry digest');
    assert.equal((await json(registryPath)).schema, 'sic.choice-reviewed-registry.v1', 'compiled semantic registry schema');
    // A valid JSON proof is required, even when all channel counts are zero.
    const index = await json(proofPath);
    assert.equal(index.sourceSha, review.sourceSha, 'channel proof source SHA');
    const counts = index.counts ?? index, channels = index.channels ?? index.fields;
    for (const field of ['actions', 'recoveries']) {
      assert.ok(Number.isSafeInteger(review[field]) && review[field] >= 0, `${field} review count`);
      assert.equal(counts[field], review[field], `${field} proof count`);
    }
    assert.equal(review.operations, review.actions + review.recoveries, 'all actions and recoveries are in the review');
    for (const channel of explanationChannels) {
      const declared = review.channels?.[channel], indexed = channels?.[channel];
      assert.ok(declared && indexed, `${channel}: independent proof counters`);
      for (const status of explanationStatuses) {
        assert.ok(Number.isSafeInteger(declared[status]) && declared[status] >= 0, `${channel}/${status} review count`);
        assert.equal(indexed[status], declared[status], `${channel}/${status} proof count`);
      }
      assert.equal(explanationStatuses.reduce((sum, status) => sum + declared[status], 0), review.operations,
        `${channel}: every operation, including recovery`);
      assert.equal(indexed.structured_qualification_pending ?? 0, declared.structured_qualification_pending ?? 0,
        `${channel}: pending qualification remains explicit`);
    }
    return { review, validation: { verified: true, reviewSha256: (await fileDigest(reviewPath)).sha256,
      proofIndexSha256: proof.sha256, registrySha256: registry.sha256 } };
  } catch (error) {
    return { review, validation: { verified: false, problem: String(error.message ?? error) } };
  }
}
const publicReturnHash = observation => observation
  && Array.isArray(observation.frame) && Array.isArray(observation.frames)
  && Number.isInteger(observation.level) && Number.isInteger(observation.levelsCompleted)
  && typeof observation.state === 'string'
  ? hash([observation.frame, observation.frames, observation.level, observation.levelsCompleted, observation.state]) : null;
export function selectReceiptDirectory(names, prefix, attempt) {
  const candidates = names.filter(name => name.startsWith(prefix)).map(name => ({ name, suffix: name.slice(prefix.length) }))
    .filter(({ suffix }) => /^[1-9]\d*$/.test(suffix)).map(item => ({ ...item, attempt: Number(item.suffix) }))
    .filter(item => Number.isSafeInteger(item.attempt) && item.attempt <= attempt);
  assert.ok(candidates.length, `Missing receipt: ${prefix}`);
  return candidates.reduce((best, candidate) => candidate.attempt > best.attempt ? candidate : best).name;
}
/** Pick provenance from the frozen repair plan, never from a preferred verdict. */
export function baselineLotSource(primary, retained, label) {
  if (!primary.replayLots || primary.replayLots.includes(label)) return primary;
  assert.ok(primary.retainedBaseline && retained, `${label}: missing declared retained baseline`);
  assert.equal(retained.sourceSha, primary.retainedBaseline.campaignSha, `${label}: retained instrumentation source`);
  assert.ok(!retained.replayLots || retained.replayLots.includes(label), `${label}: retained inventory did not execute this lot`);
  return retained;
}
export function addActionAudit(counts, row) {
  assert.equal(row.kind, 'action');
  assert.equal(typeof row.audit?.qualified, 'boolean', 'every executed action requires an explicit audit verdict');
  assert.ok(Array.isArray(row.audit.reasons), 'audit reasons must be retained');
  assert.equal(row.audit.status, row.audit.qualified ? 'qualified' : 'gap', 'consistent audit status');
  assert.equal(row.audit.qualified, row.audit.reasons.length === 0, 'a listed gap cannot be qualified');
  counts.actions++;
  for (const key of countKeys) if (!['actions', 'gaps'].includes(key)) counts[key] += Number(Boolean(row.audit[key]));
  counts.gaps += Number(!row.audit.qualified);
}
function detailBucket() {
  return { counts: emptyCounts(), sequences: new Set(), actions: [], recoveries: [], stops: [],
    levels: new Map(), families: new Map(), reasons: {}, examples: [], projections: 0, summary: null };
}
const levelBucket = () => ({ counts: emptyCounts(), families: {} });
const availableChoice = row => row.decision?.resolutionEvidence?.choice ?? row.decision?.choice ?? row.rawChoice ?? null;
async function readDetailFile(path, allowedCodes, sourceSha, instrumentationSha) {
  const games = new Map(allowedCodes.map(code => [code, detailBucket()]));
  for await (const row of lines(path)) {
    const code = row.game ?? row.code;
    assert.ok(games.has(code), `Unmanifested detail game ${code}`);
    assert.ok(!row.game || !row.code || row.game === row.code, 'detail aliases agree');
    if (row.sourceSha !== undefined) assert.equal(row.sourceSha, sourceSha, `${code}: detail source`);
    if (row.instrumentationSha !== undefined) assert.equal(row.instrumentationSha, instrumentationSha, `${code}: detail instrumentation`);
    const game = games.get(code);
    if (row.kind === 'action') {
      assert.ok(Number.isInteger(row.sequence) && row.sequence >= 1, `${code}: positive action sequence`);
      assert.ok(!game.sequences.has(row.sequence), `${code}: duplicate action ${row.sequence}`);
      game.sequences.add(row.sequence);
      addActionAudit(game.counts, row);
      const level = game.levels.get(row.level) ?? levelBucket();
      addActionAudit(level.counts, row);
      const family = row.family ?? 'unbound';
      level.families[family] = (level.families[family] ?? 0) + 1;
      game.levels.set(row.level, level);
      const familyCounts = game.families.get(family) ?? emptyCounts();
      addActionAudit(familyCounts, row); game.families.set(family, familyCounts);
      for (const reason of row.audit.reasons) game.reasons[reason] = (game.reasons[reason] ?? 0) + 1;
      const after = row.publicAfter ?? row.after;
      game.actions.push({ sequence: row.sequence, level: row.level, command: row.command,
        commandHash: row.command ? hash(row.command) : null,
        returnHash: publicReturnHash(after) });
      if (row.projectionError) game.projections++;
      const choice = availableChoice(row);
      if (row.audit.qualified && !game.examples.some(example => example.criterion === row.audit.criterion)) {
        game.examples.push({ code, level: row.level, action: row.sequence, family,
          criterion: row.audit.criterion, plan: row.audit.plan, why: row.audit.why,
          decisionRef: row.decisionRef, evidence: choice?.evidence, facts: choice?.facts, review: row.audit.review });
      }
    } else if (row.kind === 'recovery') {
      game.recoveries.push({ operation: row.operation, sequence: row.sequence, level: row.level,
        beforeHash: publicReturnHash(row.publicBefore ?? row.before),
        returnHash: publicReturnHash(row.publicAfter ?? row.after),
        reason: row.reason, audit: row.audit ?? null });
    } else if (row.kind === 'stop') {
      game.stops.push({ sequence: row.sequence, level: row.level, reason: row.reason });
    } else if (row.kind === 'projection-error') game.projections++;
    else if (row.kind === 'audit-summary') {
      assert.equal(game.summary, null, `${code}: one final audit summary`);
      game.summary = row;
    } else throw new Error(`Unexpected detail record ${row.kind}`);
  }
  return games;
}
export function compareTrajectories(before, after) {
  if (!before || !after) return { comparable: false, reason: 'missing_verified_receipt' };
  const firstDifferent = property => {
    const properties = Array.isArray(property) ? property : [property];
    for (let index = 0; index < Math.max(before.details.actions.length, after.details.actions.length); index++) {
      const a = before.details.actions[index], b = after.details.actions[index];
      if (!a || !b || properties.some(key => a[key] !== b[key])) return { index: index + 1,
        before: a ? { sequence: a.sequence, level: a.level, command: a.command } : null,
        after: b ? { sequence: b.sequence, level: b.level, command: b.command } : null };
    }
    return null;
  };
  const firstCommandDifference = firstDifferent('commandHash');
  const firstReturnDifference = firstDifferent('returnHash');
  const firstActionPositionDifference = firstDifferent(['sequence', 'level']);
  const missingReturn = [...before.details.actions, ...after.details.actions].some(action => !action.returnHash || !action.commandHash);
  const recoverySnapshot = ({ operation, sequence, level, beforeHash, returnHash }) => ({ operation, sequence, level, beforeHash, returnHash });
  const recoveryBefore = before.details.recoveries.map(recoverySnapshot);
  const recoveryAfter = after.details.recoveries.map(recoverySnapshot);
  const missingRecoveryReturn = [...recoveryBefore, ...recoveryAfter].some(recovery => !recovery.beforeHash || !recovery.returnHash);
  const levelSnapshot = ({ level, won, actions, prefixHash }) => ({ level, won, actions, prefixHash: prefixHash ?? null });
  const levelsBefore = (before.run.levelStats ?? []).map(levelSnapshot);
  const levelsAfter = (after.run.levelStats ?? []).map(levelSnapshot);
  const firstRecordDifference = (left, right) => {
    for (let index = 0; index < Math.max(left.length, right.length); index++) {
      if (!equal(left[index], right[index])) return { index: index + 1, before: left[index] ?? null, after: right[index] ?? null };
    }
    return null;
  };
  const firstRecoveryDifference = firstRecordDifference(recoveryBefore, recoveryAfter);
  const firstLevelDifference = firstRecordDifference(levelsBefore, levelsAfter);
  const missingLevelPrefix = before.run.levels > levelsBefore.length || after.run.levels > levelsAfter.length
    || [...levelsBefore, ...levelsAfter].some(level => !level.prefixHash);
  const levelResultsChanged = !equal(levelsBefore.map(({ prefixHash, ...result }) => result),
    levelsAfter.map(({ prefixHash, ...result }) => result));
  const levelPrefixesChanged = !equal(levelsBefore.map(({ level, prefixHash }) => ({ level, prefixHash })),
    levelsAfter.map(({ level, prefixHash }) => ({ level, prefixHash })));
  const officialResultChanged = before.run.levels !== after.run.levels || before.run.reason !== after.run.reason
    || before.run.status !== after.run.status || before.run.target !== after.run.target
    || !equal(levelsBefore.map(({ level, won }) => ({ level, won })), levelsAfter.map(({ level, won }) => ({ level, won })));
  const commandsChanged = Boolean(firstCommandDifference), returnsChanged = Boolean(firstReturnDifference);
  const recoveryChanged = Boolean(firstRecoveryDifference);
  const commonPrefixLevels = [];
  for (const previous of before.run.levelStats ?? []) {
    const current = after.run.levelStats?.find(level => level.level === previous.level);
    if (!previous.prefixHash || !current?.prefixHash || previous.prefixHash !== current.prefixHash) break;
    commonPrefixLevels.push(previous.level);
  }
  const comparable = !missingReturn && !missingRecoveryReturn && !missingLevelPrefix;
  return { comparable, commandsChanged, returnsChanged, recoveryChanged, officialResultChanged,
    levelResultsChanged, levelPrefixesChanged, missingReturn, missingRecoveryReturn, missingLevelPrefix,
    trajectoryUnchanged: comparable && !commandsChanged && !returnsChanged && !firstActionPositionDifference
      && !recoveryChanged && !officialResultChanged && !levelResultsChanged && !levelPrefixesChanged,
    firstCommandDifference, firstReturnDifference, firstActionPositionDifference, firstRecoveryDifference, firstLevelDifference, commonPrefixLevels,
    traceBefore: before.run.trace ?? null, traceAfter: after.run.trace ?? null,
    eventTraceBefore: before.run.eventTrace ?? null, eventTraceAfter: after.run.eventTrace ?? null };
}
export function simultaneousLots(intervals) {
  const boundaries = intervals.flatMap(({ start, end }) => [[start, 1], [end, -1]])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  let current = 0, peak = 0;
  for (const [, change] of boundaries) { current += change; peak = Math.max(peak, current); }
  return peak;
}

async function verifyLotSide({ path, side, receipt, manifest, lot }) {
  const expectedSha = side === 'baseline' ? manifest.baselineSha : manifest.sourceSha;
  const sideReceipt = receipt.sides[side];
  assert.ok(sideReceipt, `${side}: side receipt`);
  assert.equal(sideReceipt.sourceSha, expectedSha, `${side}: checked-out source`);
  assert.equal(sideReceipt.exitCode, 0, `${side}: replay process finished`);
  for (const [filename, expected] of Object.entries(sideReceipt.files)) {
    assert.equal(basename(filename), filename, 'receipt filename must stay inside its artifact');
    assert.deepEqual(await fileDigest(join(path, filename)), expected, `${filename}: byte integrity`);
  }
  for (const suffix of ['.jsonl', '.jsonl.audit.jsonl', '.jsonl.audit-events.jsonl']) {
    assert.ok(sideReceipt.files[side + suffix], `${side + suffix}: required receipt`);
  }
  const runs = [];
  for await (const run of lines(join(path, `${side}.jsonl`))) runs.push(run);
  assert.deepEqual(runs.map(run => run.code), lot.games, 'one result per game in the declared order');
  const details = await readDetailFile(join(path, `${side}.jsonl.audit.jsonl`), lot.games, expectedSha, manifest.sourceSha);
  const validated = new Map();
  for (const run of runs) {
    const specification = manifest.games.find(game => game.code === run.code), detail = details.get(run.code);
    assert.equal(run.sourceSha, expectedSha, `${run.code}: source`);
    assert.equal(run.instrumentationSha, manifest.sourceSha, `${run.code}: instrumentation`);
    assert.equal(run.startLevel, 1); assert.equal(run.parallelWorkers, 1); assert.equal(run.mode, 'sic');
    assert.equal(run.target, specification.levels, `${run.code}: complete requested route`);
    assert.equal(run.detailsPath, `${side}.jsonl.audit.jsonl`, `${run.code}: exact detail file`);
    assert.equal(run.actions, detail.counts.actions, `${run.code}: no omitted public command`);
    assert.ok(detail.summary, `${run.code}: audit denominator retained`);
    for (const key of countKeys) {
      assert.ok(Number.isSafeInteger(run.rationaleAudit?.[key]) && run.rationaleAudit[key] >= 0, `${run.code}: count ${key}`);
      assert.equal(run.rationaleAudit[key], detail.counts[key], `${run.code}: recounted ${key}`);
      assert.equal(detail.summary.rationaleAudit?.[key], detail.counts[key], `${run.code}: summary ${key}`);
    }
    assert.equal(detail.counts.qualified + detail.counts.gaps, run.actions, `${run.code}: each action has a verdict`);
    for (const [index, level] of (run.levelStats ?? []).entries()) {
      assert.equal(level.level, index + 1, `${run.code}: chronological level order`);
      assert.deepEqual(level.budget, specification.budgets[index], `${run.code} L${level.level}: original limits`);
      assert.equal(level.actions, detail.levels.get(level.level)?.counts.actions ?? 0, `${run.code} L${level.level}: action denominator`);
    }
    assert.equal(run.rationaleAudit.recoveryEvents, detail.recoveries.length, `${run.code}: every recovery audited`);
    assert.equal(run.rationaleAudit.recoveryGaps, detail.recoveries.filter(row => !row.audit?.qualified).length, `${run.code}: recovery gaps`);
    if (run.recoveries) assert.equal((run.recoveries.reset ?? 0) + (run.recoveries.undo ?? 0), detail.recoveries.length, `${run.code}: recovery operations`);
    validated.set(run.code, { run, details: detail, artifact: basename(path).replace(/\.zip$/, '') });
  }
  return validated;
}
function compactGame(result, target) {
  if (!result) return { observed: false, actions: null, rationaleAudit: null,
    levels: Array.from({ length: target }, (_, index) => ({ level: index + 1, status: 'no_verified_receipt' })) };
  const { run, details } = result;
  return { observed: true, sourceSha: run.sourceSha, instrumentationSha: run.instrumentationSha, artifact: result.artifact, actions: run.actions,
    officialLevelsCompleted: run.levels, reason: run.reason, status: run.status, message: run.message ?? null, target: run.target,
    rationaleAudit: run.rationaleAudit, reasons: details.reasons, recoveries: details.recoveries, stops: details.stops,
    projectionErrors: details.projections, families: Object.fromEntries(details.families),
    levels: Array.from({ length: target }, (_, index) => {
      const level = index + 1, played = run.levelStats?.find(row => row.level === level);
      const audited = details.levels.get(level);
      return { level, status: played ? played.won ? 'won' : 'stopped' : 'not_reached',
        ...(played ? { actions: played.actions, budget: played.budget, prefixHash: played.prefixHash ?? null,
          scoredMs: played.scoredMs ?? null, activeMs: played.activeMs ?? null } : {}),
        rationaleAudit: audited?.counts ?? null };
    }) };
}
function totals(rows, side, integrity) {
  const known = rows.map(row => row[side]).filter(row => row.observed), counts = emptyCounts();
  for (const row of known) for (const key of countKeys) counts[key] += row.rationaleAudit[key];
  const recoveryGaps = known.reduce((sum, row) => sum + row.rationaleAudit.recoveryGaps, 0);
  return { verifiedGames: known.length, missingGames: rows.length - known.length,
    coverageComplete: known.length === rows.length && !integrity.some(issue => !issue.side || issue.side === side),
    observed: counts, recoveryEvents: known.reduce((sum, row) => sum + row.recoveries.length, 0), recoveryGaps,
    displayedReasons: counts.actions - counts.missingWhy,
    displayedRecoveryReasons: known.reduce((sum, row) => sum + row.recoveries.filter(recovery =>
      typeof recovery.audit?.why === 'string' && recovery.audit.why.trim().length > 0).length, 0),
    qualifiedRecoveries: known.reduce((sum, row) => sum + row.recoveries.filter(recovery => recovery.audit?.qualified === true).length, 0),
    projectionErrors: known.reduce((sum, row) => sum + row.projectionErrors, 0),
    fullTimelineMissingGames: known.filter(row => !row.rationaleAudit.coverageComplete).map(row => row.code),
    officialCompletedLevels: known.reduce((sum, row) => sum + (row.officialLevelsCompleted ?? 0), 0),
    reachedLevels: known.reduce((sum, row) => sum + row.levels.filter(level => level.status === 'won' || level.status === 'stopped').length, 0),
    unreachedLevels: known.reduce((sum, row) => sum + row.levels.filter(level => level.status === 'not_reached').length, 0) };
}
/** A complete set of explanations cannot waive a missing result, changed route or failed continuity gate. */
export function assessCampaignQualification(report) {
  const gaps = [], fail = (gate, games) => gaps.push({ gate, ...(games ? { games } : {}) });
  if (report.expectedGames !== 109 || report.expectedLevels !== 708 || report.games.length !== 109
    || new Set(report.games.map(game => game.code)).size !== 109
    || report.games.reduce((sum, game) => sum + game.target, 0) !== 708) fail('frozen_cohort_incomplete');
  if (report.integrity.length) fail('receipt_integrity');
  for (const side of ['baseline', 'candidate']) {
    const total = report.totals[side];
    if (total.coverageComplete !== true || total.verifiedGames !== report.expectedGames || total.missingGames !== 0)
      fail(`${side}_receipt_coverage`);
    const incomplete = report.games.filter(game => !game[side].observed
      || game[side].officialLevelsCompleted !== game.target || game[side].levels.length !== game.target
      || game[side].levels.some((level, index) => level.level !== index + 1 || level.status !== 'won')).map(game => game.code);
    if (total.officialCompletedLevels !== report.expectedLevels || total.reachedLevels !== report.expectedLevels
      || total.unreachedLevels !== 0 || incomplete.length) fail(`${side}_level_results`, incomplete);
    if (total.fullTimelineMissingGames.length) fail(`${side}_timeline_incomplete`, total.fullTimelineMissingGames);
    if (total.projectionErrors !== 0) fail(`${side}_projection_errors`);
  }
  const candidate = report.totals.candidate;
  const explanationFlags = countKeys.filter(key => !['actions', 'qualified', 'gaps'].includes(key));
  if (!(candidate.observed.actions > 0) || candidate.observed.qualified !== candidate.observed.actions
    || candidate.observed.gaps !== 0 || explanationFlags.some(key => candidate.observed[key] !== 0))
    fail('candidate_action_qualification');
  if (candidate.recoveryGaps !== 0 || candidate.qualifiedRecoveries !== candidate.recoveryEvents)
    fail('candidate_recovery_qualification');
  const channels = report.explanationChannels, channelValidation = report.validation.explanationChannels;
  if (!channels || channels.schema !== 'sic.explanation-channels-review.v1' || channelValidation?.verified !== true) {
    fail('channel_qualification_not_verified');
  } else {
    if (channels.sourceSha !== report.sourceSha
      || !/^[0-9a-f]{64}$/.test(channels.proofIndexSha256 ?? '') || !/^[0-9a-f]{64}$/.test(channels.registrySha256 ?? '')
      || channelValidation.proofIndexSha256 !== channels.proofIndexSha256
      || channelValidation.registrySha256 !== channels.registrySha256)
      fail('channel_qualification_provenance');
    const operations = candidate.observed.actions + candidate.recoveryEvents;
    if (channels.actions !== candidate.observed.actions || channels.recoveries !== candidate.recoveryEvents
      || channels.operations !== operations) fail('channel_qualification_coverage');
    for (const name of explanationChannels) {
      const counts = channels.channels?.[name];
      if (!counts || explanationStatuses.some(status => !Number.isSafeInteger(counts[status]) || counts[status] < 0)
        || explanationStatuses.reduce((sum, status) => sum + counts[status], 0) !== operations)
        fail(`channel_${name}_coverage`);
      if (!counts || counts.composed_qualified !== operations || counts.prewritten !== 0 || counts.absent !== 0
        || (counts.structured_qualification_pending ?? 0) !== 0) fail(`channel_${name}_qualification`);
    }
  }
  const incomparable = report.games.filter(game => game.comparison.comparable !== true).map(game => game.code);
  const changed = report.games.filter(game => game.comparison.comparable === true
    && game.comparison.trajectoryUnchanged !== true).map(game => game.code);
  if (incomparable.length) fail('trajectory_incomparable', incomparable);
  if (changed.length) fail('trajectory_changed', changed);
  if (report.validation.continuity !== 'success') fail('continuity_not_verified');
  return { qualified: gaps.length === 0, gaps };
}
const tableValue = (game, field) => game.observed ? game.rationaleAudit[field] : 'UNKNOWN';
function markdown(report) {
  const before = report.totals.baseline, after = report.totals.candidate;
  const body = [
    '# SIC choice rationale — 109-game campaign', '',
    `Candidate: \`${report.sourceSha}\`. Baseline: \`${report.baselineSha}\`.`, '',
    `Qualification: **${report.qualified ? 'PASS' : 'OPEN — gaps remain'}**. ${after.verifiedGames}/109 candidate games have verified receipts.`, '',
    'The observed counters describe retained actions only. Missing games, unreached levels, unreviewed criteria and interrupted summaries remain explicit gaps.', '',
    '| Measure | Before | After |', '| --- | ---: | ---: |',
    ...countKeys.map(key => `| ${key} | ${before.observed[key]} | ${after.observed[key]} |`),
    `| displayed action reasons | ${before.displayedReasons} | ${after.displayedReasons} |`,
    `| displayed recovery reasons | ${before.displayedRecoveryReasons} | ${after.displayedRecoveryReasons} |`,
    `| qualified recoveries | ${before.qualifiedRecoveries} | ${after.qualifiedRecoveries} |`,
    `| recovery gaps | ${before.recoveryGaps} | ${after.recoveryGaps} |`,
    `| projection errors | ${before.projectionErrors} | ${after.projectionErrors} |`,
    `| verified games | ${before.verifiedGames}/109 | ${after.verifiedGames}/109 |`,
    `| official completed levels | ${before.officialCompletedLevels}/708 | ${after.officialCompletedLevels}/708 |`,
    `| reached levels | ${before.reachedLevels}/708 | ${after.reachedLevels}/708 |`, '',
    '## Per game', '',
    '| Game | Levels before → after | Actions before → after | Unavailable before → after | Missing Why before → after | Plan repetition before → after | All gaps before → after | Trajectory |',
    '| --- | --- | ---: | ---: | ---: | ---: | ---: | --- |',
    ...report.games.map(game => {
      const a = game.baseline, b = game.candidate, pair = key => `${tableValue(a, key)} → ${tableValue(b, key)}`;
      const score = side => side.observed ? `${side.officialLevelsCompleted}/${game.target}` : 'UNKNOWN';
      const trajectory = !game.comparison.comparable ? 'not fully comparable' : game.comparison.trajectoryUnchanged ? 'unchanged' : 'changed — see report.json';
      return `| ${game.code} | ${score(a)} → ${score(b)} | ${pair('actions')} | ${pair('unavailable')} | ${pair('missingWhy')} | ${pair('restatedPlan')} | ${pair('gaps')} | ${trajectory} |`;
    }), '',
    '## Integrity gaps', '',
    report.integrity.length ? report.integrity.map(issue => `- Lot ${issue.lot ?? 'inventory'}${issue.side ? ` ${issue.side}` : ''}: ${issue.problem}`).join('\n') : 'All expected receipts, sources, counters and original budgets match.', '',
    '## Final qualification gates', '',
    report.qualification.gaps.length ? report.qualification.gaps.map(gap =>
      `- \`${gap.gate}\`${gap.games?.length ? `: ${gap.games.join(', ')}` : ''}`).join('\n') : 'All required qualification gates passed.', '',
    `Frozen-source SIC continuity: ${report.validation.continuity}.`, '',
    '## Independent explanation channels', '',
    report.validation.explanationChannels?.verified
      ? 'The channel review is bound to its retained proof index and compiled registry. All three channels must cover every action and recovery independently.'
      : `Independent channel review not verified: ${report.validation.explanationChannels?.problem ?? 'missing'}.`, '',
    ...(report.explanationChannels?.channels ? [
      '| Channel | Composed and qualified | Prewritten | Absent |', '| --- | ---: | ---: | ---: |',
      ...explanationChannels.map(name => { const counts = report.explanationChannels.channels[name];
        return `| ${name} | ${counts?.composed_qualified ?? 'UNKNOWN'} | ${counts?.prewritten ?? 'UNKNOWN'} | ${counts?.absent ?? 'UNKNOWN'} |`; }), '',
    ] : []),
    '## Timing', '',
    `Peak candidate replay lots: ${report.timing.peakLotsBySide.candidate}. Peak retained baseline replay lots: ${report.timing.peakLotsBySide.baseline}. Cumulative retained replay duration: ${report.timing.cumulativeReplaySeconds.toFixed(3)} seconds.`,
    `Retained baseline replay time: ${report.timing.replaySecondsBySide.baseline.toFixed(3)} seconds. Candidate replay time: ${report.timing.replaySecondsBySide.candidate.toFixed(3)} seconds. Historical baseline execution is not new candidate compute.`,
    `From manifest generation to this final aggregation check: ${report.timing.manifestToFinalCheckSeconds.toFixed(3)} seconds. GitHub checkout/setup before manifest generation is outside this interval.`, '',
    '## Examples', '',
    ...report.examples.map(example => `- **${example.code} L${example.level}, action ${example.action}** — ${example.why}\n  Criterion: \`${example.criterion}\`. Evidence: ${(example.evidence ?? []).map(ref => `\`${ref}\``).join(', ')}.`),
    ...(report.examples.length < 5 ? [`Only ${report.examples.length} distinct game/criterion examples were qualified; no additional example is invented.`] : []), '',
    'Full per-action facts, knowledge snapshots, exact summaries and public returns remain in the hashed lot artifacts. report.json retains every catalogue level, counts by decision family and the first trajectory differences.', '',
  ];
  return body.join('\n');
}
export async function buildCampaignReport(input, output, attempt, expectedSourceSha) {
  assert.ok(Number.isSafeInteger(attempt) && attempt >= 1, 'positive workflow attempt');
  const entries = artifactEntries(input), directories = [...entries.keys()];
  const artifactPath = (name, member) => join(input, entries.get(name), ...(member ? [member] : []));
  const inventoryDirectory = selectReceiptDirectory(directories, `choice-rationale-inventory-${expectedSourceSha}-attempt-`, attempt);
  const manifest = await json(artifactPath(inventoryDirectory, 'manifest.json'));
  assert.equal(manifest.sourceSha, expectedSourceSha, 'one pinned candidate source');
  assert.equal(manifest.games.length, 109); assert.equal(manifest.expectedGames, 109); assert.equal(manifest.expectedLevels, 708);
  assert.equal(manifest.games.reduce((sum, game) => sum + game.levels, 0), 708);
  assert.equal(new Set(manifest.games.map(game => game.code)).size, 109, 'unique requested games');
  assert.deepEqual(manifest.groups.flatMap(lot => lot.games).sort(), manifest.games.map(game => game.code).sort(), 'unique lot coverage');
  const baselineInventoryDirectory = manifest.baselineCampaignSha === expectedSourceSha ? inventoryDirectory
    : selectReceiptDirectory(directories, `choice-rationale-inventory-${manifest.baselineCampaignSha}-attempt-`,
      Number(manifest.request.baselineAttempt ?? Number.MAX_SAFE_INTEGER));
  const baselineManifest = await json(artifactPath(baselineInventoryDirectory, 'manifest.json'));
  assert.equal(baselineManifest.baselineSha, manifest.baselineSha, 'same production baseline');
  assert.deepEqual(baselineManifest.sources, manifest.sources, 'same frozen catalogue and original budgets');
  assert.deepEqual(baselineManifest.groups, manifest.groups, 'same balanced partition');
  let retainedBaselineManifest = null, retainedBaselineInventoryDirectory = null;
  if (baselineManifest.retainedBaseline) {
    const retained = baselineManifest.retainedBaseline;
    assert.deepEqual(manifest.retainedBaseline, retained, 'retained baseline download provenance is explicit');
    retainedBaselineInventoryDirectory = selectReceiptDirectory(directories,
      `choice-rationale-inventory-${retained.campaignSha}-attempt-`, retained.attempt);
    retainedBaselineManifest = await json(artifactPath(retainedBaselineInventoryDirectory, 'manifest.json'));
    assert.equal(retainedBaselineManifest.baselineSha, manifest.baselineSha, 'retained lots use the identical production baseline');
    assert.deepEqual(retainedBaselineManifest.sources, manifest.sources, 'retained lots use the identical catalogue and budgets');
    assert.deepEqual(retainedBaselineManifest.groups, manifest.groups, 'retained lots use the identical partition');
  }
  const sourceManifests = { baseline: baselineManifest, candidate: manifest };
  const sidesToRead = manifest.phases.includes('candidate') ? ['baseline', 'candidate'] : ['baseline'];
  const collected = { baseline: new Map(), candidate: new Map() }, integrity = [], timing = [], selections = {};
  const timingSeen = new Set();
  for (const lot of manifest.groups) for (const side of sidesToRead) {
    const sourceManifest = side === 'baseline' ? baselineLotSource(baselineManifest, retainedBaselineManifest, lot.label) : sourceManifests[side];
    const sourceAttempt = sourceManifest === retainedBaselineManifest ? baselineManifest.retainedBaseline.attempt
      : sourceManifest.sourceSha === expectedSourceSha ? attempt : Number(manifest.request.baselineAttempt ?? Number.MAX_SAFE_INTEGER);
    let directory, receipt;
    try {
      directory = selectReceiptDirectory(directories, `choice-rationale-lot-${lot.label}-${sourceManifest.sourceSha}-attempt-`, sourceAttempt);
      (selections[lot.label] ??= {})[side] = directory;
      receipt = await json(artifactPath(directory, 'receipt.json'));
      assert.equal(receipt.label, lot.label); assert.deepEqual(receipt.games, lot.games);
      assert.equal(receipt.candidateSha, sourceManifest.sourceSha); assert.equal(receipt.baselineSha, sourceManifest.baselineSha);
      assert.equal(receipt.instrumentationSha, sourceManifest.sourceSha);
      assert.deepEqual(receipt.instrumentation, sourceManifest.instrumentation, 'identical frozen audit code');
      const start = Date.parse(receipt.startedAt), end = Date.parse(receipt.finishedAt);
      assert.ok(Number.isFinite(start) && Number.isFinite(end) && end >= start, 'valid lot interval');
      if (!timingSeen.has(directory)) { timing.push({ label: lot.label, start, end, sides: receipt.sides }); timingSeen.add(directory); }
    } catch (error) {
      integrity.push({ lot: lot.label, side, problem: error.message }); continue;
    }
      try {
        const verified = await verifyLotSide({ path: artifactPath(directory), side, receipt, manifest: sourceManifest, lot });
        for (const [code, value] of verified) {
          assert.ok(!collected[side].has(code), `${code}: duplicate verified receipt`);
          collected[side].set(code, value);
        }
      } catch (error) { integrity.push({ lot: lot.label, side, problem: error.message }); }
  }
  const games = manifest.games.map(spec => ({ code: spec.code, target: spec.levels,
    baseline: { code: spec.code, ...compactGame(collected.baseline.get(spec.code), spec.levels) },
    candidate: { code: spec.code, ...compactGame(collected.candidate.get(spec.code), spec.levels) },
    comparison: compareTrajectories(collected.baseline.get(spec.code), collected.candidate.get(spec.code)) }));
  const total = { baseline: totals(games, 'baseline', integrity), candidate: totals(games, 'candidate', integrity) };
  const checkedAt = new Date().toISOString();
  const examples = [], exampleGames = new Set(), criteria = new Set();
  for (const game of collected.candidate.values()) for (const example of game.details.examples) {
    if (examples.length === 5 || exampleGames.has(example.code) || criteria.has(example.criterion)) continue;
    examples.push(example); exampleGames.add(example.code); criteria.add(example.criterion);
  }
  const archiveIntegrity = {};
  for (const name of new Set([inventoryDirectory, baselineInventoryDirectory, retainedBaselineInventoryDirectory,
    ...Object.values(selections).flatMap(sides => Object.values(sides))].filter(Boolean))) {
    if (entries.get(name).endsWith('.zip')) archiveIntegrity[name] = await fileDigest(artifactPath(name));
  }
  const aggregationInstrumentation = [];
  for (const name of ['sic-choice-rationale-campaign-report.mjs', 'sic-choice-rationale-artifact.mjs']) {
    aggregationInstrumentation.push({ path: `scripts/${name}`, ...await fileDigest(fileURLToPath(new URL(name, import.meta.url))) });
  }
  const channelReview = await readExplanationChannelsReview(input);
  const report = { archiveIntegrity, aggregationInstrumentation, explanationChannels: channelReview.review,
    validation: { continuity: process.env.CONTINUITY_JOB_RESULT ?? 'not_in_this_aggregation', explanationChannels: channelReview.validation }, schema: 'sic.choice-rationale-report.v1', sourceSha: manifest.sourceSha, baselineSha: manifest.baselineSha,
    phases: manifest.phases, baselineCampaignSha: baselineManifest.sourceSha, baselineInventoryArtifact: baselineInventoryDirectory,
    retainedBaseline: baselineManifest.retainedBaseline ?? null,
    retainedBaselineInventoryArtifact: retainedBaselineInventoryDirectory,
    baselineInstrumentationByLot: Object.fromEntries(manifest.groups.map(lot => {
      const source = baselineLotSource(baselineManifest, retainedBaselineManifest, lot.label);
      return [lot.label, { sourceSha: source.sourceSha, files: source.instrumentation }];
    })),
    checkedAt, attempt, selectedArtifacts: selections, inventoryArtifact: inventoryDirectory,
    expectedGames: 109, expectedLevels: 708, integrity, totals: total, games, examples,
    behavior: { changedGames: games.filter(game => game.comparison.comparable && !game.comparison.trajectoryUnchanged).map(game => game.code),
      incomparableGames: games.filter(game => !game.comparison.comparable).map(game => game.code) },
    timing: { peakLots: simultaneousLots(timing),
      peakLotsBySide: Object.fromEntries(['baseline', 'candidate'].map(side => [side,
        simultaneousLots(timing.flatMap(lot => lot.sides[side] ? [{
          start: Date.parse(lot.sides[side].startedAt), end: Date.parse(lot.sides[side].finishedAt),
        }] : []))])),
      replaySecondsBySide: Object.fromEntries(['baseline', 'candidate'].map(side => [side, timing.reduce((sum, lot) => {
        const receipt = lot.sides[side];
        return sum + (receipt ? Math.max(0, Date.parse(receipt.finishedAt) - Date.parse(receipt.startedAt)) : 0);
      }, 0) / 1000])),
      cumulativeReplaySeconds: timing.reduce((sum, lot) => sum + Object.values(lot.sides).reduce((ms, side) =>
        ms + Math.max(0, Date.parse(side.finishedAt) - Date.parse(side.startedAt)), 0), 0) / 1000,
      manifestToFinalCheckSeconds: (Date.parse(checkedAt) - Date.parse(manifest.generatedAt)) / 1000 } };
  report.qualification = assessCampaignQualification(report);
  report.qualified = report.qualification.qualified;
  mkdirSync(output, { recursive: true });
  writeFileSync(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  writeFileSync(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  writeFileSync(join(output, 'report.md'), markdown(report));
  console.log(JSON.stringify({ qualified: report.qualified, totals: report.totals, integrity, behavior: report.behavior, timing: report.timing }, null, 2));
  return report;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [input, output, attempt, sourceSha] = process.argv.slice(2);
  if (!input || !output || !sourceSha) throw new Error('Expected artifact root, report output, workflow attempt and source SHA.');
  const report = await buildCampaignReport(resolve(input), resolve(output), Number(attempt), sourceSha);
  const capturedBaseline = report.phases.length === 1 && report.phases[0] === 'baseline'
    && report.totals.baseline.coverageComplete;
  if (!report.qualified && !capturedBaseline) process.exitCode = 1;
}
