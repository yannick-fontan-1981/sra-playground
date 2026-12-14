import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { judge } from './judge.mjs';
const read = (file) => JSON.parse(readFileSync(file));
const local = (file) => read(new URL(file, import.meta.url));
const folder = process.argv[2];
const inputs = local('inputs.json'),
  raw = folder ? [] : local('results.json').raw;
const history = local('../rs05z/results.json').rows;
const runs = new Map(),
  complete = [];
function evaluate(row, training) {
  const { code, level, actions, known, principle, reason, sizes, retained, initial, first, after } = row;
  const out = { code, level, principle, group: training ? 'development' : known ? 'ss' : 'reserved' };
  if (reason) return { ...out, reason };
  assert.equal(2, actions.length);
  assert.equal(2, sizes.length);
  assert.ok(sizes.every((n) => n > 0));
  assert.equal(after.length, 2);
  assert.equal(first.length, 2);
  for (const b of [initial, ...first, ...after]) {
    assert.equal(b.level, level);
    assert.equal(b.state, 'NOT_FINISHED');
    assert.ok(b.hash);
  }
  if (!runs.has(code)) runs.set(code, judge());
  const trial = runs.get(code)({ code, level, actions, sizes, initial });
  const { before } = trial;
  if (before.witness) {
    assert.ok(before.witness.level < level);
    for (const ref of before.witness.refs) assert.ok(ref.startsWith(code + '/' + before.witness.level + '/'));
  }
  const result = trial.receive({ retained, after });
  if (!training) {
    assert.deepEqual(before, row.before);
    assert.deepEqual(result, row.result);
  }
  const partial = (order) => retained[before.order[Number(order === 'large')]].reduce((a, b) => a + b, 0);
  const metrics = {};
  for (const name of ['choice', 'direct', 'informed', 'partial']) {
    const order = before[name];
    assert.ok(['small', 'large'].includes(order));
    const pixels = partial(order);
    assert.equal(result.outcomes[order], pixels === sizes[0] + sizes[1]);
    metrics[name] = { order, pixels, ok: result.outcomes[order] };
  }
  return {
    ...out,
    metrics,
    correctable: result.outcomes.small !== result.outcomes.large,
    revoked: result.update.kind === 'withdraw',
    reuse: !!before.witness,
  };
}
for (const row of history) complete.push(evaluate(row, true));
let i = 0;
for (const { code, principle, known, pairs } of inputs) {
  for (const [j, actions] of pairs.entries()) {
    const level = j + 1;
    if (folder) raw.push(read(join(folder, code + '-' + level + '.json')));
    const row = raw[i++];
    assert.deepEqual(
      [row.code, row.level, row.principle, row.known, row.actions],
      [code, level, principle, known, actions],
    );
    complete.push(evaluate(row, false));
  }
}
assert.equal(raw.length, i);
assert.equal(complete.length, 720);
const games = [...new Set(complete.map((r) => r.code))].sort();
assert.equal(games.length, 111);
function stats(rows) {
  const eligible = rows.filter((r) => r.metrics);
  const summary = {
    games: new Set(rows.map((r) => r.code)).size,
    levels: rows.length,
    excluded: {},
    eligible: eligible.length,
    asymmetric: eligible.filter((r) => r.correctable).length,
    revoked: eligible.filter((r) => r.revoked).length,
    reuse: eligible.filter((r) => r.reuse).length,
    success: eligible.filter((r) => r.metrics.choice.ok).length,
  };
  for (const { reason } of rows) if (reason) summary.excluded[reason] = (summary.excluded[reason] ?? 0) + 1;
  for (const name of ['direct', 'informed', 'partial']) {
    const compared = eligible.map(({ code, level, metrics: m }) => ({
      id: code + '-' + level,
      diff: m[name].order !== m.choice.order,
      delta: Number(m.choice.ok) - Number(m[name].ok),
      pixels: m.choice.pixels - m[name].pixels,
    }));
    summary[name] = {
      changed: compared.filter((t) => t.diff).length,
      won: compared.filter((t) => t.delta > 0).map((t) => t.id),
      lost: compared.filter((t) => t.delta < 0).map((t) => t.id),
      morePixels: compared.filter((t) => t.pixels > 0).length,
      fewerPixels: compared.filter((t) => t.pixels < 0).length,
    };
  }
  return summary;
}
const sets = ['development', 'reserved', 'ss'];
const summary = Object.fromEntries(sets.map((s) => [s, stats(complete.filter((t) => t.group === s))]));
summary.all = stats(complete);
if (folder) console.log(JSON.stringify({ summary, raw }));
else {
  assert.deepEqual(summary, local('results.json').summary);
  console.log(
    'game,group,levels,eligible,asymmetric,reused,withdrawals,successes,direct_changes,direct_wins,direct_losses,informed_changes,informed_wins,informed_losses,partial_changes,partial_wins,partial_losses',
  );
  for (const code of games) {
    const rows = complete.filter((t) => t.code === code);
    const s = stats(rows);
    console.log(
      [
        code,
        rows[0].group,
        s.levels,
        s.eligible,
        s.asymmetric,
        s.reuse,
        s.revoked,
        s.success,
        ...[s.direct, s.informed, s.partial].flatMap((t) => [t.changed, t.won.length, t.lost.length]),
      ].join(','),
    );
  }
}
