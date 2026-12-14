import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { restoration, transportQuestions } from '../../../../src/sic/interaction-questions.ts';
const [archive, dir] = process.argv.slice(2);
const read = (d, f) => JSON.parse(readFileSync(join(d, f + '.jsonl')));
const frame = (s) => (s.includes(':epoch:') ? s.slice(s.indexOf(':epoch:')) : s);
const key = ({ source, terms }) => JSON.stringify([frame(source), ...terms.map(frame)]);
const step = (e) => Number(e.source.split(':revision:')[1].split(':')[0]);
const summary = [];
for (const [id, code, count, at] of [
  ['C05', 'GARE', 1, 17],
  ['C22', 'SKBN-shared', 1, 5],
  ['C16', 'GARE', 21],
  ['C17', 'SKBN-shared', 103],
]) {
  const ref = read(archive, code),
    run = read(dir, id),
    events = ref.experiment.interactions;
  assert.equal(run.code, ref.code);
  assert.equal(run.reason, 'target_levels_completed');
  assert.equal(run.actions, run.authority);
  assert.equal(run.actions, run.effects.length);
  assert.ok(
    run.levelStats.every(
      (l) => l.won && l.activeMs <= l.budget.activeTimeMs && l.actions <= l.budget.actions,
    ),
  );
  assert.equal(run.levels, at ? (id === 'C05' ? 3 : 1) : ref.levels);
  const expected = events.flatMap((e) => {
    const qs = e.questions.filter((q) => q.id === id);
    if (!at) return qs.map((q) => key(q.evidence[0]));
    if (step(e) !== at) return [];
    return [
      key(
        qs
          .filter((q) => id === 'C05' || q.probe[2] === e.input.action_ref)
          .at(-1)
          .evidence.at(-1),
      ),
    ];
  });
  const removed = run.experiment.withdrawals;
  assert.equal(removed.length, count);
  assert.deepEqual(removed.map(key).sort(), expected.sort());
  const before = ref.levelStats.slice(0, run.levels).reduce((s, l) => s + l.actions, 0);
  const record = {
    code: run.code,
    id,
    levels: run.levels,
    removed: count,
    observations: new Set(removed.map(step)).size,
    before,
    after: run.actions,
    trace: run.trace,
  };
  if (at) {
    const command = ([action, data, , , , , strategy, family]) => ({ action, data, strategy, family });
    const a = ref.effects[at - 1],
      b = run.effects[at - 1];
    assert.deepEqual(run.effects.slice(0, at - 1), ref.effects.slice(0, at - 1));
    assert.notDeepEqual(a.slice(0, 2), b.slice(0, 2));
    if (id === 'C22') {
      assert.equal(b[2], 0);
      assert.deepEqual(run.effects.slice(at), ref.effects.slice(at - 1, before));
    } else {
      assert.equal(before, run.actions);
      assert.deepEqual(run.effects[at].slice(0, 2), ref.effects[at].slice(0, 2));
    }
    Object.assign(record, { at, withdrawn: removed[0].terms, initial: command(a), alternative: command(b) });
  } else {
    assert.deepEqual(run.effects, ref.effects);
    assert.equal(run.trace, ref.trace);
    assert.deepEqual(
      run.levelStats.map((l) => l.prefixHash),
      ref.levelStats.map((l) => l.prefixHash),
    );
    record.changed = 0;
    if (id === 'C17') {
      const returns = events.filter((e) => e.reverse);
      for (const e of returns) {
        const prior = events.find((p) => p.source === e.reverse.origin);
        assert.equal(prior.after, e.source);
        assert.deepEqual(prior.returned, e.arrangement);
        assert.deepEqual(restoration(prior.arrangement, e.returned), { actor: true, bodies: false });
      }
      assert.deepEqual(returns.map(step), [24, 73, 89]);
      record.actorOnly = returns.map(step);
    }
  }
  summary.push(record);
}
const [e] = read(archive, 'SK48').experiment.interactions;
const dirs = { ACTION1: [0, -1], ACTION2: [0, 1], ACTION3: [-1, 0], ACTION4: [1, 0] };
const qs = transportQuestions(e.source, e.arrangement, dirs, Object.keys(dirs), null);
assert.deepEqual(qs, e.questions);
assert.equal(step(e), 52);
assert.ok(qs.some((q) => q.id === 'C22'));
assert.ok(qs.every((q) => q.probe[2] !== e.input.action_ref));
assert.equal(e.push, false);
summary.push({
  code: 'SK48',
  at: 52,
  archived: true,
  possible: qs.map((q) => q.probe[2]),
  chosen: e.input.action_ref,
});
console.log(JSON.stringify(summary, null, 2));
