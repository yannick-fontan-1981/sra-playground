import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { frozenSourceFingerprint, verifyMeasuredSource } from '../scripts/sic-frozen-source-identity.mjs';

test('generated output does not disguise a source mutation or rewrite the original dirty flag', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'sic-frozen-source-'));
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  try {
    git('init', '-q'); git('config', 'user.name', 'Fixture'); git('config', 'user.email', 'fixture@example.invalid');
    mkdirSync(join(cwd, 'src')); writeFileSync(join(cwd, 'src/decision.ts'), 'export const choice = 1;\n');
    writeFileSync(join(cwd, 'package.json'), '{}\n'); git('add', '.'); git('commit', '-qm', 'Frozen source');
    const sourceSha = git('rev-parse', 'HEAD'), frozen = frozenSourceFingerprint(sourceSha, cwd);
    const measured = () => {
      const hash = createHash('sha256');
      const files = git('ls-files', '-z', '--cached', '--others', '--exclude-standard', '--', ...frozen.paths).split('\0').filter(Boolean);
      for (const path of [...new Set(files)].sort()) { hash.update(path + '\0'); hash.update(readFileSync(join(cwd, path))); hash.update('\0'); }
      return { sourceSha, sourceDirty: Boolean(git('status', '--porcelain')), sourceTreeFingerprint: hash.digest('hex') };
    };
    assert.equal(verifyMeasuredSource(measured(), frozen).checkoutDirty, false);
    mkdirSync(join(cwd, 'qualification')); writeFileSync(join(cwd, 'qualification/manifest.json'), '{}\n');
    assert.deepEqual(verifyMeasuredSource(measured(), frozen), { checkoutDirty: true, measuredSourceMatchesFrozenTree: true,
      sourceSha, sourceTreeFingerprint: frozen.sourceTreeFingerprint });
    const v2 = { ...measured(), sourceIdentitySchema: 'sic.measured-source-identity.v2',
      sourceDirty: false, checkoutDirty: true, frozenSourceTreeFingerprint: frozen.sourceTreeFingerprint };
    assert.equal(verifyMeasuredSource(v2, frozen).checkoutDirty, true);
    assert.throws(() => verifyMeasuredSource({ ...v2, sourceDirty: true }, frozen), /mismatch cannot be qualified/);
    assert.throws(() => verifyMeasuredSource({ ...v2, frozenSourceTreeFingerprint: '0'.repeat(64) }, frozen));
    writeFileSync(join(cwd, 'src/decision.ts'), 'export const choice = 2;\n');
    assert.throws(() => verifyMeasuredSource(measured(), frozen), /Every measured source byte/);
    writeFileSync(join(cwd, 'src/decision.ts'), 'export const choice = 1;\n');
    writeFileSync(join(cwd, 'src/untracked.ts'), 'export const extra = true;\n');
    assert.throws(() => verifyMeasuredSource(measured(), frozen), /Every measured source byte/);
    assert.throws(() => verifyMeasuredSource({ ...measured(), sourceTreeFingerprint: undefined }, frozen));
  } finally { rmSync(cwd, { recursive: true, force: true }); }
});
