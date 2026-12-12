/**
 * Targeted lot 2 validation. No engine decisions, budgets or admissions are changed.
 * The existing native harness remains the authority for actions and public returns.
 * Journals stay in workflow artifacts; compact source-bound rows support human review.
 */
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream, appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';
import { resolve, join } from 'node:path';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';

const requestPath = process.env.SIC_LOT2_REVIEW_REQUEST ?? 'docs/diagnostics/sic-clarity-lot-2/replay-request.json';
const request = JSON.parse(readFileSync(requestPath, 'utf8'));
const allowed = new Set('R11L UPST CATR AR25 BP35 CATL CGWL COLM COMB CONN CWSE DNOI LOGI M0R0 MEMO RE86 RECR SELE SEQN SK48 SNAR SS07'.split(' '));
assert.ok(Array.isArray(request.games) && request.games.length > 0 && request.games.length <= 4, 'One small explicit series');
assert.equal(new Set(request.games).size, request.games.length);
assert.ok(request.games.every(code => allowed.has(code)), 'Only the assigned lot');
const output = resolve(process.env.SIC_LOT2_OUTPUT ?? 'lot2-results');
mkdirSync(output, { recursive: true });
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
assert.equal(sha, process.env.GITHUB_SHA ?? sha, 'Frozen checkout');
const digest = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const startedAt = new Date().toISOString();
const report = { schema: 'sic.clarity-lot-2.v1', sourceSha: sha, baseSha: request.baseSha,
  baselineSha: request.baselineSha, runId: process.env.GITHUB_RUN_ID ?? null,
  attempt: Number(process.env.GITHUB_RUN_ATTEMPT ?? 1), series: request.series,
  startLevel: 1, parallelWorkers: 1, gamesInSerialOrder: request.games, startedAt,
  admissionChanged: false, results: [], errors: [] };
