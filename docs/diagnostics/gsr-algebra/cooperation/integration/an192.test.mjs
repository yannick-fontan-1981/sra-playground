import test from 'node:test';
import assert from 'node:assert/strict';
import { KnowledgeTree } from '../../../../../src/gsa/knowledge-tree.mjs';
import { relationPath } from '../../../../../src/gsa/relational-path.mjs';
import { gapRisk } from '../../../../../src/gsa/reachable.mjs';
const task = (id, x) => ({ id, probe: ['link', x] });
const query = (x) =>
  relationPath(
    task('C28', x),
    [task('C07', x), task('C21', x), task('C20', 'other')],
    'ACTION6:12,20',
    'change',
  );
const p = query('A').join('/');
test('shared variables survive renaming, distinct ones stay distinct', () => {
  assert.deepEqual(query('site'), query('B'));
  assert.notDeepEqual(query('site'), query('other'));
  assert.equal(p, 'compose/C28/C07+C21/point/change');
});
test('family exclusion precedes generalization and each family has one vote', () => {
  const tree = new KnowledgeTree(7, true, [
    [p, 7, 50, 0],
    [p, 2, 120, 0],
    [p, 4, 0, 1],
    [p, 3, 0, 0, 40],
  ]);
  assert.deepEqual(tree.echo(query('A')), { path: p, yes: 1, no: 1 });
  assert.equal(tree.bridge(), undefined);
  assert.equal(tree.echo(['compose', 'C07']), undefined);
});
test('a cross-modal preparation hypothesis is retractable', () => {
  const t = new KnowledgeTree(3, true, [[p, 4, 20, 0]]);
  const h = t.bridge();
  assert.equal(h.path, 'compose/C28/C07+C21');
  t.review([h], { C28: { against: 1 } });
  assert.equal(t.bridge(), undefined);
  t.review([h], { C28: { support: 1 } });
  assert.deepEqual(t.bridge(), h);
});
test('a detour can limit the longest unbroken interval', () => {
  const steps = Array.from({ length: 8 }, (_, i) => ({ dest: [i + 1, 0] }));
  const candidate = (i) => ({ trail: [i + ',0'], roles: ['inset'], steps });
  assert.equal(gapRisk(candidate(2)), 6);
  assert.equal(gapRisk(candidate(4)), 4);
});
