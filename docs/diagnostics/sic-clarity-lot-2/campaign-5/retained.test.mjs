import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { choiceReasonClause } from '../../../../../src/sic/choice-rationale.ts';
import { continuityReason } from '../../../../../src/sic/clarity-continuity.ts';

test('Retain reviewed input comparisons, but do not freeze their whole family', () => {
  const viewer = JSON.parse(gunzipSync(readFileSync('public/sic-g-review/spor.json.gz')));
  const steps = viewer.levels.flatMap(l => l.timeline)
    .filter(s => s.choice?.criterion.startsWith('input.encounter_order.'));
  assert.equal(steps.length, 12);
  for (const { choice, reasoning } of steps) {
    assert.deepEqual(choiceReasonClause(choice), reasoning.why);
    assert.equal(continuityReason(choice), undefined);
  }
  const changed = structuredClone(steps[0].choice);
  changed.facts.comparison.otherInputs++;
  assert.ok(continuityReason(changed));
  const other = structuredClone(steps[0].choice);
  other.clause = other.expected;
  assert.ok(continuityReason(other));
});
