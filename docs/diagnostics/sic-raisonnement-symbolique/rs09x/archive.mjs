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

    assert.deepEqual(compact(t), compact(old));
    assert.deepEqual(
      t.effects.map((e) => e.slice(0, 6)),
      old.effects.map((e) => e.slice(0, 6)),
    );
    assert.equal(t.authority, t.actions);
    assert.deepEqual(t.series, old.series);
    const { code, target, mode, parallelWorkers, recoveries, reason, actions } = t;
    const flow = path + '.flow.';

    const boards = lines(flow + code + '.boards');
    const returns = lines(flow + code + '.returns');
    const tickets = lines(flow + code + '.tickets');
    const events = lines(flow + 'observeRepairs');
    const resumes = lines(flow + 'resumeRepairs');
    const memory = [];
    const decisions = [];
    assert.equal(boards.length, actions);
    assert.equal(returns.length, actions);
    assert.equal(tickets.length, actions);
    for (const [i, r] of returns.entries()) {
      const b = boards[i],
        ticket = tickets[i];
      const level = r.level,
        order = i + 1;
      assert.equal(r.index, ticket.actionIndex);
      assert.equal(r.after, ticket.outcome.observation_ref);
      assert.equal(ticket.outcomeCount, 1);
      assert.equal(ticket.action, 'ACTION' + t.effects[i][0]);
      assert.equal(b.order, order);
      assert.equal(b.level, level);
      assert.ok(r.at.endsWith(b.hash.slice(0, 16)));
      const [event, ...other] = events.filter((e) => e.args[1].before === r.at);
      assert.equal(other.length, 0);
      if (event) {
        const [_, receipt, plan, tick] = event.args;
        assert.equal(tick, r.index + 1);
        assert.equal(receipt.after, r.after);
        assert.equal(receipt.command, key(t.effects[i]));
        assert.deepEqual(plan, r.prediction);
        assert.equal(receipt.boundary, r.reason === 'official_boundary');
        memory.push({ order, level, ...event });
      }
      if (r.index || !b.repairs?.length) continue;
      const [decision, ...more] = resumes.filter((t) => t.args[1].source === r.at);
      assert.equal(more.length, 0);
      assert.deepEqual(decision.result.uses, b.repairs);
      assert.ok(decision.result.evidence.every((ref) => b.proof.includes(ref)));
      decisions.push({ order, level, proof: b.proof, ...decision });
    }
    const controls = lines(path + '.controls').filter((t) => t.code === code);
    for (const row of controls) assert.equal(row.prefix, boards[row.begin - 1].hash);
    results.push({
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
      lengths: t.series,
      decisions,
      memory,
      controls,
    });
  }
  assert.equal(results.length, 2);
  assert.equal(results.flatMap((t) => t.decisions).length, lines(path + '.flow.resumeRepairs').length);
  assert.equal(results.flatMap((t) => t.memory).length, lines(path + '.flow.observeRepairs').length);
  save('parcours', results);
}
if (import.meta.main) collect(process.argv[2], process.argv[3]);
