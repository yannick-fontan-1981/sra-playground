import type { Engine, Resolved } from './options.ts';
import type { World } from './world.ts';
import type { Outcome, Session } from './run.ts';
import { laneWorker, type Response, type Dispatch } from './lane-worker.ts';
import { PortfolioState, type PortfolioOptions, type WorkerLane } from './portfolio-state.ts';
import { MiB } from './memory.ts';

export interface Assignment {
  message: Dispatch;
  group?: PortfolioState;
  lane?: WorkerLane;
}
interface Slot {
  flight?: Assignment;
  discard: number[];
  measured: number;
  collect: boolean;
  childTurn: boolean;
}
/** One scheduler drives both kinds of executor. Ids are unique across
 * restarts and child portfolios so delayed replies cannot revive old jobs. */
export class Scheduler {
  readonly root: PortfolioState;
  readonly slots: Slot[];
  private child?: PortfolioState;
  private serial = 0;
  private next = () => ++this.serial;
  private discard = (i: number, id: number) => {
    this.slots[i]!.discard.push(id);
  };
  private events = { next: this.next, discard: this.discard };
  private relayAt = 0;
  private stamp = 0;
  constructor(w: World, cfg: Resolved, opts: PortfolioOptions = {}, size = Infinity) {
    const root = (this.root = new PortfolioState(w, cfg, opts, this.events));
    const count = Math.min(size, Math.max(1, root.lanes.size), cfg.procs > 0 ? cfg.procs : Infinity);
    this.slots = Array.from({ length: count }, () => ({
      discard: [],
      measured: 0,
      collect: false,
      childTurn: false,
    }));
  }
  get done() {
    return this.root.done;
  }
  get work() {
    return this.root.work + (this.child?.work ?? 0);
  }
  get storage() {
    return this.root.memory.committed;
  }
  get tickCount() {
    return this.stamp;
  }
  private collect = () => {
    this.root.opts.collect?.();
    for (const s of this.slots) s.collect = true;
  };
  private closeChild(now: number) {
    const { child, root } = this;
    if (!child) return;
    this.child = undefined;
    const ticket = root.relay.running!;
    const outcome = child.done ? child.result(now) : undefined;
    if (!outcome) child.result(now);
    root.hold(0);
    const route = root.relay.finish(ticket, outcome, now);
    if (route && outcome) root.childWin(route, outcome);
  }
  tick(now: number) {
    this.stamp++;
    const { root, slots } = this;
    const { opts, cfg, relay } = root;
    const mapped = opts.measured?.() ?? slots.reduce((n, s) => n + s.measured, 0);
    root.tick(now, mapped, this.collect);
    if (this.child) {
      this.child.tick(now, 0, this.collect);
      if (root.done || this.child.done) this.closeChild(now);
    }
    if (
      root.done ||
      this.child ||
      cfg.strategy !== 'all' ||
      !cfg['relay-trial'] ||
      cfg['relay-child'] ||
      now < this.relayAt
    )
      return;
    this.relayAt = now + 50;
    if (!relay.bank.boards.length) return;
    const mem = Math.trunc(cfg.mem * cfg['relay-child-mem']) * MiB;
    if (mem < MiB || mem + root.memory.committed > root.memory.limit) return;
    const ticket = relay.ready(root.memory.mapped, now);
    if (!ticket) return;
    if (!root.hold(mem)) {
      relay.finish(ticket, undefined, now);
      return;
    }
    this.child = new PortfolioState(
      ticket.w,
      ticket.cfg,
      {
        signal: opts.signal,
        stopped: opts.stopped,
        log: opts.log,
        deadline: Math.min(root.deadline, ticket.deadline),
        ceiling: opts.ceiling,
        lanes: opts.lanes,
      },
      this.events,
      now,
    );
  }
  claim(i: number, now: number): Dispatch | undefined {
    const slot = this.slots[i]!;
    if (this.done || slot.flight) return;
    for (const group of slot.childTurn ? [this.child, this.root] : [this.root, this.child]) {
      if (!group || group.done) continue;
      const lane = group.choose(i, now);
      if (!lane) continue;
      const message = group.dispatch(lane, i, now);
      if (!message) continue;
      slot.childTurn = group === this.root;
      slot.flight = { group, lane, message };
      if (slot.collect) {
        message.collect = true;
        slot.collect = false;
      }
      if (slot.discard.length) message.discard = slot.discard.splice(0);
      return message;
    }
    if (slot.discard.length || slot.collect) {
      const message = { id: 0, discard: slot.discard.splice(0), collect: slot.collect };
      slot.collect = false;
      slot.flight = { message };
      return message;
    }
  }
  reply(i: number, r: Response, now = performance.now()) {
    const slot = this.slots[i]!,
      a = slot.flight;
    if (!a || r.id !== a.message.id) throw Error('Out-of-order worker reply');
    slot.flight = undefined;
    if (r.measured !== undefined) slot.measured = r.measured;
    if (a.lane && a.group && (a.group === this.root || a.group === this.child))
      a.group.receive(a.lane, r, now);
    else if (r.error) throw Error(r.error);
  }
  lost(i: number, error: string, now = performance.now()) {
    const slot = this.slots[i]!;
    slot.flight = undefined;
    slot.measured = 0;
    for (const g of [this.root, this.child]) {
      if (!g || g.done) continue;
      for (const l of [...g.lanes.values()]) if (l.placed === i) g.fault(l, error, now);
    }
    slot.discard.length = 0;
  }
  wake() {
    return Math.min(this.root.nextWake(), this.child?.nextWake() ?? Infinity);
  }
  result(now = performance.now()): Outcome {
    this.closeChild(now);
    const out = this.root.result(now);
    out.stats.extra.workers = this.slots.length;
    out.stats.extra.sessions = this.serial;
    return out;
  }
}

