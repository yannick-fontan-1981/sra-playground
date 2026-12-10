import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { selectExplanationQuality } from '../src/sic/explanation-quality.ts';
import { buildQualityProgress } from '../scripts/sic-explainability-progress.mjs';

const originalPath = new URL('../docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-progress.json', import.meta.url);
const old = JSON.parse(readFileSync(originalPath, 'utf8'));
const historicalPath = new URL('../public/sic-explainability-ratings-summary.json', import.meta.url);
const historical = JSON.parse(readFileSync(historicalPath, 'utf8'));
const pendingF = { schema: 'sic.explainability-candidate-update.v1', candidate: 'F', sourceSha: null,
  nativeReceipts: [], ratings: null, note: 'Test fixture: no native F quality judgment.' };

test('the quality display selects real E reviews for FT09 and SPOR, then C for the other 107 pending F games', () => {
  const f = buildQualityProgress(historical, pendingF, old);
  const selected = Object.keys(f.perGame).map(code => ({ code, quality: selectExplanationQuality(f, code)! }));
  assert.equal(selected.filter(row => row.quality.candidate === 'E').length, 2);
  assert.equal(selected.filter(row => row.quality.candidate === 'C').length, 107);
  for (const code of ['FT09', 'SPOR']) {
    const chosen = selectExplanationQuality(f, code)!;
    assert.equal(chosen.candidate, 'E'); assert.equal(chosen.kind, 'earlier_native');
    assert.equal(chosen.currentCandidate, 'F'); assert.equal(chosen.rating.sourceSha, old.current.sourceSha);
    assert.deepEqual(chosen.rating, old.perGame[code].candidateE);
    assert.deepEqual(chosen.earlier[0]!.rating, old.perGame[code].historicalC);
  }
});

test('a score without its own clean receipt or matching source cannot displace a historical quality review', () => {
  const changed = structuredClone(old);
  changed.current.nativeReceipts = changed.current.nativeReceipts.filter((receipt: any) => !receipt.games.includes('FT09'));
  assert.equal(selectExplanationQuality(changed, 'FT09')!.candidate, 'C');
  changed.current.nativeReceipts = old.current.nativeReceipts;
  changed.perGame.FT09.candidateE.sourceSha = 'f'.repeat(40);
  assert.equal(selectExplanationQuality(changed, 'FT09')!.candidate, 'C');
  assert.equal(selectExplanationQuality(old, 'NOT_A_GAME'), undefined);
});

test('the progress CLI requires an explicit previous report and leaves the native E corpus, notes and ratings untouched', () => {
  const protectedPaths = [originalPath, historicalPath,
    new URL('../docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-corpus.json.gz', import.meta.url),
    new URL('../docs/diagnostics/sic-choice-rationale-109/candidate-e-explainability-review.json', import.meta.url)];
  const digest = (path: URL) => createHash('sha256').update(readFileSync(path)).digest('hex');
  const before = protectedPaths.map(digest), folder = mkdtempSync(join(tmpdir(), 'sic-quality-progress-'));
  try {
    const update = join(folder, 'pending-f.json'), output = join(folder, 'progress.json'), markdown = join(folder, 'progress.md');
    writeFileSync(update, JSON.stringify(pendingF));
    const tool = new URL('../scripts/sic-explainability-progress.mjs', import.meta.url).pathname;
    assert.throws(() => execFileSync(process.execPath, [tool, historicalPath.pathname, update, output, markdown], { stdio: 'pipe' }), /Command failed/);
    execFileSync(process.execPath, [tool, historicalPath.pathname, update, output, markdown, '--previous', originalPath.pathname], { stdio: 'pipe' });
    const result = JSON.parse(readFileSync(output, 'utf8'));
    assert.equal(result.current.candidate, 'F'); assert.equal(result.current.reviewedGames, 0);
    assert.deepEqual(result.reviewHistory[0].metadata.current, old.current);
    assert.equal(Object.keys(result.perGame).length, 109);
  } finally { rmSync(folder, { recursive: true, force: true }); }
  assert.deepEqual(protectedPaths.map(digest), before);
});
