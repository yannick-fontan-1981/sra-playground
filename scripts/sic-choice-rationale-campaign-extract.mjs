/** Index every retained choice without expanding the cumulative raw journals.
 * node scripts/sic-choice-rationale-campaign-extract.mjs PARTS OUT SOURCE_SHA [LOT]
 * Clause shapes group observations; they do not confer semantic qualification.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createWriteStream, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { artifactBytes, artifactDigest, artifactEntries, artifactJson } from './sic-choice-rationale-artifact.mjs';
import { choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';

const hash = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const choiceOf = row => row.kind === 'recovery' ? row.choice ?? null
  : row.decision?.resolutionEvidence?.choice ?? row.decision?.choice ?? row.choice ?? null;
const keyOf = row => `${row.game ?? row.code}:${row.kind === 'recovery' ? row.operation + ':' : ''}${row.sequence}`;
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
const atomicJson = (path, value) => {
  writeFileSync(path + '.part', JSON.stringify(value, null, 2) + '\n');
  renameSync(path + '.part', path);
};
const sourceKeys = ['action', 'latest', 'count', 'command', 'title', 'rationale', 'expected', 'reasoning', 'choice',
  'boardFinding', 'check', 'result', 'evidence', 'alternatives', 'execution', 'returnedToStart', 'recordedEffect',
  'recovery', 'recoveryClause', 'recoveryEvents'];

/** Offsets and line hashes refer to uncompressed UTF-8 bytes inside the ZIP member. */
export async function* indexedArtifactLines(path, receipt) {
  let tail = Buffer.alloc(0), offset = 0, bytes = 0;
  const digest = createHash('sha256');
  for await (const chunk of artifactBytes(path)) {
    digest.update(chunk); bytes += chunk.length;
    const buffer = tail.length ? Buffer.concat([tail, chunk]) : chunk;
    let start = 0;
    for (let end = buffer.indexOf(10, start); end >= 0; end = buffer.indexOf(10, start)) {
      const line = buffer.subarray(start, end + 1);
      if (line.toString('utf8').trim()) yield { offset, bytes: line.length, sha256: hash(line), row: JSON.parse(line.toString('utf8')) };
      offset += line.length; start = end + 1;
    }
    tail = buffer.subarray(start);
  }
  assert.equal(tail.length, 0, `${path}: incomplete final journal line`);
  const actual = { sha256: digest.digest('hex'), bytes };
  if (receipt) assert.deepEqual(actual, receipt, `${path}: member receipt`);
}

export function retainedRecoveryLegacy(phase, operation, reason) {
  const events = phase?.recoveryEvents ?? [];
  const index = events.findIndex(event => event.method === operation && event.reason === reason);
  if (index < 0) return null;
  const event = events[index];
  if (nonempty(event.rationale)) return { text: event.rationale, field: `summary.recoveryEvents[${index}].rationale` };
  if (nonempty(phase.recovery)) return { text: phase.recovery, field: 'summary.recovery' };
  return null;
}
function fieldsFor(row, choice, recoveryLegacy) {
  const step = row.summary ?? {}, palette = (row.publicBefore ?? row.before)?.palette ?? [];
  const render = clause => { try { return resolutionSentence(clause, palette, choice) ?? null; } catch { return null; } };
  const reasonText = row.audit?.why ?? null;
  const expectedText = render(row.kind === 'recovery' ? choice?.expected : step.reasoning?.expected);
  const clauses = row.kind === 'action' ? resultClauses(step) : [row.resultClause];
  const resultTexts = [...new Set(clauses.map(render).filter(nonempty))];
  const field = (structured, legacy, qualified = false) => ({
    structured: nonempty(structured) ? structured : null, legacy: nonempty(legacy) ? legacy : null,
    category: qualified && nonempty(structured) ? 'composed_qualified'
      : nonempty(legacy) ? 'prewritten' : 'absent',
    displayText: qualified && nonempty(structured) ? structured
      : nonempty(legacy) ? legacy : 'Structured choice rationale unavailable',
    structuredQualificationPending: nonempty(structured) && !qualified,
    provenance: qualified && nonempty(structured) ? 'reviewed_source_choice'
      : nonempty(legacy) ? 'legacy_wording' : 'missing',
  });
  return {
    reason: field(reasonText, row.kind === 'recovery' ? row.rationale ?? recoveryLegacy?.text : step.rationale, row.audit?.qualified === true),
    expectation: field(expectedText, step.expected),
    result: field(resultTexts.join(' '), step.result),
  };
}
function newCounts() {
  return { actions: 0, recoveries: 0, displayedReasons: 0, campaignQualifiedReasons: 0,
    fields: Object.fromEntries(['reason', 'expectation', 'result'].map(name => [name,
      { composed_qualified: 0, prewritten: 0, absent: 0, structured_qualification_pending: 0 }])) };
}
function countRow(counts, row) {
  counts[row.kind === 'action' ? 'actions' : 'recoveries']++;
  counts.displayedReasons += Number(nonempty(row.fields.reason.structured));
  counts.campaignQualifiedReasons += Number(row.audit?.qualified === true);
  for (const [name, field] of Object.entries(row.fields)) {
    counts.fields[name][field.category]++;
    counts.fields[name].structured_qualification_pending += Number(field.structuredQualificationPending);
  }
}

