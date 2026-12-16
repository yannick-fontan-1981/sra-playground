// Compare deterministic projections of the current public observation.
// The observation and ticket identifiers are provenance, never model inputs.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

const [dir, arm, file, ...games] = process.argv.slice(2);
const expected = JSON.parse(readFileSync(new URL('./m03.json', import.meta.url), 'utf8'));
assert.ok(dir && arm && file && games.length && new Set(games).size === games.length);
const report = {};
const signature = (data) => JSON.stringify(Object.entries(data).sort());
const groups = (xs, key) => Object.values(Object.groupBy(xs, key));
const disagrees = (rows) => new Set(rows.map((t) => t.after)).size > 1;
const classes = (keys) => {
  const labels = new Map();
  return keys.map((key) => {
    if (!labels.has(key)) labels.set(key, labels.size + 1);
    return labels.get(key);
  });
};
for (const code of games) {
  const rows = readFileSync(join(dir, arm + '-' + code + '.audit'), 'utf8')
    .trim()
    .split('\n')
    .map(JSON.parse);
  const meta = new Map(rows.filter((r) => r.kind === 'context').map((r) => [r.observationRef, r]));
  const tickets = rows.filter((r) => r.kind === 'ticket');
  assert.equal(tickets.length, expected[code].actions);
  assert.equal(meta.size, tickets.length);
  const id = createHash('sha256')
    .update(
      JSON.stringify(
        tickets.map(({ actionRef, data, frame, after, credits }) => [actionRef, data, frame, after, credits]),
      ),
    )
    .digest('hex');
  assert.equal(id, expected[code].trace);
  const records = tickets.map((t, i) => {
    const info = meta.get(t.observationRef);
    assert.ok(info);
    const prev = tickets[i - 1];
    if (prev) assert.equal(prev.after, t.frame, 'Discontinuous history');
    const command = JSON.stringify([t.actionRef, signature(t.data)]);
    const still = JSON.stringify([t.level, t.frame, command]);
    const visible = JSON.stringify([still, info.context, info.films]);
    const prior = prev && JSON.stringify([prev.actionRef, signature(prev.data)]);
    return { at: i + 1, still, visible, prior, before: prev?.frame, after: t.after, length: info.length };
  });
  const byStill = groups(records, (r) => r.still);
  const byVisible = groups(records, (r) => r.visible);
  const byHistory = groups(records, (r) => JSON.stringify([r.visible, r.before]));
  const diverging = byStill.filter(disagrees);
  const diffs = rows.filter((r) => r.kind === 'differentReturn');
  assert.equal(
    diffs.length,
    diverging.reduce((n, group) => n + group.filter((r) => r.after !== group[0].after).length, 0),
  );
  report[code] = {
    commands: tickets.length,
    distinctSourceImages: new Set(tickets.map((t) => t.frame)).size,
    repeatedImageAndCommand: tickets.length - byStill.length,
    currentObservationWithoutIndex: {
      repetitions: tickets.length - byVisible.length,
      divergentGroups: byVisible.filter(disagrees).length,
    },
    plusPreviousImage: {
      repetitions: tickets.length - byHistory.length,
      divergentGroups: byHistory.filter(disagrees).length,
    },
    conflicts: diverging.map((group) => ({
      commands: group.map((r) => r.at),
      animationLengths: group.map((r) => r.length),
      observationsWithoutIndex: classes(group.map((r) => r.visible)),
      previousCommands: classes(group.map((r) => r.prior)),
      previousImages: classes(group.map((r) => r.before)),
      nextImages: classes(group.map((r) => r.after)),
      returnsToPreviousImage: group.map((r) => r.after === r.before),
    })),
    changesFromFirstReturn: diffs.map(({ count, box, sameStateAfter }) => ({
      pixels: count,
      box,
      sameStateAfter,
    })),
  };
}
writeFileSync(file, JSON.stringify(report, null, 2) + '\n');
