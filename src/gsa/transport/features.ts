import type { State } from '../push-step.ts';
import type { Resolved } from './options.ts';
import { compare } from './ordering.ts';
import { bounded, priority, seededRank, type Score, type History, type Queued } from './frontier.ts';
import type { RouteEnd } from './routes.ts';
import { RowReach, type Region } from './row-reach.ts';
import type { World } from './world.ts';

export interface Choice extends RouteEnd, Score {
  index: number;
  phase: number;
  explorer: boolean;
  facts: string[];
  displaces: boolean;
  stored?: boolean;
  bad?: boolean;
  repeated?: boolean;
  credited?: boolean;
  exit?: string;
  skip?: boolean;
  weight: number;
  tier: number;
  advisors: number;
}
export interface Evaluation {
  actual: Score;
  own: History;
  bestRank?: number[];
}
export interface SearchNode extends Queued, Evaluation {
  state: State;
  parent: number;
  via?: Choice;
  depth: number;
  history: History;
  offset: number;
  open?: Choice[];
  marks?: Uint8Array;
  next: number;
  left: number;
  total: number;
  live: number;
  parents: number[];
}
export interface Analysis {
  /** A partial enumeration cannot certify that the node has no choices. */
  interrupted?: boolean;
  parent: Score;
  phase: number;
  moves: Choice[];
  hottest?: number;
  outside?: number;
  distance?: (from: number, to: number) => number;
  inside?: (p: number) => boolean;
  prepare?: (choose: (k: number) => void) => boolean | void;
  prepared?: 'place' | 'clear';
}
export interface Flavor {
  pull: boolean;
  pf: boolean;
  hf: boolean;
  novelty: number;
  types: number;
}
export const hfKey = (s: Score) => [Number(s.hot >= 1048576), s.conn, -s.packed, s.room, s.hot];

export function access(
  w: World,
  state: State,
  index: number,
  to: number,
  dist: Int32Array,
  before: Region,
  after: Region,
  occ: Uint8Array,
  pull: boolean,
  record: boolean,
  unpacked: boolean,
  pinned: boolean,
) {
  const from = state.boxes[index]!;
  if (after instanceof RowReach) return after.access(before, dist, from, to, pull, record, unpacked, pinned);
  const facts: string[] = [];
  const vacated = record && (pinned || (w.goal[from] && !w.goal[to]));
  let explorer = false,
    mobility = 0;
  for (let i = 0; i < state.boxes.length; i++) {
    const b = i === index ? to : state.boxes[i]!;
    for (let d = 0; d < w.degree; d++) {
      const q = w.next(b, d),
        stance = pull ? q : w.back(b, d);
      if (!after.has(stance)) continue;
      mobility++;
      const fresh = i !== index && !before.has(stance);
      if (!vacated && (!fresh || (explorer && !record))) continue;
      const target = pull ? w.next(q, d) : q;
      if (target < 0 || (target !== b && occ[target]) || dist[q]! < 0) continue;
      const k = b * w.degree + d;
      if (fresh) {
        explorer = true;
        if (record) {
          facts.push('a' + k, 't' + k + '/' + to);
          if (vacated || unpacked) facts.push('s' + k + '/' + from);
        }
      }
      if (vacated && (!before.has(stance) || b === to)) facts.push('v' + from + '/' + k);
    }
  }
  if (record && after.anchor >= 0 && !before.has(after.anchor)) facts.push('r' + after.anchor + '/' + to);
  return { mobility, explorer, facts };
}

/** Advisor votes only reduce the cost of an operation. A move rejected
 * by all advisors remains in the frontier. */
