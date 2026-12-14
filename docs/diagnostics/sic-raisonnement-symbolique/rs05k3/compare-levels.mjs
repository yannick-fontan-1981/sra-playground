// Compare full runs with identical controls. A budget stop is a measured
// frontier, never a victory. The next unreached level receives no zero score.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
const [dir, variant = 'observe'] = process.argv.slice(2);
const expected = ['SS10', 'SS11', 'SS12', 'SS13', 'SS14', 'SS15', 'PRSM'];
const original = JSON.parse(readFileSync(new URL('../rs05k/controls.json', import.meta.url))).runs;
const read = (code, mode) => {
  const file = JSON.parse(readFileSync(join(dir, code + '-' + mode + '.json')));
  assert.equal(file.code, code);
  assert.equal(file.mode, mode);
  assert.equal(file.workers, 1);
  assert.ok(
    ['level_action_budget', 'target_levels_completed', 'no_admissible_prefix'].includes(file.reason),
    file.reason,
  );
  assert.equal(file.levels.length, Math.min(file.target, file.credit + 1));
  for (const [i, l] of file.levels.entries()) {
    assert.equal(l.level, i + 1);
    assert.equal(l.won, i < file.credit);
    assert.ok(l.actions <= file.cap);
    assert.match(l.trace, /^[a-f0-9]{64}$/);
    assert.match(l.tickets, /^[a-f0-9]{64}$/);
  }
  assert.equal(file.levels.at(-1).trace, file.trace);
  assert.equal(file.levels.at(-1).tickets, file.tickets);
  if (file.reason === 'level_action_budget') assert.equal(file.levels.at(-1).actions, file.cap);
  return file;
};
const details = ({ revision, levels, trace, tickets, credit, reason, peakKiB, relations }) => ({
  revision,
  credit,
  reason,
  trace,
  tickets,
  peakKiB,
  levels,
  ...(relations && {
    historical: {
      scanned: relations.scanned,
      gaps: relations.gaps,
      C01: relations.counts.C01,
      C02: relations.counts.C02,
    },
    coverage: {
      version: relations.coverage.version,
      readings: relations.coverage.readings,
      ...relations.coverage.counts,
    },
  }),
});
const records = expected.map((code) => {
  const sic = read(code, 'sic'),
    next = read(code, variant);
  for (const key of ['harness', 'cap', 'workers', 'target']) assert.equal(next[key], sic[key]);
  const k = original.find((r) => r.code === code);
  const oldPrefix = k?.counts.slice(0, k.credit);
  const observedPrefix = oldPrefix && sic.levels.slice(0, k.credit).map((l) => l.actions + l.undo + l.reset);
  const diverged = next.levels.find(
    (l, i) => l.trace !== sic.levels[i]?.trace || l.tickets !== sic.levels[i]?.tickets,
  );
  const delta = next.credit - sic.credit;
  const same =
    next.trace === sic.trace && next.tickets === sic.tickets && !diverged && next.reason === sic.reason;
  if (variant !== 'active') assert.ok(same, code + ' observer changed a trajectory');
  assert.equal(next.relations.coverage.readings, next.relations.scanned);
  return {
    code,
    cap: sic.cap,
    target: sic.target,
    harness: sic.harness,
    delta,
    same,
    firstDivergentLevel:
      diverged?.level ?? (next.levels.length < sic.levels.length ? next.levels.length + 1 : null),
    ...(k && { oldPrefix, observedPrefix }),
    sic: details(sic),
    [variant]: details(next),
  };
});
console.log(JSON.stringify({ variant, records }, null, 2));
