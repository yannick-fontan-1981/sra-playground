// Paired robustness measurements on the public interface. The native
// dispatcher was also replayed independently for every projected episode.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { project, projections } from './strategy-views.mjs';
const [dir, out, root = 'docs/hid/HID-13', priorDir] = process.argv.slice(2);
const extended = !!priorDir;
const read = (f) => JSON.parse(readFileSync(f, 'utf8'));
const hash = (v) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const { summary, games } = read(join(root, 'results.json'));
const frames = JSON.parse(gunzipSync(readFileSync(join(root, 'frames.json.gz'))));
assert.equal(frames.length, games.length);
const historical = ['palette', 'mirror', 'transpose'];
const modes = extended ? projections : historical;
const prior = extended ? read('docs/hid/HID-13/results.json') : undefined;
const active = (prior?.games ?? games)
  .filter((g) => g.runs.full.actions.length)
  .map((g) => g.code)
  .sort();
const folder = (arm, code) =>
  join(dir, 'orientation-' + (arm === 'base' ? 'control' : 'treatment') + '-' + code);
const readView = (arm, mode, code) =>
  join(extended ? folder(arm, code) : join(dir, arm), mode, code + '.json');
const verifyFiles = (arm, mode) =>
  assert.deepEqual(
    readdirSync(join(dir, arm, mode))
      .filter((f) => f.endsWith('.json'))
      .sort(),
    active.map((c) => c + '.json'),
  );
