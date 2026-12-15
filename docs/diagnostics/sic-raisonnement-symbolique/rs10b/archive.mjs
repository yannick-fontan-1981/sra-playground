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
import { gzipSync } from 'node:zlib';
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

    const { code, actions, mode, parallelWorkers, recoveries, reason, target } = t;
    assert.equal(t.authority, t.actions);
    assert.deepEqual(compact(t), compact(old));
    assert.deepEqual(
      t.effects.map((e) => e.slice(0, 6)),
      old.effects.map((e) => e.slice(0, 6)),
    );
    const flow = path + '.flow.' + code + '.';
    const boards = lines(flow + 'boards'),
      physical = lines(flow + 'physical'),
      tickets = lines(flow + 'tickets'),
      claims = lines(flow + 'ownership');
    const probes = [];
    assert.deepEqual([boards.length, physical.length, tickets.length], [actions, actions, actions]);
    for (const [i, ticket] of tickets.entries()) {
      const board = boards[i],
        returning = physical[i];
      assert.ok(ticket.at === board.source && board.source === returning.source);
      assert.equal(ticket.outcomeCount, 1);
      assert.equal('ACTION' + t.effects[i][0], ticket.action);
      assert.equal(board.order, i + 1);
      const marks = claims.filter((c) => c.name === 'attributeMark' && c.args[0].before === ticket.at);
      const outlines = claims.filter(
        (c) => c.name === 'reflectedOutline' && c.args[0] === ticket.at && c.result,
      );
      for (const c of marks) assert.equal(c.args[0].after, ticket.outcome.observation_ref);
      if (!marks.length && !outlines.length) continue;
      const order = i + 1;
      probes.push({
        order,
        level: ticket.level,
        command: key(t.effects[i]),
        reason: ticket.outcome.reason,
        marks: marks.map((c) => c.result),
        outlines: outlines.length,
      });
    }
    assert.equal(
      probes.flatMap((t) => t.marks).length,
      claims.filter((c) => c.name === 'attributeMark').length,
    );
    writeFileSync(
      new URL(code + '.json.gz', import.meta.url),
      gzipSync(JSON.stringify({ boards, physical, tickets, claims }), { level: 9 }),
    );
    results.push({
      code,
      actions,
      revision,
      reference: old.source,
      current: compact(t),
      prior: compact(old),
      mode,
      parallelWorkers,
      recoveries,
      reason,
      target,
      durations: t.levelStats.map((l) => l.ms),
      commands: t.effects.map(key),
      probes,
    });
  }
  return results;
}
function handle(root) {
  const base = join(root, '10B/HDLE'),
    prior = join(root, '09V/HDLE');
  const data = (p) => JSON.parse(readFileSync(p + '-active.json', 'utf8'));
  const t = data(base),
    old = data(prior);
  const pack = (t) => ({
    trace: t.trace,
    levels: t.levels.map((l) => ({
      level: l.level,
      won: l.won,
      limit: t.cap,
      actions: l.actions,
      hash: l.trace,
      tickets: l.tickets,
    })),
  });
  assert.equal(t.credit, 3);
  assert.equal(t.target, 3);
  assert.equal(t.workers, 1);
  assert.deepEqual(pack(t), pack(old));
  const now = t.audit.events,
    guards = lines(base + '.actions.handle').filter((x) => x.kind === 'guard');
  assert.equal(guards.length, now.length);
  for (const [i, d] of now.entries()) {
    assert.deepEqual(d.action, old.audit.events[i].action);
    assert.equal(d.ref, guards[i].ref);
    assert.equal(d.ref, old.audit.events[i].ref);
    assert.equal(d.index, old.audit.events[i].index);
    assert.equal(guards[i].step.input, 'ACTION' + d.action.id);
  }

  const rows = lines(base + '.actions.ownership').filter((r) => r.name === 'attributeMark');
  const returns = lines(base + '.actions.handle').filter((x) => x.kind === 'return');
  assert.equal(returns.length, now.length);
  const probes = rows.map(({ args: [study], result }) => {
    const i = now.findIndex((x) => x.ref === study.before);
    assert.ok(i >= 0);
    const receipt = returns[i];
    assert.equal(receipt.ref, study.after);
    assert.equal(receipt.suspended, undefined);
    assert.deepEqual(receipt.pose, guards[i].step.after);
    const fact = receipt.facts.find(
      (x) => x.source === study.after && ['fixed', 'carried'].includes(x.predicate),
    );
    assert.ok(fact);
    return {
      order: i + 1,
      level: now[i].level,
      command: key([now[i].action.id, now[i].action.data]),
      study,
      result,
      step: guards[i].step,
      pose: receipt.pose,
      fact,
    };
  });
  return {
    code: t.code,
    revision: t.revision,
    reference: old.revision,
    prior: pack(old),
    current: pack(t),
    durations: t.levels.map((l, i) => l.elapsedMs - (t.levels[i - 1]?.elapsedMs ?? 0)),
    actions: now.length,
    commands: now.map((e) => key([e.action.id, e.action.data])),
    probes,
  };
}
function control(file, rule, active) {
  const revision = readFileSync(file + '.sha', 'utf8').trim();
  return lines(file).map((t) => {
    const reference = active.find((e) => e.code === t.code);
    const prior = reference.current.levels[0],
      current = compact(t).levels[0];
    assert.equal(revision, reference.revision);
    assert.equal(prior.limit, current.limit);
    assert.equal(t.authority, t.actions);
    assert.equal(t.status, 'stopped');
    const tickets = lines(file + '.flow.' + t.code + '.tickets');
    assert.equal(tickets.length, t.actions);
    const issued = t.effects.map(key);
    const different = issued.findIndex((a, i) => a !== reference.commands[i]);
    return {
      code: t.code,
      revision,
      rule,
      prior,
      current,
      ms: t.levelStats[0].ms,
      reason: t.reason,
      issued,
      delta: different < 0 ? null : different + 1,
      returns: tickets.map((e) => ({
        source: e.at,
        reason: e.outcome.reason,
        matched: e.outcome.matched,
        after: e.outcome.observation_ref,
      })),
    };
  });
}
if (import.meta.main) {
  const root = process.argv[2],
    file = (tag) => join(root, '10B/' + tag + '.jsonl');
  if (process.argv.includes('--controls')) {
    const active = read('parcours');
    save('retraits', [...control(file('no1'), 'C01', active), ...control(file('no3'), 'C03', active)]);
  } else {
    const active = collect(join(root, '06M/catalogue'), file('native'));
    if (!process.argv.includes('--only-catalogue')) active.push(handle(root));
    assert.equal(new Set(active.map((x) => x.revision)).size, 1);
    save('parcours', active);
  }
}
