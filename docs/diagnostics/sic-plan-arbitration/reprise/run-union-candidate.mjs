/** Serial candidate-only orchestration. Preserved baseline receipts keep their own seal. */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { loadPublicManifest, runPublicCase, verifyPublicReceipt } from './integration/scripts/sic-public-replay/cli.mjs';

const [manifestPath, directory] = process.argv.slice(2);
assert.ok(manifestPath && directory, 'manifest and receipt directory required');
const { manifest, manifestHash } = await loadPublicManifest(manifestPath);
const processPath = join(directory, 'candidate-campaign-process.json');
await mkdir(directory, { recursive: true });
async function identity(pid) {
  try {
    const stat = await readFile(`/proc/${pid}/stat`, 'utf8');
    return { pid, startTicks: stat.slice(stat.lastIndexOf(')') + 2).split(' ')[19] };
  } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}
async function optional(path) {
  try { return JSON.parse(await readFile(path, 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}
const previous = await optional(processPath);
if (previous?.status === 'running') {
  const live = await identity(previous.process.pid);
  assert.ok(!live || live.startTicks !== previous.process.startTicks, 'Previous campaign is still running');
}
const state = { schema: 'sic-preserved-reference-candidate-campaign-v1',
  process: await identity(process.pid), manifest: resolve(manifestPath), manifestHash,
  engine: manifest.engines.candidate, startedAt: new Date().toISOString(), status: 'running',
  baselineExecutedByThisController: 0, completed: [], current: null };
const save = () => writeFile(processPath, JSON.stringify(state, null, 2) + '\n');
await save();
try {
  for (const fixture of manifest.cases) {
    const output = join(directory, `${fixture.id}.candidate.json`);
    state.current = { case: fixture.id, output }; await save();
    if (await optional(output)) {
      const check = await verifyPublicReceipt(manifest, manifestHash, fixture, 'candidate', output);
      assert.ok(check.envelope.valid && check.outcome.qualified, 'Preserved unqualified receipt requires investigation; no automatic rerun');
      console.log(JSON.stringify({ id: fixture.id, resumed: 'verified_existing_receipt_no_rerun' }));
    } else {
      console.log(JSON.stringify(await runPublicCase(manifestPath, fixture.id, 'candidate', output)));
    }
    const bytes = await readFile(output);
    state.completed.push({ case: fixture.id, output, sha256: createHash('sha256').update(bytes).digest('hex') });
    state.current = null; await save();
  }
  state.status = 'completed';
} catch (error) {
  state.status = 'stopped_on_error'; state.error = { name: error.name, message: error.message }; throw error;
} finally { state.finishedAt = new Date().toISOString(); await save(); }
