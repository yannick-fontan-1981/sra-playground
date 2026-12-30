import { SiteCodes, PerimeterIndex } from './contacts.ts';
import { MiB } from './memory.ts';
import type { SearchNode } from './features.ts';
import type { Proposal } from './policy.ts';
import { endpoint, fess, type FessTrial } from './fess.ts';
import type { World, Endpoint, Shift } from './world.ts';
import type { Resolved } from './options.ts';
import { Run, validated, type Session, type Outcome } from './run.ts';
import { Perimeter, exchange, location } from './perimeter.ts';

/** Mirror the bounded reverse perimeter. Exact parent links stay in
 * Perimeter, so evicting a signature only suppresses a notification. */
class PullIndex {
  private readonly codes: SiteCodes;
  private readonly index: PerimeterIndex;
  private last = -1;
  constructor(w: World, cfg: Resolved) {
    this.codes = new SiteCodes(w);
    this.index = new PerimeterIndex(12 * Math.max(1024, Math.trunc((cfg.mem * MiB) / 256)));
  }
  get bytes() {
    return this.index.bytes;
  }
  private key(n: SearchNode, m?: Proposal) {
    const { boxes, player } = n.state;
    return this.codes.at(boxes, m?.anchor ?? player, m?.index, m?.to);
  }
  has(n: SearchNode, m?: Proposal) {
    const k = this.key(n, m);
    return this.index.owner(k.lo, k.hi) !== undefined;
  }
  add(n: SearchNode, m?: Proposal) {
    if (n.id > this.last) {
      this.last = n.id;
      const k = this.key(n);
      this.index.add(k.lo, k.hi, 1);
    }
    if (m) {
      const k = this.key(n, m);
      this.index.add(k.lo, k.hi, 1);
    }
  }
}

/** A completed reverse search retains its perimeter and drains proposals
 * every five milliseconds while the real forward search runs. A solution
 * found by the forward search itself takes precedence over unread mail. */
class PullMailbox {
  private readonly w: World;
  private readonly back: Perimeter;
  private readonly front: Perimeter;
  private readonly clock: () => number;
  private readonly index: PullIndex;
  private next: number;
  private readonly candidates: string[] = [];
  private readonly queue: { key: string; prefix: Shift[]; candidate: boolean }[] = [];
  winner?: 'perimeter_candidate' | 'perimeter';
  posted = 0;
  dropped = 0;
  confirmed = 0;
  bytes = 0;
  constructor(w: World, back: Perimeter, front: Perimeter, clock: () => number, index: PullIndex) {
    this.w = w;
    this.index = index;
    this.back = back;
    this.front = front;
    this.clock = clock;
    this.next = clock() + 5;
  }
  private offer(key: string, candidate: boolean) {
    if (this.posted >= 2000 || !this.back.has(key)) return;
    const prefix = this.front.route(key, candidate);
    if (!prefix || (candidate && !prefix.length)) return;
    this.posted++;
    // The reference broadcasts into six 64-slot inboxes. In standalone
    // HF only the pull owner consumes one of those inboxes.
    if (this.posted > 64) this.dropped += 5;
    if (this.queue.length >= 64) {
      this.dropped++;
      return;
    }
    this.queue.push({ key, prefix, candidate });
    this.bytes += 96 + key.length * 2 + prefix.length * 16;
  }
  private flushCandidates() {
    for (const key of this.candidates) this.offer(key, true);
    this.candidates.length = 0;
  }
  drain() {
    for (const { key, prefix, candidate } of this.queue) {
      const tail = this.back.route(key);
      if (!tail) continue;
      this.confirmed++;
      const actions = prefix.concat(tail);
      if (validated(this.w, actions)) {
        this.winner = candidate ? 'perimeter_candidate' : 'perimeter';
        return actions;
      }
    }
    this.bytes = 0;
    this.queue.length = 0;
  }
  listen(trial: FessTrial): FessTrial {
    return {
      ...trial,
      onTree: (tree, policy) => {
        this.front.attach(tree, policy);
        trial.onTree?.(tree, policy);
      },
      perimeter: (n, m) => {
        this.front.record(n, m);
        trial.perimeter?.(n, m);
        if (this.posted + this.candidates.length >= 2000 || !this.index.has(n, m)) return;
        const key = location(n, m);
        if (this.back.has(key) && this.front.refs.has(key)) this.candidates.push(key);
      },
      onApplied: (tree, n) => {
        // Reparenting changes the reconstruction but creates no new entry.
        if (n.version === 0 && this.index.has(n)) this.offer(location(n), false);
        this.flushCandidates();
        return trial.onApplied?.(tree, n);
      },
      onStore: (tree, n) => {
        if (n.parent < 0 && this.index.has(n)) this.offer(location(n), false);
        return trial.onStore?.(tree, n);
      },
      afterApply: (tree) => {
        this.flushCandidates();
        const at = this.clock();
        if (at >= this.next) {
          this.next = at + 5;
          const result = this.drain();
          if (result) return result;
        }
        return trial.afterApply?.(tree);
      },
    };
  }
}

