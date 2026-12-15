import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { compatiblePhases } from '../../../../src/sic/inner-voice-histories.ts';
export const read = (n) => JSON.parse(readFileSync(new URL(n + '.json', import.meta.url), 'utf8'));
export const save = (n, t) =>
  writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify(t, null, 2) + '\n');
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const key = ([id, d]) => 'ACTION' + id + (id === 6 ? ':' + d.x + ',' + d.y : '');
const compact = (t) => ({
  trace: t.trace,
  levels: t.levelStats.map((l) => ({
    level: l.level,
    won: l.won,
    actions: l.actions,
    limit: l.budget.actions,
    hash: l.prefixHash,
  })),
});

const reference = read('parcours');
const path = process.argv[2];
if (path) {
  const loss = lines(path + '.flow.loss'),
    revision = readFileSync(path + '.sha', 'utf8').trim();
  const witnesses = lines(path).map((t) => {
    const record = reference.find((a) => a.code === t.code);
    assert.equal(revision, record.revision);
    assert.equal(t.authority, t.actions);
    assert.equal(t.actions, t.effects.length);
    const commands = t.effects.map(key);
    const change = commands.findIndex((c, i) => c !== record.commands[i]);
    const level = t.levelStats.at(-1).level;
    const prefix = t.levelStats.slice(0, -1).reduce((s, l) => s + l.actions, 0);
    assert.ok(change >= prefix);
    const { code, actions, reason, recoveries, authority } = t;
    return {
      code,
      revision,
      actions,
      authority,
      reason,
      recoveries,
      ...compact(t),
      commands,
      durations: t.levelStats.map((l) => l.ms),
      loss: loss.filter((q) => q.type === (record.rows.some((r) => r.contact) ? 'marker' : 'clock')),
      delta: {
        level,
        gesture: change + 1 - prefix,
        order: change + 1,
        with: record.commands[change],
        without: commands[change],
        fallback: t.effects[change][7],
      },
    };
  });
  save('temoins', witnesses);
}
const actual = read('temoins');
assert.deepEqual(
  actual.map((t) => t.code),
  reference.map((t) => t.code),
);
for (const [i, t] of actual.entries()) {
  const r = reference[i],
    n = t.levels.length,
    d = t.delta;
  assert.equal(t.revision, r.revision);
  assert.equal(t.authority, t.actions);
  assert.equal(t.commands.length, t.actions);
  assert.equal(
    t.actions,
    t.levels.reduce((s, l) => s + l.actions, 0),
  );
  assert.equal(t.reason, 'level_action_budget');
  assert.deepEqual(t.levels.slice(0, -1), r.current.levels.slice(0, n - 1));
  const last = t.levels.at(-1);
  assert.equal(last.won, false);
  assert.equal(last.actions, last.limit);
  assert.equal(last.limit, r.current.levels[n - 1].limit);
  assert.equal(t.commands.findIndex((c, k) => c !== r.commands[k]) + 1, d.order);
  assert.equal(d.level, n);
  assert.equal(d.gesture, d.order - (t.actions - last.actions));
  assert.equal(d.with, r.commands[d.order - 1]);
  assert.equal(d.without, t.commands[d.order - 1]);
  assert.ok(t.loss.length);
  for (const { question: q } of t.loss) {
    assert.ok(q.alternatives.length > 1);
    assert.deepEqual(compatiblePhases(q.ring, [q.ring[q.phase]]), q.alternatives);
  }
  console.log(t.code, t.actions, d);
}
