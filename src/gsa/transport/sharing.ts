import {
  batchSize,
  inboxSize,
  validProof,
  type ProofUpdate,
  type ClosedSet,
  type ProofTable,
} from '../deadlock-proofs.ts';
import { validPenalty, type Penalty } from '../projection-cost.ts';
import type { Witness } from '../search-coordinator.ts';
import type { Engine, Resolved } from './options.ts';
import type { Shift, World } from './world.ts';
import type { EventOrder } from './placement.ts';
import type { RaceLedger } from './hub-pool.ts';
import { readTarget } from './witness.ts';
import { ProofHistory } from './proof-history.ts';
import { MiB } from './memory.ts';

export type PublishedOrder = Pick<EventOrder, 'entries' | 'initial' | 'mode' | 'sites' | 'parks'>;
export type Mark = [string, number];
export type Letters = {
  proofs: ClosedSet[];
  hints: Penalty[];
  mail: Witness<Shift>[];
  marks: Mark[];
  plan?: PublishedOrder;
};
export type News = {
  exchange?: ProofUpdate;
  marks?: Mark[];
  plan?: PublishedOrder;
};
export function noMail(): Letters {
  return { proofs: [], hints: [], mail: [], marks: [] };
}
type Address = {
  engine: Engine;
  scope: string;
  original: boolean;
  incoming: Letters;
  prefix: Shift[];
};
export function sameModel(a: World, b: World) {
  if (a === b) return true;
  const equal = (x: ArrayLike<number>, y: ArrayLike<number>) => {
    if (x.length !== y.length) return false;
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return false;
    return true;
  };
  return (
    equal(a.goals, b.goals) &&
    equal(a.ports, b.ports) &&
    equal(a.opposite, b.opposite) &&
    equal(a.live, b.live)
  );
}

/** Within one worker a replacement target changes the escape test.
 * A proof remembered after verification must not leak into another query. */
export function subject(book: ProofTable | undefined, subject: string): ProofTable | undefined {
  if (!book) return;
  const prefix = subject.length + ':' + subject + '/';
  return {
    ...book,
    known: (rule, key) => book.known(prefix + rule, key),
    publish: (rule, states) => book.publish(prefix + rule, states),
    blocked: (rule, s, key, escape, moves) => book.blocked(prefix + rule, s, key, escape, moves),
    advise: (key, extra) => book.advise(prefix + key, extra),
    penalty: (key) => book.penalty(prefix + key),
  };
}

/** Race marks are advisory. Merge them without echoing incoming messages. */
export class RacePort implements RaceLedger {
  readonly outgoing: Mark[] = [];
  readonly local: RaceLedger;
  constructor(local: RaceLedger) {
    this.local = local;
  }
  get(s: string) {
    return this.local.get(s);
  }
  mark(s: string, n: number) {
    this.local.mark(s, n);
    if (this.outgoing.length < 256) this.outgoing.push([s, n]);
  }
  receive(rows: Mark[]) {
    for (const [s, n] of rows) this.local.mark(s, n);
  }
}
function validFront(w: World, post: Witness<Shift>) {
  if (
    !post ||
    !Array.isArray(post.actions) ||
    post.actions.some((m) => !m || !Number.isSafeInteger(m.dir) || !Number.isSafeInteger(m.from))
  )
    return false;
  const state = w.follow(w.start, post.actions);
  return !!state && w.key(state) === post.key;
}
function hub(n: Engine) {
  return n === 'hub-gen' || n === 'hub-pull' || n === 'hub';
}
function direction(n: Engine) {
  if (n === 'pull' || n === 'reverse' || n === 'dive') return -1;
  if (hub(n)) return 0;
  return 1;
}
const receivesProofs = (engine: Engine) =>
  engine !== 'reverse' && engine !== 'pull' && engine !== 'dive' && engine !== 'factor';

/** The coordinator assigns addresses from the actual models. Workers
 * supply candidate proofs, never a scope or a trusted deadlock verdict. */
