import { Strata } from './strata.ts';
import type { SearchTree } from './tree.ts';
import type { SearchNode } from './features.ts';
import type { TransportPolicy } from './policy.ts';
import type { Run } from './run.ts';
import { immobilized } from './residual.ts';
import type { RelaySource } from './relay-store.ts';
import { BestDump, type Writer } from './refute.ts';
import type { RouteStore } from './route-store.ts';
import { Walk, type Shift } from './world.ts';
import type { State } from '../push-step.ts';

interface Tip {
  id: number;
  on: number;
  h: number;
  path: () => Shift[];
  state: State;
}

/** Record the best expanded state for each occupied goal set. More expensive
 * freeze checks are deferred until a posting milestone. */
class ForwardPosts {
  private readonly run: Run;
  private readonly bank: RelaySource;
  private readonly prefix: Shift[];
  private next: number;
  private best?: Tip;
  private readonly candidates = new Map<string, Tip>();
  private readonly posted = new Set<string>();
  constructor(run: Run, bank: RelaySource, prefix: Shift[]) {
    this.run = run;
    this.bank = bank;
    this.prefix = prefix;
    this.next = run.cfg['revive-root'] ? run.cfg['revive-root-first'] : 100000;
  }
  private discard() {
    const min = this.best!.on - 2;
    for (const [k, t] of this.candidates) if (t.on < min) this.candidates.delete(k);
  }
  note(id: number, state: State, h: number, path: () => Shift[]) {
    if (this.bank.full()) return;
    const { w, stats, cfg } = this.run;
    const at = state.boxes.filter((b) => w.goal[b]);
    const tip = { id, state, on: at.length, h, path };
    if (!this.best || tip.on > this.best.on || (tip.on === this.best.on && h < this.best.h)) this.best = tip;
    if (cfg['relay-fzset'] && tip.on && tip.on + 2 >= this.best.on) {
      const key = at.join(','),
        old = this.candidates.get(key);
      if (!old || old.h > h) {
        if (!old && this.candidates.size >= 4096) this.discard();
        if (old || this.candidates.size < 4096) this.candidates.set(key, tip);
      }
    }
    if (stats.nodes >= this.next) {
      this.next *= 2;
      return this.flush(true);
    }
  }
  flush(diverse = false) {
    const best = this.best;
    if (!best || this.bank.full()) return;
    const { w, cfg, stats } = this.run;
    const inspected: number[] = [];
    const fixed = (t: Tip) =>
      immobilized(w, t.state, cfg)
        .fixed.filter((p) => w.goal[p])
        .join(',');
    const submit = (t: Tip, tag: string) => {
      const portion = t.path();
      if (!portion.length) return;
      inspected.push(t.id);
      const actions = this.prefix.concat(portion);
      // The original full state is reconstructed by the port. A reduced
      // board may be missing deliveries already completed by the prefix.
      const prefixEnd = w.follow(w.start, portion);
      if (!prefixEnd) return;
      const state = this.prefix.length
        ? this.run.trial.original?.follow(this.run.trial.original.start, actions)
        : prefixEnd;
      if (this.run.trial.diagnostics?.relay)
        this.run.trial.diagnose?.(
          `relay: flush lane ${stats.engine} exp ${stats.work} best ${t.id} on ${t.on} h ${t.h} ${tag}`,
        );
      if (
        state &&
        this.bank.submit({ source: stats.engine + tag, actions, on: t.on, state, expanded: stats.work })
      )
        this.run.count('relay_posts');
    };
    submit(best, '');
    if (!diverse || !cfg['relay-fzset'] || !this.candidates.size) return inspected;
    this.posted.add(fixed(best));
    this.discard();
    const choices = [...this.candidates.values()]
      .filter((t) => t.id !== best.id)
      .sort((a, b) => b.on - a.on || a.h - b.h || a.id - b.id);
    let n = 0;
    for (const c of choices) {
      if (n >= cfg['relay-fz-k'] || this.bank.full()) break;
      const key = fixed(c);
      if (this.posted.has(key)) continue;
      this.posted.add(key);
      n++;
      submit(c, '-fz');
    }
    return inspected;
  }

  // Reconstructing a post in the event search consumes marks from the
  // current walk. Reproduce the resulting stance order for one expansion
  // only. No excluded stance is a deadlock or a persistent restriction.
  replayFootprint(data: RouteStore, ids: number[]) {
    if (!ids.length) return;
    const { w } = this.run;
    const seen = new Uint8Array(w.size),
      walk = new Walk(w);
    const mark = (p: number, occ: Uint8Array, until?: number) => {
      walk.visit(p, occ, until);
      for (let i = 0; i < walk.count; i++) seen[walk.queue[i]!] = 1;
    };
    for (const id of ids) {
      for (let at = data.parent(id); at >= 0; at = data.parent(at)) {
        const s = data.state(at);
        mark(s.player, w.mask(s.boxes));
      }
      let operator = w.start.player;
      const occ = w.mask(w.start.boxes);
      for (const { from, dir } of data.transfers(id)) {
        mark(operator, occ, w.back(from, dir));
        occ[from] = 0;
        occ[w.next(from, dir)] = 1;
        operator = from;
      }
    }
    return seen;
  }
}

