/** Only already-authorized standalone rule kernels; never level definitions. */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { originalRuleKernel } from '../sic-source-rule-kernels.mjs';
import { sha256 } from './evidence.mjs';

export const KERNEL_REFERENCE = '657157bb5349f34ae63247e64c3a6e03c6d838be';
export const AUTHORIZED_KERNELS = Object.freeze([10, 19, 23, 24, 25]);
const root = fileURLToPath(new URL('../../', import.meta.url));
export async function loadAuthorizedKernel(kernel, expected = null) {
  assert.ok(AUTHORIZED_KERNELS.includes(kernel), 'Unapproved standalone kernel: ' + kernel);
  const path = `experiments/sinking-star-ss${kernel}/src/core.ts`;
  const env = { ...process.env, GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' };
  const gitBlob = execFileSync('git', ['--no-replace-objects', 'rev-parse', KERNEL_REFERENCE + ':' + path],
    { cwd: root, env, encoding: 'utf8' }).trim();
  const committed = execFileSync('git', ['--no-replace-objects', 'cat-file', 'blob', gitBlob], { cwd: root, env });
  const actual = await readFile(new URL('../../' + path, import.meta.url));
  assert.ok(actual.equals(committed), 'Rule kernel differs from its published Git object: ' + path);
  const ruleKernel = { kernel, path, reference: KERNEL_REFERENCE, gitBlob, sha256: sha256(actual), bytes: actual.length,
    importIsolation: 'Standalone core only; no official level definitions, author paths or solutions loaded' };
  if (expected) for (const key of ['kernel', 'path', 'reference', 'gitBlob', 'sha256', 'bytes'])
    assert.equal(ruleKernel[key], expected[key], 'Frozen kernel identity changed: ' + key);
  const loaded = await originalRuleKernel(kernel);
  assert.equal(loaded.digest, ruleKernel.sha256);
  return { ...loaded, ruleKernel };
}
