import type { Fields } from './terms.ts';
import { bind, type Pattern } from './terms.ts';
import { episodes } from './episodes.ts';

export type Interval = readonly [start: number, end: number];
export function relativeTime([a, b]: Interval, [c, d]: Interval) {
  if (![a, b, c, d].every(Number.isSafeInteger) || a >= b || c >= d)
    throw new RangeError('Expected nonempty intervals');
  if (b <= c) return b === c ? 'meets' : 'before';
  if (d <= a) return d === a ? 'metBy' : 'after';
  if (a === c) return b === d ? 'equal' : b < d ? 'starts' : 'startedBy';
  if (b === d) return a < c ? 'finishedBy' : 'finishes';
  return a < c ? (b < d ? 'overlaps' : 'contains') : b < d ? 'during' : 'overlappedBy';
}

type Readout = true | false | null;
type TraceGoal =
  | { kind: 'eventually'; test: Pattern }
  | { kind: 'always'; test: Pattern }
  | { kind: 'until'; test: Pattern; end: Pattern };
function holds(state: Fields, condition: Pattern): Readout {
  if (bind(condition, state)) return true;
  const seen = Object.entries(condition).filter(([k]) => Object.hasOwn(state, k));
  return bind(Object.fromEntries(seen), state) ? null : false;
}
const or = (a: Readout, b: Readout) =>
  a === true || b === true ? true : a === null || b === null ? null : false;
const and = (a: Readout, b: Readout) =>
  a === false || b === false ? false : a === null || b === null ? null : true;

// Three-valued semantics on finite and unfinished traces. Strong until
// requires the end event on a completed trace.
export function monitor(trace: readonly Fields[], goal: TraceGoal, closed: boolean): Readout {
  let result: Readout = closed ? goal.kind === 'always' : null;
  for (let i = trace.length - 1; i >= 0; i--) {
    const state = trace[i]!,
      p = holds(state, goal.test);
    if (goal.kind === 'always') result = and(p, result);
    else if (goal.kind === 'eventually') result = or(p, result);
    else result = or(holds(state, goal.end), and(p, result));
  }
  return result;
}

// Revisit a deferred intention only on a *confirmed* matching state.
// Late observations may support a later decision, never an earlier one.
export function due(
  recall: ReturnType<typeof episodes>,
  scope: string,
  asOf: number,
  pending: readonly { id: string; since: number; test: Pattern }[],
) {
  return pending.flatMap((t) => {
    const match = recall({ scope, asOf, before: t.test }).trials.find((e) => e.revision > t.since);
    return match ? [{ id: t.id, source: match.source }] : [];
  });
}
