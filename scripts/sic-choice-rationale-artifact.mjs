/** Read archive members without expanding multi-gigabyte audit journals on disk. */
import assert from 'node:assert/strict';
import { createReadStream, readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { Readable } from 'node:stream';
import { createInterface } from 'node:readline';
import { createHash } from 'node:crypto';
import { basename } from 'node:path';

const pythonReader = `import shutil, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as archive:
    names = archive.namelist()
    if names.count(sys.argv[2]) != 1:
        raise ValueError('expected one archive member: ' + sys.argv[2])
    with archive.open(sys.argv[2]) as source:
        shutil.copyfileobj(source, sys.stdout.buffer, 1024 * 1024)
`;
export function artifactEntries(root) {
  const entries = new Map();
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() && !(entry.isFile() && entry.name.endsWith('.zip'))) continue;
    const name = entry.isDirectory() ? entry.name : entry.name.slice(0, -4);
    assert.ok(!entries.has(name), `Ambiguous directory and archive for ${name}`);
    entries.set(name, entry.name);
  }
  return entries;
}
export async function* artifactBytes(path) {
  const boundary = path.lastIndexOf('.zip/');
  if (boundary < 0) { yield* createReadStream(path); return; }
  const archive = path.slice(0, boundary + 4), member = path.slice(boundary + 5);
  assert.equal(basename(member), member, 'artifact members must remain at the archive root');
  const child = spawn('python3', ['-c', pythonReader, archive, member], { stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  child.stderr.on('data', chunk => { stderr += chunk.toString(); });
  const finished = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code, signal) => code === 0 ? resolve() : reject(new Error(
      `Cannot read ${basename(archive)}/${member}: exit ${code ?? signal}; ${stderr.trim()}`)));
  });
  // A read error must not create an unhandled rejection while stdout is draining.
  finished.catch(() => {});
  try { for await (const chunk of child.stdout) yield chunk; await finished; }
  finally { if (child.exitCode === null) child.kill(); }
}
export async function artifactJson(path) {
  const chunks = []; let bytes = 0;
  for await (const chunk of artifactBytes(path)) {
    bytes += chunk.length;
    assert.ok(bytes <= 16 * 1024 * 1024, 'metadata JSON exceeds the explicit 16 MiB limit');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function* artifactLines(path) {
  const input = createInterface({ input: Readable.from(artifactBytes(path)), crlfDelay: Infinity });
  for await (const line of input) if (line.trim()) yield JSON.parse(line);
}
export async function artifactDigest(path) {
  const digest = createHash('sha256'); let bytes = 0;
  for await (const chunk of artifactBytes(path)) { digest.update(chunk); bytes += chunk.length; }
  return { sha256: digest.digest('hex'), bytes };
}
