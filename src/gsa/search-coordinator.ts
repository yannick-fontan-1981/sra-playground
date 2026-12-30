import {
  batchSize,
  proofTable,
  validProof,
  type ClosedSet,
  type ProofMode,
  type ProofTable,
  type ProofUpdate,
} from './deadlock-proofs.ts';
import { validPenalty, type Penalty } from './projection-cost.ts';
// Path mail contains complete prefixes or suffixes. Negative information
// uses a separate, explicitly scoped channel and a local verifier.
export type Witness<A> = { key: string; reverse: boolean; actions: A[] };
export type Lease<A> = { bytes: number; mail: Witness<A>[]; proofs?: ProofTable };
export type Checkpoint<A> = { stored: number; request: number; expanded: number; witnesses: Witness<A>[] };
export type Search<A, R> = Generator<Checkpoint<A>, R, void>;
export function finish<A, R>(steps: Search<A, R>): R {
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}
export type Command<J, A> = {
  job?: J;
  lease: Omit<Lease<A>, 'proofs'>;
  exchange?: { mode: ProofMode; proofs: ClosedSet[]; hints?: Penalty[] };
};
export type Reply<A, R> = ({ done: false; value: Checkpoint<A> } | { done: true; value: R }) & {
  exchange?: ProofUpdate;
};

// A generator suspends with its open queues intact. No shared memory,
// polling, serialization of closures or cross-origin isolation required.
export function serveSearch<J, A, R>(run: (job: J, lease: Lease<A>) => Search<A, R>) {
  const lease: Lease<A> = { bytes: 0, mail: [] };
  let iterator: Search<A, R> | undefined;
  return (message: Command<J, A>): Reply<A, R> => {
    Object.assign(lease, message.lease);
    if (message.job !== undefined) {
      lease.proofs = message.exchange ? proofTable(message.exchange.mode) : undefined;
      iterator = run(message.job, lease);
    }
    if (message.exchange) lease.proofs?.receive(message.exchange.proofs, message.exchange.hints);
    if (!iterator) throw Error('Missing search job');
    const step = iterator.next();
    const extra = lease.proofs ? { exchange: lease.proofs.flush() } : {};
    if (step.done) {
      iterator = undefined;
      return { done: true, value: step.value, ...extra };
    }
    return { done: false, value: step.value, ...extra };
  };
}
export type Lane<J> = { job: J; share: number; channel?: string; proofScope?: string; proofMode?: ProofMode };
export type Report = {
  started: number;
  finished: number;
  failed: number;
  grants: number;
  released: number;
  peak: number;
  forwarded: number;
  timeouts: number;
  proofsSent: number;
  proofsAccepted: number;
  proofHits: number;
  proofsRejected: number;
};
export type PoolOptions<J, A, R> = {
  lanes: Lane<J>[];
  bytes: number;
  worker: (index: number) => Worker;
  accept: (result: R, index: number) => boolean;
  signal?: AbortSignal;
  timeoutMs?: number;
  // Allow a designated optimal search to finish before accepting a
  // faster feasible answer. A timeout may still use a verified answer.
  prefer?: number;
};

