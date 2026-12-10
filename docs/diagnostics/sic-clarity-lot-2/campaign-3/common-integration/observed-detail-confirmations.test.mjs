import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { observedDetailConfirmation as observed } from '../../../../../src/sic/observed-detail-confirmations.ts';
import { renderSentence, isReasoningClause } from '../../../../../src/sic/reasoning-english.ts';

const load = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const { rows } = load('../../comb-field-review-d693e563.json');
const proposal = row => ({ criterion: row.criterion, evidence: row.evidence, facts: row.decisionFacts });

test('A new visit keeps the actual control and both swatch numbers, other values and the entire count', () => {
  const eligible = [];
  for (const row of rows) {
    const choice = proposal(row);
    const clause = observed(choice, row.receiptNativeCheck, row.proof.afterLevel !== row.proof.beforeLevel);
    if (!clause) continue;
    eligible.push(row.sequence);
    assert.ok(isReasoningClause(clause));
    const result = renderSentence(clause);
    const f = choice.facts;
    assert.ok(result.includes(`Control ${f.factor + 1} changed from swatch ${f.fromSwatch} to swatch ${f.toSwatch}.`));
    assert.match(result, /The other controls kept their values\. An unvisited card became active\./);
    assert.ok(result.includes(`from ${f.visited} ${f.visited === 1 ? 'card' : 'cards'} to ${f.visited + 1} of ${f.total} cards.`));
    assert.notEqual(result, row.fields.observed.legacy);
    assert.equal(observed(choice, row.receiptNativeCheck, true), undefined);
  }
  assert.deepEqual(eligible, rows.map(r => r.sequence).filter(n => n >= 9 && ![15, 26, 41, 64, 90].includes(n)));
});

test('Contradictions, non-visits and unrelated guards cannot authorize a new visit', () => {
  const row = rows[8], choice = proposal(row), guard = row.receiptNativeCheck;
  for (const change of [c => c.facts.expected[1]++, c => c.facts.cycle.reverse(),
    c => c.facts.toSwatch++, c => c.facts.visitedKeys.pop(), c => c.facts.visited++,
    c => c.facts.immediateAlreadyVisited = true, c => c.facts.distance++, c => c.facts.cards.pop(),
    c => c.facts.controls[0].swatches.reverse(), c => c.facts.controls[1].active++,
    c => c.evidence = [], c => c.criterion = 'queued_detail.prepare_named_column']) {
    const altered = structuredClone(choice);
    change(altered);
    assert.equal(observed(altered, guard), undefined);
  }
  for (const altered of [null, { ...guard, reason: 'official_boundary' }, { ...guard, matched: null },
    { ...guard, matched: false }]) assert.equal(observed(choice, altered), undefined);
});

test('A confirmed translation describes the current step and keeps the later placement open', () => {
  const row = load('../../campaign-2/next-1-fields.json').games.find(g => g.code === 'COLM')
    .comparisons.find(r => r.sequence === 68);
  // Relevant subset of the native facts in job 149453980468, EXAMINE COLM A68.
  const facts = { phase: 'prepare', control: 'translate', currentColumn: 3, nextColumn: 2, placementColumn: 1,
    beforeValues: [14, 8, 14], afterValues: [14, 8, 14], display: { rows: [0, 1, 2] } };
  const choice = { criterion: row.criterion, evidence: [row.before], facts };
  const guard = { matched: true, reason: 'queued_preparation_confirmed' };
  const result = observed(choice, guard);
  assert.ok(isReasoningClause(result));
  assert.equal(renderSentence(result), 'The group of 3 cells moved 1 column left from column 4 to column 3. The order of the cells stayed unchanged. The settled cells stayed in place.');
  assert.match(renderSentence(observed({ ...choice, facts: { ...facts, nextColumn: 5 } }, guard)),
    /moved 2 columns right from column 4 to column 6/);
  for (const delta of [{ phase: 'receive' }, { control: 'reorder' }, { afterValues: [8, 14, 14] },
    { nextColumn: 3 }, { nextColumn: null }, { display: { rows: [0, 0, 2] } }])
    assert.equal(observed({ ...choice, facts: { ...facts, ...delta } }, guard), undefined);
  assert.equal(observed(choice, guard, true), undefined);
  assert.equal(observed(choice, { ...guard, matched: false }), undefined);
  assert.equal(observed(choice, rows[8].receiptNativeCheck), undefined);
});
