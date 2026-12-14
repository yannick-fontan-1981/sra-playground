import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const local = (n) => readFileSync(join(process.argv[2], n), 'utf8');
const doc = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
const up = doc('interfaces.json');
const games = [];
for (const prior of doc('../rs08q/resultat.json').filter((g) => ['SS13', 'SS15'].includes(g.code))) {
  const code = prior.code;
  const current = '08R/start/' + code,
    past = '08Q/' + (code === 'SS15' ? 'rebind/' : 'start/') + code;
  const run = JSON.parse(local(current + '-active.json'));
  assert.equal(run.mode, 'active');
  assert.equal(run.revision, up.revision);
  assert.equal(run.workers, 1);
  assert.equal(run.cap, prior.cap);
  assert.equal(run.credit, prior.credit);
  assert.equal(run.target, prior.levels.length);
  assert.equal(run.levels.length, run.target);
  const events = (p) =>
    local(p + '.actions')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  const a = events(past),
    b = events(current);
  assert.deepEqual(run.audit.events, b);
  const trial = doc('../rs08q/contrastes.json').find((t) => t.game === code);
  const reorder = [];
  assert.equal(a.length, b.length);
  for (const [i, t] of b.entries()) {
    if (JSON.stringify(t.questions) !== JSON.stringify(a[i].questions)) reorder.push(t.ref);
    assert.deepEqual(
      { ...t, questions: t.questions.toSorted() },
      { ...a[i], questions: a[i].questions.toSorted() },
    );
    if (t.index) {
      assert.equal(b[i - 1].index + 1, t.index);
      assert.equal(b[i - 1].plan, t.plan);
      assert.equal(b[i - 1].level, t.level);
      assert.ok(t.index < 16);
    }
  }
  assert.deepEqual(reorder, [trial.ref]);
  const receipt = local(current + '.actions.reuse');
  assert.equal(receipt, local(past + '.actions.reuse'));
  const [frame, chosen, guard, result] = receipt.trim().split(/\r?\n/).map(JSON.parse);
  assert.equal(frame.o.observation_ref, trial.ref);
  assert.equal(guard.ref, trial.ref);
  assert.ok(guard.admitted && !result.suspended);
  assert.deepEqual(chosen.motion, guard.motion);
  assert.deepEqual(result.position, trial.position);
  assert.equal(result.a.observation_ref, trial.observed);
  assert.deepEqual(guard.motion.reuse.refs, trial.refs);
  for (const s of trial.refs) assert.ok(guard.refs.includes(s));
  const levels = run.levels.map((l, i) => {
    const old = prior.levels[i],
      events = b.filter((t) => t.level === l.level);
    for (const field of ['trace', 'tickets', 'actions', 'level', 'won', 'reset', 'undo'])
      assert.equal(l[field], old[field]);
    assert.equal(events.length, l.actions);
    const continued = events.filter((t) => t.index).length;
    assert.equal(continued, old.continued);
    const repeats =
      events.length - new Set(events.map((t) => JSON.stringify([t.ref.split(':frame:')[1], t.action]))).size;
    assert.equal(repeats, old.repeats);
    return { ...l, continued, repeats };
  });
  games.push({
    code,
    revision: run.revision,
    baseline: prior.revision,
    credit: run.credit,
    cap: run.cap,
    levels,
    role: {
      reader: trial.reader,
      level: trial.level,
      gesture: trial.gesture,
      refs: trial.refs,
      orderChanged: reorder,
      receipt: createHash('sha256').update(receipt).digest('hex'),
    },
  });
}
assert.equal(games.length, 2);
assert.deepEqual(
  up.trials.map((t) => t.n),
  [16, 17],
);
games.push({
  code: up.code,
  revision: up.revision,
  baseline: up.baseline,
  credit: up.credit,
  cap: up.cap,
  levels: [
    {
      level: up.level,
      actions: up.actions,
      elapsedMs: up.elapsedMs,
      trace: up.prefixHash,
      won: true,
      reset: 0,
      undo: 0,
      continued: up.series.reduce((s, n) => s + n - 1, 0),
    },
  ],
});
console.table(
  games.map((t) => ({
    game: t.code,
    credit: t.credit,
    steps: t.levels.map((l) => l.actions).join('/'),
    continued: t.levels.reduce((n, l) => n + l.continued, 0),
  })),
);
writeFileSync(new URL('resultat.json', import.meta.url), JSON.stringify(games, null, 2) + '\n');
