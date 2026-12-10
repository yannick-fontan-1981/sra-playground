// Audit previously downloaded native evidence without running games or reassigning
// native success to the current source. Usage: node scripts/sic-clarity-lot-5-archive-audit.mjs DIR
// DIR contains artifact-<id>.zip for each nativeArtifactId in the handoff registry.
import { verifyArchivedPair } from './sic-clarity-lot-5-archive-pair.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { indexAcquiredReturns, resolveOwnReturn, ownReturnCoverage } from './sic-clarity-lot-5-returns.mjs';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

const dir = process.argv[2];
assert.ok(dir, 'Supply a directory of native workflow artifact ZIP files');
const diagnostic = name => JSON.parse(readFileSync(new URL('../docs/diagnostics/sic-clarity-lot-5/' + name, import.meta.url), 'utf8'));
const { ownReturnRegistry: registry } = diagnostic('common-integration-final.json');
const { verifiedRunLedger: ledger } = diagnostic('validation-runs.json');
const digest = data => createHash('sha256').update(data).digest('hex');
const audits = [];
const rawInput = (archive, name) => execFileSync('unzip', ['-p', archive, name], { maxBuffer: 64 * 1024 * 1024 });
for (const id of new Set(registry.map(rule => rule.nativeArtifactId))) {
  const selected = registry.filter(rule => rule.nativeArtifactId === id);
  const rules = new Map(selected.map(rule => [rule.game, rule]));
  const archive = join(dir, 'artifact-' + id + '.zip');
  const source = ledger.find(run => run.artifactId === id);
  assert.ok(source, 'No receipt for ' + id);
  const hash = digest(readFileSync(archive));
  assert.equal(hash, source.archiveSha256, 'Archive digest mismatch for ' + id);
  const names = execFileSync('unzip', ['-Z1', archive], { encoding: 'utf8' }).split(/\r?\n/);
  const candidates = names.filter(name => name.endsWith('.jsonl.audit.jsonl'));
  assert.equal(candidates.length, 1);
  const auditName = candidates[0], prefix = auditName.slice(0, -'.audit.jsonl'.length);
  const paired = JSON.parse(rawInput(archive, prefix + '.pairs.json'));
  assert.equal(paired.sourceSha, source.sourceSha);
  const pairKey = (game, action) => JSON.stringify([game, action]);
  const pairs = new Map(paired.pairs.filter(row => rules.has(row.game)).map(row => [pairKey(row.game, row.action), row]));
  assert.equal(pairs.size, paired.pairs.filter(row => rules.has(row.game)).length, 'Duplicate pair');
  const modules = new Map();
  for (const rule of selected) {
    assert.equal(rule.nativeSourceSha, source.sourceSha);
    assert.equal(rule.nativeRunId, source.runId);
    assert.ok(source.comparisons.some(r => r.code === rule.game && r.verified));
    assert.match(rule.module, /^src\/sic\/[a-z0-9-]+\.ts$/);
    const url = new URL('../' + rule.module, import.meta.url);
    const mod = await import(url.href);
    assert.equal(typeof mod[rule.reader], 'function');
    assert.equal(typeof mod[rule.composer], 'function');
    modules.set(rule.game, { read: mod[rule.reader], compose: mod[rule.composer], readerFileSha256: digest(readFileSync(url)) });
  }
  const index = new Map(), requests = [], coverageRows = [];
  const stream = spawn('unzip', ['-p', archive, auditName], { stdio: ['ignore', 'pipe', 'inherit'] });
  const exit = new Promise((resolve, reject) => { stream.on('error', reject); stream.on('close', resolve); });
  let offset = 0;
  for await (const line of createInterface({ input: stream.stdout, crlfDelay: Infinity })) {
    const raw = line + '\n', bytes = Buffer.byteLength(raw), row = JSON.parse(line);
    const game = row.code ?? row.game, rule = rules.get(game);
    if (rule) {
      const locator = { file: auditName, offset, bytes, sha256: digest(raw) };
      indexAcquiredReturns(index, row, locator);
      if (row.kind === 'action' && rule.nativeFamilies.includes(row.family)) {
        const choice = row.decision?.resolutionEvidence?.choice ?? row.summary?.choice;
        const pair = pairs.get(pairKey(game, row.sequence));
        assert.ok(pair && pair.family === row.family);
        for (const field of ['offset', 'bytes', 'sha256']) assert.equal(locator[field], pair.evidence[field]);
        const beforeRef = choice?.capturedAt?.observationRef ?? row.decisionRef;
        const afterRef = row.receipt?.nativeCheck?.observationRef;
        assert.equal(pair.evidence.beforeRef, beforeRef);
        assert.equal(pair.evidence.afterRef, afterRef);
        requests.push({ game, family: row.family, action: row.sequence, beforeRef, afterRef,
          returned: row.receipt?.nativeCheck?.observationFacts, palette: row.publicBefore?.palette ?? [] });
      }
    }
    offset += bytes;
  }
  assert.equal(await exit, 0);
  const publication = new Map(selected.map(rule => [rule.game, { checkedLocators: 0, withheldBeforePublication: 0,
    firstAvailableAtPublication: 0, exactPairs: 0, prematureReads: 0, readerFileSha256: modules.get(rule.game).readerFileSha256 }]));
  for (const req of requests) {
    const rule = rules.get(req.game), adapter = modules.get(req.game), stats = publication.get(req.game);
    const result = resolveOwnReturn(index, rule, req, adapter.read);
    const at = result.retained?.evidence.publishedAtAction;
    const pair = pairs.get(pairKey(req.game, req.action));
    if (result.data) {
      const clause = adapter.compose(result.data);
      assert.ok(isReasoningClause(clause) && renderSentence(clause, req.palette).trim());
      verifyArchivedPair(pair, req, result, renderSentence(clause, req.palette));
      stats.exactPairs++;
      if (result.status === 'deferred') {
        stats.checkedLocators++;
        const hidden = resolveOwnReturn(index, rule, { ...req, publishedThrough: at - 1 }, (...args) => {
          stats.prematureReads++;
          return adapter.read(...args);
        });
        assert.equal(stats.prematureReads, 0);
        assert.equal(hidden.status, 'missing');
        stats.withheldBeforePublication++;
        assert.equal(resolveOwnReturn(index, rule, { ...req, publishedThrough: at }, adapter.read).status, 'deferred');
        stats.firstAvailableAtPublication++;
      }
    }
    coverageRows.push({ ...req, status: result.status, publishedAtAction: at });
  }
  const coverage = ownReturnCoverage(selected.map(rule => ({ code: rule.game })), coverageRows, registry);
  for (const [game, counts] of Object.entries(coverage.games))
    audits.push({ game, sourceSha: source.sourceSha, runId: source.runId, artifactId: id, archiveSha256: hash,
      ...counts, ...publication.get(game), rejected: coverage.rejected.filter(row => row.game === game) });
}
const total = key => audits.reduce((sum, game) => sum + game[key], 0);
const result = { schema: 'sic.lot5-archive-return-audit.v1', scope: 'Existing native receipts and current offline readers. No game replay, editorial rating or UI admission.',
  adapters: audits.length, nativeFamilies: new Set(registry.flatMap(rule => rule.nativeFamilies)).size,
  totals: Object.fromEntries(['actions','exactPairs','prematureReads','immediate','deferred','sameActionPublication','missing','malformed','conflicting',
    'foreign','checkedLocators','withheldBeforePublication','firstAvailableAtPublication'].map(key => [key, total(key)])),
  verified: audits.length === registry.length && audits.every(game => game.verified), audits };
console.log(JSON.stringify(result, null, 2));
if (!result.verified) process.exitCode = 1;
