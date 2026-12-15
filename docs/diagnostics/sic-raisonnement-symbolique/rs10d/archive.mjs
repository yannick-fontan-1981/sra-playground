import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
const here = (name) => new URL(name, import.meta.url);
const dir = process.argv[2] + '/';
const input = (t) => readFileSync(dir + t, 'utf8').trim();
const rows = (t) => input(t).split(/\r?\n/).map(JSON.parse);
const revision = input('routes.jsonl.sha');
assert.equal(revision, input('cards.jsonl.sha'));
const cards = rows('cards.jsonl'),
  routes = rows('routes.jsonl');
const pressure = {};
for (const mode of ['ordinary', 'probe', 'C17', 'C24']) {
  const base = 'SS10-' + mode + '.json';
  assert.equal(input(base + '.sha'), revision);
  pressure[mode] = {
    ...JSON.parse(input(base)),
    checks: existsSync(dir + base + '.checks') ? rows(base + '.checks') : [],
  };
}
const local = JSON.stringify({ revision, cards, routes, pressure }).replaceAll(
  /sra-v6-[\da-f-]+:epoch:/g,
  'epoch:',
);
writeFileSync(here('observations.json.gz'), gzipSync(local, { level: 9 }));
