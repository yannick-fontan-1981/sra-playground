import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { coherences } from '../../../src/sic/coherence-library.ts';
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8').replaceAll('\r', '');
const catalogue = JSON.parse(read('rs04/catalogue.json'));
const summary = read('BILAN-COHERENCES-PRINCIPES.md');
const campaign = JSON.parse(read('rs05p/catalogue.json'));
const current = JSON.parse(read('rs06m/resultats.json'));
assert.deepEqual(
  current.rules.map((r) => r.id),
  Object.keys(coherences),
);
assert.equal(current.reference, campaign.after.id);
assert.equal(current.totals.previous, campaign.summary.actions);
assert.equal(current.totals.levels, campaign.summary.levels);
assert.equal(current.totals.current - current.totals.previous, current.totals.delta);
assert.equal(current.totals.compared, current.evidence.length);
assert.equal(current.totals.decisive, current.evidence.filter((e) => e.changed.length).length);
assert.equal(new Set(current.evidence.map((e) => e.code + '/' + e.order)).size, current.totals.compared);
assert.equal(
  current.combinations.reduce((s, g) => s + g.commands, 0),
  current.totals.executed,
);
const withdrawals = new Map(
  read('rs05i/coherences.csv')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => {
      const match = line.match(/^"(C\d\d)",.*?,(\d+),"[^"]*"$/);
      assert.ok(match, line);
      return [match[1], Number(match[2])];
    }),
);
const table = summary
  .split('\n')
  .filter((t) => /^\| C\d\d · /.test(t))
  .map((line) => line.split('|').map((field) => field.trim()));
assert.equal(table.length, 28);
assert.equal(catalogue.length, 28);
assert.equal(withdrawals.size, 28);
assert.deepEqual(
  Object.keys(coherences),
  catalogue.map((c) => c.id),
);
for (const [i, { id, nom, minimum }] of catalogue.entries()) {
  assert.equal(coherences[id], nom, id);
  const [, title, requirement, used, changed, executed, compared, decisive, comment] = table[i];
  const measured = current.rules[i];
  assert.deepEqual(
    [executed, compared, decisive],
    [measured.executed, measured.compared, measured.decisive].map((n) => (n ? String(n) : '—')),
    id,
  );
  assert.equal(measured.decisive, current.evidence.filter((e) => e.changed.includes(id)).length, id);
  assert.equal(
    measured.executed,
    current.combinations.filter((g) => g.rules.includes(id)).reduce((s, g) => s + g.commands, 0),
    id,
  );
  assert.equal(title, id + ' · ' + nom);
  assert.equal(requirement, minimum, id);
  assert.equal(used, campaign.counts[id]?.applied ? 'Oui' : '—', id);
  assert.equal(changed, withdrawals.get(id) ? String(withdrawals.get(id)) : '—', id);
  assert.ok(comment, id);
}
const review = read('rs05k7/operations.md');
const sections = review.split('## Calculs partagés');
assert.equal(sections.length, 2);
const ids = (text) => text
  .split('\n')
  .filter((t) => /^\| P\d\d · /.test(t))
  .map((t) => t.slice(2, 5));
const operations = ids(review);
const shared = ids(sections[1].split('\n## ')[0]);
assert.equal(shared.length + ids(sections[0]).length, operations.length);
assert.ok(summary.includes('**' + shared.length + ' calculs partagés sur ' + operations.length + ' principes**'));
const groups = summary
  .split('\n')
  .filter((t) => /^\| [^|]+ · P\d\d/.test(t))
  .flatMap((t) => t.split('|')[1].match(/P\d\d/g));
const all = Array.from({ length: 32 }, (_, i) => 'P' + String(i + 1).padStart(2, '0'));
assert.deepEqual(operations.toSorted(), all);
assert.deepEqual(groups.toSorted(), all);
assert.equal(new Set(campaign.rows.map((t) => t.code)).size, campaign.summary.games);
assert.equal(
  campaign.rows.reduce((n, r) => n + r.levels, 0),
  campaign.summary.levels,
);
assert.equal(
  campaign.rows.reduce((n, r) => n + r.actions, 0),
  campaign.summary.actions,
);
console.log({
  catalogue: table.length,
  appliedInP: Object.keys(campaign.counts).filter((id) => campaign.counts[id].applied > 0),
  changedInI: [...withdrawals].filter(([, n]) => n),
  appliedInM: current.coverage.executed,
  changedInM: current.coverage.decisive,
  principles: groups.length,
  shared,
});
