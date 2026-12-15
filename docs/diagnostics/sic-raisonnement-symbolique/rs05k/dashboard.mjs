// Generate an offline, self-contained comparison from the validated campaign receipts.
import { readFileSync, writeFileSync } from 'node:fs';
import { coherences } from '../../../../src/sic/coherence-library.ts';
import assert from 'node:assert/strict';
const [input, output] = process.argv.slice(2);
const report = JSON.parse(readFileSync(input));
const previous = JSON.parse(readFileSync(new URL('../rs05i/audit.json', import.meta.url)));
const j = JSON.parse(readFileSync(new URL('../rs05j/report.json', import.meta.url)));
const games = report.games.map((g) => {
  const prior = j.games.find((t) => t.code === g.code);
  const base = prior?.run ?? previous.report.find((t) => t.code === g.code);
  assert.equal(g.original, base.actions);
  assert.equal(g.reference, prior?.source ?? previous.sha);
  assert.equal(g.same, g.trace === base.trace);
  assert.equal(g.levels, base.levels);
  assert.ok(g.perLevel.length === g.levels && g.perLevel.reduce((a, b) => a + b, 0) === g.actions);
  return { ...g, old: base.perLevel, version: prior ? 'J' : 'I' };
});
const data = { ...report, games, coherences };
const template = readFileSync(new URL('./dashboard.html', import.meta.url), 'utf8');
writeFileSync(
  output,
  template.replace('/*REPORT*/null', () => JSON.stringify(data).replaceAll('<', '\\u003c')),
);
