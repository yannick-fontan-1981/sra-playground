// Node 24. Three matched experiments, each from the first public observation.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import catalog from './catalog.json' with { type: 'json' };
import audit from './A0.json' with { type: 'json' };
import before from './I16b.json' with { type: 'json' };
const [a, b, c, out] = process.argv.slice(2);
const inc = (obj, key, n = 1) => (obj[key] = (obj[key] ?? 0) + n);
import { experiment } from './a11-pairs.mjs';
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
