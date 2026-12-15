import { expectationFor } from './expected-coherences.ts';
import { retainedLessons } from './inner-voice-return.ts';

type Question = NonNullable<ReturnType<typeof expectationFor>>;
type Pair = readonly [string, string];
type Interval = readonly [number, number];
export type CadenceUse = {
  origin: string;
  question: Question;
  intervals: readonly Interval[];
};
type Clock = 'command' | 'animation';
export type TemporalBinding = {
  unit: Clock;
  learned: Pair;
  present: Pair;
  scope: string;
  currentScope: string;
  rebound: boolean;
};

// A time label is a location in the measured series, not another board.
// Consecutive intervals can share an endpoint. Overlap does not count twice.
function bounds(label: string, unit: Clock): Interval | undefined {
  const m = (unit === 'command' ? /^(0|[1-9]\d*)$/ : /^(0|[1-9]\d*)-(0|[1-9]\d*)$/).exec(label);
  if (!m) return;
  const end = Number(m[2] ?? m[1]);
  const begin = unit === 'command' ? end - 1 : Number(m[1]);
  if (Number.isSafeInteger(begin) && begin >= 0 && Number.isSafeInteger(end) && end > begin)
    return [begin, end];
}
function inScope(origin: string, source: string) {
  if (!origin || !source) return false;
  if (origin === source) return true;
  const observation = /^(.+):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/;
  const before = observation.exec(origin),
    now = observation.exec(source);
  return (
    !!before && !!now && before[1] === now[1] && before[2] === now[2] && Number(before[3]) < Number(now[3])
  );
}

// Only the recurrence can be retained. An earlier forecast, action, target or
// phase supplies no new reading. The spatial reader must identify the roles
// again before an older relation can compete in the current decision.
export function reconsiderCadence(
  source: string,
  prior: Question | undefined,
  binding: TemporalBinding,
): CadenceUse | undefined {
  if (prior?.id !== 'C12' || !inScope(prior.source, source) || prior.evidence.length !== 2) return;
  const { unit, learned, present, rebound } = binding;
  if (
    !learned.every(Boolean) ||
    learned[0] === learned[1] ||
    !present.every(Boolean) ||
    present[0] === present[1]
  )
    return;
  const intervals: Interval[] = [];
  for (const f of prior.evidence) {
    const [relation, from, to, delta, label] = f.terms;
    const span = label && bounds(label, unit);
    if (
      !span ||
      f.source !== prior.source ||
      relation !== 'succession' ||
      from !== learned[0] ||
      to !== learned[1] ||
      String(span[1] - span[0]) !== delta
    )
      return;
    intervals.push(span);
  }
  intervals.sort((a, b) => a[0] - b[0]);
  const [left, right] = intervals;
  if (!left || !right || left[1] > right[0]) return;
  // P07 stores two observations of a transition, never the predicted next event.
  if (!binding.scope || !binding.currentScope) return;
  const scope = JSON.stringify([unit, binding.scope]);
  const refs = intervals.map((span) => JSON.stringify([prior.source, unit, ...span]));
  const [kept] = retainedLessons(
    [{ kind: 'relation', scope, verdict: 'confirmed', refs }],
    JSON.stringify([unit, binding.currentScope]),
    rebound,
  );
  if (!kept) return;
  const facts = intervals.map(([a, b], i) => ['succession', ...present, String(b - a), kept.refs[i]!]);
  const question = expectationFor('C12', source, ...facts);
  if (!question) return;
  return { origin: prior.source, question, intervals };
}

// Equality of successive roles survives a translation, change of scale or
// renaming of the points. A changed pause or a changed revisit does not.
export function orderedRoles(values: readonly string[]) {
  const index = new Map<string, number>();
  return values.map((v) => {
    if (!index.has(v)) index.set(v, index.size);
    return index.get(v)!;
  });
}
