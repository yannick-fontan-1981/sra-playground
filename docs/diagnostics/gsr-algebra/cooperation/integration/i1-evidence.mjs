// Keep lossless receipts after Actions artifact expiration. One [path,UTF8] per line.
import assert from 'node:assert/strict';
import {
  createReadStream,
  createWriteStream,
  readdirSync,
  readFileSync,
  mkdirSync,
  writeFileSync,
} from 'node:fs';
import { createInterface } from 'node:readline';
import { join, dirname } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createBrotliCompress, createBrotliDecompress, constants, gzipSync, gunzipSync } from 'node:zlib';

const [mode, folder, file] = process.argv.slice(2);
function* entries() {
  for (const f of readdirSync(folder, { recursive: true }).sort()) {
    if (!/\.(plain|meter|active|observe|off|base)\.(json|[012]\.gz)$/.test(f)) continue;
    const bytes = readFileSync(join(folder, f));
    const raw = f.endsWith('.gz') ? gunzipSync(bytes) : bytes;
    yield JSON.stringify([f.replaceAll('\\', '/'), raw.toString('utf8')]) + '\n';
  }
}
if (mode === 'pack') {
  await pipeline(
    entries(),
    createBrotliCompress({ params: { [constants.BROTLI_PARAM_QUALITY]: 5 } }),
    createWriteStream(file),
  );
} else {
  assert.equal(mode, 'unpack');
  const input = createReadStream(file).pipe(createBrotliDecompress());
  for await (const line of createInterface({ input })) {
    const [name, raw] = JSON.parse(line);
    assert(/^(?:[a-zA-Z0-9_-]+\/)+[A-Z0-9]+\.(plain|meter|active|observe|off|base)\.(json|[012]\.gz)$/.test(name), name);
    const path = join(folder, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, name.endsWith('.gz') ? gzipSync(raw, { level: 1 }) : raw, { flag: 'wx' });
  }
}
