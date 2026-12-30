import { Renewals, type RestartRequest, type RestartReply } from './renewal.ts';
import { proofTable } from '../deadlock-proofs.ts';
import type { Checkpoint, Lease } from '../search-coordinator.ts';
import { World, type Shift, type TransportProblem } from './world.ts';
import { EventOrder } from './placement.ts';
import type { Resolved, Engine } from './options.ts';
import { Run, type Outcome, type Session } from './run.ts';
import { Journal, type Query, type Answer } from './contacts.ts';
import type { RelayPost, RelaySource } from './relay-store.ts';
import { RelayObserver } from './relay-observer.ts';
import { RacePort, type Letters, type News, type PublishedOrder } from './sharing.ts';
import { ledger } from './hub-pool.ts';
import { nativeLane, type LaneData } from './native-lane.ts';
import { LocalVerdicts } from './local-verdicts.ts';

export interface Model {
  problem: TransportProblem;
  close: boolean;
}
export function model(w: World): Model {
  return { problem: w.problem, close: w.close };
}
function load(m: Model) {
  return new World(m.problem, m.close);
}
export interface Job {
  model: Model;
  cfg: Resolved;
  engine: Engine;
  phase: number;
  end?: number;
  original?: Model;
  prefix?: Shift[];
  shareDive?: boolean;
  listen?: boolean;
  idleAlternate?: boolean;
  contacts?: boolean;
  proofs?: boolean;
  relay?: boolean;
  log?: boolean;
  report?: boolean;
  write?: boolean;
  data?: LaneData;
}
export interface Dispatch {
  id: number;
  discard?: number[];
  job?: Job;
  queries?: Query[];
  resume?: {
    roots?: RestartReply[];
    bytes: number;
    letters: Letters;
    remaining: number;
    /** Comparable across contexts with distinct performance time origins. */
    until?: number;
    full: boolean;
    backFull: boolean;
  };
  collect?: boolean;
}
export type Pulse = Checkpoint<Shift> & { idle?: boolean; wakeIn?: number };
export interface Response extends News {
  id: number;
  requests?: RestartRequest[];
  pulse?: Pulse;
  outcome?: Outcome;
  replies?: Answer[];
  keys?: Uint32Array;
  posts?: RelayPost[];
  logs?: string[];
  events?: [string, unknown][];
  files?: [string, string][];
  measured?: number;
  error?: string;
}

