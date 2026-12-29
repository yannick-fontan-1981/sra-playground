import type { RelayModel, Trial, TrialResult } from './relay-portfolio.ts';
import type { Search, Witness } from './search-coordinator.ts';

export interface HubModel<S, A> extends RelayModel<S, A> {
  stratum(target: S, suffix: readonly A[]): string;
  // Lower is better. Distance breaks ties between equal remaining counts.
  measure(target: S): (s: S) => { remaining: number; distance: number };
}
type RecordEntry = { attempts: number; spent: number; best: number; next: number };

// A discovery lane owns the inverse witnesses. Each challenger starts from
// the real initial state and must reach the exact join class before splicing.
export function* hubRace<S, A>(
  model: HubModel<S, A>,
  start: S,
  discover: Trial<S, A>,
  toward: Trial<S, A>,
  options: {
    limit: number;
    bytes: number;
    unit?: number;
    capacity?: number;
    ratio?: number;
    history?: Map<string, RecordEntry>;
  },
): Search<A, TrialResult<A>> {
  const {
    limit,
    bytes,
    unit = 4000,
    capacity = 16,
    ratio = 4,
    history = new Map<string, RecordEntry>(),
  } = options;
  if (![limit, bytes, unit, capacity, ratio].every((v) => Number.isSafeInteger(v) && v > 0))
    throw RangeError('Invalid race bounds');
  function replay(actions: readonly A[], state = start) {
    for (const action of actions) {
      if (model.solved(state)) return;
      const next = model.apply(state, action);
      if (next === undefined) return;
      state = next;
    }
    return state;
  }
  if (model.solved(start)) return { status: 'solved', actions: [], expanded: 0 };
  const tips = new Map<string, { target: S; w: Witness<A>; gap: number; distance: number }>();
  function insert(w: Witness<A>) {
    if (!w.reverse || !w.actions.length || w.actions.length > 512) return;
    const target = model.restore(w.key);
    if (target === undefined || model.key(target) !== w.key) return;
    if (model.canReach && !model.canReach(target)) return;
    const end = replay(w.actions, target);
    if (end === undefined || !model.solved(end)) return;
    const signature = model.stratum(target, w.actions);
    const { remaining: gap, distance } = model.measure(target)(start);
    const old = tips.get(signature);
    if (
      old &&
      (old.gap < gap ||
        (old.gap === gap &&
          (old.distance < distance ||
            (old.distance === distance && old.w.actions.length <= w.actions.length))))
    )
      return;
    if (!old && tips.size >= capacity) {
      // Prefer evicting a stalled trial to discarding an untested branch.
      let victim: string | undefined;
      for (const id of tips.keys()) {
        const rec = history.get(id);
        if (rec?.attempts && (!victim || rec.best < history.get(victim)!.best)) victim = id;
      }
      if (victim === undefined) return;
      tips.delete(victim);
    }
    tips.set(signature, { target, w, gap, distance });
  }
  const base = { bytes: Math.floor(bytes / 2), mail: [] };
  const discoveryCap = Math.ceil(limit / (ratio + 1));
  const source = discover(start, undefined, discoveryCap, base);
  let spent = 0,
    baseUsed = 0,
    stored = 0,
    done = false,
    quota = Math.ceil(unit / ratio);
  while (spent < limit) {
    // Keep the entire unspent discovery allocation in reserve. The
    // generator may finish without yielding another checkpoint.
    const available = limit - spent - (done ? 0 : discoveryCap - baseUsed);
    if (!done && (quota > 0 || !tips.size || available === 0)) {
      const point = source.next();
      const delta = point.value.expanded - baseUsed;
      baseUsed = point.value.expanded;
      spent += delta;
      quota -= delta;
      if (point.done) {
        done = true;
        stored = 0;
        if (point.value.status === 'solved') {
          const final = replay(point.value.actions);
          if (final !== undefined && model.solved(final)) return { ...point.value, expanded: spent };
        }
      } else {
        stored = point.value.stored;
        for (const w of point.value.witnesses) insert(w);
        yield { ...point.value, expanded: spent, request: bytes };
      }
      continue;
    }
    if (!tips.size) break;
    function priority(id: string) {
      const rec = history.get(id);
      return rec ? rec.best / Math.max(1, rec.spent) : Infinity;
    }
    const [id, tip] = [...tips].sort(
      ([a], [b]) =>
        priority(b) - priority(a) || (history.get(a)?.attempts ?? 0) - (history.get(b)?.attempts ?? 0),
    )[0]!;
    const rec = history.get(id) ?? { attempts: 0, spent: 0, best: 0, next: unit };
    const cap = Math.min(available, rec.next * (rec.attempts ? 4 : 1));
    const child = toward(start, tip.target, cap, { bytes: bytes - stored, mail: [] });
    const measure = model.measure(tip.target);
    let window = rec.next,
      last = 0,
      used = 0,
      best = measure(start);
    for (;;) {
      const point = child.next();
      used = point.value.expanded;
      if (point.done) {
        if (point.value.status === 'solved') {
          const join = replay(point.value.actions);
          if (join !== undefined && model.key(join) === tip.w.key) {
            const actions = point.value.actions.concat(tip.w.actions);
            const final = replay(actions);
            if (final !== undefined && model.solved(final))
              return { status: 'solved', actions, expanded: spent + used };
          }
        }
        if (point.value.status !== 'budget' || !used) tips.delete(id);
        break;
      }
      for (const w of point.value.witnesses) {
        if (w.reverse) continue;
        const s = replay(w.actions);
        if (s === undefined || model.key(s) !== w.key) continue;
        const score = measure(s);
        if (
          score.remaining < best.remaining ||
          (score.remaining === best.remaining && score.distance < best.distance)
        ) {
          best = score;
          last = used;
        }
      }
      yield { expanded: spent + used, stored: stored + point.value.stored, request: bytes, witnesses: [] };
      if (used >= window && window < cap) {
        if (last <= window / 2) {
          child.return({ status: 'budget', expanded: used });
          break;
        }
        window *= 2;
      }
    }
    rec.attempts++;
    rec.spent += used;
    rec.best = Math.max(rec.best, (tip.gap - best.remaining) / Math.max(1, tip.gap));
    rec.next = Math.min(limit, 2 * Math.max(used, rec.next));
    if (history.size >= capacity * 4 && !history.has(id)) history.delete(history.keys().next().value!);
    history.set(id, rec);
    spent += used;
    quota = Math.ceil(used / ratio);
  }
  return { status: 'budget', expanded: spent };
}
