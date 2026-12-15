import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url), 'utf8'));
export const save = (name, data) =>
  writeFileSync(new URL(name + '.json', import.meta.url), JSON.stringify(data, null, 2) + '\n');
export function loadRun(folder, game = 'SS11', cap = 240) {
  const file = join(folder, game + '.actions');
  const lines = (ext) =>
    readFileSync(file + ext, 'utf8')
      .trim()
      .split(/\r?\n/)
      .map(JSON.parse);
  const run = JSON.parse(readFileSync(join(folder, game + '-active.json')));
  const tickets = lines(''),
    records = lines('.field');
  const executed = records.filter((t) => t.kind === 'executed'),
    actions = records.filter((t) => t.kind === 'action');
  const starts = records.filter((t) => t.kind === 'start');
  assert.equal(run.code, game);
  assert.deepEqual([run.mode, run.workers, run.cap], ['active', 1, cap]);
  assert.deepEqual(tickets, run.audit.events);
  assert.deepEqual(
    tickets.map((t) => t.ref),
    actions.map((t) => t.ref),
  );
  const { code, revision, workers, mode, credit, levels, trace, reason } = run;
  return {
    summary: { code, revision, workers, mode, credit, levels, trace, reason, tickets: run.tickets },
    tickets,
    records,
    actions,
    executed,
    starts,
  };
}

if (process.argv[1]?.endsWith('cadres.mjs') && process.argv[2]) {
  const root = process.argv[2];
  const frozen = loadRun(join(root, 'frozen')),
    active = loadRun(join(root, 'active'));
  assert.equal(frozen.summary.credit, 5);
  assert.equal(active.summary.credit, 6);
  function sample(from, epoch) {
    const { o, rows, h, remaining } = from.starts.find((t) => t.o.level_epoch === epoch);
    const shape = from.records.find((t) => t.kind === 'scene' && t.o === o.observation_ref).shape;
    const { entities, provenance, unknowns, ...stamp } = o;
    const compact = rows.map((row) => row.map((c) => c.toString(16)).join(''));
    assert.deepEqual(
      compact.map((s) => [...s].map((c) => parseInt(c, 16))),
      rows,
    );
    return { o: stamp, shape, compact, transfer: h.transfer, remaining };
  }
  const fixed = sample(frozen, 6);
  assert.deepEqual(fixed, sample(active, 6));
  save('entrees', [fixed, sample(active, 7)]);
  save('avant', [frozen.summary, active.summary]);
  console.log(frozen.summary.credit, active.summary.credit);
}