class LaneSession {
  readonly w: World;
  readonly cfg: Resolved;
  readonly lease: Lease<Shift>;
  readonly job: Session;
  readonly contacts?: Journal;
  readonly races = new RacePort(ledger());
  private readonly posts: RelayPost[] = [];
  private readonly logs: string[] = [];
  private readonly events: [string, unknown][] = [];
  private readonly files: [string, string][] = [];
  private readonly local: LocalVerdicts;
  private readonly renewals = new Renewals();
  private plan?: PublishedOrder;
  private received?: EventOrder;
  private full = false;
  private backFull = false;
  private ended = false;
  constructor(setup: Job, first: NonNullable<Dispatch['resume']>) {
    const { cfg, engine } = setup,
      w = load(setup.model);
    this.w = w;
    this.cfg = cfg;
    this.local = new LocalVerdicts(w);
    this.lease = {
      bytes: first.bytes,
      mail: [],
      proofs: setup.proofs
        ? proofTable('exchange', Math.min(65536, Math.max(128, Math.floor(first.bytes / 8192))))
        : undefined,
    };
    if (setup.contacts) this.contacts = new Journal(w, first.bytes / 6, setup.prefix);
    const relays: RelaySource | undefined = setup.relay
      ? {
          full: () => this.full || this.posts.length >= 64,
          backFull: () => this.backFull || this.posts.length >= 64,
          submit: (p) => {
            if (this.full || this.posts.length >= 64) return false;
            this.posts.push(p);
            return true;
          },
        }
      : undefined;
    const write = setup.write
      ? (name: string, body: string) => {
          this.files.push([name, body]);
        }
      : undefined;
    this.job = nativeLane(engine, w, cfg, {
      ...setup.data,
      lease: this.lease,
      local: this.local,
      renewals: this.renewals,
      phase: setup.phase,
      elastic: cfg['elastic-mem'],
      deadline: Math.min(
        performance.now() + first.remaining,
        (first.until ?? Infinity) - performance.timeOrigin,
      ),
      end: setup.end,
      prefix: setup.prefix,
      original: setup.original ? load(setup.original) : undefined,
      shareDive: setup.shareDive,
      idleAlternate: setup.idleAlternate,
      listen: setup.listen,
      contacts: this.contacts,
      observer: relays || (write && cfg['best-dump']) ? new RelayObserver(relays, write) : undefined,
      ledger: this.races,
      receivePlan: () => this.received,
      publishPlan: (p, alternative) => {
        if (
          engine !== 'macro' ||
          alternative ||
          !p.complete ||
          !p.order?.entries.length ||
          !cfg['fa2-lane-any'] ||
          cfg['plan4-scope'] === 'macro'
        )
          return;
        const { entries, initial, mode, sites, parks } = p.order;
        this.plan ??= { entries, initial, mode, sites, parks };
      },
      log: setup.log
        ? (s) => {
            this.logs.push(s);
          }
        : undefined,
      report: setup.report
        ? (type, data) => {
            this.events.push([type, data]);
          }
        : undefined,
    });
  }
  accept(d: Dispatch): Response {
    const r: Response = { id: d.id };
    if (d.queries?.length) r.replies = this.contacts?.answer(d.queries);
    if (!d.resume) return r;
    if (this.ended) throw Error('Cannot resume completed search');
    const { letters, bytes, full, backFull } = d.resume;
    this.full = full;
    this.backFull = backFull;
    this.contacts?.release();
    const overhead = () => (this.contacts?.bytes ?? 0) + this.local.bytes + (this.lease.proofs?.bytes() ?? 0);
    if (this.lease.mail.length < 128) this.lease.mail.push(...letters.mail);
    this.lease.proofs?.receive(letters.proofs, letters.hints);
    this.lease.bytes = Math.max(0, bytes - overhead());
    this.races.receive(letters.marks);
    if (letters.plan && !this.received) {
      const { entries, initial, mode, parks, sites } = letters.plan;
      const p = new EventOrder(entries, initial, mode);
      p.parks = parks;
      p.sites = sites;
      this.received = p;
    }
    if (d.resume.roots) this.renewals.receive(d.resume.roots);
    const step = this.job.next();
    if (this.renewals.pending.length) r.requests = this.renewals.pending.splice(0);
    if (this.contacts) r.keys = this.contacts.flush();
    if (step.done) {
      this.ended = true;
      r.outcome = step.value;
      step.value.stats.bytes += overhead();
    } else {
      const v = step.value as Checkpoint<Shift> & { idle?: boolean; wakeAt?: number };
      const extra = overhead();
      r.pulse = {
        stored: v.stored + extra,
        request: v.request + extra,
        expanded: v.expanded,
        witnesses: v.witnesses,
        idle: v.idle,
        wakeIn: v.wakeAt === undefined ? undefined : Math.max(0, v.wakeAt - performance.now()),
      };
    }
    if (this.plan) {
      r.plan = this.plan;
      this.plan = undefined;
    }
    if (this.lease.proofs) r.exchange = this.lease.proofs.flush();
    if (this.posts.length) r.posts = this.posts.splice(0);
    if (this.races.outgoing.length) r.marks = this.races.outgoing.splice(0);
    if (this.logs.length) r.logs = this.logs.splice(0);
    if (this.events.length) r.events = this.events.splice(0);
    if (this.files.length) r.files = this.files.splice(0);
    return r;
  }
  close() {
    if (!this.ended) this.job.return(new Run(this.w, this.cfg, this.cfg.strategy).end('canceled'));
  }
}

/** One isolate can host several suspended trees, but only advances a single
 * one per message. Works with browser workers, worker_threads and local tests. */
export function laneWorker(host: { collect?: () => void; measured?: () => number } = {}) {
  const jobs = new Map<number, LaneSession>();
  function release(ids: Iterable<number>) {
    for (const id of ids) {
      const prev = jobs.get(id);
      jobs.delete(id);
      prev?.close();
    }
  }
  const handle = (d: Dispatch): Response => {
    if (d.discard) release(d.discard);
    if (d.collect) host.collect?.();
    if (!d.job && !d.resume && !d.queries?.length) return { id: d.id, measured: host.measured?.() };
    if (d.job) {
      if (!d.resume || jobs.has(d.id)) throw Error('Invalid worker start');
      jobs.set(d.id, new LaneSession(d.job, d.resume));
    }
    const job = jobs.get(d.id);
    if (!job) throw Error('Unknown worker session');
    const reply = job.accept(d);
    if (host.measured) reply.measured = host.measured();
    return reply;
  };
  return { handle, close: () => release(jobs.keys()) };
}
export function serveLanes(send: (r: Response) => void, host?: Parameters<typeof laneWorker>[0]) {
  const worker = laneWorker(host);
  return (m: Dispatch) => {
    try {
      send(worker.handle(m));
    } catch (error) {
      send({ id: m.id, error: error instanceof Error ? error.stack || error.message : String(error) });
    }
  };
}
