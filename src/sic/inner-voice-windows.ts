import { periodicHistories, compatiblePhases, compareHistories } from './inner-voice-histories.ts';
import { orderedRoles } from './inner-voice-cadence.ts';
import { expectationFor } from './expected-coherences.ts';

export type TimeWindow = { start: number; end: number; phases?: readonly (boolean | null)[] };
const time = (t: number) => Number.isSafeInteger(t) && t >= 0;

// P22. All constraints share one clock, inclusive bounds and a required
// number of consecutive instants. A missing measurement cannot open a slot.
export function commonWindow(windows: readonly (TimeWindow | null)[], hold = 1) {
  if (!time(hold) || !hold || !windows.length) return { status: 'unknown' as const };
  let first = 0,
    last = Number.MAX_SAFE_INTEGER;
  const masks: (readonly (boolean | null)[])[] = [];
  for (const w of windows) {
    if (!w || !time(w.start) || !time(w.end) || w.end < w.start || w.phases?.length === 0)
      return { status: 'unknown' as const };
    first = Math.max(first, w.start);
    last = Math.min(last, w.end);
    if (w.phases) masks.push(w.phases);
  }
  if (first > last) return { status: 'disjoint' as const };
  if (last - first < hold - 1) return { status: 'short' as const };
  if (!masks.length) return { status: 'ready' as const, at: first, through: first + hold - 1 };
  let sure = 0,
    possible = 0,
    missing = false,
    overlap = false;
  for (let t = first; t <= last; t++) {
    let clear = true,
      known = true;
    for (const schedule of masks) {
      const value = schedule[t % schedule.length];
      if (value === false) {
        clear = false;
        break;
      }
      if (value !== true) known = false;
    }
    sure = clear && known ? sure + 1 : 0;
    possible = clear ? possible + 1 : 0;
    if (sure === hold) return { status: 'ready' as const, at: t - hold + 1, through: t };
    if (possible >= hold) missing = true;
    if (sure) overlap = true;
  }
  return { status: missing ? ('unknown' as const) : overlap ? ('short' as const) : ('disjoint' as const) };
}

export function simultaneous(ticks: readonly (number | null)[]) {
  return commonWindow(ticks.map((t) => (t === null ? null : { start: t, end: t })));
}

// Two adjacent measured copies of a moving track. Use only an internal
// transition with two witnesses. The wrap to the next cycle is a prediction.
export function observedTrack(history: readonly string[], source: string, maxPeriod: number) {
  if (!source || !time(maxPeriod)) return;
  const retained = periodicHistories(history, maxPeriod);
  for (let period = 2; period <= maxPeriod && 2 * period <= history.length; period++) {
    const values = history.slice(-period);
    const begin = history.length - 2 * period;
    if (values.some((s, i) => !s || history[begin + i] !== s)) continue;
    const i = values.findIndex((v, i) => i > 0 && v !== values[i - 1]);
    if (i < 0) continue;
    const pair = (t: number) => ['succession', values[i - 1]!, values[i]!, '1', String(t)];
    const question = expectationFor('C12', source, pair(begin + i), pair(begin + i + period));
    if (!question || !retained.some((candidate) => candidate.length === period)) continue;
    const phases = compatiblePhases(values, history);
    const prediction = compareHistories(phases, (phase) => values[(phase + 1) % period]);
    if (prediction.status === 'common' && prediction.value === values[0])
      return { period, question, roles: orderedRoles(values) };
  }
}
