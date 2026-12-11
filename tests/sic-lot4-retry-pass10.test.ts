import assert from 'node:assert/strict';
import test from 'node:test';
import { supportChoiceRationale, type SupportChoiceFacts } from '../src/sic/choice-reception-access-rationale.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';

const facts: SupportChoiceFacts = { kind: 'activation', stage: 'route', command: 'ACTION4',
  from: [2,3], to: [3,3], target: [6,2], timing: { tick: 7, activation: 2, excluded: [
    { site: [3,3], tick: 6, evidence: 'early' }, { site: [5,3], tick: 8, evidence: 'other' },
  ] } };
function render(f: SupportChoiceFacts, refs = ['early','other']) {
  const r = supportChoiceRationale(f, refs);
  assert.ok(isReasoningClause(r.clause));
  return renderSentence(r.clause);
}
test('Keep timing local to each failed crossing on a direct retry', () => {
  assert.match(render(facts), /avoids turn 6 at pixel \(4, 4\) and turn 8 at pixel \(6, 4\).*Right tests the crossing at pixel \(4, 4\) on turn 8/);
});
test('Do not join incomplete, contradictory or unrelated evidence', () => {
  assert.doesNotMatch(render(facts, ['early']), /on turn 8/);
  for (const to of [[5,3],[4,3]] as const) assert.doesNotMatch(render({...facts,to}), /on turn 8/);
});
