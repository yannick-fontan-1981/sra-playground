import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { track, gates, samples } from './exemples.mjs';
const { clockArrival } = await import('../../../../src/sic/shared-arrival-timing.ts');
import {
  periodicHistories,
  compareHistories,
  compatiblePhases,
} from '../../../../src/sic/inner-voice-histories.ts';
import { observedTrack } from '../../../../src/sic/inner-voice-windows.ts';

const here = (s) => new URL(s, import.meta.url);
const read = (s) => JSON.parse(readFileSync(here(s + '.json'), 'utf8'));
const prior = read('avant'),
  { markers, clocks, openings } = read('lectures');
const runs = read('parcours');
assert.equal(prior.track.length, 4);
assert.ok(prior.track.every((s) => s.period === 2 && String(s.expected) !== String(s.measured)));
assert.equal(prior.gate.t9, 10);
const markerTrials = [];
for (const spec of [
  ['xyabab'],
  ['xyabab', 4, true, 12, 3],
  ['ababxy', 3, false, 5, 11],
  ['xxabcb', 5, true, 9, 1],
]) {
  const rows = track(...spec);
  const complete = rows.filter((r) => r.at >= 12);
  assert.equal(complete.length, 13);
  for (const t of complete) {
    assert.equal(t.period, 6);
    assert.deepEqual(t.expected, t.measured);
  }
  markerTrials.push({
    spec,
    firstFullPeriod: rows.find((s) => s.period === 6).at,
    matched: complete.length,
    missedBefore: rows.filter((s) => s.at < 12 && String(s.expected) !== String(s.measured)).length,
  });
}
const gate = gates();
assert.deepEqual(gate, {
  cycles: [
    [true, false],
    [true, false, true],
  ],
  t9: null,
  t10: null,
  t11: null,
  t12: 12,
});
const permitted = periodicHistories([...samples, true], 5);
const closed = periodicHistories([...samples, false], 5);
assert.deepEqual(permitted, [gate.cycles[1]]);
assert.deepEqual(closed, [gate.cycles[0]]);
assert.equal(clockArrival(permitted, 9), 9);
assert.equal(clockArrival(closed, 9), 10);
assert.deepEqual(periodicHistories([...samples, true, true], 5), []);
const count = (rows, test) => rows.filter(test).length;
for (const t of runs) {
  const old = read('../rs09l/parcours').find((r) => r.code === t.code);
  assert.deepEqual(t.current, t.prior);
  assert.deepEqual(t.commands, old.commands);
  assert.deepEqual(t.rows, old.rows);
}
const marker = runs.find((t) => t.code === 'SIGN');
const periods = new Map();
for (const t of markers) {
  const reading = observedTrack(t.history, t.source, 12);
  assert.equal(reading.period, t.period);
  assert.equal(reading.question.id, 'C12');
  const ring = t.history.slice(-t.period);
  assert.deepEqual(compatiblePhases(ring, t.history), t.phases);
  assert.deepEqual(t.phases, [t.period - 1]);
  periods.set(t.source, ring);
}
const revision = (r) => Number(r.split(':revision:')[1].split(':')[0]);
const decisions = [];
for (const row of marker.rows) {
  const ring = row.positions.map((s) => s.join(','));
  assert.deepEqual(periods.get(row.origin), ring);
  const { position, at, origin, contact } = row,
    distance = contact.turns;
  assert.equal((revision(at) - revision(origin) + ring.length - 1) % ring.length, position);
  const histories = compatiblePhases(ring, [ring[position]]);
  const next = (i) => ring[(i + 1) % ring.length];
  const expected = row.to.join(',');
  const holds = (i) => ring[(i + distance) % ring.length] === expected && next(i + distance) === expected;
  assert.ok(holds(position));
  assert.equal(next(position), (contact.next ?? contact.markerNext).join(','));
  const nextStep = compareHistories(histories, next),
    contactAt = compareHistories(histories, holds);
  decisions.push({
    level: row.level,
    gesture: row.gesture,
    phase: row.phase,
    possible: histories,
    differentNext: nextStep.status === 'different',
    differentContact: contactAt.status === 'different',
  });
}
for (const t of clocks) assert.deepEqual(periodicHistories(t.samples, t.samples.length), t.cycles);
const dates = [];
for (const r of openings) {
  const { candidates, attempted, at } = r;
  assert.equal(clockArrival(candidates, attempted), at);
  assert.equal(candidates.length, 1);
  const [pace] = candidates;
  assert.ok(clocks.some((c) => c.cycles.some((q) => String(q) === String(pace))));
  const current = pace[attempted % pace.length];
  const alternatives = compatiblePhases(pace, [current]).map((i) =>
    pace.map((_, k) => pace[(i + k) % pace.length]),
  );
  const noHistory = clockArrival(alternatives, 0);
  if (noHistory != null) assert.equal(attempted + noHistory, at);
  dates.push({ period: pace.length, attempted, at, possible: alternatives.length, noHistory });
}
const record = { markerTrials, gate, decisions, dates };
if (process.argv.includes('--save'))
  writeFileSync(here('retraits.json'), JSON.stringify(record, null, 2) + '\n');
else assert.deepEqual(read('retraits'), record);
console.log({
  markerTrials,
  markers: periods.size,
  decisions: decisions.length,
  next: count(decisions, (d) => d.differentNext),
  contact: count(decisions, (d) => d.differentContact),
  interventions: count(decisions, (d) => d.phase === 'intervention' && d.differentContact),
  clocks: clocks.length,
  obscured: clocks.flatMap((t) => t.samples).filter((v) => v == null).length,
  readings: dates.length,
  uncertain: count(dates, (d) => d.noHistory == null),
});
