import type { State } from '../push-step.ts';
import type { Shift } from './world.ts';
import { canonicalKey, Run } from './run.ts';
import { compare } from './ordering.ts';
import { Frontier, Groups, type Ticket, type Score } from './frontier.ts';
import { replaced } from './routes.ts';
import {
  Novelty,
  ranked,
  weigh,
  type Analysis,
  type Flavor,
  type SearchNode,
  type Evaluation,
  type Choice,
} from './features.ts';

/** No domain predicates live in the scheduler. A policy scores complete
 * states and enumerates operations. It may postpone expensive checks until
 * a move actually wins a turn. */
export interface Policy {
  flavor: Flavor;
  evaluate(state: State, via?: Choice): Evaluation;
  analyze(node: SearchNode): Analysis;
  reject?(state: State, via: Choice): boolean;
  duplicate?(state: State, via: Choice): boolean;
  feasible?(state: State): boolean;
  onNode?: (node: SearchNode) => void;
  onOpen?: (node: SearchNode, moves: Choice[], votes: Int32Array) => void;
  lazy?: (node: SearchNode) => Score;
}

export class SearchTree {
  run: Run;
  policy: Policy;
  readonly nodes: SearchNode[] = [];
  readonly seen = new Map<string, SearchNode>();
  frontier: Frontier;
  groups = new Groups();
  novel = new Novelty();
  best?: SearchNode;
  lastImprovement = performance.now();
  edgeCount = 0;
  moveCount = 0;
  reused = 0;
  lastAdded?: SearchNode;
  constructor(run: Run, policy: Policy, seed?: bigint) {
    this.run = run;
    this.policy = policy;
    this.frontier = new Frontier(run.cfg, seed);
  }
  bytes() {
    return (
      this.nodes.length * (896 + 16 * this.run.w.goals.length) +
      this.edgeCount * 12 +
      this.moveCount * 408 +
      this.frontier.count * 176 +
      this.novel.count * 256
    );
  }
  private interrupted?: SearchNode;
  path(id: number, final = false) {
    const blocks: Shift[][] = [];
    const votes = final ? ([] as number[]) : undefined;
    for (let p = id; p >= 0; p = this.nodes[p]!.parent) {
      if (blocks.length > this.nodes.length) throw Error('Cycle in transport ancestry');
      const via = this.nodes[p]!.via;
      if (via) {
        blocks.push(via.via);
        votes?.push(via.advisors);
      }
    }
    if (votes) this.run.pathVotes(votes);
    if (!this.policy.flavor.pull) blocks.reverse();
    return blocks.flat();
  }
  private cycle(id: number, parent: number) {
    for (let p = parent; p >= 0; p = this.nodes[p]!.parent) if (p === id) return true;
    return false;
  }
  private project(value: Evaluation, parent?: SearchNode) {
    const history = parent && compare(value.own.rank, parent.history.rank) >= 0 ? parent.history : value.own;
    return { history, cell: this.frontier.project(history, this.policy.flavor.pull) };
  }
  private better(node: SearchNode, other: SearchNode) {
    return compare(node.bestRank ?? node.history.rank, other.bestRank ?? other.history.rank) < 0;
  }
  note(node: SearchNode) {
    if (node.dead || (this.best && !this.best.dead && !this.better(node, this.best))) return;
    if (
      this.policy.flavor.pull &&
      this.run.cfg['pull-best-feasible'] &&
      this.policy.feasible &&
      !this.policy.feasible(node.state)
    )
      return;
    this.best = node;
    this.lastImprovement = performance.now();
  }
  private record(parent: SearchNode, child: SearchNode) {
    if (child.dead) return;
    child.parents.push(parent.id);
    parent.live++;
    this.edgeCount++;
  }
  // This only retires exhausted tickets locally. No deadlock certificate
  // can be exported on the strength of advisor choices or graph ancestry.
  private retire(first: SearchNode) {
    const q = [first];
    while (q.length) {
      const n = q.pop()!;
      if (n.dead || !n.open || n.left || n.live) continue;
      n.dead = true;
      n.version++;
      this.run.count('dead_ends');
      for (const p of n.parents) {
        const parent = this.nodes[p]!;
        if (!--parent.live) q.push(parent);
      }
    }
  }
  add(state: State, parent?: SearchNode, via?: Choice) {
    this.lastAdded = undefined;
    const key = canonicalKey(state.boxes, state.player),
      old = this.seen.get(key);
    const weight = (parent?.weight ?? 0) + (via?.weight ?? 0);
    const depth = (parent?.depth ?? 0) + (via?.via.length ?? 0);
    const from = parent?.id ?? -1;
    const cfg = this.run.cfg;
    if (old) {
      this.run.count('duplicates');
      this.lastAdded = old;
      if (old.dead || !parent || !via) return;
      const reuse = cfg['retarget-reuse'] && old.id < this.reused;
      const sched = this.policy.flavor.hf && cfg['hf-fest-sched'];
      const improves = reuse && sched && compare(parent.history.rank, old.history.rank) < 0;
      const worse =
        reuse &&
        sched &&
        compare(parent.history.rank, old.history.rank) > 0 &&
        compare(old.history.rank, old.own.rank) < 0;
      if (
        reuse
          ? !improves && (depth >= old.depth || worse)
          : weight > old.weight || (weight === old.weight && depth >= old.depth)
      )
        return;
      if ((cfg['reparent-guard'] || reuse || weight < old.weight) && this.cycle(old.id, from)) return;
      const lower = weight < old.weight;
      old.parent = from;
      old.via = via;
      old.depth = depth;
      const { cell, history } = this.project(old, parent);
      const changed = cell !== old.cell;
      old.history = history;
      if (!lower && !changed && !reuse) return;
      old.cell = cell;
      old.version++;
      if (reuse) {
        if (!old.open) this.lazy(old, -1, weight);
        else this.enqueue(old, true);
        return;
      }
      old.weight = weight;
      if (lower && old.open) {
        for (const m of old.open) m.skip = false;
        old.next = 0;
        old.left = old.total - old.offset;
      }
      return old;
    }
    if (via && this.policy.duplicate?.(state, via)) return;
    const id = this.nodes.length;
    const value = this.policy.evaluate(state, via);
    const entry: SearchNode = {
      id,
      state,
      parent: from,
      via,
      depth,
      weight,
      version: 0,
      dead: false,
      ...value,
      ...this.project(value, parent),
      offset: 0,
      next: 0,
      left: 0,
      total: 0,
      live: 0,
      parents: [],
    };
    this.nodes.push(entry);
    this.groups.add(id);
    this.seen.set(key, entry);
    this.run.stats.stored++;
    this.lastAdded = entry;
    this.policy.onNode?.(entry);
    return entry;
  }
  private classify(node: SearchNode, m: Choice) {
    const cfg = this.run.cfg;
    if (!cfg['rev-groups'] && !this.reused) return;
    const old = this.nodes[node.parent];
    const prior = node.via;
    const group = this.groups;
    if (
      cfg['rev-groups'] &&
      old?.cell === node.cell &&
      prior &&
      m.from === prior.to &&
      m.to === prior.from &&
      m.anchor === old.state.player
    ) {
      group.join(old.id, node.id);
      m.bad = true;
    }
    const key = canonicalKey(replaced(node.state.boxes, m.index, m.to), m.anchor);
    const visited = this.seen.get(key);
    m.stored = !!visited;
    if (visited && visited.id < this.reused && cfg['retarget-reuse']) {
      const improves =
        this.policy.flavor.hf && cfg['hf-fest-sched'] && compare(node.history.rank, visited.history.rank) < 0;
      if (visited.dead || (!improves && node.depth + m.via.length >= visited.depth)) {
        m.skip = true;
        if (!visited.dead && visited.parent !== node.id) this.record(node, visited);
      }
    }
    if (!cfg['rev-groups']) return;
    if (visited) {
      if (visited.dead) {
        m.bad = true;
        return;
      }
      if (visited.cell !== node.cell || node.weight < visited.weight) return;
      if (old === visited || group.root(visited.id) === group.root(node.id)) {
        m.bad = true;
        return;
      }
      let ancestor = old;
      for (let step = 0; step < 8 && ancestor?.cell === node.cell; step++) {
        if (ancestor === visited) {
          group.join(ancestor.id, node.id);
          m.bad = true;
          return;
        }
        ancestor = this.nodes[ancestor.parent];
      }
    } else if (group.size(node.id) >= 2) {
      const exit = group.root(node.id) + ':' + key;
      if (group.exits.has(exit)) m.repeated = true;
      else m.exit = exit;
    }
  }
  open(node: SearchNode) {
    const { cfg, w, limit, stats } = this.run,
      flavor = this.policy.flavor;
    const a = this.policy.analyze(node);
    if (!node.offset) {
      const win = cfg['move-window'];
      if (win > 0 && a.moves.length > win) node.marks = new Uint8Array(a.moves.length);
      for (const m of a.moves) this.classify(node, m);
    } else if (this.reused)
      for (const m of a.moves) {
        const visited = this.seen.get(canonicalKey(replaced(node.state.boxes, m.index, m.to), m.anchor));
        m.stored = !!visited;
        if (visited && visited.id < this.reused) {
          const improves =
            flavor.hf && cfg['hf-fest-sched'] && compare(node.history.rank, visited.history.rank) < 0;
          m.skip = visited.dead || (!improves && node.depth + m.via.length >= visited.depth);
        }
      }
    const window = this.run.trial.horizon?.() ?? limit;
    const free = flavor.hf && cfg['hf-unweighted'] && stats.work < Math.trunc((window * 3) / 4);
    const votes = weigh(node, a, flavor, cfg, this.novel, this.groups.exits, free);
    if (a.prepare) this.run.count('packing_prep_queries');
    if (a.prepared) {
      this.run.count('packing_prep_picks');
      if (a.prepared === 'clear') this.run.count('packing_prep_clears');
    }
    for (const [j, k] of votes.entries()) if (k >= 0) this.run.count('advisor_' + j);
    const win = cfg['move-window'];
    const need = cfg['lazy-child'] && win > 0 && !this.policy.onOpen ? node.offset + win : a.moves.length;
    const moves = ranked(w, a.moves, cfg, flavor, need);
    this.policy.onOpen?.(node, moves, votes);
    this.moveCount -= node.open?.length ?? 0;
    node.open = win > 0 ? moves.slice(node.offset, node.offset + win) : moves;
    node.next = 0;
    node.total = moves.length;
    node.left = 0;
    for (let i = node.offset; i < moves.length; i++) if (!moves[i]!.skip) node.left++;
    this.moveCount += node.open.length;
    // A cutoff while replenishing the parent window leaves the last
    // successor unconfirmed. It must not trigger a chain of retirements.
    if (!a.interrupted && node !== this.interrupted) this.retire(node);
  }
  private lazy(node: SearchNode, op: number, weight = node.weight) {
    const score = this.policy.lazy?.(node) ?? node.actual;
    this.frontier.push(node, op, weight - node.weight, score);
  }
  private enqueue(node: SearchNode, defer = false) {
    while (node.open && node.left && !node.dead) {
      const moves = node.open;
      while (node.next < moves.length && moves[node.next]!.skip) node.next++;
      if (node.next < moves.length) {
        const m = moves[node.next]!;
        this.frontier.push(node, node.next, m.weight, m);
        return;
      }
      if (defer) {
        if (this.run.cfg['resume-window-fix']) this.lazy(node, -2);
        return true;
      }
      this.resume(node);
    }
  }
  private resume(node: SearchNode) {
    if (node.dead || !node.open || !node.left) return;
    node.offset += node.open.length;
    this.run.count('reopens');
    this.open(node);
  }
  root(state: State) {
    const n = this.add(state);
    if (!n) return;
    this.open(n);
    this.enqueue(n, true);
    if (!this.best) this.best = n;
    return n;
  }
  select() {
    const accept = (e: Ticket, cell: number) => {
      const n = this.nodes[e.id]!;
      if (n.dead || n.cell !== cell || n.version !== e.version) return false;
      if (e.move < 0) {
        if (e.move === -2) this.resume(n);
        else if (!n.open) this.open(n);
        this.enqueue(n);
        return false;
      }
      return !!n.open && !n.open[e.move]!.skip;
    };
    const entry = this.frontier.select(this.best?.cell ?? -1, this.policy.flavor.types, accept);
    if (!entry) return;
    const node = this.nodes[entry.id]!;
    return { node, move: node.open![entry.move]!, weight: entry.rank[0]! };
  }
  apply(node: SearchNode, move: Choice) {
    move.skip = true;
    node.left--;
    this.lastAdded = undefined;
    const state = { boxes: replaced(node.state.boxes, move.index, move.to), player: move.anchor };
    let added: SearchNode | undefined;
    if (!this.policy.reject?.(state, move)) added = this.add(state, node, move);
    const other = this.lastAdded as SearchNode | undefined;
    if (other) this.record(node, other);
    if (!added && other && this.run.cfg['fx-dupskip']) {
      this.run.stats.nodes--;
      this.run.stats.work--;
      this.frontier.retry();
    }
    this.retire(node);
    this.interrupted = this.enqueue(node, !!this.run.stop()) ? added : undefined;
    if (added) this.note(added);
    return added;
  }
  schedule(node: SearchNode) {
    if (!node.open) this.open(node);
    this.enqueue(node, true);
  }
  /** Re-evaluate the same physical states against a new destination.
   * Invalidate old tickets and reopen on demand. */
  retarget(policy: Policy, run = this.run) {
    if (run.w !== this.run.w || policy.flavor.pull !== this.policy.flavor.pull)
      throw Error('Cannot retarget a tree to different transport rules');
    this.run = run;
    this.policy = policy;
    this.reused = this.nodes.length;
    this.frontier = new Frontier(this.run.cfg);
    this.novel = new Novelty();
    this.groups = new Groups();
    this.edgeCount = this.moveCount = 0;
    this.best = undefined;
    for (const node of this.nodes) {
      Object.assign(node, policy.evaluate(node.state));
      node.dead = false;
      node.weight = 0;
      node.open = undefined;
      node.marks = undefined;
      node.offset = node.total = node.next = node.left = node.live = 0;
      node.parents = [];
      node.version++;
      this.groups.add(node.id);
    }
    const ready = new Set<number>();
    for (const node of this.nodes) {
      const stack: SearchNode[] = [];
      for (let cur: SearchNode | undefined = node; cur && !ready.has(cur.id); cur = this.nodes[cur.parent]) {
        ready.add(cur.id);
        stack.push(cur);
      }
      while (stack.length) {
        const n = stack.pop()!;
        Object.assign(n, this.project(n, this.nodes[n.parent]));
      }
    }
    for (const n of this.nodes) {
      if (n.parent >= 0) this.record(this.nodes[n.parent]!, n);
      this.lazy(n, -1);
      this.note(n);
    }
  }
}