class BackPosts {
  private readonly layers: Strata[];
  private readonly store: RelaySource;
  private readonly tree: SearchTree;
  private readonly policy: TransportPolicy;
  private depth: number[] = [];
  private champions: number[] = [];
  private attempted = new Set<number>();
  private at = 20000;
  private closed = false;
  constructor(tree: SearchTree, policy: TransportPolicy, bank: RelaySource) {
    this.tree = tree;
    this.policy = policy;
    this.store = bank;
    this.layers = policy.flavor.pf ? [new Strata(false), new Strata(true)] : [];
  }
  scan(done = false) {
    const { tree, depth, attempted, champions, layers } = this;
    const { stats, w } = tree.run;
    if (this.closed || this.store.backFull() || (!done && stats.nodes < this.at)) return;
    const debug = tree.run.trial.diagnostics?.relay ? tree.run.trial.diagnose : undefined;
    debug?.(`relay-back: step exp ${stats.nodes} nodes ${tree.nodes.length} done ${done}`);
    if (done) this.closed = true;
    while (this.at <= stats.nodes) this.at *= 2;
    for (let i = depth.length; i < tree.nodes.length; i++) {
      const node = tree.nodes[i]!;
      const d = node.parent >= 0 && node.parent < i ? Math.min(65535, depth[node.parent]! + 1) : 0;
      depth.push(d);
      for (const layer of layers) layer.offer(tree, node, this.policy);
      if (!layers.length && d && !node.dead) {
        if (champions.length < 64) champions.push(i);
        else {
          const least = champions.reduce((a, b) => (depth[b]! < depth[a]! ? b : a));
          if (depth[least]! < d) champions[champions.indexOf(least)] = i;
        }
      }
    }
    const picks = new Set(champions);
    if (tree.best) picks.add(tree.best.id);
    for (const layer of layers) for (const { node } of layer.entries) picks.add(node.id);
    for (const id of [...picks].sort((a, b) => depth[b]! - depth[a]! || b - a)) {
      if (attempted.has(id) || !depth[id]) continue;
      const node = tree.nodes[id]!;
      if (node.dead) continue;
      attempted.add(id);
      const on = node.state.boxes.reduce((count, p) => count + w.goal[p]!, 0);
      const actions = tree.path(id);
      const submitted = this.store.submit({
        source: stats.engine,
        on,
        state: node.state,
        actions,
        depth: depth[id],
        expanded: stats.work,
      });
      debug?.(`relay-back: post id ${id} depth ${depth[id]} on ${on} ok ${submitted} of ${picks.size}`);
      if (submitted) {
        tree.run.count('relay_back_posts');
        return;
      }
    }
  }
}

export class RelayObserver {
  private readonly source?: RelaySource;
  private readonly writer?: Writer;
  private readonly dumps = new Map<string, BestDump>();
  constructor(bank?: RelaySource, write?: Writer) {
    this.source = bank;
    this.writer = write;
  }
  events(run: Run) {
    const { cfg } = run;
    if (this.source && (cfg['revive-root'] || cfg['relay-fa2']))
      return new ForwardPosts(run, this.source, run.trial.prefix ?? []);
  }
  attach(tree: SearchTree, policy: TransportPolicy) {
    const { run } = tree,
      {
        cfg,
        stats: { engine },
      } = run;
    if (policy.options.target) return;
    if (policy.flavor.pull) {
      if (!this.source || !cfg['relay-back'] || cfg['revive-root'] || cfg['relay-child']) return;
      const hub = engine === 'hub-pull';
      if (!hub && !(engine === 'pull' && cfg['relay-back-pull'])) return;
      const back = new BackPosts(tree, policy, this.source);
      return {
        note: () => back.scan(),
        end: () => {
          if (hub) back.scan(true);
        },
      };
    }
    if (engine !== 'macro' && engine !== 'novelty') return;
    const front = this.source ? new ForwardPosts(run, this.source, run.trial.prefix ?? []) : undefined;
    if (cfg['best-dump'] && this.writer && !this.dumps.has(engine))
      this.dumps.set(engine, new BestDump(this.writer));
    const dump = this.dumps.get(engine);
    if (!front && !dump) return;
    return {
      note: (node: SearchNode, h: number) => {
        dump?.note(tree, node, h);
        front?.note(node.id, node.state, h, () => tree.path(node.id));
      },
      end: () => {
        if (cfg['revive-root'] && run.ending !== 'solved') front?.flush();
      },
    };
  }
}
