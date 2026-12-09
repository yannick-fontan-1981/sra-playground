import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { indexedArtifactLines } from './sic-choice-rationale-campaign-extract.mjs';

const digest = data => createHash('sha256').update(data).digest('hex');
test('journal offsets and hashes identify exact UTF-8 records, including the terminating newline', async () => {
  const root = mkdtempSync(join(tmpdir(), 'sic-extraction-'));
  try {
    const path = join(root, 'events.jsonl');
    const lines = [{ kind: 'executed', sequence: 1, text: 'é 🧩' }, { kind: 'acquired', sequence: 1 }]
      .map(row => Buffer.from(JSON.stringify(row) + '\n'));
    const data = Buffer.concat(lines); writeFileSync(path, data);
    const rows = [];
    for await (const row of indexedArtifactLines(path, { bytes: data.length, sha256: digest(data) })) rows.push(row);
    assert.deepEqual(rows.map(row => row.offset), [0, lines[0].length]);
    assert.deepEqual(rows.map(row => row.bytes), lines.map(line => line.length));
    assert.deepEqual(rows.map(row => row.sha256), lines.map(digest));
    assert.equal(rows[0].row.text, 'é 🧩');
    for (const row of rows) assert.equal(digest(data.subarray(row.offset, row.offset + row.bytes)), row.sha256);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('a truncated record or changed member digest cannot yield a completed verified scan', async () => {
  const root = mkdtempSync(join(tmpdir(), 'sic-extraction-'));
  const consume = async (path, receipt) => { for await (const row of indexedArtifactLines(path, receipt)) void row; };
  try {
    const path = join(root, 'events.jsonl');
    writeFileSync(path, '{"kind":"executed"}');
    await assert.rejects(consume(path), /incomplete final journal line/);
    writeFileSync(path, '{"kind":"executed"}\n');
    await assert.rejects(consume(path, { bytes: 20, sha256: '0'.repeat(64) }), /member receipt/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
