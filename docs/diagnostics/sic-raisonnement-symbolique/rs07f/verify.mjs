import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { preparationOrder } from '../../../../src/sic/preparation-order.ts';
const dir = process.argv[2];
const read = (lot, code) => JSON.parse(readFileSync(join(dir, lot, code + '.jsonl'), 'utf8'));
const action = ([id, p]) => (id === 6 ? 'ACTION6:' + p.x + ',' + p.y : 'ACTION' + id);
const csv = readFileSync(new URL('../rs06m/jeux.csv', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/);
const output = [];
for (const code of ['HOLE', 'TEQU']) {
  const a = read('06U', code),
    b = read('07F', code);
  assert.equal(
    a.trace,
    csv
      .find((s) => s.startsWith(code + ','))
      .split(',')
      .at(-1),
  );
  const l = a.levelStats[0],
    cut = b.levelStats[0];
  assert.equal(b.reason, 'target_levels_completed');
  assert.deepEqual(cut.budget, l.budget);
  assert.ok(cut.activeMs <= l.budget.activeTimeMs && cut.actions <= l.budget.actions);
  assert.equal(b.actions, b.authority);
  assert.deepEqual(b.recoveries, { reset: 0, undo: 0 });
  const normal = a.effects.slice(0, l.actions),
    other = b.effects;
  const i = normal.findIndex((e, j) => action(e) !== action(other[j]));
  const j = normal.findIndex((e, j) => e[7] !== other[j][7]);
  assert.ok(j >= 0 && j <= i);
  for (let k = 0; k < i; k++) assert.deepEqual(normal[k].slice(0, 6), other[k].slice(0, 6));
  const expected = a.experiment.access.events.filter((e) => e.level === 1 && e.order?.prerequisites.length);
  const comparisons = [];
  for (const e of expected) {
    const n = Number(e.source.split(':revision:')[1].split(':')[0]) - 1;
    assert.ok(n <= i);
    const c = b.experiment.cuts.find((t) => t.source === e.source);
    assert.ok(c);
    assert.deepEqual(c.questions, e.questions);
    assert.deepEqual(c.required, e.order.prerequisites);
    const [r] = c.conditions;
    assert.equal(r.present, false);
    assert.ok(e.measured);
    const next = a.experiment.access.events.find((t) => t.source === e.after);
    assert.ok(
      next?.questions.some((q) => q.id === 'C21' && q.probe[1] === r.producer && q.probe[2] === r.consumer),
    );
    const select = (present, without) =>
      preparationOrder([r], (item) => [{ ...item, present }], e.source, without);
    for (const id of ['C21', 'C28']) {
      assert.equal(select(false, id), null);
      assert.equal(select(null, id), null);
      assert.deepEqual(select(true, id).prerequisites, []);
    }
    assert.deepEqual(select(false).prerequisites, [r.producer]);
    comparisons.push({
      at: n + 1,
      condition: r.condition,
      preparation: r.producer,
      usage: r.consumer,
      normal: action(normal[n]),
      other: action(other[n]),
      owner: other[n][7],
    });
  }
  assert.equal(comparisons.length, code === 'TEQU' ? 1 : 2);
  if (code === 'HOLE') {
    assert.equal(action(other[i]), action(other[i - 1]));
    assert.equal(other[i][2], 0);
  }
  output.push({
    code,
    normal: l.actions,
    without: b.actions,
    gap: b.actions - l.actions,
    firstFamily: j + 1,
    firstCommand: i + 1,
    normalPrefix: l.prefixHash,
    otherPrefix: cut.prefixHash,
    comparisons,
    recordedCuts: b.experiment.cuts.length,
  });
}
console.log(JSON.stringify(output, null, 2));
