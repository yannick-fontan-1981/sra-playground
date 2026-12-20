// Reuse pure probes. The archived results and the native suite are reconciled separately.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
const root = new URL('../universal/', import.meta.url);
for (const file of readdirSync(root).filter(
  (f) =>
    f.endsWith('.probe.mjs') &&
    !['native', 'world-qualification', 'order', 'residual', 'measured'].includes(f.split('.')[0]),
)) {
  const mod = await import(new URL(file, root));
  await mod.run((ids, name, check, axis = 'correctness', scope = 'isolated', verdict) => {
    if (scope === 'native') return;
    test(file + ' ' + name, () => {
      const result = check();
      assert(!(result instanceof Promise));
      if (verdict) assert(!['failed', 'error'].includes(verdict(result)));
    });
  });
}
import { algebra } from '../../../../../src/sic/gsa-library.ts';
test('A masked contact remains absent and the inferred continuation can be refuted', () => {
  const frame = (x) =>
    Array.from({ length: 5 }, (_, j) =>
      Array.from({ length: 7 }, (_, i) => (i === x && [2, 3].includes(j) ? j + 2 : 0)),
    );
  const a = frame(1),
    b = frame(2);
  const masked = frame(2);
  masked[2][3] = -1;
  const fields = algebra['contact-fields'].contactFields(masked, [2, 2]);
  assert.equal(fields['-1,0'], 0);
  assert(!Object.hasOwn(fields, '1,0'));
  const reader = { translationOnly: true, choose: () => 'slide', read: ({ sites }) => sites.map(() => 0) };
  const c = algebra.continuation;
  const next = c.proposeContinuation(a, b, 'right', 'sample', reader, 2);
  assert.equal(next.frames.length, 2);
  assert.equal(c.validateContinuation(next.frames, [frame(3)]).status, 'pending');
  assert.equal(c.validateContinuation(next.frames, [frame(3), frame(4)]).status, 'verified');
  assert.equal(c.validateContinuation(next.frames, [frame(3), frame(3)]).status, 'refuted');
});
test('A role alignment can survive renaming. Missing outcomes give no advice', () => {
  const lesson = {
    group: 'g',
    receipt: 's',
    role: 'carry',
    facts: { item: 'x', target: 'y' },
    limit: 20,
    attempts: [
      { method: 'a', expanded: 8, length: 6 },
      { method: 'b', expanded: 3, length: 2 },
    ],
  };
  const recall = (cases) =>
    algebra['schema-recall'].schemaRecall(
      cases,
      'carry',
      ({ item, target }) => ({ requires: { object: item, to: target }, moves: { object: item } }),
      ['a', 'b'],
    )({ item: 'z', target: 'w' }, 'now', 1024);
  assert.equal(recall([lesson]).method, 'b');
  assert.equal(recall([]).status, 'abstain');
});
