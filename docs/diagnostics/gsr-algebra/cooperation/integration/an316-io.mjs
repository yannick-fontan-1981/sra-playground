import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { hash } from './an313-receipts.mjs';
export const file = (n) => new URL(n, import.meta.url);
export const read = (n) => JSON.parse(readFileSync(file(n)));
export function publish(n, data) {
  const text = JSON.stringify(data) + '\n';
  if (process.argv.includes('--write')) writeFileSync(file(n), text);
  assert.equal(hash(readFileSync(file(n), 'utf8')), hash(text), n);
}
export function games() {
  const bytes = gunzipSync(readFileSync(file('AN316-observations.gz'))).toString();
  assert.equal(hash(bytes), '7789a4649a82941cc4ad9c57805dd15c448f072a21ce91506303e57d058377a7');
  return JSON.parse(bytes);
}
export function examples(data, split) {
  const seen = new Set();
  return data
    .filter((g) => g.split === split)
    .flatMap((g) =>
      g.rows.flatMap((r) => {
        if (!r.fields || seen.has(r.key)) return [];
        seen.add(r.key);
        return [{ ...r, code: g.code, fold: g.fold }];
      }),
    );
}