if (extended) {
  const received = readdirSync(dir).filter((f) => f.startsWith('orientation-'));
  assert.equal(received.length, 2 * active.length);
  for (const code of active)
    for (const arm of ['base', 'full']) {
      const files = readdirSync(folder(arm, code), { recursive: true }).filter((f) => f.endsWith('.json'));
      assert.equal(files.length, 2 * modes.length);
    }
} else for (const arm of ['base', 'full']) for (const mode of modes) verifyFiles(arm, mode);
const result = [];
for (const g of games) {
  const data = frames.find((v) => v.code === g.code);
  assert.equal(data.arm, 'full');
  assert.equal(data.source, summary.source);
  assert.equal(data.hash, g.runs.full.hash);
  assert.equal(data.levels.length, g.runs.full.reached);
  for (const l of data.levels) {
    assert.deepEqual([l.actions.length, l.budget], g.runs.full.native[l.level - 1]);
    assert.equal(l.grids.length, l.actions.length + 1);
    assert.equal(l.won, l.level <= g.runs.full.won);
    assert.equal(l.won, !!l.actions.at(-1)?.credit);
    const plans = l.actions.filter((a) => a.plan);
    assert.equal(plans.length, g.runs.full.actions.filter((t) => t.level === l.level).length);
  }
  const grid = data.levels[0].grids[0],
    frame = grid.match(/.{64}/g).map((s) => Array.from(s, (c) => parseInt(c, 16)));
  const b = {
    frame,
    level: 1,
    levelsCompleted: 0,
    state: 'NOT_FINISHED',
    availableActionIds: data.levels[0].allowed,
  };
  assert.equal(hash(b), g.opening);
  if (!active.includes(g.code)) continue;
  const row = { code: g.code, native: g.runs.full.won, base: g.runs.base.won };
  for (const mode of modes) {
    const opening = await project({ send: async () => b }, mode).send({ type: 'load' });
    const v = {};
    for (const arm of ['base', 'full']) {
      const { receipt: r, sha256 } = read(readView(arm, mode, g.code));
      assert.equal(hash(r), sha256);
      assert.equal(r.source, summary.source);
      for (const k of ['code', 'node', 'seed', 'fold', 'levels', 'budgets', 'group'])
        assert.deepEqual(r[k], g[k]);
      assert.equal(r.summary.mode, 'gsa-only');
      assert.equal(r.summary.authority, 0);
      assert.equal(r.summary.code, 'anonymous');
      assert.equal(r.summary.parallelWorkers, 1);
      assert.equal(r.steps.length, r.summary.actions);
      assert.equal(hash(opening), r.opening);
      assert.notEqual(r.opening, g.opening);
      if (arm === 'base') assert.equal(r.revisions.length, 0);
      assert.equal(r.state === 'WIN', r.summary.levels === g.levels);
      for (const [i, l] of r.summary.levelStats.entries()) {
        assert.equal(l.level, i + 1);
        assert(l.actions <= g.budgets[i]);
        assert.equal(l.actions, r.steps.filter((t) => t.level === i + 1).length);
      }

      if (extended) {
        assert.equal(r.runner, r.source);
        assert.equal(r.variant, arm);
        assert.equal(r.batch, g.code);
        assert.equal(r.projection, mode);
        assert.equal(r.summary.target, g.levels);
        assert.equal(r.summary.levelStats.length, Math.min(g.levels, r.summary.levels + 1));
        const issued = new Set();
        for (const p of r.revisions) {
          const k = Number(p.ticket.slice(5)) - 1;
          assert(!issued.has(k));
          issued.add(k);
          const step = r.steps[k];
          assert(step && p.forecast.length);
          assert.deepEqual(p.forecast[0], step.action === 6 ? [step.point.x, step.point.y] : step.action);
          const start = r.steps.findIndex((x) => x.level === step.level);
          assert(k - start + p.forecast.length <= r.budgets[step.level - 1]);
          assert.equal(
            p.outcome === 'credit',
            step.level <= r.summary.levels && r.steps[k + 1]?.level !== step.level,
          );
        }
        for (const [i, l] of r.summary.levelStats.entries()) {
          assert.equal(l.budget.actions, g.budgets[i]);
          assert.equal(l.won, i < r.summary.levels);
        }
        v[arm + 'Ms'] = r.summary.levelStats.reduce((s, l) => s + l.ms, 0);
        v[arm + 'Hash'] = hash(r.steps);
        if (historical.includes(mode)) {
          const item = read(join(priorDir, arm, mode, g.code + '.json'));
          assert.equal(hash(item.receipt), item.sha256);
          assert.equal(item.receipt.source, prior.summary.source);
          assert.equal(item.receipt.opening, r.opening);
          assert.deepEqual(item.receipt.budgets, r.budgets);
          if (arm === 'base')
            assert.equal(hash(item.receipt.steps), hash(r.steps), g.code + ' ' + mode + ' baseline');
          else {
            v.initial = item.receipt.summary.levels;
            v.initialSteps = item.receipt.steps.length;
            v.sameAsInitial = hash(item.receipt.steps) === hash(r.steps);
          }
        }
      }
      const checked = read(
        join(
          extended ? join(folder(arm, g.code), 'audit') : join(dir, arm + '-audit'),
          mode + '-' + g.code + '.json',
        ),
      );
      assert.equal(checked.source, r.source);
      assert.equal(checked.mode, mode);
      assert.equal(checked.code, g.code);
      assert.equal(checked.hash, hash(r.steps));
      assert.equal(checked.steps, r.steps.length);
      assert.equal(checked.state, r.state);
      assert.equal(checked.won, r.summary.levels);
      const baseView = project(
        { send: async (req) => ({ frame: [], availableActionIds: [], command: req }) },
        mode,
      );
      const raw = await Promise.all(
        r.steps.map(async (a) => {
          const msg = await baseView.send({ type: 'action', actionId: a.action, data: a.point });
          const x = msg.command;
          return x.actionId === 6 ? [x.data.x, x.data.y] : x.actionId;
        }),
      );
      if (arm === 'full') {
        const reference = data.levels.flatMap((l) =>
          l.actions.map((a) => (a.id === 6 ? [a.point.x, a.point.y] : a.id)),
        );
        v.sameActions = hash(raw) === hash(reference);
        v.firstDifferent = raw.findIndex((x, i) => hash(x) !== hash(reference[i] ?? null)) + 1 || null;
      }
      v[arm] = r.summary.levels;
      v[arm + 'Steps'] = r.steps.length;
      v[arm + 'Decisions'] = r.revisions.length;
    }
    row[mode] = v;
  }
  result.push(row);
}
result.sort((a, b) => a.code.localeCompare(b.code));
const totals = modes.map((mode) => ({
  mode,
  finished: result.filter((x) => x[mode].full === games.find((g) => g.code === x.code).levels).length,
  base: result.reduce((n, x) => n + x[mode].base, 0),
  full: result.reduce((n, x) => n + x[mode].full, 0),
  gain: result.filter((x) => x[mode].full > x[mode].base).map((x) => x.code),
  loss: result.filter((x) => x[mode].full < x[mode].base).map((x) => x.code),
  ...(extended
    ? {
        actions: result.reduce((n, x) => n + x[mode].baseSteps + x[mode].fullSteps, 0),
        playMs: result.reduce((n, x) => n + x[mode].baseMs + x[mode].fullMs, 0),
        fullLossToNative: result.filter((x) => x[mode].full < x.native).map((x) => x.code),
        fullGainToNative: result.filter((x) => x[mode].full > x.native).map((x) => x.code),
        ...(historical.includes(mode)
          ? {
              before: result.reduce((n, x) => n + x[mode].initial, 0),
              recovered: result.filter((x) => x[mode].full > x[mode].initial).map((x) => x.code),
              reduced: result.filter((x) => x[mode].full < x[mode].initial).map((x) => x.code),
            }
          : {}),
      }
    : {}),
  exact: result.filter((x) => x[mode].sameActions).map((x) => x.code),
}));
console.table(totals.map((x) => ({ ...x, gain: x.gain.length, loss: x.loss.length, exact: x.exact.length })));
writeFileSync(out, JSON.stringify({ totals, games: result }) + '\n');
