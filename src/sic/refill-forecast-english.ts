import type { Clause, Term } from './reasoning-english.ts';

type Stop = { delay: number; at: Term; before: number; after: number };
const only = (value: object, keys: string[]) =>
  Object.entries(value).every(([key, field]) => field === undefined || keys.includes(key));

function reading(term?: Term) {
  if (term?.kind === 'count' && term.head === 'move' && only(term, ['kind','head','count'])
    && Number.isSafeInteger(term.count) && term.count >= 0) return term.count;
}

/** The original clauses remain individually auditable. Coordinate only
 * unqualified forecasts, never a measured refill, condition or negation. */
function projectedStop(part: Clause): Stop | undefined {
  if (part.kind !== 'action' || part.verb !== 'increase' || part.tense !== 'should'
    || !only(part, ['kind','verb','tense','inMoves','subject','object','origin','destination'])) return;
  const { subject, object, destination, inMoves } = part;
  if (subject?.kind !== 'noun' || subject.head !== 'refill' || subject.article !== 'the'
    || !only(subject, ['kind','head','article','location']) || subject.location?.kind !== 'site'
    || object?.kind !== 'noun' || object.head !== 'reserve' || object.article !== 'the'
    || !only(object, ['kind','head','article']) || destination?.preposition !== 'to'
    || !only(destination, ['preposition','term']) || !inMoves || !Number.isSafeInteger(inMoves) || inMoves < 1) return;
  const before = reading(part.origin), after = reading(destination.term);
  if (before !== undefined && after !== undefined && before < after)
    return { delay: inMoves, at: subject.location, before, after };
}

export function refillForecast(clauses: readonly Clause[], render: (term: Term) => string) {
  const moves = (count: number) => render({ kind: 'count', head: 'move', count });
  const stops: Stop[] = [];
  for (let i = clauses.length - 1; i >= 0; i--) {
    const stop = projectedStop(clauses[i]!);
    if (!stop) break;
    const following = stops.at(-1);
    if (following && (stop.delay >= following.delay || stop.after !== following.after)) return;
    stops.push(stop);
  }
  // A witnessed turn already needs its own explanation. Keep each
  // increase next to its location and count both delays from here.
  if (stops.length === 2 && clauses.some(c => c.kind === 'action' && c.verb === 'rotate'
    && c.tense === 'past' && !c.negative && (c.manner === 'clockwise' || c.manner === 'counterclockwise'))) {
    const items = stops.reverse().map(s => 'from ' + s.before + ' to ' + moves(s.after)
      + ' at ' + render(s.at) + ' in ' + moves(s.delay));
    return { length: 2, text: 'Refills should raise the reserve ' + items.join(' and ') };
  }
  if (stops.length < 3) return;
  const starts = new Set(stops.map(s => s.before));
  if (starts.size === stops.length) return;
  const shared = starts.size === 1;
  const items = stops.reverse().map(s => (shared ? '' : 'from ' + s.before + ' ') + 'at ' + render(s.at) + ' in ' + moves(s.delay));
  return { length: stops.length, text: 'Refills should raise the reserve '
    + (shared ? 'from ' + stops[0]!.before + ' ' : '') + 'to ' + moves(stops[0]!.after)
    + (shared ? ' ' : ', ') + new Intl.ListFormat('en', { type: 'conjunction' }).format(items) };
}