export function advise(a: Analysis, f: Flavor, cfg: Resolved) {
  const { parent, moves, hottest, outside, distance, inside } = a;
  const votes = new Int32Array(8).fill(-1);
  const rank = (s: Score) => priority(s, cfg['fx-festorder']);
  const better = (m: Choice, n: Choice) => compare(rank(m), rank(n)) || m.via.length - n.via.length;
  function choose(j: number, i: number) {
    const move = moves[i]!,
      old = votes[j]!;
    if (!move.bad && (old < 0 || better(move, moves[old]!) < 0)) votes[j] = i;
  }
  if (f.pf || (f.hf && cfg['hf-one-advisor'])) {
    const prefer = f.pf ? rank : hfKey;
    let best = prefer(parent);
    for (const [i, m] of moves.entries()) {
      if (m.bad || (f.pf && cfg['pf-fest-adv'] && m.stored)) continue;
      const key = prefer(m),
        c = compare(key, best);
      const prev = moves[votes[0]!]!;
      if (
        c < 0 ||
        (!c &&
          f.pf &&
          cfg['pf-fest-adv'] &&
          prev &&
          (m.from < prev.from || (m.from === prev.from && m.to < prev.to)))
      ) {
        best = key;
        votes[0] = i;
      }
    }
    return votes;
  }
  let nearHot = Infinity,
    nearBasin = Infinity;
  for (const [i, m] of moves.entries()) {
    if (m.packed > parent.packed || m.phase > a.phase) choose(0, i);
    if (m.conn < parent.conn) choose(1, i);
    if (m.room < parent.room) choose(2, i);
    if (m.hot < parent.hot) choose(3, i);
    if (m.explorer) choose(4, i);
    if (m.conn > parent.conn) continue;
    if (distance && hottest !== undefined && m.from !== hottest) {
      const d = distance(hottest, m.from);
      if (distance(hottest, m.to) > d) {
        if (d < nearHot) {
          nearHot = d;
          votes[5] = -1;
        }
        if (d === nearHot) choose(5, i);
      }
    }
    if (inside && distance && outside !== undefined && inside(m.to) && !inside(m.from)) {
      const d = distance(outside, m.from);
      if (d < nearBasin) {
        nearBasin = d;
        votes[6] = -1;
      }
      if (d === nearBasin) choose(6, i);
    }
    if (m.displaces) choose(7, i);
  }
  if (votes[0]! < 0 && a.prepare) {
    const clear = a.prepare((k) => choose(0, k));
    if (votes[0]! >= 0) a.prepared = clear ? 'clear' : 'place';
  }
  return votes;
}

/** First occurrences are scoped by projected cell. The credit limit is
 * per expansion, not per cell. */
export class Novelty {
  readonly sites = new Map<number, Set<string>>();
  count = 0;
  apply(node: SearchNode, a: Analysis, budget: number, cfg: Resolved) {
    let seen = this.sites.get(node.cell);
    if (!seen) this.sites.set(node.cell, (seen = new Set()));
    let n = 0;
    for (const m of a.moves) {
      const one = 'p' + m.to;
      const pairs: string[] = [];
      if (cfg.novelty2)
        for (const [i, b] of node.state.boxes.entries())
          if (i !== m.index) pairs.push(Math.min(b, m.to) + '/' + Math.max(b, m.to));
      // The original window policy records every destination, including
      // those beyond the credit cap. Access facts only participate in
      // the newer policy where credits can be restored on reopening.
      const single = !seen.has(one),
        access = cfg['stable-windows'] && cfg['access-novelty'] && m.facts.some((x) => !seen.has(x));
      const fresh = single || access || pairs.some((x) => !seen.has(x));
      const credit = fresh && n < budget && (!cfg['stable-windows'] || !m.bad);
      if (credit || !cfg['stable-windows']) {
        seen.add(one);
        for (const x of pairs) seen.add(x);
      }
      if (!credit) continue;
      m.weight = 0;
      m.credited = true;
      n++;
      if (!cfg['stable-windows']) continue;
      if (cfg['access-novelty']) for (const x of m.facts) seen.add(x);
      const keep = m.conn <= a.parent.conn;
      if (m.repeated) m.tier = 2;
      else if (!m.tier || (access && keep)) m.tier = 0;
      else if ((single && keep) || m.tier === 1) m.tier = 1;
      else m.tier = 2;
    }
    this.count += n;
    return n;
  }
}