// Reservations are estimates of retained search storage, not JS heap
// measurements. A grant is debited before the worker may resume.
export async function coordinate<J, A, R>(options: PoolOptions<J, A, R>) {
  const { lanes, bytes, prefer, signal } = options;
  const total = lanes.reduce((n, l) => n + l.share, 0);
  if (
    !lanes.length ||
    !Number.isSafeInteger(bytes) ||
    bytes < lanes.length ||
    !Number.isFinite(total) ||
    lanes.some((l) => !(l.share > 0))
  )
    throw RangeError('Invalid portfolio allocation');
  const stats: Report = {
    started: 0,
    finished: 0,
    failed: 0,
    grants: 0,
    released: 0,
    peak: 0,
    forwarded: 0,
    timeouts: 0,
    proofsSent: 0,
    proofsAccepted: 0,
    proofHits: 0,
    proofsRejected: 0,
  };
  type Entry = {
    id: number;
    worker: Worker;
    reserved: number;
    mail: Witness<A>[];
    pending?: number;
    inbox: ClosedSet[];
    hints: Penalty[];
  };
  const live = new Map<number, Entry>();
  let free = bytes,
    answer: R | undefined,
    closed = false;
  return new Promise<{ result: R | undefined; stats: Report }>((resolve, reject) => {
    function retire(e: Entry) {
      if (!live.delete(e.id)) return;
      e.worker.terminate();
      free += e.reserved;
      stats.released += e.reserved;
    }
    const timer = setTimeout(() => {
      stats.timeouts++;
      stop();
    }, options.timeoutMs ?? 30000);
    const abort = () => stop(signal?.reason ?? new Error('Search cancelled'));
    function stop(error?: unknown) {
      if (closed) return;
      closed = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      for (const e of live.values()) retire(e);
      if (error !== undefined) reject(error);
      else resolve({ result: answer, stats });
    }
    function send(e: Entry, initial = false) {
      const msg: Command<J, A> = { lease: { bytes: e.reserved, mail: e.mail.splice(0) } };
      if (initial) msg.job = lanes[e.id]!.job;
      const lane = lanes[e.id]!;
      if (lane.proofScope) {
        msg.exchange = { mode: lane.proofMode ?? 'exchange', proofs: e.inbox.splice(0) };
        if (e.hints.length) msg.exchange.hints = e.hints.splice(0);
        stats.proofsSent += msg.exchange.proofs.length;
      }
      e.pending = undefined;
      try {
        e.worker.postMessage(msg);
      } catch {
        fail(e);
      }
    }
    function dispatch() {
      if (closed) return;
      if (!live.size || (answer !== undefined && (prefer === undefined || !live.has(prefer)))) return stop();
      const waiting = [...live.values()]
        .filter((e) => e.pending !== undefined)
        .sort((x, y) => Number(y.id === prefer) - Number(x.id === prefer) || x.pending! - y.pending!);
      for (const e of waiting) {
        if (!live.has(e.id) || e.pending === undefined) continue;
        const delta = e.pending - e.reserved;
        if (delta > free) continue;
        if (delta > 0) {
          free -= delta;
          e.reserved += delta;
          stats.grants++;
          stats.peak = Math.max(stats.peak, bytes - free);
        }
        send(e);
      }
      // If all are parked, deny the last request. Its lane can restart
      // within its current lease or return budget, releasing the reservation.
      if (live.size && [...live.values()].every((e) => e.pending !== undefined)) send(waiting.at(-1)!);
    }
    function fail(e: Entry) {
      if (!live.has(e.id)) return;
      stats.failed++;
      retire(e);
      dispatch();
    }
    function receive(e: Entry, message: Reply<A, R>) {
      if (!live.has(e.id)) return;
      const lane = lanes[e.id]!,
        update = message.exchange;
      if (lane.proofScope && update) {
        stats.proofsAccepted += update.accepted;
        stats.proofHits += update.hits;
        stats.proofsRejected += update.rejected;
        if (lane.proofMode !== 'read' && Array.isArray(update.hints)) {
          for (const hint of update.hints.slice(0, batchSize))
            if (validPenalty(hint)) {
              for (const peer of live.values()) {
                const dest = lanes[peer.id]!;
                if (peer === e || dest.proofScope !== lane.proofScope || dest.proofMode === 'write') continue;
                if (peer.hints.length === batchSize) peer.hints.shift();
                peer.hints.push(hint);
              }
            }
        }
        if (lane.proofMode !== 'read' && Array.isArray(update.proofs))
          for (const proof of update.proofs.slice(0, batchSize)) {
            if (!validProof(proof)) {
              stats.proofsRejected++;
              continue;
            }
            for (const peer of live.values()) {
              const dest = lanes[peer.id]!;
              if (peer === e || dest.proofScope !== lane.proofScope || dest.proofMode === 'write') continue;
              if (peer.inbox.length === batchSize) peer.inbox.shift();
              peer.inbox.push(proof);
            }
          }
      }
      if (message.done) {
        stats.finished++;
        retire(e);
        try {
          if (options.accept(message.value, e.id) && (answer === undefined || prefer === e.id))
            answer = message.value;
        } catch {
          stats.failed++;
        }
      } else {
        const { stored, request, witnesses } = message.value;
        if (
          !Number.isSafeInteger(stored) ||
          stored < 0 ||
          stored > e.reserved ||
          !Number.isSafeInteger(request) ||
          request < stored
        )
          return fail(e);
        const channel = lanes[e.id]!.channel;
        if (channel)
          for (const peer of live.values()) {
            if (e === peer || lanes[peer.id]!.channel !== channel) continue;
            for (const w of witnesses.slice(0, 8)) {
              if (w.actions.length > 512 || w.key.length > 4096) continue;
              if (peer.mail.length === 32) peer.mail.shift();
              peer.mail.push(w);
              stats.forwarded++;
            }
          }
        // Return idle excess when a peer needs it, retaining the next slice.
        if (request < e.reserved && [...live.values()].some((p) => p.pending !== undefined)) {
          const spare = e.reserved - request;
          free += spare;
          stats.released += spare;
          e.reserved = request;
        }
        e.pending = request;
      }
      dispatch();
    }
    if (signal?.aborted) return abort();
    signal?.addEventListener('abort', abort, { once: true });
    for (const [id, lane] of lanes.entries()) {
      const reserved = Math.floor((bytes * 0.8 * lane.share) / total);
      try {
        const worker = options.worker(id);
        const e: Entry = { worker, id, reserved, mail: [], inbox: [], hints: [] };
        live.set(id, e);
        stats.started++;
        free -= reserved;
        worker.onmessage = (event) => {
          try {
            receive(e, event.data);
          } catch (err) {
            stop(err);
          }
        };
        worker.onerror = (event) => {
          event.preventDefault();
          fail(e);
        };
        worker.onmessageerror = () => fail(e);
      } catch {
        stats.failed++;
      }
    }
    stats.peak = bytes - free;
    for (const e of live.values()) send(e, true);
    dispatch();
  });
}
