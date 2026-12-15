import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
// Run in a separate process for each condition because the native harness installs process hooks.
const location = process.argv.splice(2, 1)[0];
const log = console.log;
let report;
console.log = (text) => {
  assert.equal(report, undefined);
  report = JSON.parse(text);
};
await import(pathToFileURL(resolve(location, 'simulate.mjs')));
console.log = log;
const trace = globalThis.reuse.log;
assert.ok(report);
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
console.log(
  JSON.stringify({ report, policy: trace.policy, episodes: trace.episodes.length, hash: hash(trace) }),
);
