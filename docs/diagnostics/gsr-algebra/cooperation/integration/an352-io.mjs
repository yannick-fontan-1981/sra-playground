import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { read, file } from './an316-io.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
export function unpack(n, digest = read(n + '.json').digest) {
  const body = gunzipSync(readFileSync(file(n + '.gz'))).toString();
  assert.equal(hash(body), digest, n);
  return JSON.parse(body);
}
export function store(n, x) {
  const body = JSON.stringify(x),
    digest = hash(body);
  if (process.argv.includes('--write')) writeFileSync(file(n + '.gz'), gzipSync(body));
  unpack(n, digest);
  return digest;
}