export function* cooperative(w: World, cfg: Resolved, opts: PortfolioOptions = {}): Session {
  const scheduler = new Scheduler(w, cfg, opts, 1),
    worker = laneWorker();
  let now = performance.now();
  try {
    for (;;) {
      now = Math.max(now, performance.now());
      scheduler.tick(now);
      if (scheduler.done) break;
      const message = scheduler.claim(0, now);
      if (!message) {
        if (scheduler.done) break;
        // A synchronous caller cannot sleep. Only advance through a planned
        // backoff when all active searches are suspended.
        const wake = scheduler.wake();
        if (!Number.isFinite(wake)) throw Error('Search group has no runnable strategy');
        now = Math.max(now, wake);
        continue;
      }
      const reply = worker.handle(message);
      now = Math.max(now, performance.now());
      scheduler.reply(0, reply, now);
      if (reply.pulse) {
        const stored = scheduler.storage;
        yield { stored, request: stored, expanded: scheduler.work, witnesses: [] };
      }
    }
    return scheduler.result(now);
  } finally {
    worker.close();
  }
}

export interface SearchWorker {
  postMessage(message: Dispatch): void;
  terminate(): unknown;
  onmessage: ((e: MessageEvent<Response>) => void) | null;
  onerror: ((e: ErrorEvent) => void) | null;
}
export interface ParallelOptions extends PortfolioOptions {
  worker: (index: number) => SearchWorker;
  /** Only already dispatched work may report a result during this interval. */
  shutdownGraceMs?: number;
  onLate?: (engines: Engine[]) => void;
  onProgress?: (state: { engine: Engine; work: number; used: number; total: number }) => void;
}

/** Keep the same isolate for a suspended lane. Threads may host multiple
 * sessions when the processor limit is smaller than the portfolio. */
export async function concurrent(w: World, cfg: Resolved, opts: ParallelOptions): Promise<Outcome> {
  const scheduler = new Scheduler(w, cfg, opts);
  const grace = opts.shutdownGraceMs ?? 0;
  if (!Number.isFinite(grace) || grace < 0) throw RangeError('Invalid worker shutdown interval');
  const cutoff = scheduler.root.deadline + grace;
  const workers = new Map<number, SearchWorker>();
  return new Promise<Outcome>((resolve, reject) => {
    let closed = false,
      timer: ReturnType<typeof setTimeout> | undefined;
    const remove = (i: number) => {
      const worker = workers.get(i);
      workers.delete(i);
      if (worker) {
        worker.onmessage = null;
        worker.onerror = null;
        worker.terminate();
      }
    };
    function close(error?: unknown) {
      if (closed) return;
      closed = true;
      if (timer !== undefined) clearTimeout(timer);
      opts.signal?.removeEventListener('abort', pump);
      for (const i of workers.keys()) remove(i);
      if (error !== undefined) reject(error);
      else {
        try {
          resolve(scheduler.result());
        } catch (reason) {
          reject(reason);
        }
      }
    }
    function fail(i: number, message: string) {
      scheduler.lost(i, message);
      remove(i);
      if (!workers.size && !scheduler.done) return close(new Error(message));
      pump();
    }
    function pump() {
      if (closed) return;
      try {
        if (timer !== undefined) clearTimeout(timer);
        const now = performance.now();
        if (now >= scheduler.root.deadline && !scheduler.done && !opts.signal?.aborted && !opts.stopped?.()) {
          const pending = scheduler.slots.flatMap((s) => (s.flight?.lane ? [s.flight.lane.name] : []));
          if (pending.length && now < cutoff) {
            timer = setTimeout(pump, Math.max(1, Math.min(opts.stopped ? 50 : 1000, cutoff - now)));
            return;
          }
          if (pending.length) opts.onLate?.(pending.sort());
        }
        scheduler.tick(now);
        if (scheduler.done) return close();
        for (const [i, worker] of workers) {
          const message = scheduler.claim(i, now);
          if (message) worker.postMessage(message);
        }
        if (scheduler.done) return close();
        const due = scheduler.wake(),
          inFlight = scheduler.slots.some((s) => s.flight);
        const left = scheduler.root.deadline - now;
        // Busy isolates drive progress themselves. Retain a watchdog so
        // cancellation and a hard time limit work even during planning.
        if (inFlight) {
          const wait = Math.min(left, opts.stopped ? 50 : 100, due > now ? due - now : Infinity);
          timer = setTimeout(pump, Math.max(1, wait));
        } else if (Number.isFinite(due)) timer = setTimeout(pump, Math.min(1000, Math.max(0, due - now)));
        else close(new Error('Search group has no runnable strategy'));
      } catch (error) {
        close(error);
      }
    }
    try {
      if (!opts.signal?.aborted) {
        for (let i = 0; i < scheduler.slots.length; i++) {
          const worker = opts.worker(i);
          workers.set(i, worker);
          worker.onmessage = ({ data }) => {
            if (closed) return;
            if (performance.now() >= cutoff) return pump();
            try {
              const name = scheduler.slots[i]?.flight?.lane?.name;
              scheduler.reply(i, data);
              if (data.pulse && name)
                opts.onProgress?.({
                  engine: name,
                  work: data.pulse.expanded,
                  used: scheduler.storage,
                  total: scheduler.work,
                });
              pump();
            } catch (error) {
              close(error);
            }
          };
          worker.onerror = (e) => {
            if (!closed) fail(i, e.message || 'Search worker failed');
          };
        }
      }
      opts.signal?.addEventListener('abort', pump, { once: true });
      pump();
    } catch (error) {
      close(error);
    }
  });
}
