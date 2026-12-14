import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expectedCoherences } from '../../../../src/sic/expected-coherences.ts';
const root = process.argv[2],
  base = join(root, '06M/catalogue');
const read = (p) => readFileSync(p, 'utf8').trim(),
  lines = (p) => read(p).split(/\r?\n/).map(JSON.parse);
const reference = JSON.parse(read(new URL('../rs06m/resultats.json', import.meta.url)));
const refs = readdirSync(base)
  .filter((f) => f.startsWith('rs05b-'))
  .flatMap((f) => {
    assert.equal(read(join(base, f, 'source.sha')), reference.sha);
    return lines(join(base, f, 'strict.jsonl'));
  });
const run = (name) => JSON.parse(read(join(root, '08B', name + '.jsonl')));
const step = (s) => Number(s.split(':revision:')[1].split(':')[0]);
const result = [];
for (const game of ['KEYD', 'TRCP']) {
  const inv = game === 'KEYD';
  const ref = refs.find((r) => r.code === game);
  const cut = run(inv ? 'KEYD-actor' : 'TRCP-cut');
  const t = inv ? lines(join(root, '08B/KEYD-actor.audit')) : [];
  const actions = inv ? t.filter((e) => e.effect).map((e) => e.effect) : cut.effects;
  const cuts = inv ? t.flatMap((e) => (e.cut ? [e.cut] : [])) : cut.experiment.cuts;
  assert.equal(cut.authority, actions.length);
  const source = lines(join(root, '06U', inv ? 'KEYD-updated.jsonl.audit' : 'TRCP.jsonl.audit'))
    .flatMap((e) => e.questions)
    .find((q) => q.id === 'C26');
  assert.deepEqual(cuts, [{ source: source.source, c: source.probe[1], p: source.forecasts[0][1] }]);
  const i = step(source.source) - 1;
  const mismatch = (n) =>
    actions.findIndex((e, k) => JSON.stringify(e.slice(0, n)) !== JSON.stringify(ref.effects[k].slice(0, n)));
  assert.equal(mismatch(10), i);
  assert.equal(mismatch(6), i + (inv ? 2 : 0));
  assert.equal(mismatch(2), mismatch(6));
  const summary = {
    game,
    source: source.source,
    at: i + 1,
    expected: ref.effects[i].slice(0, 2),
    issued: actions[i].slice(0, 2),
    reader: actions[i][7],
    firstPhysicalChange: mismatch(6) + 1,
    levels: cut.levels,
    actions: cut.actions,
    reason: cut.reason,
  };
  if (inv) {
    const observations = t.filter((e) => e.source);
    assert.equal(cut.levels, 2);
    assert.ok(['level_wall_time_budget', 'level_action_budget'].includes(cut.reason));
    assert.ok(observations[0].actor);
    assert.equal(observations[0].source, source.source);
    assert.equal(step(observations[1].source), i + 2);
    assert.equal(observations[1].actor, false);
    assert.equal(observations[1].expectedEnergy, observations[1].reserve + 1);
    summary.stale = observations.slice(0, 2);
    summary.firstCommands = {
      normal: ref.effects.slice(i, i + 3).map((e) => e[0]),
      without: actions.slice(i, i + 3).map((e) => e[0]),
    };
  } else {
    assert.equal(cut.reason, 'target_levels_completed');
    assert.equal(cut.actions, 91);
    assert.equal(cut.levels, 3);
    const normal = run(game);
    for (const k of ['trace', 'effects', 'levels', 'actions', 'authority', 'recoveries', 'series'])
      assert.deepEqual(normal[k], ref[k], k);
    assert.ok(
      normal.levelStats.every(
        (l, k) =>
          l.won &&
          l.activeMs <= l.budget.activeTimeMs &&
          l.actions <= l.budget.actions &&
          l.prefixHash === ref.levelStats[k].prefixHash,
      ),
    );
    const events = normal.experiment.events;
    assert.equal(events.length, normal.actions);
    for (const [k, e] of events.entries()) {
      assert.equal(step(e.source), k + 1);
      assert.equal(e.closed, true);
      assert.equal(e.questions.length, 1);
      assert.deepEqual(e.questions, [...expectedCoherences(e.source, e.questions[0].evidence, 'C26')]);
      assert.equal(e.questions[0].status, 'possible');
      const { x, y } = normal.effects[k][1];
      assert.deepEqual(e.point, [x, y]);
      assert.deepEqual(e.questions[0].probe, ['varier', 'ACTION6/' + x + ',' + y]);
      assert.equal(e.changed === undefined, normal.effects[k][5] > (normal.effects[k - 1]?.[5] ?? 0));
      if (e.changed !== undefined) {
        assert.ok(e.changed && e.separate);
        assert.equal(e.prior, false);
        if (e.completes) assert.ok(e.reached);
      }
    }
    const stats = (es) => ({
      gestures: es.length,
      boundaries: es.filter((e) => e.changed === undefined).length,
      ...Object.fromEntries(
        ['changed', 'colored', 'connected', 'sink', 'reached'].map((key) => [
          key,
          es.filter((e) => e[key]).length,
        ]),
      ),
    });
    summary.full = {
      trace: normal.trace,
      levels: normal.levels,
      firstReader: stats(events.slice(0, i)),
      secondReader: stats(events.slice(i)),
      total: stats(events),
    };
  }
  result.push(summary);
}
console.log(JSON.stringify(result, null, 2));