export class Sharing {
  readonly history: ProofHistory;
  readonly w: World;
  readonly cfg: Resolved;
  private readonly addresses = new Map<number, Address>();
  private readonly scopes: World[] = [];
  private plan?: PublishedOrder;
  private last?: Witness<Shift>;
  private readonly races = new Map<string, Mark[]>();
  readonly stats = {
    sent: 0,
    proofs: 0,
    accepted: 0,
    rejected: 0,
    hits: 0,
    hints: 0,
    filtered: 0,
    plans: 0,
    marks: 0,
    targets: 0,
    invalid: 0,
    forwarded: 0,
    dropped: 0,
  };
  constructor(w: World, cfg: Resolved) {
    this.w = w;
    this.cfg = cfg;
    this.history = new ProofHistory(Math.min(2 * MiB, Math.floor((cfg.mem * MiB) / 128)));
  }
  enter(id: number, engine: Engine, w: World, prefix: Shift[] = []) {
    let idx = this.scopes.findIndex((x) => sameModel(x, w));
    if (idx === -1) idx = this.scopes.push(w) - 1;
    const incoming = noMail(),
      original = sameModel(this.w, w);
    const a = { engine, scope: String(idx), original, prefix, incoming };
    this.addresses.set(id, a);
    if (receivesProofs(engine))
      Object.assign(
        incoming,
        this.history.recent(a.scope, this.cfg['verdict-salt'], (p) => this.allowed(engine, p, false)),
      );
    if (original && engine === 'fa2') incoming.plan = this.plan;
    if (original && engine === 'toward' && this.last) incoming.mail.push(this.last);
    if (hub(engine)) incoming.marks.push(...(this.races.get(a.scope) ?? []));
    return original;
  }
  leave(id: number) {
    this.addresses.delete(id);
  }
  take(id: number) {
    const a = this.addresses.get(id);
    if (!a) return noMail();
    const { proofs, hints, mail, marks, plan } = a.incoming;
    a.incoming.plan = undefined;
    return {
      proofs: proofs.splice(0, batchSize),
      hints: hints.splice(0, batchSize),
      mail: mail.splice(0),
      marks: marks.splice(0),
      plan,
    };
  }
  hasPlan(id: number) {
    return !!this.addresses.get(id)?.incoming.plan;
  }
  ready(id: number) {
    return !!this.addresses.get(id)?.incoming.mail.length;
  }
  deliver(id: number, news: News, posts: Witness<Shift>[]) {
    const a = this.addresses.get(id);
    if (!a) return;
    const { cfg, stats } = this;
    if (
      news.plan &&
      !this.plan &&
      a.engine === 'macro' &&
      a.original &&
      !a.prefix.length &&
      cfg['plan4-scope'] !== 'macro'
    ) {
      this.plan = news.plan;
      for (const b of this.addresses.values())
        if (b.engine === 'fa2' && b.original) {
          b.incoming.plan = this.plan;
          stats.plans++;
        }
    }
    if (hub(a.engine) && news.marks?.length && cfg['hub-race']) {
      const history = this.races.get(a.scope) ?? [];
      const received = news.marks
        .slice(0, 256)
        .filter(([s, n]) => typeof s === 'string' && s.length <= 4096 && Number.isFinite(n));
      history.push(...received);
      if (history.length > 1024) history.splice(0, history.length - 1024);
      this.races.set(a.scope, history);
      for (const b of this.addresses.values())
        if (b !== a && a.scope === b.scope && hub(b.engine)) {
          b.incoming.marks.push(...received.slice(0, 256 - b.incoming.marks.length));
          stats.marks += received.length;
        }
    }
    if (news.exchange) this.proofs(a, news.exchange);
    if (!a.original) return;
    for (let m of posts.slice(0, 8)) {
      if (!m.reverse && a.prefix.length) m = { ...m, actions: a.prefix.concat(m.actions) };
      if (m.reverse ? !readTarget(this.w, m) : !validFront(this.w, m)) {
        stats.invalid++;
        continue;
      }
      const target = m.reverse && a.engine === (cfg.pull ? 'pull' : 'reverse');
      if (target) this.last = m;
      for (const b of this.addresses.values()) {
        if (a === b || !b.original) continue;
        if (b.engine === 'toward') {
          if (!target) continue;
          // The live target is a single latest-value slot.
          b.incoming.mail[0] = m;
          stats.targets++;
          continue;
        }
        if (cfg['no-meet'] || direction(b.engine) === (m.reverse ? -1 : 1) || (!m.reverse && b.prefix.length))
          continue;
        if (b.incoming.mail.length >= 64) {
          stats.dropped++;
          continue;
        }
        b.incoming.mail.push(m);
        stats.forwarded++;
      }
    }
  }
  private allowed(engine: Engine, p: ClosedSet, send: boolean) {
    const cfg = this.cfg;
    if (!p.rule.startsWith('zone/')) return cfg['cluster-dead'];
    if (!cfg['corral-shared']) return false;
    return engine !== 'fa2' || cfg['fa2-dz'] === 'share' || (!send && cfg['fa2-dz'] === 'read');
  }
  private proofs(a: Address, t: ProofUpdate) {
    const { stats, cfg } = this;
    stats.accepted += t.accepted;
    stats.hits += t.hits;
    stats.rejected += t.rejected;
    if (!t.proofs.length && !t.hints?.length) return;
    const valid = t.proofs
      .slice(0, batchSize)
      .filter((p) => validProof(p) && this.allowed(a.engine, p, true));
    const hints = cfg.penalties ? (t.hints ?? []).slice(0, batchSize).filter(validPenalty) : [];
    stats.filtered += t.proofs.length - valid.length;
    stats.sent += valid.length;
    this.history.remember(a.scope, valid, hints);
    for (const b of this.addresses.values()) {
      if (a === b || (a.scope !== b.scope && cfg['verdict-salt'])) continue;
      if (!receivesProofs(b.engine)) continue;
      const q = b.incoming;
      for (const p of valid)
        if (this.allowed(b.engine, p, false)) {
          if (q.proofs.length >= inboxSize) q.proofs.shift();
          q.proofs.push(p);
          stats.proofs++;
        }
      if (a.scope === b.scope)
        for (const h of hints) {
          if (q.hints.length >= inboxSize) q.hints.shift();
          q.hints.push(h);
          stats.hints++;
        }
    }
  }
}
