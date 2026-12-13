/** Branch-scoped native evidence collection; no admission or rating changes.
 * Run from the frozen clean source. Output belongs outside measured src/scripts.
 */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { readAuditJournal } from './sic-choice-rationale-audit.mjs';
import { frozenSourceFingerprint, verifyMeasuredSource } from './sic-frozen-source-identity.mjs';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';

const requestPath = 'docs/diagnostics/sic-clarity-lot-3/replay-request.json';
const request = JSON.parse(readFileSync(requestPath, 'utf8'));
const panel = process.argv[3] === '--panel';
const campaign=process.argv[3]==='--series26';
if(campaign){
  const {groups}=JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-3/series-25-panel.json'));
  const batch=[...groups,['SS01','SS05']];
  assert.deepEqual(batch.flat().sort(),Object.keys(JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-3/series-26-baseline.json'))).sort());
  Object.assign(request,{series:'series-26',games:batch[Number(process.argv[4])],witnessGames:[],priorityActions:{}});
}
const quiet = campaign || panel || ['series-17', 'series-18', 'series-19', 'series-20', 'series-21', 'series-22', 'series-23', 'series-24','series-25'].includes(request.series);
const allowed = ['PRTL', 'KA59', 'LF52', 'AMZE', 'CAVA', 'CLRS', 'DAME', 'ELAS', 'LIFE', 'LKEY', 'LP85', 'POLA', 'SIGN', 'SMLP', 'SS01', 'SS05', 'STCK', 'SU15', 'SYME', 'TN36', 'WEAV'];
if (panel) {
  const {groups, phase} = JSON.parse(readFileSync('docs/diagnostics/sic-clarity-lot-3/series-25-panel.json'));
  assert.deepEqual(groups.flat().sort(), allowed.filter(c=>!['SS01','SS05'].includes(c)).sort());
  assert.ok(['baseline','review','strict'].includes(phase));
  if (phase==='baseline') assert.equal(execFileSync('git',['rev-parse','HEAD:src'],{encoding:'utf8'}).trim(),
    '6309829f98d8f4c9c8d3b825413e8a7001e1a3b7', 'series 24 producers and catalogues');
  Object.assign(request,{series:'panel-25-'+phase, games:groups[Number(process.argv[4])], witnessGames:[], priorityActions:{}});
}
assert.ok(Array.isArray(request.games) && request.games.length && request.games.length <= 3);
assert.equal(new Set(request.games).size, request.games.length);
for (const code of request.games) assert.ok(allowed.includes(code), 'Only the assigned lot can run');
const witnesses = request.witnessGames ?? [];
assert.ok(Array.isArray(witnesses) && witnesses.length <= 1);
assert.ok(witnesses.every(code => !request.games.includes(code) && (['PRTL', 'KA59', 'LF52'].includes(code)
  || code === 'DNOI' && request.games.includes('SYME'))),
  'One priority game or the shared repair witness for SYME may accompany the series');
const controls = process.argv.includes('--contact-witnesses') ? ['CASC','SC25'] : [];
if (controls.length) assert.deepEqual(request.games, ['SS01','SS05']);
const scheduled = [...witnesses, ...request.games, ...controls];
const output = resolve(process.argv[2] ?? 'qualification/sic-clarity-lot-3');
mkdirSync(output, { recursive: true });
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (process.env.GITHUB_SHA) assert.equal(sha, process.env.GITHUB_SHA);
const frozen = frozenSourceFingerprint(sha, process.cwd());
const referencePath = 'docs/architecture/sic-replay-reference-levels-20261126.json';
assert.equal(hash(readFileSync(referencePath)), '6e5332322bd7d46e8f25babc72eafd086059f65984931e6b3c3277303f482f56');
const receiptDirectory = 'docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts';
const report = { schema: 'sic.clarity-lot-replay.v1', lot: 3, series: request.series, sourceSha: sha,
  requestedGames: request.games, witnessGames: [...witnesses,...controls],
  sourceTreeFingerprint: frozen.sourceTreeFingerprint, runId: process.env.GITHUB_RUN_ID ?? null,
  attempt: Number(process.env.GITHUB_RUN_ATTEMPT ?? 1), games: [], startedAt: new Date().toISOString(),
  admission: 'No new field is admitted by this mechanical run.', ratings: 'Historical ratings are unchanged.' };
const save = () => writeFileSync(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
save();
let failed = false;
for (const code of scheduled) {
  const destination = join(output, code);
  mkdirSync(destination, { recursive: true });
  const path = join(destination, 'native.jsonl');
  assert.equal(existsSync(path), false, 'Never append a new replay to an earlier receipt');
  const startedAt = new Date().toISOString();
  const log = openSync(join(destination, 'native.log'), 'w');
  let processResult;
  try {
    processResult = spawnSync(process.execPath, ['scripts/check-sic-choice-rationale.mjs', code, 'auto', path, '1', 'sic'],
      { stdio: ['ignore', log, log], env: { ...process.env, SIC_REPLAY_REFERENCES: referencePath } });
  } finally { closeSync(log); }
  const errors = [];
  let native, reference, comparison, reading = [];
  try {
    assert.equal(processResult.status, 0, 'Replay process exit');
    const lines = readFileSync(path, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    assert.equal(lines.length, 1, 'One complete chronological receipt per game');
    native = JSON.parse(lines[0]);
    reference = JSON.parse(readFileSync(join(receiptDirectory, code + '.json'), 'utf8'));
    verifyMeasuredSource(native, frozen);
    assert.equal(native.code, code); assert.equal(native.startLevel, 1);
    assert.equal(native.mode, 'sic'); assert.equal(native.parallelWorkers, 1);
    const checks = {
      completed: native.reason === 'target_levels_completed' && native.levels === reference.target,
      actions: native.actions === reference.actions,
      counts: JSON.stringify(native.levelStats?.map(level => level.actions)) === JSON.stringify(reference.levelStats.map(level => level.actions)),
      trajectory: native.trace === reference.trace,
      recoveries: JSON.stringify(native.recoveries) === JSON.stringify(reference.recoveries),
      budgets: JSON.stringify(native.levelStats?.map(level => level.budget)) === JSON.stringify(reference.levelStats.map(level => level.budget)),
      withinBudgets: native.levelStats?.length === reference.target && native.levelStats.every(level =>
        level.won && level.actions <= level.budget.actions && Number.isFinite(level.scoredMs) && level.scoredMs <= level.budget.activeTimeMs),
      source: native.sourceDirty === false && native.sourceTreeFingerprint === frozen.sourceTreeFingerprint,
      timeline: native.rationaleAudit?.coverageComplete === true,
    };
    comparison = { referenceSha: reference.sourceSha, referenceTrace: reference.trace, actualTrace: native.trace, checks };
    for (const [name, passed] of Object.entries(checks)) if (!passed) errors.push(name);
    const details = path + '.audit.jsonl', selected = new Set(request.priorityActions?.[code] ?? []);
    let previous = 0;
    for (const { event: row, offset, length, error } of readAuditJournal(details)) {
      if (error) { errors.push('Malformed audit line'); continue; }
      if (row.kind !== 'action') continue;
      assert.equal(row.sequence, previous + 1, code + ': continuous chronological action order');
      previous = row.sequence;
      const step = row.summary;
      if (!step) { errors.push('Summary missing at ' + row.sequence); continue; }
      const palette = row.publicBefore?.palette ?? [];
      const render = clause => clause ? resolutionSentence(clause, palette, step.choice) ?? null : null;
      const observedClauses = resultClauses(step).filter(Boolean);
      const item = {
        game: code, level: row.level, action: row.sequence, command: row.command,
        family: row.family, criterion: step.choice?.criterion ?? null,
        legacy: { Why: step.rationale ?? null, Check: step.expected ?? null, Observed: step.result ?? null },
        candidate: { Why: render(step.reasoning?.why), Check: render(step.reasoning?.expected),
          Observed: [...new Set(observedClauses.map(render).filter(Boolean))].join(' ') || null },
        evidence: step.choice?.evidence ?? [], decisionRef: row.decisionRef,
        capturedAt: step.choice?.capturedAt ?? null, continuation: step.choice?.continuation ?? null,
        check: step.check, completed: step.completed ?? false, gaps: row.audit?.reasons ?? [],
        proof: { file: code + '/native.jsonl.audit.jsonl', byteOffset: offset, bytes: length,
          summarySha256: hash(JSON.stringify(step)), beforeSha256: hash(JSON.stringify(row.publicBefore)),
          afterSha256: hash(JSON.stringify(row.publicAfter)), sourceSha: sha },
      };
      reading.push(item);
      appendFileSync(join(destination, 'chronological-reading.jsonl'), JSON.stringify(item) + '\n');
      if (!quiet) console.log('SIC_LOT3_READING ' + JSON.stringify(item));
      if (selected.has(row.sequence)) {
        const proposal = row.availableDecision?.proposal;
        const packet = { ...item, facts: step.choice?.facts ?? null, choice: step.choice ?? null,
          summary: step, palette, before: row.publicBefore, after: row.publicAfter, receipt: row.receipt,
          proposal: proposal ? Object.fromEntries(['kind', 'binding', 'periodicRoute', 'periodicMoves',
            'route', 'contactFrontierForecast', 'mechanismForecast', 'layout', 'steps', 'sicSituationCard', 'actions'].filter(key => proposal[key] !== undefined)
            .map(key => [key, proposal[key]])) : null };
        writeFileSync(join(destination, 'action-' + row.sequence + '.json'), JSON.stringify(packet, null, 2) + '\n');
        if (!quiet) console.log('SIC_LOT3_PACKET ' + JSON.stringify(packet));
      }
    }
    assert.equal(reading.length, native.actions, code + ': full chronological reading export');
    if (panel) {
      const {inspect}=await import('../docs/diagnostics/sic-clarity-lot-3/panel-25.mjs');
      inspect(destination,code,native,reading);
    }
  } catch (error) { errors.push(String(error)); console.error(error.stack?.slice(0,900)); }
  const game = { code, sourceSha: sha, startedAt, finishedAt: new Date().toISOString(),
    role: controls.includes(code) ? 'shared_contact_witness' : !witnesses.includes(code) ? 'requested_series'
      : code === 'DNOI' ? 'shared_producer_witness' : 'modified_priority_witness',
    processExit: processResult.status, errors, verified: errors.length === 0,
    levels: native?.levels ?? null, actions: native?.actions ?? null,
    counts: native?.levelStats?.map(level => level.actions) ?? [], audit: native?.rationaleAudit ?? null,
    comparison, receipt: code + '/native.jsonl', reading: code + '/chronological-reading.jsonl',
    candidateFields: Object.fromEntries(['Why', 'Check', 'Observed'].map(channel =>
      [channel, reading.filter(row => row.candidate[channel]).length])),
    missingWhyActions: reading.filter(row => !row.candidate.Why).map(row => row.action),
  };
  report.games.push(game); save();
  console.log('SIC_LOT3_RESULT ' + JSON.stringify({...game,audit:undefined}));
  if (errors.length) failed = true;
}
report.finishedAt = new Date().toISOString();
report.verified = !failed;
save();
if (!failed && quiet && !panel && !campaign) {
  if (['series-17', 'series-18'].includes(request.series)) {
    const { verify } = await import('../docs/diagnostics/sic-clarity-lot-3/verify-17.mjs');
    verify(output,report);
  }
  if (request.series !== 'series-17') execFileSync(process.execPath,
    ['docs/diagnostics/sic-clarity-lot-3/audit-18.mjs',output], { stdio:'inherit' });
} else console.log('SIC_LOT3_REPORT ' + JSON.stringify(report));
process.exitCode = failed ? 1 : 0;