export async function extractCampaignChoices(parts, output, sourceSha, onlyLot) {
  assert.match(sourceSha, /^[0-9a-f]{40}$/);
  const entries = artifactEntries(parts);
  const names = [...entries.keys()].filter(name => new RegExp(`^choice-rationale-lot-[0-9]{2}-${sourceSha}-attempt-1$`).test(name))
    .filter(name => !onlyLot || name.includes(`-lot-${onlyLot}-`)).sort();
  mkdirSync(output, { recursive: true });
  const instrumentation = [];
  for (const path of ['scripts/sic-choice-rationale-campaign-extract.mjs', 'scripts/sic-choice-rationale-artifact.mjs',
    'scripts/sic-choice-rationale-review.mjs', 'src/sic/resolution-language-en.ts', 'src/sic/reasoning-english.ts', 'src/sic/choice-rationale.ts']) {
    instrumentation.push({ path, ...await artifactDigest(fileURLToPath(new URL('../' + path, import.meta.url))) });
  }
  const completed = [];
  for (const name of names) {
    const archive = join(parts, entries.get(name)), label = name.match(/-lot-(\d\d)-/)[1];
    const directory = join(output, `lot-${label}`), marker = join(directory, 'complete.json');
    const archiveIntegrity = await artifactDigest(archive);
    if (existsSync(marker)) {
      const prior = JSON.parse(readFileSync(marker, 'utf8'));
      if (prior.archiveIntegrity.sha256 === archiveIntegrity.sha256 && JSON.stringify(prior.instrumentation) === JSON.stringify(instrumentation)) {
        completed.push(prior); console.log(`${label}: retained verified extraction`); continue;
      }
    }
    mkdirSync(directory, { recursive: true });
    if (existsSync(marker)) renameSync(marker, marker + '.previous');
    const receipt = await artifactJson(join(archive, 'receipt.json'));
    assert.equal(receipt.candidateSha, sourceSha);
    assert.equal(receipt.sides.candidate.sourceSha, sourceSha);
    assert.equal(receipt.sides.candidate.exitCode, 0);
    const allowed = new Set(receipt.games), raw = new Map(), recovered = new Map();
    const location = (member, record) => ({ artifact: name, artifactSha256: archiveIntegrity.sha256,
      member, offset: record.offset, bytes: record.bytes, sha256: record.sha256 });
    const eventMember = 'candidate.jsonl.audit-events.jsonl';
    for await (const record of indexedArtifactLines(join(archive, eventMember), receipt.sides.candidate.files[eventMember])) {
      const row = record.row;
      assert.ok(allowed.has(row.game ?? row.code), `${name}: unmanifested raw game`);
      if (!['executed', 'acquired', 'recovery'].includes(row.kind)) continue;
      const key = keyOf(row), loc = location(eventMember, record);
      if (row.kind === 'executed') {
        assert.ok(!raw.has(key), `${key}: duplicate execution`);
        const choice = choiceOf(row) ?? row.rawChoice;
        const cited = [...new Set([...(choice?.evidence ?? []), choice?.continuation?.observationRef].filter(Boolean))];
        const known = new Set(row.knownEvidence ?? []);
        raw.set(key, { executed: loc, decisionRef: row.decisionRef, sourceChoiceSha256: choice ? hash(choice) : null,
          knownCitedEvidence: cited.filter(ref => known.has(ref)), citedEvidence: cited,
          beforeSha256: hash(row.before), publicCommandSha256: hash(row.command) });
      } else if (row.kind === 'acquired') {
        assert.ok(raw.has(key), `${key}: acquisition without execution`);
        raw.get(key).acquired = loc;
      } else {
        assert.ok(!recovered.has(key), `${key}: duplicate recovery position`);
        const choice = choiceOf(row), cited = [...new Set([...(choice?.evidence ?? []), choice?.continuation?.observationRef].filter(Boolean))];
        const known = new Set(row.knownEvidence ?? []);
        recovered.set(key, { recovery: loc, beforeSha256: hash(row.before), afterSha256: hash(row.after),
          ...(row.knownEvidence ? { knownCitedEvidence: cited.filter(ref => known.has(ref)), citedEvidence: cited } : {}) });
      }
    }
    const variants = new Map(), recoveryPhases = new Map(), counts = newCounts(), byGame = Object.fromEntries(receipt.games.map(code => [code, newCounts()]));
    const detailMember = 'candidate.jsonl.audit.jsonl';
    const actionsPath = join(directory, 'actions.jsonl.gz');
    const gzip = createGzip({ level: 6 }), stream = createWriteStream(actionsPath + '.part');
    const finished = pipeline(gzip, stream); finished.catch(() => {});
    for await (const record of indexedArtifactLines(join(archive, detailMember), receipt.sides.candidate.files[detailMember])) {
      const row = record.row, code = row.game ?? row.code;
      assert.ok(allowed.has(code), `${name}: unmanifested detail game`);
      if (!['action', 'recovery'].includes(row.kind)) continue;
      if (row.kind === 'action' && row.summary?.recoveryEvents?.length) {
        for (const event of row.summary.recoveryEvents) {
          const legacy = retainedRecoveryLegacy(row.summary, event.method, event.reason);
          if (legacy) recoveryPhases.set(`${code}:${event.method}:${row.sequence}`, {
            ...legacy, reason: event.reason, level: row.level, phase: location(detailMember, record),
          });
        }
      }
      const key = keyOf(row), chronological = row.kind === 'action' ? raw.get(key) : recovered.get(key);
      assert.ok(chronological, `${key}: missing raw chronology`);
      const choice = choiceOf(row), sourceChoice = choice ?? row.rawChoice ?? null;
      if (row.kind === 'action') assert.equal(sourceChoice ? hash(sourceChoice) : null, chronological.sourceChoiceSha256, `${key}: retained pre-command choice`);
      const criterion = sourceChoice?.criterion ?? null;
      const clauseShapeSha256 = sourceChoice?.clause ? choiceClauseShapeSha256(sourceChoice.clause) : null;
      const recoveryLegacy = row.kind === 'recovery' ? recoveryPhases.get(key) ?? null : null;
      if (recoveryLegacy) {
        assert.equal(recoveryLegacy.reason, row.reason, `${key}: same retained recovery reason`);
        assert.equal(recoveryLegacy.level, row.level, `${key}: same retained recovery level`);
      }
      const fields = fieldsFor(row, choice, recoveryLegacy);
      const compact = { sourceSha, game: code, kind: row.kind, operation: row.operation ?? null, level: row.level, sequence: row.sequence,
        command: row.command ?? null, family: row.family ?? null, strategy: row.strategy ?? null,
        criterion, clauseShapeSha256, choice, rawChoice: row.rawChoice ?? null, audit: row.audit,
        decisionRef: row.decisionRef ?? sourceChoice?.capturedAt?.observationRef ?? null,
        knownCitedEvidence: chronological.knownCitedEvidence ?? [], acquired: Boolean(chronological.acquired),
        projectionError: row.projectionError ?? null, palette: (row.publicBefore ?? row.before)?.palette ?? [],
        summary: row.summary ? Object.fromEntries(sourceKeys.filter(key => row.summary[key] !== undefined).map(key => [key, row.summary[key]])) : null,
        ...(row.kind === 'recovery' && row.resultClause ? { resultClause: row.resultClause, resultFacts: row.resultFacts,
          ...(row.targetAction !== undefined ? { targetAction: row.targetAction } : {}) } : {}),
        fields, recoveryLegacy, locations: { detail: location(detailMember, record), ...chronological } };
      countRow(counts, compact); countRow(byGame[code], compact);
      if (!gzip.write(JSON.stringify(compact) + '\n')) await once(gzip, 'drain');
      const variantKey = `${criterion ?? '<missing>'}:${clauseShapeSha256 ?? '<missing>'}`;
      let variant = variants.get(variantKey);
      if (!variant) {
        variant = { criterion, clauseShapeSha256, count: 0, games: {}, campaignQualified: 0, examples: [] };
        variants.set(variantKey, variant);
      }
      variant.count++; variant.games[code] = (variant.games[code] ?? 0) + 1;
      variant.campaignQualified += Number(row.audit?.qualified === true);
      if (!variant.examples.some(example => example.game === code)) variant.examples.push({ ...compact,
        publicBefore: row.publicBefore ?? row.before, publicAfter: row.publicAfter ?? row.after,
        receipt: row.receipt ?? null, proof: row.summary?.proof ?? null });
    }
    gzip.end(); await finished;
    const members = { 'actions.jsonl.gz': await artifactDigest(actionsPath + '.part') };
    renameSync(actionsPath + '.part', actionsPath);
    const variantReport = { sourceSha, label, archive: name, archiveIntegrity, instrumentation,
      qualificationMeaning: 'Campaign audit verdicts are retained unchanged. Clause-shape grouping is not semantic review. Expectation/result structured wording has no independent qualification in this campaign.',
      variants: [...variants.values()] };
    atomicJson(join(directory, 'variants.json'), variantReport);
    members['variants.json'] = await artifactDigest(join(directory, 'variants.json'));
    const complete = { sourceSha, label, archive: name, archiveIntegrity, instrumentation, memberReceiptsVerified: true,
      counts, byGame, variantCount: variants.size, members, completedAt: new Date().toISOString() };
    atomicJson(marker, complete);
    completed.push(complete);
    console.log(`${label}: ${counts.actions} actions, ${counts.recoveries} recoveries, ${variants.size} exact clause shapes`);
  }
  const result = { sourceSha, expectedLots: 26, extractedLots: completed.length, complete: completed.length === 26,
    fieldQualificationScope: 'Only campaign Why audits carry semantic verdicts. Structured expectation/result clauses remain explicitly unqualified.', lots: completed };
  atomicJson(join(output, onlyLot ? `extraction-${onlyLot}.json` : 'extraction.json'), result);
  return result;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [parts, output, sourceSha, onlyLot] = process.argv.slice(2);
  if (!parts || !output || !sourceSha) throw new Error('Expected artifact directory, extraction output, source SHA and optional lot.');
  await extractCampaignChoices(resolve(parts), resolve(output), sourceSha, onlyLot);
}
