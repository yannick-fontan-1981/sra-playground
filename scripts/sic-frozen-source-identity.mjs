/** Reproduce the measured source fingerprint from immutable Git blobs.
 * Historical replay sourceDirty flags cover the entire checkout, including
 * generated qualification output. Version2 retains checkoutDirty separately and
 * defines sourceDirty by this exact measured-source comparison.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export const measuredSourcePaths = ['src', 'scripts', 'package.json', 'package-lock.json'];

export function frozenSourceFingerprint(sourceSha, cwd) {
  assert.match(sourceSha, /^[0-9a-f]{40}$/);
  const files = execFileSync('git', ['ls-tree', '-r', '--name-only', '-z', sourceSha, '--', ...measuredSourcePaths],
    { cwd, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 }).split('\0').filter(Boolean).sort();
  assert.ok(files.length, 'The frozen source must contain measured files');
  const bytes = execFileSync('git', ['cat-file', '--batch'], { cwd,
    input: files.map(path => `${sourceSha}:${path}\n`).join(''), maxBuffer: 256 * 1024 * 1024 });
  const digest = createHash('sha256'); let offset = 0;
  for (const path of files) {
    const newline = bytes.indexOf(10, offset);
    const header = bytes.subarray(offset, newline).toString('utf8').match(/^[0-9a-f]{40} blob (\d+)$/);
    assert.ok(header, `A measured path must resolve to a frozen blob: ${path}`);
    const length = Number(header[1]), start = newline + 1;
    assert.equal(bytes[start + length], 10);
    digest.update(path + '\0'); digest.update(bytes.subarray(start, start + length)); digest.update('\0');
    offset = start + length + 1;
  }
  assert.equal(offset, bytes.length);
  return { sourceSha, sourceTreeFingerprint: digest.digest('hex'), files: files.length, paths: measuredSourcePaths };
}

export function verifyMeasuredSource(row, frozen) {
  assert.equal(row.sourceSha, frozen.sourceSha, 'The native result must use the frozen commit');
  assert.match(row.sourceTreeFingerprint ?? '', /^[0-9a-f]{64}$/);
  assert.equal(row.sourceTreeFingerprint, frozen.sourceTreeFingerprint,
    'Every measured source byte must match the frozen Git tree, even when the checkout has generated output');
  assert.equal(typeof row.sourceDirty, 'boolean');
  if (row.sourceIdentitySchema === 'sic.measured-source-identity.v2') {
    assert.equal(row.sourceDirty, false, 'A measured source mismatch cannot be qualified');
    assert.equal(row.frozenSourceTreeFingerprint, frozen.sourceTreeFingerprint);
    assert.equal(typeof row.checkoutDirty, 'boolean');
  }
  return { checkoutDirty: row.checkoutDirty ?? row.sourceDirty, measuredSourceMatchesFrozenTree: true,
    sourceSha: row.sourceSha, sourceTreeFingerprint: row.sourceTreeFingerprint };
}
