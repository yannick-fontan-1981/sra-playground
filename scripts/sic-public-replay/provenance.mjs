/** Public source identity. Git objects, worktree bytes and loaded bytes are separate evidence. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';

export const POLICY_BASE = 'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/';
export const POLICY_PATHS = [POLICY_BASE + 'laya_proto/common_frontier_policy.drm.json',
  POLICY_BASE + 'laya_proto/composition_target_tree.json', POLICY_BASE + 'morphology_policy/strategy.drm'];
export const ENGINE_ROOTS = ['src/sic', 'src/logos-engine', 'src/runtime'];
const READABLE = [...ENGINE_ROOTS, 'package.json', ...POLICY_PATHS];
const HARNESS = ['scripts/sic-public-replay/runner.mjs', 'scripts/sic-public-replay/worker.mjs',
  'scripts/sic-public-replay/provenance.mjs', 'scripts/sic-public-replay/kernels.mjs',
  'scripts/sic-source-rule-kernels.mjs'];
export const bytesHash = value => createHash('sha256').update(value).digest('hex');
export const manifestHash = value => bytesHash(JSON.stringify(value));
const blobHash = bytes => createHash('sha1').update('blob ' + bytes.byteLength + '\0').update(bytes).digest('hex');

const git = (root, args, input) => execFileSync('git', ['--no-replace-objects', '-C', root, ...args], {
  input, maxBuffer: 192 * 1024 * 1024,
  env: { ...process.env, GIT_NO_REPLACE_OBJECTS: '1', GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0' },
});
const gitText = (root, args) => git(root, args).toString('utf8').trim();

function treeFiles(root, revision, paths = READABLE) {
  assert.match(revision, /^[0-9a-f]{40}$/);
  const rows = git(root, ['ls-tree', '-r', '-z', '--full-tree', revision, '--', ...paths])
    .toString('utf8').split('\0').filter(Boolean);
  return new Map(rows.map(row => {
    const match = /^(100644|100755) blob ([0-9a-f]{40})\t(.+)$/.exec(row);
    assert.ok(match, 'Only ordinary tracked source files are admissible: ' + row);
    return [match[3], { mode: match[1], oid: match[2] }];
  }));
}

function committedBytes(root, objectIds) {
  const ids = [...new Set(objectIds)];
  const output = git(root, ['cat-file', '--batch'], ids.join('\n') + '\n');
  const values = new Map();
  let offset = 0;
  for (const expected of ids) {
    const newline = output.indexOf(10, offset);
    assert.ok(newline >= offset, 'Missing Git object header');
    const header = output.subarray(offset, newline).toString('utf8');
    const match = /^([0-9a-f]{40}) blob (\d+)$/.exec(header);
    assert.ok(match && match[1] === expected, 'Missing or substituted Git object: ' + header);
    const size = Number(match[2]);
    const bytes = output.subarray(newline + 1, newline + 1 + size);
    assert.equal(bytes.byteLength, size);
    assert.equal(blobHash(bytes), expected, 'Git object bytes do not match their object ID');
    offset = newline + 1 + size;
    assert.equal(output[offset++], 10);
    values.set(expected, Buffer.from(bytes));
  }
  assert.equal(offset, output.byteLength);
  return values;
}

function ordinaryFile(root, path) {
  const absolute = resolve(root, path);
  assert.equal(lstatSync(absolute).isFile(), true, 'Expected a regular source file: ' + path);
  assert.equal(realpathSync(absolute), resolve(realpathSync(root), path), 'Source traverses a symlink: ' + path);
  return readFileSync(absolute);
}

function enumerateReadable(root) {
  const paths = [];
  function walk(path) {
    const absolute = resolve(root, path);
    const stat = lstatSync(absolute);
    assert.equal(stat.isSymbolicLink(), false, 'Readable source must not traverse symlinks: ' + path);
    if (stat.isDirectory()) for (const name of readdirSync(absolute)) walk(path + '/' + name);
    else { assert.equal(stat.isFile(), true); paths.push(path); }
  }
  for (const path of READABLE) walk(path);
  return paths.sort();
}

/** Snapshot all readable source bytes against immutable commit objects, ignoring index flags. */
export function prepareExecutableManifest(root, engine, checkoutReference) {
  const selected = treeFiles(root, engine);
  const checkout = treeFiles(root, checkoutReference);
  const selectedSrc = treeFiles(root, engine, ['src']), checkoutSrc = treeFiles(root, checkoutReference, ['src']);
  const sourceChangePaths = [...new Set([...selectedSrc.keys(), ...checkoutSrc.keys()])].sort()
    .filter(path => selectedSrc.get(path)?.oid !== checkoutSrc.get(path)?.oid);
  assert.deepEqual(enumerateReadable(root), [...checkout.keys()].sort(), 'Unexpected, ignored or missing readable source');
  const objects = committedBytes(root, [...selected.values(), ...checkout.values(),
    ...sourceChangePaths.flatMap(path => [selectedSrc.get(path), checkoutSrc.get(path)].filter(Boolean))].map(row => row.oid));
  const files = {}, worktreeFiles = {}, overrides = [];
  // Candidate changes may add/remove native engine modules. The package mode
  // and declarative policies stay fixed within this public comparison contract.
  for (const path of ['package.json', ...POLICY_PATHS])
    assert.equal(selected.get(path)?.oid, checkout.get(path)?.oid, 'Non-engine runtime artifact changed: ' + path);
  for (const path of [...checkout.keys()].sort()) {
    const expected = checkout.get(path), actual = ordinaryFile(root, path), committed = objects.get(expected.oid);
    assert.ok(actual.equals(committed), 'Worktree bytes differ from the pinned checkout object: ' + path);
    worktreeFiles[path] = { gitBlob: expected.oid, sha256: bytesHash(committed), bytes: committed.byteLength };
  }
  for (const path of [...selected.keys()].sort()) {
    const expected = selected.get(path), diskExpected = checkout.get(path);
    const expectedBytes = objects.get(expected.oid), checkoutBytes = diskExpected && objects.get(diskExpected.oid);
    if (!checkoutBytes || !expectedBytes.equals(checkoutBytes)) {
      assert.ok(ENGINE_ROOTS.some(prefix => path.startsWith(prefix + '/')), 'Non-engine override: ' + path);
      assert.match(path, /\.(?:ts|js|mjs|json)$/u, 'Only text engine modules may be overlaid');
      const source = expectedBytes.toString('utf8');
      assert.ok(Buffer.from(source).equals(expectedBytes), 'Override is not exact UTF-8');
      overrides.push({ path, source, sha256: bytesHash(expectedBytes), gitBlob: expected.oid });
    }
    files[path] = { gitBlob: expected.oid, sha256: bytesHash(expectedBytes), bytes: expectedBytes.byteLength,
      worktreeGitBlob: diskExpected?.oid ?? null, worktreeSha256: checkoutBytes ? bytesHash(checkoutBytes) : null,
      worktreeBytes: checkoutBytes?.byteLength ?? null,
      delivery: expected.oid === diskExpected?.oid ? 'verified_worktree' : 'verified_commit_override' };
  }
  const body = { schema: 'sic-public-executable-manifest-v2', engine,
    engineTree: gitText(root, ['rev-parse', engine + '^{tree}']),
    engineSourceTree: gitText(root, ['rev-parse', engine + ':src']),
    checkoutReference, files, worktreeFiles,
    sourceChanges: sourceChangePaths.map(path => ({ path,
      before: checkoutSrc.has(path) ? { gitBlob: checkoutSrc.get(path).oid, sha256: bytesHash(objects.get(checkoutSrc.get(path).oid)) } : null,
      after: selectedSrc.has(path) ? { gitBlob: selectedSrc.get(path).oid, sha256: bytesHash(objects.get(selectedSrc.get(path).oid)) } : null,
      workerReadable: ENGINE_ROOTS.some(prefix => path.startsWith(prefix + '/')) })),
    differences: { added: [...selected.keys()].filter(path => !checkout.has(path)),
      removed: [...checkout.keys()].filter(path => !selected.has(path)),
      changed: [...selected.keys()].filter(path => checkout.has(path) && selected.get(path).oid !== checkout.get(path).oid) } };
  const manifest = { ...body, manifestHash: manifestHash(body) };
  const before = verifyExecutableSnapshot(root, manifest);
  return { manifest, overrides, before, sourceTree: body.engineSourceTree };
}

