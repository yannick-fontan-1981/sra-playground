import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export const read = (n) => JSON.parse(readFileSync(new URL(n + '.json', import.meta.url), 'utf8'));
export const save = (n, t) =>
  writeFileSync(new URL(n + '.json', import.meta.url), JSON.stringify(t, null, 2) + '\n');
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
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
function collect(root, path, previous, control) {
  const revision = readFileSync(path + '.sha', 'utf8').trim();
  const references = previous
    ? lines(previous).map((t) => ({ ...t, source: readFileSync(previous + '.sha', 'utf8').trim() }))
    : readdirSync(root)
        .filter((p) => p.startsWith('rs05b-'))
        .flatMap((p) =>
          lines(join(root, p, 'strict.jsonl')).map((t) => ({
            ...t,
            source: readFileSync(join(root, p, 'source.sha'), 'utf8').trim(),
          })),
        );
  const results = [];
  for (const t of lines(path)) {
    const old = references.find((r) => r.code === t.code);

    const { code, target, mode, parallelWorkers, recoveries, reason, actions, series } = t;
    assert.equal(t.authority, actions);
    const differences = t.effects.flatMap((e, i) => {
      const now = e.slice(0, 6),
        prior = old.effects[i].slice(0, 6);
      return JSON.stringify(now) === JSON.stringify(prior) ? [] : [{ order: i + 1, now, prior }];
    });
    let withdrawal;
    if (differences.length) {
      assert.equal(code, 'SS09');
      const without = lines(control)[0];
      assert.equal(without.authority, without.actions);
      assert.equal(without.code, code);
      assert.equal(without.target, 1);
      assert.equal(readFileSync(control + '.sha', 'utf8').trim(), revision);
      const scores = (u) => compact(u).levels.map(({ hash, ...l }) => l);
      assert.deepEqual(scores(t), scores(old));
      assert.deepEqual(compact(without).levels, compact(old).levels.slice(0, 1));
      assert.deepEqual(
        without.effects.map((e) => e.slice(0, 6)),
        old.effects.slice(0, without.actions).map((e) => e.slice(0, 6)),
      );
      const publicFrames = (p) => lines(p + '.flow.' + code + '.boards').map((b) => b.hash);
      const normal = publicFrames(path),
        changed = publicFrames(control);
      assert.equal(changed.length, without.actions);
      withdrawal = {
        result: compact(without),
        differences,
        frameDifferences: changed.flatMap((h, i) => (normal[i] === h ? [] : [i + 1])),
        clicks: without.effects.filter((e) => e[0] === 6).length,
        decisions: without.actions - without.series.reduce((s, n) => s + n - 1, 0),
        duration: without.levelStats[0].ms,
      };
    } else assert.deepEqual(compact(t), compact(old));
    const flow = path + '.flow.' + code + '.';
    const rows = lines(flow + 'returns'),
      tickets = lines(flow + 'tickets'),
      boards = lines(flow + 'boards');
    for (const log of [rows, tickets, boards]) assert.equal(log.length, actions);
    for (const [i, ticket] of tickets.entries()) {
      assert.equal(ticket.actionIndex, rows[i].index);
      assert.equal(ticket.outcomeCount, 1);
      assert.equal(ticket.outcome.observation_ref, rows[i].after);
      assert.equal(ticket.action, 'ACTION' + t.effects[i][0]);
      assert.equal(boards[i].order, i + 1);
    }
    const decisions = tickets.filter((t) => !t.actionIndex).length;
    assert.equal(decisions, actions - series.reduce((s, n) => s + n - 1, 0));
    const events = lines(flow + 'assessProgress').map(({ args: [e], result }) => {
      const i = rows.findIndex((r) => r.at === e.before && r.after === e.after);
      assert.ok(i >= 0);
      const { level, action, actionIndex, sealCount, decisionRevision } = tickets[i];
      const origins = e.readings.map((r) => {
        if (!r.prior) return null;
        const j = rows.findIndex((x) => x.after === r.prior.source);
        assert.ok(j >= 0 && j < i - actionIndex);
        if (!previous) assert.equal(tickets[j].action, action);
        else assert.ok(boards[i].proof.includes(r.prior.source));
        return { at: j + 1, level: tickets[j].level };
      });
      if (!previous) assert.equal(e.readings[0].value, action);
      return { order: i + 1, level, action, actionIndex, decisionRevision, sealCount, origins, e, result };
    });
    results.push({
      code,
      revision,
      reference: old.source,
      withdrawal,
      prior: compact(old),
      current: compact(t),
      target,
      mode,
      parallelWorkers,
      recoveries,
      reason,
      actions,
      durations: t.levelStats.map((l) => l.ms),
      series,
      previousSeries: old.series,
      decisions,
      previousDecisions: old.actions - old.series.reduce((s, n) => s + n - 1, 0),
      perLevel: t.levelStats.map(({ level }) => {
        const current = tickets.filter((t) => t.level === level),
          last = current.at(-1);
        const reset = last.resets - (tickets[tickets.indexOf(current[0]) - 1]?.resets ?? 0);
        return {
          level,
          decisions: current.filter((q) => q.actionIndex === 0).length,
          reset,
          clicks: current.filter((q) => q.action === 'ACTION6').length,
          events: events.filter((q) => q.level === level).length,
        };
      }),
      events,
    });
  }
  return results;
}
if (import.meta.main) {
  const [root, previous, vois, transport, control] = process.argv.slice(2);
  const runs = [...collect(root, vois, previous), ...collect(root, transport, undefined, control)];
  assert.deepEqual(
    runs.map((x) => x.code),
    ['VOIS', 'SS08', 'SS09'],
  );
  save('parcours', runs);
}
