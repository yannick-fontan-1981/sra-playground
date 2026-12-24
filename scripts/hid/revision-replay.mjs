// Post-campaign only. Play the issued commands against the native
// dispatcher. No solver is imported and no game state enters its process.
import { dispatcher } from './native.mjs';
import { project, projections } from './strategy-views.mjs';
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
const [directory, out, arm = 'full', slice] = process.argv.slice(2);
const hash = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
const view = ({ frame, level, levelsCompleted, state, availableActionIds }) => ({
  frame,
  level,
  levelsCompleted,
  state,
  availableActionIds,
});
const grid = (b) => {
  assert.equal(b.frame.length, 64);
  const s = b.frame
    .flat()
    .map((v) => v.toString(16))
    .join('');
  assert.equal(s.length, 4096);
  return s;
};
mkdirSync(out, { recursive: true });
const modes = projections;
if (arm === 'pack') {
  const panel = JSON.parse(readFileSync('docs/hid/HID-12/results.json')).games;
  const records = panel.map(({ code }) => {
    const row = JSON.parse(gunzipSync(readFileSync(join(directory, code + '.json.gz'))));
    assert.equal(row.code, code);
    return row;
  });
  assert.equal(records.length, 137);
  const body = gzipSync(JSON.stringify(records), { level: 9 });
  writeFileSync(join(out, 'frames.json.gz'), body);
  console.log(
    'Games',
    records.length,
    'levels',
    records.flatMap((g) => g.levels).length,
    'bytes',
    body.length,
  );
} else {
  assert(
    [
      'full',
      'views',
      'projections',
      'first',
      'blocked',
      'base',
      'fixed',
      'fresh',
      'reference',
      'outside',
    ].includes(arm),
  );
  const files = readdirSync(directory, { recursive: true })
    .filter((f) => {
      const name = f.split(/[\\/]/)[0];
      if (arm === 'projections')
        return (
          name.startsWith('orientation-treatment-') &&
          modes.includes(f.split(/[\\/]/)[1]) &&
          f.endsWith('.json')
        );
      return (
        (arm === 'views' ? modes.includes(name) : name.startsWith('revision-' + arm + '-')) &&
        f.endsWith('.json')
      );
    })
    .sort();
  let played = 0,
    actions = 0;
  for (const [index, file] of files.entries()) {
    if (slice) {
      const [i, n] = slice.split('/').map(Number);
      if (index % n !== i) continue;
    }
    const { receipt: r, sha256 } = JSON.parse(readFileSync(join(directory, file)));
    assert.equal(hash(r), sha256);
    assert.equal(r.summary.mode, 'gsa-only');
    assert.equal(r.summary.authority, 0);
    assert.equal(r.summary.parallelWorkers, 1);
    const mode = arm === 'projections' ? r.projection : arm === 'views' ? file.split(/[\\/]/)[0] : null;
    const raw = dispatcher(r.seed),
      engine = mode ? project(raw, mode) : raw;
    try {
      let b = await engine.send({ type: 'load', code: r.code, level: 1 });
      assert.equal(hash(view(b)), r.opening, r.code + ' opening');
      const levels = [];
      const forecasts = new Map(r.revisions.map((v) => [v.ticket, v]));
      for (const [i, a] of r.steps.entries()) {
        assert.equal(b.state, 'NOT_FINISHED');
        assert.equal(b.level, a.level);
        assert.equal(b.levelsCompleted, a.level - 1);
        assert(b.availableActionIds.includes(a.action));
        if (a.level !== levels.length) {
          assert.equal(a.level, levels.length + 1);
          levels.push({
            level: a.level,
            won: a.level <= r.summary.levels,
            budget: r.budgets[a.level - 1],
            allowed: b.availableActionIds,
            grids: [grid(b)],
            actions: [],
          });
        }
        const plan = forecasts.get('solo/' + (i + 1));
        const next = await engine.send({ type: 'action', actionId: a.action, data: a.point });
        assert.equal(hash(view(next)), a.after, r.code + '/' + i);
        assert.equal(hash(next.frame) !== hash(b.frame), a.changed);
        const level = levels.at(-1);
        const credit = next.levelsCompleted > b.levelsCompleted;
        if (plan) assert.equal(plan.outcome === 'credit', credit);
        level.grids.push(grid(next));
        level.actions.push({
          id: a.action,
          point: a.point,
          plan,
          changed: a.changed,
          credit,
          // On termination the public menu itself may change (e.g. only undo).
          allowed:
            hash(next.availableActionIds) === hash(level.allowed) ? undefined : next.availableActionIds,
        });
        b = next;
      }
      assert.equal(b.levelsCompleted, r.summary.levels);
      assert.equal(b.state, r.state);
      const result = { code: r.code, source: r.source, arm: mode ?? arm, hash: hash(r.steps), levels };
      if (arm === 'projections') {
        assert(modes.includes(mode));
        assert.equal(r.variant, 'full');
        const filename = mode + '-' + r.code + '.json.gz';
        writeFileSync(join(out, filename), gzipSync(JSON.stringify(result), { level: 9 }));
      } else if (!mode) writeFileSync(join(out, r.code + '.json.gz'), gzipSync(JSON.stringify(result)));
      else
        writeFileSync(
          join(out, mode + '-' + r.code + '.json'),
          JSON.stringify({
            mode,
            source: r.source,
            code: r.code,
            steps: r.steps.length,
            hash: result.hash,
            won: r.summary.levels,
            state: r.state,
          }),
        );
      played++;
      actions += r.steps.length;
      console.log(mode ?? arm, r.code, r.steps.length, b.levelsCompleted);
    } finally {
      engine.close();
    }
  }
  console.log('Verified', played, 'runs and', actions, 'actions');
}
