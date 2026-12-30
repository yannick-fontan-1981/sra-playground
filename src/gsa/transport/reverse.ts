import { RowReach } from './row-reach.ts';
import type { State } from '../push-step.ts';
import { Walk, World, ordered, type Shift } from './world.ts';
import type { Resolved } from './options.ts';
import { Run, canonicalKey, type Session, type Trial } from './run.ts';
import { assignment, exactDistances } from './distances.ts';
import { diagram } from './diagnostics.ts';
import { Buckets, randomSequence, TypeSample } from './ordering.ts';
import { Records } from './records.ts';
import { supply } from './supply.ts';

/** One record may have several tickets. A negative ticket represents a
 * second selection after pricing the remaining supply. */
function schedule(cfg: Resolved, run: Run) {
  const multi = cfg['rev-lanes'] >= 2;
  const primary = new Buckets<number>();
  const types = multi || cfg['rev-types'] ? new TypeSample<number>() : undefined;
  const novelty = multi || cfg['rev-novelty'] ? new Buckets<number>() : undefined;
  const seen = new Map<number, Uint8Array>();
  const cells: Array<Buckets<number> | undefined> = [];
  const order: number[] = [];
  let next = 0,
    ct = 0,
    tt = 0,
    nt = 0;
  const wait = run.scale(2000);
  function push(id: number, h: number, k: number, pending: number, boxes?: readonly number[]) {
    const rank = Math.min(h, 65535);
    primary.push(rank, id);
    if (boxes) {
      types?.add(h + '/' + k, id);
      if (novelty) {
        let marks = seen.get(k);
        if (!marks) seen.set(k, (marks = new Uint8Array(run.w.size)));
        let fresh = false;
        for (const b of boxes)
          if (!marks[b]) {
            marks[b] = 1;
            fresh = true;
          }
        if (fresh) novelty.push(rank, id);
      }
    }
    if (cfg['rev-cells']) {
      const cell = Math.max(0, k - pending);
      if (!cells[cell]) {
        cells[cell] = new Buckets<number>();
        next = order.length;
        order.push(cell);
      }
      cells[cell]!.push(rank, id);
    }
  }
  function pop() {
    if (cells.length && (cfg.nodes ? run.stats.work > 40000 : performance.now() - run.started > wait)) {
      ct++;
      if (ct % 4 === 1) {
        for (let i = 0; i < order.length; i++) {
          const group = cells[order[next]!]!;
          next = (next + 1) % order.length;
          if (group.size) return group.pop();
        }
      } else if (ct % 4 === 3) {
        for (let k = cells.length - 1; k >= 0; k--) if (cells[k]?.size) return cells[k]!.pop();
      }
    }
    if (types && ++tt % Math.max(1, cfg['rev-types-every']) === 0 && types.size) return types.pop();
    if (novelty?.size && ++nt % 3 === 0) return novelty.pop();
    return primary.pop();
  }
  function bytes() {
    const tickets =
      primary.size +
      (types?.size ?? 0) +
      (novelty?.size ?? 0) +
      cells.reduce((n, c) => n + (c?.size ?? 0), 0);
    return tickets * 16 + seen.size * run.w.size;
  }
  return { primary, push, pop, bytes };
}

