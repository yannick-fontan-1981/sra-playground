// A separate native execution. Neither the GSA agent nor a SIC decision
// procedure is loaded. No new action is selected during this check.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { dispatcher } from '../../../../../scripts/hid/native.mjs';
import { path, index, compare, panel } from './an752-audit.mjs';
import { hash } from './an313-receipts.mjs';
const view = ({ frame, level, levelsCompleted, state, availableActionIds }) => ({
  frame,
  level,
  levelsCompleted,
  state,
  availableActionIds,
});
const seedFor = (code) =>
  parseInt(
    createHash('sha256')
      .update('I1/' + code)
      .digest('hex')
      .slice(0, 8),
    16,
  );
export async function replay(g, seed = seedFor(g.code), onTransition) {
  const cfg = panel.find((v) => v.code === g.code);
  assert.equal(g.levels, cfg.levels);
  assert.equal(hash(g.controls), g.hash);
  const driver = dispatcher(seed);
  try {
    let b = await driver.send({ type: 'load', code: g.code, level: 1 });
    assert.equal(b.level, 1);
    assert.equal(b.levelsCompleted, 0);
    assert.equal(b.levelCount, g.levels);
    assert.equal(hash(view(b)), g.opening);
    const reached = [];
    for (const [i, t] of g.controls.entries()) {
      assert.equal(b.state, 'NOT_FINISHED');
      assert.equal(t.level, b.level);
      assert.ok(b.availableActionIds.includes(t.action));
      assert.equal(t.action === 6, !!t.point);
      const before = b;
      b = await driver.send({ type: 'action', actionId: t.action, ...(t.point ? { data: t.point } : {}) });
      assert.equal(hash(view(b)), t.after, g.code + ' return ' + (i + 1));
      assert.equal(t.changed, hash(before.frame) !== hash(b.frame));
      assert.ok(
        b.levelsCompleted === before.levelsCompleted || b.levelsCompleted === before.levelsCompleted + 1,
      );
      if (onTransition) await onTransition(before, b, i);
      if (b.levelsCompleted > before.levelsCompleted) reached.push(i + 1);
    }
    assert.equal(b.state, g.state);
    assert.equal(b.levelsCompleted, g.won);
    assert.equal(g.complete, b.state === 'WIN');
    const costs = reached.map((end, i) => end - (reached[i - 1] ?? 0));
    assert.deepEqual(costs, g.native.slice(0, g.won));
    assert.ok(costs.every((n, i) => n <= cfg.budgets[i]));
    return { code: g.code, won: g.won, state: b.state, steps: g.controls.length, hash: g.hash, reached };
  } finally {
    driver.close();
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [name = 'AN752', reference = 'AN752-base', choice = 'additional'] = process.argv.slice(2);
  const games = index(name);
  const cohort = compare(index(reference), games);
  const which =
    choice === 'all'
      ? [...games.keys()]
      : choice === 'complete'
        ? [...games.values()].filter((g) => g.complete).map((g) => g.code)
        : cohort.gained;
  assert.ok(which.length > 0);
  const records = [];
  for (const code of which) records.push(await replay(games.get(code)));
  writeFileSync(
    path(name + '-replay.json'),
    JSON.stringify(
      { name, reference, choice, source: games.values().next().value.source, records },
      null,
      2,
    ) + '\n',
  );
  console.log(
    name,
    records.length,
    'games',
    records.reduce((s, t) => s + t.won, 0),
    'won levels',
    records.reduce((s, t) => s + t.steps, 0),
    'identical native returns',
  );
}
