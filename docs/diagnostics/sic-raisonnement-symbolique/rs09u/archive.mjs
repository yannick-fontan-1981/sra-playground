import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
export const save = (name, data) =>
  writeFileSync(new URL(name + '.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
export const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url), 'utf8'));
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const key = ({ id, data }) => 'ACTION' + id + (id === 6 ? ':' + data.x + ',' + data.y : '');
const extract = (t, n) => ({
  trace: t.levels[n - 1].trace,
  levels: t.levels.slice(0, n).map((l) => ({
    level: l.level,
    won: l.won,
    limit: t.cap,
    actions: l.actions + l.reset + l.undo,
    hash: l.trace,
    tickets: l.tickets,
  })),
});
function pathFor(root, dir, code) {
  return join(root, dir, code + '-active.json');
}
function collect(root, dir, reference, code, n) {
  const t = JSON.parse(readFileSync(pathFor(root, dir, code), 'utf8'));
  const old = JSON.parse(readFileSync(pathFor(root, reference, code), 'utf8'));
  assert.equal(t.credit, n);
  assert.equal(t.target, n);
  assert.equal(t.workers, 1);
  assert.equal(t.mode, 'active');
  const current = extract(t, n),
    prior = extract(old, n);
  assert.deepEqual(current, prior);
  const actions = t.audit.events;
  assert.equal(
    actions.length,
    current.levels.reduce((s, l) => s + l.actions, 0),
  );
  const clean = ({ ref, action, index, family, strategy }) => [ref, action, index, family, strategy];
  assert.deepEqual(actions.map(clean), old.audit.events.slice(0, actions.length).map(clean));
  const base = {
    code,
    revision: t.revision,
    reference: old.revision,
    prior,
    current,
    actions: actions.length,
    durations: t.levels.map((l, i) => l.elapsedMs - (t.levels[i - 1]?.elapsedMs ?? 0)),
    commands: actions.map((e) => key(e.action)),
  };

  const data = lines(join(root, dir, code + '.actions.pairs'));
  const info = (ref) => {
    const i = actions.findIndex((a) => a.ref === ref);
    assert.ok(i >= 0, ref);
    const event = actions[i],
      level = event.level;
    return {
      order: i + 1,
      level,
      step: i + 1 - actions.findIndex((a) => a.level === level),
      command: key(event.action),
      ref: event.ref,
      index: event.index,
    };
  };
  const offices = data
    .filter((d) => d.kind === 'circuit')
    .map((d) => {
      const { kind, dependencies, releases, information } = d.choice;
      assert.ok(dependencies.length >= 2 && dependencies.every((q) => q.id === 'C08' && q.source === d.ref));
      assert.ok(releases.every((t) => t.question.id === 'C25' && t.question.source === d.ref));
      return {
        ...info(d.ref),
        kind,
        links: dependencies.length,
        options: releases.length,
        ...(information ? { information, dependencies, releases, checks: d.checks } : {}),
      };
    });
  const changed = data
    .filter((d) => d.kind === 'return')
    .map((d) => {
      const at = info(d.before);
      const selected = data.find((a) => a.kind === 'motion' && a.ref === d.before);
      // Conditional contact branches can attach the pressure test during
      // settlement. Keep them separate from a pre-bound pressure forecast.
      if (selected) assert.deepEqual(d.test, selected.pressure);
      assert.equal(d.test.input, at.command);
      assert.equal(d.before, d.test.source);
      assert.equal(actions[at.order].ref, d.after);
      return {
        ...at,
        after: d.after,
        test: d.test,
        prebound: !!selected,
        trial: selected?.trial,
        groups: d.groups.map((g) => ({
          cell: g.cell,
          sites: g.sites,
          initial: g.samples[0],
          result: g.samples.at(-1),
          live: g.live,
        })),
      };
    });
  const judgments = data
    .filter((d) => d.kind === 'judgment')
    .map((d) => {
      const { effect, roles, samples, status, required } = d;
      return { ...info(samples.at(-1).ref), effect, roles, samples, status, required };
    });
  const linked = actions.flatMap((d, i) => (d.questions.includes('C08') ? [i + 1] : []));
  return { ...base, questions: { C08: linked }, circuit: offices, changes: changed, judgments };
}
if (import.meta.main) {
  const root = process.argv[2];
  const ss10 = collect(root, '09U/active', '09H/active', 'SS10', 2);
  if (process.argv.includes('--first')) console.log(ss10.actions, ss10.circuit.length);
  else save('parcours', [ss10, collect(root, '09U/active', '09G/frozen', 'SS15', 5)]);
}
