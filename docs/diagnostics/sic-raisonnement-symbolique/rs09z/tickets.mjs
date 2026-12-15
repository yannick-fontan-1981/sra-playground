import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const lines = (p) => readFileSync(p, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
const path = process.argv[2],
  revision = readFileSync(path + '.sha', 'utf8').trim();
const [t] = lines(path);
const { code, mode, actions, parallelWorkers } = t;
const executedTickets = lines(path + '.flow.' + code + '.tickets');
const rows = lines(path + '.flow.' + code + '.returns');
const previous = lines(process.argv[3]).find((u) => u.code === code);
assert.equal(t.authority, actions);
assert.equal(t.trace, previous.trace);
assert.deepEqual(
  t.effects.map((e) => e.slice(0, 6)),
  previous.effects.map((e) => e.slice(0, 6)),
);
assert.equal(executedTickets.length, actions);
assert.equal(rows.length, actions);
const hash = (ref) => ref.split(':frame:').at(-1);
const steps = rows.map((r, i) => {
  const e = executedTickets[i],
    effect = t.effects[i];
  assert.equal(e.action, 'ACTION' + effect[0]);
  assert.equal(e.outcome.family, effect[7]);
  assert.equal(e.population.beforeRef, r.at);
  assert.equal(e.population.afterRef, r.after);
  return { a: effect[0], pixels: effect[2], family: effect[7], from: hash(r.at), to: hash(r.after) };
});
const levels = t.levelStats.map(({ level, won, actions, prefixHash: hash }) => ({
  level,
  won,
  actions,
  hash,
}));
const receipt = {
  code,
  revision,
  solver: mode,
  start: levels[0].level,
  initialCompleted: t.effects[0][5],
  parallelWorkers,
  levels,
  issued: actions,
  sic: t.authority,
  executedTickets,
  steps,
};
writeFileSync(new URL(code + '.jsonl', import.meta.url), JSON.stringify(receipt) + '\n');
