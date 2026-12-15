import assert from 'node:assert/strict';
import test from 'node:test';
import { commonGoal, goalCoverage } from '../src/sic/composed-questions.ts';

for (const [goal, criteria] of [
  ['receive', ['round', 'tall', 'broad']],
  ['compose', ['left', 'right', 'top', 'bottom']],
] as const) {
  test('A surviving pair does not license the entire group for ' + goal, () => {
    const source = 'now',
      parts = criteria.map((criterion, i) => ({ criterion, variable: true, contributor: 'agent/' + i }));
    const joint = commonGoal(source, goal, parts);
    const check = (qs: typeof joint) => goalCoverage(source, goal, criteria, qs);
    const full = { possible: true, common: true, complementary: true, variable: true };
    assert.deepEqual(check(joint), full);
    assert.deepEqual(check(joint.filter((q) => q.probe[1]! < q.probe[2]!)), full);
    for (const [id, k] of [
      ['C14', 'common'],
      ['C07', 'complementary'],
      ['C23', 'variable'],
    ] as const) {
      const partial = joint.filter(
        (q) => q.id !== id || !q.evidence.some((f) => f.terms.at(-1) === criteria.at(-1)),
      );
      assert.ok(partial.some((q) => q.id === id));
      assert.deepEqual(check(partial), { ...full, [k]: false });
      assert.deepEqual(
        check([
          ...partial,
          ...partial,
          ...commonGoal('stale', goal, parts),
          ...commonGoal(source, 'elsewhere', parts),
        ]),
        { ...full, [k]: false },
      );
    }
    const shared = parts.map((p, i) => (i === 0 ? { ...p, contributor: parts[1]!.contributor } : p));
    assert.deepEqual(check(commonGoal(source, goal, shared)), { ...full, complementary: false });
    assert.deepEqual(
      check(
        commonGoal(
          source,
          goal,
          parts.map((p, i) => ({ ...p, variable: i !== 1 })),
        ),
      ),
      { ...full, variable: false },
    );
    assert.equal(goalCoverage(source, goal, [...criteria, criteria[0]], joint).common, false);
    assert.equal(goalCoverage(source, goal, [criteria[0]], joint).possible, false);
  });
}
