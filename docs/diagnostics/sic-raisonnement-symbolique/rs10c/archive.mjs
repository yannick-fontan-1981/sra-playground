import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { writeFileSync, readFileSync } from 'node:fs';
const here = (name) => new URL(name, import.meta.url);
const input = (t) => readFileSync(process.argv[2] + '/' + t, 'utf8').trim();
const rows = (t) => input(t).split(/\r?\n/).map(JSON.parse);
const revision = input('cards.jsonl.sha');
const cards = rows('cards.jsonl');
const pressure = {};
for (const v of ['ordinary', 'probe', 'forget']) {
  const base = 'SS10-' + v + '.json';
  assert.equal(input(base + '.sha'), revision);
  pressure[v] = { ...JSON.parse(input(base)), trace: v === 'ordinary' ? [] : rows(base + '.trace') };
}
// Keep the complete session chronology. Random transport ids have no
// explanatory role. Preserve epoch, revision and visible frame signature.
const local = JSON.stringify({ revision, cards, pressure }).replaceAll(/sra-v6-[\da-f-]+:epoch:/g, 'epoch:');
writeFileSync(here('observations.json.gz'), gzipSync(local, { level: 9 }));
