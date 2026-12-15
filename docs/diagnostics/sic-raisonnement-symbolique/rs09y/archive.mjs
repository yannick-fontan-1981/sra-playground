import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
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
function collect(root, path) {
  const revision = readFileSync(path + '.sha', 'utf8').trim();
  const references = readdirSync(root)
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

    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;
    assert.equal(t.authority, t.actions);
    const flow = path + '.flow.';
    const priorRun = read('../rs09x/parcours').find((x) => x.code === code);
    assert.deepEqual(priorRun.current, compact(old));
    const boards = lines(flow + code + '.boards'),
      tickets = lines(flow + code + '.tickets'),
      returns = lines(flow + code + '.returns');
    assert.equal(tickets.length, t.actions);
    assert.equal(boards.length, t.actions);
    assert.equal(returns.length, t.actions);
    const access = lines(flow + 'intermediateAccess'),
      alternatives = lines(flow + 'comparePreservation'),
      events = lines(flow + 'observeRepairs');
    const decisions = [],
      settlements = [],
      choices = [];
    const delta = t.effects.findIndex(
      (e, i) => JSON.stringify(e.slice(0, 6)) !== JSON.stringify(old.effects[i]?.slice(0, 6)),
    );
    for (const [i, r] of returns.entries()) {
      const b = boards[i],
        ticket = tickets[i],
        order = i + 1,
        level = r.level;
      assert.equal(ticket.actionIndex, r.index);
      assert.equal(ticket.outcomeCount, 1);
      assert.equal(ticket.outcome.observation_ref, r.after);
      assert.equal(ticket.action, 'ACTION' + t.effects[i][0]);
      assert.equal(b.order, order);
      assert.ok(r.at.endsWith(b.hash.slice(0, 16)));
      const event = events.find((x) => x.args[1].before === r.at);
      if (event && (event.result.used || event.result.opened.length || event.result.restored.length)) {
        assert.equal(event.args[1].command, key(t.effects[i]));
        assert.equal(event.args[1].after, r.after);
        settlements.push({ order, level, ...event });
      }
      if (r.index) continue;
      if (b.preservation) {
        const compared = alternatives.find((x) => x.args[0].source === r.at);
        assert.deepEqual(b.preservation, compared.result);
        choices.push({ level, order, ...compared });
      }
      if (b.intermediate) {
        const evaluation = access.find((x) => x.args[0].source === r.at);
        assert.deepEqual(evaluation.result, b.intermediate);
        decisions.push({ order, level, proof: b.proof, ...evaluation });
      }
    }
    if (delta < 0) {
      assert.deepEqual(compact(t), compact(old));
      assert.deepEqual(t.series, old.series);
    }
    const priorTickets = lines(process.argv[4] + '.flow.' + code + '.tickets');
    const summary = (all) =>
      t.levelStats.map(({ level }) => {
        const one = all.filter((e) => e.level === level);
        return {
          level,
          decisions: one.filter((e) => e.actionIndex === 0).length,
          continued: one.filter((e) => e.actionIndex > 0).length,
          clicks: one.filter((e) => e.action === 'ACTION6').length,
          issued: one.filter((e) => e.sealed).map((e) => e.sealed),
        };
      });
    assert.deepEqual(
      priorTickets.map((e) => e.action),
      old.effects.map((e) => 'ACTION' + e[0]),
    );
    const early = returns.flatMap((r, i) => {
      const b = boards[i],
        cur = access.find((x) => x.args[0].source === r.at);
      if (r.index || !cur || cur.args[4] < 2) return [];
      const stop = tickets.slice(i).find((e) => e.sealed);
      if (stop?.sealed === cur.args[4]) return [];
      return [
        {
          level: r.level,
          order: i + 1,
          expected: cur.args[4],
          issued: stop?.sealed,
          reason: stop?.outcome.reason,
        },
      ];
    });
    results.push({
      priorTickets: summary(priorTickets),
      tickets: summary(tickets),
      early,
      code,
      revision,
      reference: old.source,
      prior: compact(old),
      current: compact(t),
      target,
      mode,
      parallelWorkers,
      recoveries,
      reason,
      actions,
      durations: t.levelStats.map((l) => l.ms),
      series: t.series,
      previousSeries: old.series,
      delta: delta < 0 ? null : delta + 1,
      suffix: delta < 0 ? [] : t.effects.slice(delta).map(key),
      previousSuffix: delta < 0 ? [] : old.effects.slice(delta).map(key),
      decisions,
      settlements,
      choices,
    });
  }
  assert.equal(results.length, 2);
  save('parcours', results);
}
if (import.meta.main) collect(process.argv[2], process.argv[3]);
