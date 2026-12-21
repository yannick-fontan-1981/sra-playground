// Node 24. Three matched experiments, each from the first public observation.
import assert from 'node:assert/strict';
import { readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import audit from './A0.json' with { type: 'json' };
import before from './I16b.json' with { type: 'json' };
import folds from './I9-training.json' with { type: 'json' };
const [a, b, c, out] = process.argv.slice(2);
const inc = (obj, key, n = 1) => (obj[key] = (obj[key] ?? 0) + n);
function experiment(root, source) {
  const files = readdirSync(root, { recursive: true });
  const reviews = {};
  for (const arm of ['base', 'active']) {
    const active = arm === 'active';
    const summary = { won: 0, attempted: 0, complete: 0, actions: 0, ms: 0, authority: 0 };
    const methods = {},
      operations = new Set(),
      tags = {},
      calls = {};
    const games = catalog.map((game) => {
      const { code, levels } = game;
      const found = files.filter(
        (f) => f.endsWith('/' + code + '.' + arm + '.json') || f.endsWith('\\' + code + '.' + arm + '.json'),
      );
      assert.equal(found.length, 1, code);
      const { meta, r, events, rows } = load(
        join(root, found[0].slice(0, -5)),
        game,
        arm,
        true,
        undefined,
        source,
        true,
      );
      assert.equal(meta.fold, folds.index[code]);
      assert.deepEqual([r.mode, r.authority, r.parallelWorkers, rows.length], ['gsa-only', 0, 1, 0]);
      let i = 0,
        n = 0;
      const take = (k) => {
        const evt = events[i++];
        assert.equal(evt[0], k);
        return evt;
      };
      const attempts = r.levelStats.map(({ level, actions, won }) => {
        let hash = take('level')[2],
          prev,
          last;
        const start = hash,
          used = {},
          outcomes = {},
          trace = [];
        for (let j = 0; j < actions; j++) {
          const [, v, record] = take('pilot');
          for (const [name, n] of Object.entries(record.calls)) inc(calls, name, n);
          const [, action, ticket, owner, pre, post, credit] = take('effect');
          assert.deepEqual([v.ticket, ticket, owner, pre], ['solo/' + ++n, 'solo/' + n, 'gsa-pilot', hash]);
          const ref = 'ACTION' + action.id;
          assert.equal(v.command, ref + (action.data ? ':' + action.data.x + ',' + action.data.y : ''));
          if (prev) assert.equal(v.source, prev);
          if (active) {
            assert.deepEqual([v.action.action_ref, v.action.data ?? {}], [ref, action.data ?? {}]);
            for (const id of v.operations) {
              assert(
                audit.capabilities.some((c) => c.id === id),
                id,
              );
              operations.add(id);
              inc(tags, id);
            }
            const result = take('result')[1];
            assert.equal(result.ticket, ticket);
            assert.equal(result.outcome === 'credit', credit === level);
            assert(['credit', 'refuted', 'confirmed', 'still', 'change'].includes(result.outcome));
            if (['confirmed', 'refuted'].includes(result.outcome)) assert(v.prediction);
            prev = result.after;
            inc(outcomes, result.outcome);
          }
          hash = post;
          trace.push([v.command, post]);
          last = v.strategy;
          inc(used, last);
          const m = (methods[last] ??= { actions: 0, terminal: 0, alone: 0, participated: 0 });
          m.actions++;
        }
        if (won) {
          methods[last].terminal++;
          if (Object.keys(used).length === 1) methods[last].alone++;
          for (const k of Object.keys(used)) methods[k].participated++;
        }
        return { level, actions, won, used, outcomes, last, start, trace };
      });
      assert.deepEqual(take('tail').slice(1), [{}, [], [], {}]);
      assert.equal(events.length, i);
      assert.equal(n, r.actions);
      inc(summary, 'actions', n);
      inc(summary, 'won', r.levels);
      inc(summary, 'attempted', attempts.length);
      inc(summary, 'complete', Number(r.levels === levels));
      for (const l of r.levelStats) inc(summary, 'ms', l.ms);
      return { code, won: r.levels, reason: r.reason, attempts };
    });
    reviews[arm] = { summary, methods, calls, tags, operations: [...operations].sort(), games };
  }
  return { source, ...reviews };
}
const first = experiment(a, '21b985dc1651abdd21ab053c8bdded1770c44156'),
  second = experiment(b, '5e3bed5da29076384b16f66a2ed8f889439ee548');
const third = experiment(c, 'ec9b48146ed38bdbc21807f2e329defc3de6878f');
const levels = [],
  games = [],
  remaining = {},
  seen = {};
for (const [i, { code, levels: target }] of catalog.entries()) {
  const ref = before.games.find((g) => g.code === code);
  const [base, one, control, middle, last, two] = [
    first.base,
    first.active,
    second.base,
    second.active,
    third.base,
    third.active,
  ].map((x) => x.games[i]);
  assert.deepEqual(base, control);
  assert.deepEqual(base, last);
  assert.deepEqual(
    [control.won, control.attempts.reduce((s, x) => s + x.actions, 0)],
    [ref.solo.won, ref.solo.actions],
  );
  for (const run of [one, middle, two]) assert.equal(base.attempts[0].start, run.attempts[0].start);
  games.push({
    code,
    target,
    teacher: ref.active.won,
    base: base.won,
    a: one.won,
    b: middle.won,
    c: two.won,
    reason: two.reason,
  });
  for (let level = 1; level <= target; level++) {
    const l = two.attempts[level - 1],
      old = base.attempts[level - 1];
    const gap = audit.gaps.find((x) => x.game === code && x.level === level);
    const teacher = ref.active.won >= level;
    const status = !l ? 'unreached' : l.won ? 'won' : 'stopped';
    const changed = l && old ? JSON.stringify(l.trace) !== JSON.stringify(old.trace) : null;
    const row = {
      code,
      level,
      teacher,
      base: base.won >= level,
      a: one.won >= level,
      b: middle.won >= level,
      status,
      actions: l?.actions,
      methods: l?.used,
      terminal: l?.won ? l.last : undefined,
      outcomes: l?.outcomes,
      changed,
      referenceOwner: gap?.terminal,
    };
    levels.push(row);
    inc(seen, status);
    if (teacher && !l?.won) inc(remaining, gap?.terminal ?? 'baseline');
  }
}
const count = (f) => levels.filter(f).length;
assert.equal(levels.length, 923);
const summary = {
  ...seen,
  games: games.length,
  winningGames: games.filter((g) => g.c > 0).length,
  added: count((x) => x.status === 'won' && !x.base),
  lost: count((x) => x.base && x.status !== 'won'),
  lostFromB: count((x) => x.b && x.status !== 'won'),
  lostFromA: count((x) => x.a && x.status !== 'won'),
  beyondTeacher: count((x) => !x.teacher && x.status === 'won'),
  missingTeacher: count((x) => x.teacher && x.status !== 'won'),
  retainedDifferent: count((x) => x.base && x.status === 'won' && x.changed),
};
for (const run of [first, second, third]) for (const arm of ['base', 'active']) delete run[arm].games;
const write = (name, data) => writeFileSync(join(out, 'A11' + name), data);
write('.json', JSON.stringify({ first, second, third, summary, remaining, games, levels }, null, 2) + '\n');
const families = audit.methods.map((m) => {
  const refs = levels.filter((x) => x.referenceOwner === m.id);
  const covered = refs.filter((x) => x.status === 'won');
  return {
    id: m.id,
    teacherActions: m.actions,
    teacherTerminal: m.credits,
    gapsAtStart: refs.length,
    recovered: covered.length,
    outstanding: refs.length - covered.length,
    blocked: refs.filter((x) => x.status === 'stopped').length,
    unreached: refs.filter((x) => x.status === 'unreached').length,
    autonomousTerminal: [...new Set(covered.map((x) => x.terminal))].join('|'),
  };
});
const abilities = audit.capabilities.map((x) => ({
  id: x.id,
  name: x.name,
  module: x.module,
  method: x.method,
  teacherFamilies: x.families.join('|'),
  decisionTags: third.active.tags[x.id] ?? 0,
}));
assert.equal(
  families.reduce((s, x) => s + x.gapsAtStart, 0),
  audit.gaps.length,
);
assert.equal(abilities.length, 443);
for (const [list, suffix] of [
  [families, 'families'],
  [abilities, 'capabilities'],
  [games, 'games'],
  [levels, 'levels'],
]) {
  const keys = Object.keys(list[0]);
  const cell = (x) =>
    JSON.stringify(typeof x === 'object' ? JSON.stringify(x) : String(x ?? '')).replaceAll('\\"', '""');
  write(
    '-' + suffix + '.csv',
    [keys.join(','), ...list.map((row) => keys.map((k) => cell(row[k])).join(','))].join('\n') + '\n',
  );
}
console.log(
  summary,
  third.active.summary,
  Object.entries(remaining)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4),
);
