import { canonical, compareUnicode } from '../../logos-engine/canonical.ts';
import { bind, fields, type Pattern, type Scalar } from './terms.ts';
import { recordTrial, type Trial } from './contrasts.ts';

export type Recall = {
  readonly scope: string;
  readonly asOf: number;
  readonly command?: string;
  readonly role?: string;
  readonly before?: Pattern;
  readonly outcome?: Scalar;
  readonly unreadable?: boolean;
};

function matches(t: Trial, q: Recall) {
  return (q.command === undefined || t.command === q.command) &&
    (q.role === undefined || t.role === q.role) &&
    (q.unreadable === undefined || (t.outcome === undefined) === q.unreadable) &&
    (q.outcome === undefined || t.outcome === q.outcome) &&
    (q.before === undefined || bind(q.before, t.before) !== undefined);
}

// A lookup uses the same keys as an event. Variables are resolved by Logos
// after retrieval, never used as index keys.
function keys(q: Omit<Recall, 'scope' | 'asOf'>) {
  const ids: string[] = [];
  if (q.command !== undefined) ids.push(canonical(['command', q.command]));
  if (q.role !== undefined) ids.push(canonical(['role', q.role]));
  if (q.outcome !== undefined) ids.push(canonical(['outcome', q.outcome]));
  if (q.unreadable !== undefined) ids.push(canonical(['unreadable', q.unreadable]));
  for (const [name, term] of Object.entries(q.before ?? {}))
    if (typeof term !== 'object') ids.push(canonical(['before', name, term]));
  return ids;
}

// Choose the shortest *visible* list, so even the number examined does not
// depend on how many future events happen to share a key.
function prefix(events: readonly Trial[], asOf: number) {
  let lo = 0, hi = events.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (events[mid]!.revision <= asOf) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// Immutable view derived from the authoritative events. Restoring an earlier
// snapshot rebuilds the view, with no persistent second copy of the index.
export function episodes(input: readonly Trial[], mode: 'scan' | 'indexed' = 'indexed') {
  const scopes = new Map<string, Map<string, Trial>>();
  for (const t of input) {
    if (!t.scope) throw new TypeError('Missing scope');
    const known = scopes.get(t.scope) ?? new Map<string, Trial>();
    scopes.set(t.scope, known);
    if (t.outcome !== undefined) fields({ outcome: t.outcome });
    recordTrial(known, Object.freeze({
      scope: t.scope, revision: t.revision, source: t.source, command: t.command,
      role: t.role, before: fields(t.before),
      ...(t.outcome === undefined ? {} : { outcome: t.outcome }),
    }));
  }
  const timelines = new Map<string, { events: Trial[]; index: Map<string, Trial[]> }>();
  for (const [scope, known] of scopes) {
    const events = [...known.values()].sort((a,b) => a.revision - b.revision || compareUnicode(a.source,b.source));
    const index = new Map<string, Trial[]>();
    if (mode === 'indexed') {
      for (const event of events) {
        for (const id of keys({ ...event, unreadable: event.outcome === undefined })) {
          const list = index.get(id);
          if (list) list.push(event);
          else index.set(id, [event]);
        }
      }
    }
    timelines.set(scope, {events, index});
  }
  return (query: Recall) => {
    if (!query.scope || !Number.isSafeInteger(query.asOf) || query.asOf < 0)
      throw new TypeError('Invalid scope or cutoff');
    const timeline = timelines.get(query.scope);
    let candidates = timeline?.events ?? [];
    if (mode === 'indexed' && timeline) {
      let count = prefix(candidates, query.asOf);
      for (const key of keys(query)) {
        const list = timeline.index.get(key) ?? [];
        const visible = prefix(list, query.asOf);
        if (visible < count) {
          candidates = list;
          count = visible;
        }
      }
    }
    const trials: Trial[] = [];
    let examined = 0;
    for (const t of candidates) {
      if (t.revision > query.asOf) break;
      examined++;
      if (matches(t, query)) trials.push(t);
    }
    return { trials, examined };
  };
}