export function weigh(
  node: SearchNode,
  a: Analysis,
  f: Flavor,
  cfg: Resolved,
  novel: Novelty,
  exits: Set<string>,
  free: boolean,
) {
  const { parent, moves } = a;
  const votes = advise(a, f, cfg);
  const budget = f.novelty;
  for (const m of moves) {
    m.weight = 1;
    m.tier = budget > 0 ? 3 : 0;
    m.advisors = 0;
  }
  let distinct = false;
  for (const [j, k] of votes.entries())
    if (k >= 0) {
      const m = moves[k]!;
      m.weight = 0;
      m.advisors |= 1 << j;
      if (budget > 0) m.tier = j < 3 || j === 7 ? 0 : 1;
      if (m.exit) {
        exits.add(m.exit);
        distinct = true;
      }
    }
  if (!distinct && cfg['rev-groups'] && !(f.pf && cfg['pf-fest-adv'])) {
    let best: Choice | undefined,
      rank: number[] = [];
    for (const m of moves) {
      if (!m.exit || m.bad) continue;
      if (
        m.packed <= parent.packed &&
        m.conn >= parent.conn &&
        m.room >= parent.room &&
        m.hot >= parent.hot &&
        !m.explorer &&
        !(m.displaces && m.conn <= parent.conn)
      )
        continue;
      const key = [...priority(m, cfg['fx-festorder']), m.via.length];
      if (!best || compare(key, rank) < 0) {
        best = m;
        rank = key;
      }
    }
    if (best) {
      if (node.marks) node.marks[moves.indexOf(best)] = 2;
      best.weight = 0;
      exits.add(best.exit!);
      if (budget > 0)
        best.tier = best.packed > parent.packed || best.conn < parent.conn || best.room < parent.room ? 0 : 1;
    }
  }
  if (node.offset && node.marks) {
    for (const [i, m] of moves.entries()) {
      const flag = node.marks[i] ?? 0;
      if (flag & 1) m.bad = true;
      if (flag & 2) {
        m.weight = 0;
        if (budget > 0)
          m.tier = m.packed > parent.packed || m.conn < parent.conn || m.room < parent.room ? 0 : 1;
      }
      if (flag >> 2 > 0 && cfg['stable-windows']) {
        m.weight = 0;
        m.tier = cfg['access-novelty'] ? (flag >> 2) - 1 : 2;
      }
    }
  }
  if (budget > 0 && !node.offset) novel.apply(node, a, budget, cfg);
  if (!node.offset && node.marks)
    for (const [i, m] of moves.entries()) {
      node.marks[i] = node.marks[i]! | Number(!!m.bad) | (m.credited ? (m.tier + 1) << 2 : 0);
    }
  if (free) for (const m of moves) m.weight = 0;
  return votes;
}

/** Keep exactly the ordered prefix used by the next window. The remainder
 * still participates in counts, and is regenerated when the window slides. */
export function rankPrefix(keys: number[][], need: number) {
  const order = keys.map((_, i) => i);
  const compareAt = (a: number, b: number) => compare(keys[a]!, keys[b]!) || a - b;
  if (need <= 0 || need * 4 > order.length) return order.sort(compareAt);
  const greater = (i: number, j: number) => compareAt(order[i]!, order[j]!) > 0;
  function down(i: number) {
    for (let j = i * 2 + 1; j < need; j = i * 2 + 1) {
      if (j + 1 < need && greater(j + 1, j)) j++;
      if (!greater(j, i)) break;
      [order[i], order[j]] = [order[j]!, order[i]!];
      i = j;
    }
  }
  for (let i = (need >> 1) - 1; i >= 0; i--) down(i);
  for (let j = need; j < order.length; j++)
    if (greater(0, j)) {
      [order[j], order[0]] = [order[0]!, order[j]!];
      down(0);
    }
  return order.slice(0, need).sort(compareAt).concat(order.slice(need));
}
export function ranked(w: World, moves: Choice[], cfg: Resolved, f: Flavor, need = moves.length) {
  const keys = moves.map((m, i) => {
    const key = (w.labels[m.to]! * w.degree + m.dir + (m.index << 16)) | 0;
    return [
      Number(!!m.bad),
      m.weight,
      cfg['access-novelty'] ? m.tier : 0,
      ...priority(m, cfg['fx-festorder']),
      ...seededRank(cfg.seed, key),
      ...(f.pf ? [m.from, m.to] : [m.via.length]),
      i,
    ];
  });
  return rankPrefix(keys, need).map((i) => {
    const m = moves[i]!;
    Object.assign(m, bounded(m, cfg));
    m.facts = [];
    return m;
  });
}
