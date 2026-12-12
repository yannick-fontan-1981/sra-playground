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

// During the approach both deadlines refer to this command. Keep the
// contact itself separate, and never shorten a conditional or qualified leg.
function landmark(part: Clause | undefined, head: 'station' | 'exit') {
  if (part?.kind !== 'action' || part.verb !== 'reach'
    || !only(part, ['kind','verb','subject','object','destination'])) return;
  const { subject, object, destination } = part;
  if (subject?.kind !== 'noun' || subject.head !== 'route' || subject.article !== 'the'
    || !only(subject, ['kind','head','article']) || object?.kind !== 'noun'
    || object.head !== head || object.article !== 'the' || object.location?.kind !== 'site'
    || !only(object, ['kind','head','article','location']) || destination?.preposition !== 'in'
    || !only(destination, ['preposition','term'])) return;
  const delay = reading(destination.term);
  if (delay !== undefined) return { place: object, delay };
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
    const station = landmark(clauses.at(-5), 'station'), exit = landmark(clauses.at(-4), 'exit');
    const budget = clauses.at(-3);
    if (station && exit && station.delay > 1 && station.delay < stops[1]!.delay
      && stops[0]!.delay < exit.delay && budget?.kind === 'link' && budget.relation === 'so'
      && !budget.punctuation && budget.lead.kind === 'action' && budget.lead.verb === 'cover'
      && budget.follow.kind === 'action' && budget.follow.verb === 'need'
      && only(budget.lead, ['kind','verb','subject','object']) && only(budget.follow, ['kind','verb','subject','object'])
      && budget.lead.subject?.kind === 'noun' && budget.lead.subject.head === 'reserve'
      && budget.lead.subject.modifier === 'current' && budget.lead.subject.article === 'the'
      && only(budget.lead.subject, ['kind','head','modifier','article'])
      && budget.follow.subject?.kind === 'noun' && budget.follow.subject.head === 'route'
      && budget.follow.subject.article === 'the' && only(budget.follow.subject, ['kind','head','article'])) {
      const remaining = reading(budget.lead.object), extra = budget.follow.object;
      if (remaining !== undefined && extra?.kind === 'count' && extra.head === 'move'
        && extra.modifier === 'additional' && only(extra, ['kind','head','count','modifier'])
        && extra.count > 0 && remaining + extra.count === exit.delay) {
        const due = [...stops].reverse().map(stop => 'in ' + moves(stop.delay) + ' at ' + render(stop.at)
          + ' (from ' + stop.before + ' to ' + stop.after + ')');
        return { length: 5, text: 'The route reaches ' + render(station.place) + ' in ' + moves(station.delay)
          + ' and ' + render(exit.place) + ' in ' + moves(exit.delay)
          + '. The reserve covers ' + moves(remaining) + ', ' + moves(extra.count)
          + ' short. From here, expect refills ' + due.join(' and ') };
      }
    }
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
