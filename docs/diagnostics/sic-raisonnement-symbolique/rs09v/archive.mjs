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
function projection(t, link) {
  const { goal, criteria, questions, result, source } = t;
  assert.equal(source, link.source);
  assert.equal(link.result.status, 'witness');
  const terms = [
    ...new Map(
      questions.flatMap((q) =>
        q.evidence.map((e) => {
          assert.equal(e.source, source);
          return [JSON.stringify(e.terms), e.terms];
        }),
      ),
    ).values(),
  ];
  return { source, goal, criteria, terms, result, assignment: link.result.assignment };
}
const rev = (s) => Number(s.split(':revision:')[1].split(':')[0]);
function arrivals(root, path) {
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
    assert.equal(t.actions, t.effects.length);
    const rows = lines(path + '.flow.groups');
    const groups = rows
      .filter((r) => r.kind === 'goalCoverage')
      .map((r) => {
        const link = rows.find((q) => q.kind === 'groupViability' && q.source === r.source && q.allowed);
        const order = rev(r.source);
        const decision = t.effects[order - 1];
        const level = Number(r.source.split(':epoch:')[1].split(':')[0]);
        assert.equal(decision[7], 'sic_verify_shared_arrival_configuration');
        assert.equal(level, 1 + (t.effects[order - 2]?.[5] ?? 0));
        return { order, level, command: key(decision), phase: decision[6], ...projection(r, link) };
      });
    results.push({
      code: t.code,
      revision,
      reference: old.source,
      prior: compact(old),
      current: compact(t),
      actions: t.actions,
      durations: t.levelStats.map((l) => l.ms),
      commands: t.effects.map(key),
      groups,
    });
  }
  assert.equal(results.length, 1);
  return results[0];
}
function handle(root) {
  const base = join(root, '09V/HDLE'),
    prior = join(root, '08N/final/HDLE');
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
  const rows = lines(base + '.actions.groups');
  const returns = lines(base + '.actions.handle').filter((x) => x.kind === 'return');
  assert.equal(returns.length, now.length);
  const choices = rows.filter((x) => x.kind === 'groupViability' && !x.allowed);
  const groups = rows
    .filter((q) => q.kind === 'goalCoverage')
    .map((q) => {
      const p = rows.find(
        (v) =>
          v.kind === 'groupViability' &&
          v.allowed &&
          v.source === q.source &&
          JSON.stringify(v.roles.map((t) => t.criterion)) === JSON.stringify(q.criteria),
      );
      const i = now.findIndex((d) => d.ref === q.source);
      assert.ok(i >= 0 && now[i].index === 0);
      const coverage = projection(q, p);
      const tight = [];
      for (let j = i; j < now.length && (j === i || now[j].index); j++) {
        const { step, marks } = guards[j];
        const c = step.contact;
        if (c === undefined || step.before.bodies[c] === step.after.bodies[c]) continue;
        for (const side of ['before', 'after']) {
          const z = step[side],
            body = z.bodies[c];
          if (String(body) !== q.goal) continue;
          if (
            !coverage.assignment.every(
              (b) =>
                String(z.actors[Number(b.contributor)]) === b.criterion &&
                marks.some((m) => m.index === c && body + m.direction === Number(b.criterion)),
            )
          )
            continue;
          const back = returns[j];
          const observed =
            now[j + 1]?.level === now[j].level &&
            !back.suspended &&
            back.ref === now[j + 1].ref &&
            back.facts.some((f) => f.source === back.ref && f.predicate === 'joint');
          if (observed) assert.deepEqual(back.pose, step.after);
          tight.push({
            order: j + 1,
            side,
            contact: c,
            observed,
            ref: back.ref,
            before: step.before,
            after: step.after,
            input: step.input,
            marks: marks.filter((m) => m.index === c),
          });
        }
      }
      return {
        ...coverage,
        order: i + 1,
        level: now[i].level,
        command: key([now[i].action.id, now[i].action.data]),
        tight,
      };
    });

  const controls = choices.map(({ source, roles, result }) => {
    const i = now.findIndex((e) => e.ref === source);
    assert.ok(i >= 0 && !now[i].index);
    return { order: i + 1, level: now[i].level, source, roles, result, intent: guards[i].step.intent };
  });
  const moved = returns.flatMap((t, i) =>
    now[i + 1]?.level === now[i].level && t.facts.some((f) => f.source === t.ref && f.predicate === 'joint')
      ? [i + 1]
      : [],
  );
  return {
    code: t.code,
    revision: t.revision,
    reference: old.revision,
    current: pack(t),
    prior: pack(old),
    durations: t.levels.map((l, i) => l.elapsedMs - (t.levels[i - 1]?.elapsedMs ?? 0)),
    actions: now.length,
    commands: now.map((e) => key([e.action.id, e.action.data])),
    groups,
    controls,
    moved,
  };
}
if (import.meta.main) {
  const root = process.argv[2];
  const a = arrivals(join(root, '06M/catalogue'), join(root, '09V/native.jsonl'));
  const h = handle(root);
  assert.equal(a.revision, h.revision);
  save('parcours', [a, h]);
}
