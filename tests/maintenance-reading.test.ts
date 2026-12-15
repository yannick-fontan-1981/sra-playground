import assert from 'node:assert/strict';
import test from 'node:test';
import { assessMaintenance, verifyRelease } from '../src/sic/inner-voice-maintenance.ts';
import { explainMaintenance } from '../src/sic/maintenance-reading.ts';
import { isReasoningClause } from '../src/sic/reasoning-english.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';

const facts = {
  condition: 'access@3',
  at: 'test',
  resource: 'actor',
  replacement: 'cargo',
  dependency: 'observed-link',
  takeover: 'change',
  observed: true,
  alternatives: [{ id: 'transfer', compatible: true, preserves: true, enables: true }],
};
const forecast = assessMaintenance(facts);
const base = { forecast, contact: 3, destination: 12, support: 355, gates: [true, true] };
test('situated language distinguishes observation, projection and verification', () => {
  const entries = explainMaintenance({ ...base, result: verifyRelease(forecast, 'later', true, true) });
  assert.deepEqual(
    entries.map((e) => e.source),
    ['change', 'test', 'later'],
  );
  for (const entry of entries) assert.ok(isReasoningClause(entry.clause) && resolutionSentence(entry.clause));
  assert.match(resolutionSentence(entries[1]!.clause)!, /can/);
  const other = explainMaintenance({
    ...base,
    gates: [true],
    support: 199,
    result: verifyRelease(forecast, 'else', true, false),
  });
  for (const i of [0, 1, 2])
    assert.notEqual(resolutionSentence(entries[i]!.clause), resolutionSentence(other[i]!.clause));
  assert.match(resolutionSentence(other[2]!.clause)!, /did not appear/);
});
test('remove missing facts instead of inventing a substitute sentence', () => {
  assert.equal(
    explainMaintenance({ ...base, forecast: assessMaintenance(facts, { source: facts.dependency }) }).length,
    0,
  );
  assert.equal(
    explainMaintenance({ ...base, result: verifyRelease(forecast, 'later', null, null) }).length,
    2,
  );
  assert.throws(() => explainMaintenance({ ...base, contact: 9 }));
  assert.throws(() =>
    explainMaintenance({
      ...base,
      result: { ...verifyRelease(forecast, 'later', true, true), before: 'wrong' },
    }),
  );
});