export type ReverseTrial = Trial & { connect?: boolean; plain?: boolean };
export function* reverse(w: World, cfg: Resolved, t: ReverseTrial = {}): Session {
  const run = new Run(w, cfg, 'reverse', t),
    s = run.stats;
  s.extra.phases = s.phase + 1;
  const multi = cfg['rev-lanes'] >= 2;
  const walkEnabled = multi || cfg['rev-walks'];
  const connected = t.connect ?? (multi && cfg.toward);
  const useMatch = !multi && cfg['rev-match'];
  const free = cfg['rev-free'];
  const home = w.start.boxes;
  const prices = assignment(w, home, false);
  const near = cfg['exact-reach'] ? exactDistances(w, home, false, w.start.player) : prices.nearest;
  const valid = (p: number) => near[p]! >= 0;
  if (w.goals.some((p) => !valid(p))) return run.end('unreachable');
  const weight = (cfg['rev-supply-ring'] && s.phase % 2 === 0) || t.plain ? 0 : cfg['rev-supply'];
  const sp =
    weight > 0 && home.length <= 256
      ? supply(w, home, valid, Math.min(32 << 20, run.lease.bytes / 8))
      : undefined;
  const rng = randomSequence(BigInt(s.phase) * 0x9e3779b97f4a7c15n + 0x2545f4914f6cdd1dn);
  const jitter = Int32Array.from(near, (d) => (d > 0 && s.phase > 0 ? rng(8 * s.phase) : 0));
  const cost = Int32Array.from(near, (d, i) => 8 * d + jitter[i]!);
  const db = new Records(w, valid, cfg.compact, 2, true);
  const q = schedule(cfg, run);
  const walk = new Walk(w),
    childWalk = new Walk(w);
  const mask = new Uint8Array(w.size),
    rows = RowReach.create(w);
  let best = -1,
    bestH = Infinity,
    plainBest = -1,
    plainH = Infinity,
    last = 0,
    nextWalk = 0,
    published = -1;
  const countHome = (boxes: readonly number[]) => boxes.reduce((n, p) => n + prices.taken[p]!, 0);
  function price(boxes: readonly number[]) {
    if (useMatch) {
      const dual = prices.family(boxes);
      return dual ? dual.total * 8 + boxes.reduce((n, p) => n + jitter[p]!, 0) : 32768 * boxes.length;
    }
    if (free) {
      const occupied = w.mask(boxes);
      let h = 0;
      for (const p of boxes) {
        const d = prices.freeCost(p, occupied, Infinity);
        h += Number.isFinite(d) ? 8 * d + jitter[p]! : 32768;
      }
      return h;
    }
    let h = 0;
    for (const p of boxes) h += cost[p]!;
    return h;
  }
  const bytes = () =>
    db.bytes +
    q.bytes() +
    prices.transposeBytes +
    (rows?.bytes ?? 0) +
    (sp?.bytes() ?? 0) +
    w.size * (64 + 8 * home.length);
  function add(state: State, parent: number, actions: Shift[], prov = 0, base?: number) {
    const boxes = state.boxes.sort((a, b) => a - b);
    let player: number;
    if (rows) player = rows.normalize(state.player, boxes);
    else {
      mask.fill(0);
      for (const b of boxes) mask[b] = 1;
      player = childWalk.visit(state.player, mask).anchor;
    }
    const old = db.find(boxes, player);
    if (old >= 0) return old;
    const h = base ?? price(boxes);
    for (let i = actions.length - 1; i > 0; i--) parent = db.append(parent, 0, actions[i], false);
    if (actions.length > 1 && sp) sp.metrics.supply_macro_nodes++;
    const id = db.append(parent, player, actions[0]);
    contacts?.record(id, { boxes, player });
    t.trace?.stored('B-rev0', { boxes, player });
    s.stored = db.count;
    db.set(id, 0, h);
    db.set(id, 1, prov);
    q.push(id, h + prov * weight * 8, countHome(boxes), prov, boxes);
    return id;
  }
  const draw = randomSequence(0x2545f4914f6cdd1dn);
  function escape() {
    nextWalk = s.work + cfg['rev-walk-after'];
    for (let k = 0; k < cfg['rev-walk-count']; k++) {
      let from = best;
      for (let i = 0; i < cfg['rev-walk-len']; i++) {
        const possible = [...w.steps(db.state(from), true)].filter((a) => valid(a.action.from));
        if (!possible.length) break;
        const a = possible[draw(possible.length)]!;
        from = add(a.state, from, [a.action]);
        s.work++;
      }
    }
  }
  const location = (state: State) => canonicalKey(state.boxes, state.player);
  const path = (id: number) => db.path(id, true);
  const contacts = t.contacts?.open(w, true, path);
  function offer() {
    if (best >= 0 && published !== best) {
      run.offer(true, location(db.state(best)), path(best), true);
      published = best;
    }
  }
  s.h0 = price(w.goals);
  for (const player of w.regions(w.goals)) {
    if (t.end !== undefined && !walk.visit(player, w.goal).has(t.end)) continue;
    add({ boxes: ordered(w.goals), player }, -1, [], 0, s.h0);
  }
  const closed = 256,
    deferred = 128;
  run.count('pruned_matching', 0);
  try {
    while (q.primary.size) {
      if (walkEnabled && best >= 0 && s.work - last > cfg['rev-walk-after'] && s.work >= nextWalk) escape();
      let ticket: number | undefined;
      do {
        ticket = q.pop();
        if (ticket === undefined) return run.end('exhausted');
      } while (db.get(ticket < 0 ? ~ticket : ticket, 1) === closed);
      const id = ticket < 0 ? ~ticket : ticket;
      const h = db.get(id, 0),
        status = db.get(id, 1);
      if (status >= deferred && ticket >= 0) continue;
      db.set(id, 1, closed);
      const cur = db.state(id),
        { boxes, player } = cur;
      const occupied = w.mask(boxes);
      walk.visit(player, occupied);
      if (h === 0 && walk.has(w.start.player)) return run.win(path(id));
      const a = db.parent(id) < 0 ? undefined : db.action(id);
      if (h > 0 && (!a || !prices.inherited(w.next(a.from, a.dir), a.from)) && !prices.feasible(boxes)) {
        run.count('pruned_matching');
        continue;
      }
      const k = countHome(boxes);
      let u = 0,
        place = false;
      if (sp) {
        if (ticket < 0) u = status - deferred;
        else if (h > 0 && h < 65535) {
          u = Math.min(126, sp.deficit(cur));
          if (u > status) {
            sp.metrics.supply_deferred++;
            db.set(id, 1, u + deferred);
            q.push(~id, Math.min(65534, h + u * 8 * weight), k, u);
            continue;
          }
          place = !u && k < home.length && !cfg['rev-supply-nomacro'];
        }
      }
      if (t.diagnostics?.best && h < plainH) {
        plainBest = id;
        plainH = h;
      }
      if (h < bestH && (!connected || walk.count === w.cells.length - boxes.length)) {
        best = id;
        bestH = h;
        last = s.work;
      }
      if (run.inbox(true).size) {
        const met = run.meet(true, location(cur), () => path(id));
        if (met) return met;
      }
      run.step(h, k, cur);
      const stop = run.stop();
      if (stop) return run.end(stop);
      if (run.due()) {
        if (!cfg['no-meet']) offer();
        const end = yield* run.checkpoint(
          bytes(),
          512 * Math.max(4, home.length) * (db.recordBytes + 48) + 131072,
        );
        if (end) return run.end(end);
        for (const key of run.inbox(true).keys()) {
          const [positions, anchor] = key.split('/');
          if (!positions || !anchor) continue;
          const items = positions.split(',').map(Number);
          if (items.length !== home.length || !items.every(valid)) continue;
          const target = db.find(items, Number(anchor));
          if (target < 0) continue;
          const joined = run.meet(true, key, () => path(target));
          if (joined) return joined;
        }
      }
      const dual = useMatch ? prices.family(boxes) : undefined;
      for (const step of w.steps(cur, true, occupied, walk)) {
        const p = step.action.from,
          b = boxes[step.index]!;
        if (!valid(p)) continue;
        const prov = cfg['rev-supply-inherit'] && u > 1 && !prices.taken[b] ? u - 1 : 0;
        let base: number | undefined;
        if (dual) {
          const total = dual.replace(step.index, p);
          base = Number.isFinite(total)
            ? h + (total - dual.total) * 8 - jitter[b]! + jitter[p]!
            : 32768 * boxes.length;
        } else if (!free && !useMatch) base = h - cost[b]! + cost[p]!;
        add(step.state, id, [step.action], prov, base);
      }
      if (sp && place) for (const entry of sp.placements(cur)) add(entry.state, id, entry.actions);
    }
    return run.end('exhausted');
  } finally {
    offer();
    t.trace?.inverse(db, best, bestH, s);
    if (plainBest >= 0)
      t.diagnose?.(
        `best h=${plainH} nodes=${db.count}\n` + diagram(w, db.state(plainBest), 'reverse').trimEnd(),
      );
    if (sp) Object.assign(s.extra, sp.metrics);
    contacts?.close();
    s.bytes = bytes();
  }
}