/** Recheck actual bytes after execution. The commit-bound manifest is the authority. */
export function verifyExecutableSnapshot(root, manifest) {
  const { manifestHash: expectedHash, ...body } = manifest;
  assert.equal(manifestHash(body), expectedHash, 'Executable manifest changed');
  assert.deepEqual(enumerateReadable(root), Object.keys(manifest.worktreeFiles).sort(), 'Readable source inventory changed');
  const files = {};
  for (const [path, expected] of Object.entries(manifest.worktreeFiles)) {
    const actual = ordinaryFile(root, path);
    assert.equal(actual.byteLength, expected.bytes, 'Source size changed: ' + path);
    assert.equal(blobHash(actual), expected.gitBlob, 'Source bytes changed: ' + path);
    files[path] = bytesHash(actual);
    assert.equal(files[path], expected.sha256);
  }
  const harness = Object.fromEntries(HARNESS.map(path => [path, bytesHash(ordinaryFile(root, path))]));
  return { manifestHash: expectedHash, fileCount: Object.keys(files).length,
    worktreeFilesHash: manifestHash(files), harness, harnessHash: manifestHash(harness), verified: true };
}

export function acceptLoadedSources(manifest, accumulated, updates = {}) {
  assert.ok(updates && typeof updates === 'object' && !Array.isArray(updates));
  for (const [path, entry] of Object.entries(updates)) {
    const expected = manifest.files[path];
    assert.ok(expected, 'Worker loaded a file outside the executable manifest: ' + path);
    assert.equal(entry.sha256, expected.sha256, 'Loaded source digest mismatch: ' + path);
    assert.equal(entry.gitBlob, expected.gitBlob, 'Loaded Git object mismatch: ' + path);
    assert.equal(entry.bytes, expected.bytes, 'Loaded source size mismatch: ' + path);
    assert.equal(entry.delivery, expected.delivery, 'Loaded override is not identified: ' + path);
    assert.ok(Array.isArray(entry.via) && entry.via.length > 0);
    assert.ok(entry.via.every(kind => ['module_hook', 'policy_read', 'package_read'].includes(kind)));
    let accepted = entry;
    if (accumulated[path]) {
      assert.equal(accumulated[path].sha256, entry.sha256);
      accepted = { ...entry, via: [...new Set([...accumulated[path].via, ...entry.via])].sort() };
    }
    accumulated[path] = accepted;
  }
}

export function assertReadySources(manifest, loaded) {
  for (const path of ['package.json', 'src/logos-engine/v6-native-runtime.ts', 'src/runtime/v6-agent.ts',
    'src/runtime/v6-agent-service.ts', 'src/sic/active-recovery.ts', ...POLICY_PATHS]) {
    assert.ok(loaded[path], 'Missing source attestation before native execution: ' + path);
    assert.equal(loaded[path].sha256, manifest.files[path].sha256);
  }
}

export function loadedSourcesSummary(manifest, loaded) {
  const files = Object.fromEntries(Object.entries(loaded).sort(([a], [b]) => a.localeCompare(b)));
  return { exactEngine: manifest.engine, executableManifestHash: manifest.manifestHash,
    loadedFileCount: Object.keys(files).length, loadedFilesHash: manifestHash(files), files,
    binding: 'verified_git_blob_to_exact_loaded_bytes', unidentifiedHybrid: false };
}