const reviewedRows = [];
const sectionsPath = join(output, 'review-sections.html.part');
writeFileSync(sectionsPath, '');
const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function svgBoard(board) {
  if (!Array.isArray(board?.frame)) return '<p>Image unavailable</p>';
  const frame = board.frame, palette = board.palette ?? [];
  const width = frame.reduce((max, row) => Math.max(max, row.length), 0), height = frame.length;
  let svg = '<svg role="img" aria-label="Public game observation" viewBox="0 0 ' + width + ' ' + height + '" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">';
  for (let y = 0; y < height; y++) for (let x = 0; x < frame[y].length;) {
    let end = x + 1;
    while (end < frame[y].length && frame[y][end] === frame[y][x]) end++;
    const raw = palette[frame[y][x]];
    const color = typeof raw === 'string' && /^(#[a-fA-F0-9]{3,8}|[a-zA-Z]+|rgba?\([\d., %]+\))$/.test(raw) ? raw : '#888';
    svg += '<rect x="' + x + '" y="' + y + '" width="' + (end - x) + '" height="1" fill="' + color + '"/>';
    x = end;
  }
  return svg + '</svg>';
}
for (const code of request.games) {
  const directory = join(output, code); mkdirSync(directory, { recursive: true });
  const resultPath = join(directory, 'native.jsonl');
  const run = spawnSync(process.execPath, ['scripts/check-sic-choice-rationale.mjs', code, 'auto', resultPath, '1', 'sic'], {
    encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, SIC_CHOICE_RATIONALE_INSTRUMENTATION_SHA: sha },
  });
  writeFileSync(join(directory, 'replay.log'), (run.stdout ?? '') + (run.stderr ?? ''));
  const problems = [];
  let native, baseline;
  try {
    assert.equal(run.status, 0, 'Native harness exit status');
    const lines = readFileSync(resultPath, 'utf8').trim().split(/\r?\n/).filter(Boolean);
    assert.equal(lines.length, 1, 'One chronological game');
    native = JSON.parse(lines[0]);
    baseline = JSON.parse(readFileSync('docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts/' + code + '.json', 'utf8'));
    assert.equal(baseline.sourceSha, request.baselineSha, 'Historical F receipt identity');
    assert.equal(native.sourceSha, sha); assert.equal(native.sourceDirty, false);
    assert.equal(native.startLevel, 1); assert.equal(native.parallelWorkers, 1); assert.equal(native.mode, 'sic');
    assert.equal(native.reason, 'target_levels_completed');
    assert.equal(native.levels, native.target); assert.equal(native.authority, native.actions);
    assert.ok(native.levelStats.every((level, i) => level.level === i + 1 && level.won
      && level.actions <= level.budget.actions && level.scoredMs <= level.budget.activeTimeMs), 'Original per-level ceilings');
    assert.equal(native.trace, baseline.trace, 'Identical commands, public frames and official returns to F');
    assert.deepEqual(native.levelStats.map(level => level.prefixHash), baseline.levelStats.map(level => level.prefixHash), 'Every chronological prefix');
    assert.deepEqual(native.recoveries, baseline.recoveries, 'Recoveries retained');
    assert.equal(native.rationaleAudit.coverageComplete, true);
    assert.equal(native.rationaleAudit.invalidChoice, 0, 'Valid typed choice certificates');
    assert.equal(native.rationaleAudit.futureEvidence, 0, 'No evidence from the future');
    assert.equal(native.rationaleAudit.foreignEvidence, 0, 'No foreign session');
    assert.equal(native.rationaleAudit.untraceableEvidence, 0, 'Evidence belongs to the executed chronology');
  } catch (error) { problems.push(String(error)); report.errors.push({ code, message: String(error) }); }
  const compact = { code, sourceSha: sha, status: problems.length ? 'needs_investigation' : 'verified',
    problems, nativeStatus: native?.status ?? null, nativeMessage: native?.message ?? null,
    levels: native?.levels ?? null, actions: native?.actions ?? null,
    commandsByLevel: native?.levelStats?.map(level => level.actions) ?? null,
    trace: native?.trace ?? null, baselineTrace: baseline?.trace ?? null,
    sameFTrace: Boolean(native?.trace && native.trace === baseline?.trace),
    audit: native?.rationaleAudit ?? null, wallMs: native?.wallMs ?? null,
    series: native?.series ?? null, baselineSeries: baseline?.series ?? null };
  report.results.push(compact);
  console.log('SIC_LOT2_RESULT ' + JSON.stringify(compact));
  const auditPath = resultPath + '.audit.jsonl';
  if (existsSync(auditPath)) {
    for await (const line of createInterface({ input: createReadStream(auditPath), crlfDelay: Infinity })) {
      if (!line) continue;
      const row = JSON.parse(line);
      if (row.kind !== 'action') continue;
      const step = row.summary ?? {}, choice = row.decision?.resolutionEvidence?.choice ?? step.choice ?? null;
      const palette = row.publicBefore?.palette ?? [];
      const render = clause => {
        try { return resolutionSentence(clause, palette, choice) ?? null; }
        catch (error) { return 'RENDER ERROR: ' + String(error); }
      };
      const record = { game: code, sourceSha: sha, sequence: row.sequence, level: row.level,
        command: row.command, family: row.family, decisionRef: row.decisionRef,
        criterion: choice?.criterion ?? null, capturedAt: choice?.capturedAt ?? null,
        evidence: choice?.evidence ?? [], facts: choice?.facts ?? null,
        factsSha256: choice?.facts ? digest(choice.facts) : null,
        composed: { why: render(step.reasoning?.why), check: render(step.reasoning?.expected),
          observed: resultClauses(step).map(render).filter(Boolean) },
        observedCandidatePolicy: 'Exclusive alternatives; Playground selects one admitted candidate or keeps the inherited text. These strings are never concatenated by the native viewer.',
        inherited: { why: step.rationale ?? null, check: step.expected ?? null, observed: step.result ?? null },
        check: step.check ?? null, audit: row.audit,
        proof: { beforeSha256: digest(row.publicBefore?.frame ?? null), afterSha256: digest(row.publicAfter?.frame ?? null),
          beforeLevel: row.publicBefore?.level, afterLevel: row.publicAfter?.level,
          acquired: Boolean(row.acquiredState), caption: step.proof?.label ?? null,
          cropBeforeShape: step.proof?.before ? [step.proof.before[0]?.length ?? 0, step.proof.before.length] : null,
          cropAfterShape: step.proof?.after ? [step.proof.after[0]?.length ?? 0, step.proof.after.length] : null },
        admission: 'unchanged_pending_independent_field_review' };
      reviewedRows.push(record);
      console.log('SIC_LOT2_REVIEW ' + JSON.stringify(record));
      const anchor = code + '-' + row.sequence;
      const channels = ['why', 'check', 'observed'].map(field => '<tr><th>' + field + '</th><td class="legacy">'
        + escape(record.inherited[field]) + '</td><td>' + escape(Array.isArray(record.composed[field])
          ? record.composed[field].map((text, index) => 'Alternative ' + (index + 1) + ': ' + text).join('\n\n') : record.composed[field]) + '</td></tr>').join('');
      appendFileSync(sectionsPath, '<section id="' + anchor + '"><h2>' + code + ' · level ' + row.level + ' · action ' + row.sequence
        + '</h2><a href="#' + anchor + '">Exact action</a><div class="boards"><figure>' + svgBoard(row.publicBefore)
        + '<figcaption>Before the command</figcaption></figure><figure>' + svgBoard(row.publicAfter)
        + '<figcaption>Public return · level ' + escape(row.publicAfter?.level) + '</figcaption></figure></div>'
        + (step.proof?.before && step.proof?.after ? '<h3>Retained proof: ' + escape(step.proof.label) + '</h3><div class="boards"><figure>'
          + svgBoard({ frame: step.proof.before, palette }) + '<figcaption>Before: retained comparison crop</figcaption></figure><figure>'
          + svgBoard({ frame: step.proof.after, palette }) + '<figcaption>After: retained comparison or completion animation</figcaption></figure></div>' : '')
        + '<table><thead><tr><th>Field</th><th>Prewritten explanation</th><th>Composed candidates — pending independent review</th></tr></thead><tbody>'
        + channels + '</tbody></table><details><summary>Captured facts and evidence</summary><pre>'
        + escape(JSON.stringify(record, null, 2)) + '</pre></details></section>');
    }
  }
  for (const name of readdirSync(directory)) if (name.includes('.audit') && name.endsWith('.jsonl')) {
    await pipeline(createReadStream(join(directory, name)), createGzip({ level: 9 }), createWriteStream(join(directory, name + '.gz')));
    unlinkSync(join(directory, name));
  }
}
report.finishedAt = new Date().toISOString();
writeFileSync(join(output, 'report.json'), JSON.stringify(report, null, 2) + '\n');
writeFileSync(join(output, 'review-rows.json'), JSON.stringify(reviewedRows, null, 2) + '\n');
const nav = reviewedRows.map(row => '<a href="#' + row.game + '-' + row.sequence + '">' + row.game + ' L' + row.level + ' A' + row.sequence + '</a>').join(' ');
writeFileSync(join(output, 'review.html'), '<!doctype html><html lang="en"><meta charset="utf-8"><title>SIC lot 2 source-bound review</title>'
  + '<style>body{font:16px system-ui;margin:2rem;background:#111827;color:#e5e7eb}a{color:#7dd3fc}nav{line-height:2}section{margin:4rem 0;scroll-margin-top:1rem}table{width:100%;table-layout:fixed;border-collapse:collapse}td,th{padding:1rem;vertical-align:top;border:1px solid #475569;white-space:pre-wrap}th:first-child{width:5rem}.legacy{color:#fbbf24}.boards{display:flex;gap:2rem}figure{margin:1rem 0}svg{width:256px;height:256px;background:#000}pre{white-space:pre-wrap;overflow-wrap:anywhere}p{max-width:90ch}</style>'
  + '<h1>SIC lot 2 — chronological text and evidence review</h1><p>Source ' + escape(sha)
  + '. These candidates are not admitted by this report. Why, Check and Observed require independent human comparisons. Observed candidates are exclusive alternatives: the native viewer selects one admitted wording or keeps the inherited text. A public return may already show the next level; consult the retained animation and receipt before inferring a physical final contact.</p><nav>'
  + nav + '</nav>');
await pipeline(createReadStream(sectionsPath), createWriteStream(join(output, 'review.html'), { flags: 'a' }));
appendFileSync(join(output, 'review.html'), '</html>');
unlinkSync(sectionsPath);
const files = [];
async function collect(directory, prefix = '') {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name), relative = prefix + entry.name;
    if (entry.isDirectory()) { await collect(path, relative + '/'); continue; }
    const hash = createHash('sha256'); let bytes = 0;
    for await (const chunk of createReadStream(path)) { hash.update(chunk); bytes += chunk.length; }
    files.push({ path: relative, bytes, sha256: hash.digest('hex') });
  }
}
await collect(output);
writeFileSync(join(output, 'artifact-manifest.json'), JSON.stringify({ sourceSha: sha, files }, null, 2) + '\n');
console.log('SIC_LOT2_REPORT ' + JSON.stringify({ sourceSha: sha, games: request.games, errors: report.errors, rows: reviewedRows.length, startedAt, finishedAt: report.finishedAt }));
if (report.errors.length) process.exitCode = 1;