interface HFTrial extends FessTrial {
  /** Allows a reproducible schedule for a replay of the two phases. */
  mailClock?: () => number;
}

export function* hf(w: World, cfg: Resolved, t: HFTrial = {}): Session {
  const run = new Run(w, cfg, 'hf', t);
  const total = run.limit;
  const count = cfg['hf-pull-nodes'] > 0 ? cfg['hf-pull-nodes'] : Math.max(1, Math.floor(total / 3));
  if (!Number.isFinite(count) || count >= total)
    return run.inapplicable('hf needs a positive pull and forward budget');
  const back = new Perimeter(true, Math.floor(run.lease.bytes / 512));
  const front = new Perimeter(false, Math.floor(run.lease.bytes / 512));
  const index = cfg['no-meet'] ? undefined : new PullIndex(w, cfg);
  const shared = { deadline: run.deadline, lease: t.lease, stopped: t.stopped };
  const prep: FessTrial = {
    ...shared,
    engine: 'pull',
    pull: true,
    maxNodes: count,
    onTree: back.attach,
    reserved: () => (index?.bytes ?? 0) + back.refs.size * 232,
    perimeter: (n, m) => index?.add(n, m),
    onStore: (_, n) => {
      index?.add(n);
      return undefined;
    },
    end: t.end,
  };
  const reverse = yield* fess(w, cfg, cfg['no-meet'] ? prep : exchange(w, back, [], prep));
  if (reverse.route || reverse.end === 'canceled') return reverse;
  const target: Endpoint | undefined = back.tree && endpoint(back.tree);
  if (!target) return run.inapplicable('no backward state');
  const mail = index
    ? new PullMailbox(w, back, front, t.mailClock ?? (() => performance.now()), index)
    : undefined;
  const options: FessTrial = {
    ...t,
    ...shared,
    engine: 'hf',
    target,
    hf: true,
    reserved: () =>
      (index?.bytes ?? 0) + back.bytes + front.refs.size * 232 + (mail?.bytes ?? 0) + (t.reserved?.() ?? 0),
    maxNodes: Number.isFinite(total) ? total - count : 0,
  };
  const forward = fess(w, cfg, mail ? mail.listen(options) : options);
  let answer: Outcome | undefined;
  try {
    for (;;) {
      const part = forward.next();
      if (part.done) {
        answer = part.value;
        break;
      }
      yield { ...part.value, expanded: reverse.stats.work + part.value.expanded };
    }
  } finally {
    if (!answer) forward.return(run.end('canceled'));
  }
  const s = answer.stats;
  if (mail) {
    if (!answer.route && answer.end !== 'canceled') {
      const pending = mail.drain();
      const route = pending && validated(w, pending);
      if (route) answer = { ...answer, route, end: 'solved' };
    }
    if (mail.winner) {
      delete s.extra.perimeter_candidate;
      s.extra[mail.winner] = 1;
    }
    Object.assign(s.extra, {
      meet_posted: mail.posted,
      meet_confirmed: mail.confirmed,
      meet_dropped: mail.dropped,
    });
  }
  (s.details ??= {}).pull_phase = { end: reverse.end, stats: reverse.stats };
  s.details.forward_ms = s.ms;
  s.extra.target_on_start = target.state.boxes.filter((b) => w.start.boxes.includes(b)).length;
  s.extra.target_tail = target.actions.length;
  s.extra.pull_nodes = reverse.stats.nodes;
  s.extra.pull_stored = reverse.stats.stored;
  s.work += reverse.stats.work;
  s.ms = Math.trunc(performance.now() - run.started);
  return answer;
}
