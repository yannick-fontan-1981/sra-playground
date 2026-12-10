import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { compileEsctEditorialCatalogue } from '../scripts/build-sic-esct-editorial-catalogue.mjs';

test('ESCT preserves the immutable F source and requires new native judgments for later candidates', async () => {
  const directory = new URL('../docs/diagnostics/sic-choice-rationale-109/', import.meta.url);
  const bytes = gunzipSync(readFileSync(new URL('esct-f-editorial-source-proof.json.gz', directory)));
  // Only provenance is supplied: an invalid candidate must fail before it
  // could interpret wording or require any editorial judgment.
  const notes = { candidate: 'F', sourceSha: JSON.parse(bytes).sourceSha,
    sourceProofSha256: createHash('sha256').update(bytes).digest('hex') };
  const source = '/unused-for-an-invalid-source';
  await assert.rejects(compileEsctEditorialCatalogue(bytes, notes, source, { candidate: 'h' }), /cannot relabel/);
  const changedBytes = Buffer.from(JSON.stringify({ ...JSON.parse(bytes), sourceSha: '0'.repeat(40) }));
  const changedNotes = { ...notes, sourceSha: '0'.repeat(40),
    sourceProofSha256: createHash('sha256').update(changedBytes).digest('hex') };
  await assert.rejects(compileEsctEditorialCatalogue(changedBytes, changedNotes, source), /immutable source/);
  await assert.rejects(compileEsctEditorialCatalogue(changedBytes, changedNotes, source, { candidate: 'h' }), /separate explicit native review notes/);
  await assert.rejects(compileEsctEditorialCatalogue(bytes, notes, source, { candidate: '../f' }), /candidate name/);
});
