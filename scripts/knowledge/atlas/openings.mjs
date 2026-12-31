// Examiner only. Runs from the public native opening, never restores a
// private state or provides an identity, question or objective to the model.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { play, firstChange } from '../../unified/continuous-play.mjs';
import { createLearner } from '../../../src/gsa/knowledge/atlas/learner.mjs';

export const pilot = Object.freeze(['SS04', 'SS05']);
export const transfer = Object.freeze(['DIM6', 'SS03', 'SS06', 'SS07', 'SS08', 'SS09', 'SS10', 'SS18']);
const total = (a) => a.reduce((s, v) => s + v, 0);
const p95 = (a) => a.toSorted((a, b) => a - b)[Math.ceil(a.length * 0.95) - 1] ?? 0;
const remaining = (start) => Object.fromEntries(Object.keys(start).map((k) => [k, start[k]]));
export function metrics(diagnostics) {
  const series = {};
  for (const name of [
    'sensors',
    'search',
    'total',
    'other',
    'excludingSensors',
    'consultation',
    'before',
    'actual',
    'after'
  ]) {
    const xs = diagnostics.map((t) =>
      name === 'other'
        ? t.total - t.search - t.sensors
        : name === 'excludingSensors'
          ? t.total - t.sensors
          : t[name]
    );
    series[name] = {
      n: xs.length,
      first: xs[0],
      total: total(xs),
      p95: p95(xs),
      peak: Math.max(...xs, 0),
      over2: xs.filter((x) => x > 2).length
    };
  }
  const branches = diagnostics.map((t) => t.branches);
  assert(branches.every((x) => x >= 0 && x <= 32));
  return { series, branches: { max: Math.max(0, ...branches), total: total(branches) } };
}
export async function execute(code, options = {}, playback = {}) {
  if (!pilot.includes(code) && !transfer.includes(code)) throw Error('Not an open diagnostic');
  assert(Object.keys(playback).every((key) => ['mode', 'fresh', 'resetBoth'].includes(key)));
  const readers = [];
  const factory = () => {
    const learner = createLearner(options);
    readers.push(learner);
    return learner;
  };
  const row = await play(code, { factory, ...playback });
  const reports = readers.map((x) => x.report());
  const diagnostics = reports.flatMap((t) => t.diagnostics);
  if (row.challenger) assert.equal(diagnostics.length, row.challenger.counts.opportunities);
  return { row, reports, diagnostics };
}
export function summarize({ row, reports, diagnostics }) {
  const last = reports.at(-1);
  return {
    won: row.won,
    cost: row.cost,
    hash: row.hash,
    stopped: row.stopped,
    steps: row.steps.length,
    opening: row.opening,
    replayed: row.proof.count,
    counts: row.challenger?.counts,
    ...(last && { reason: last.reason, unspent: remaining(last.budget), ...metrics(diagnostics) })
  };
}
export async function compare(code) {
  const standard = await execute(code, {}, { mode: 'reference' });
  const blank = await execute(code, {}, { mode: 'reference', resetBoth: true });
  const observer = await execute(code, {}, { mode: 'observe' });
  const solo = await execute(code);
  assert(!firstChange(standard.row, observer.row));
  const changed = firstChange(blank.row, solo.row);
  return {
    code,
    standard: summarize(standard),
    blank: summarize(blank),
    observer: summarize(observer),
    solo: summarize(solo),
    firstDifference: changed && {
      at: changed.at,
      prior: changed.prior,
      old: changed.old?.action,
      current: changed.issued?.action
    }
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const code of pilot) console.log(JSON.stringify(await compare(code)));
}
