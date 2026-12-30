#!/usr/bin/env node
// LURD in stdin. A malformed invocation exits 2. A witness receives a
// machine-readable OK or FAIL line regardless of the verdict.
import { readFileSync } from 'node:fs';
import { readCollection } from '../src/gsa/transport/collection.ts';
import { checkGridWitness } from '../src/gsa/transport/witness-check.ts';
const args = process.argv.slice(2);
if (args.length !== 2) {
  console.error('usage: node scripts/verify-transport.mjs FILE INDEX < lurd');
  process.exitCode = 2;
} else {
  try {
    const [file, raw] = args;
    if (!/^[+-]?\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) throw Error();
    const row = readCollection(readFileSync(file, 'utf8'))[Number(raw) - 1];
    const issue = row ? checkGridWitness(row, readFileSync(0, 'utf8').trim()) : 'level index out of range';
    console.log(issue ? 'FAIL: ' + issue : 'OK');
  } catch {
    console.error('bad arguments');
    process.exitCode = 2;
  }
}
