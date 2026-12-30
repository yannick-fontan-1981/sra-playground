import type { Lease, Checkpoint } from '../search-coordinator.ts';
import { projection, type Task } from './subproblem.ts';
import { type World, ordered, type Shift } from './world.ts';
import type { End, Run, Session } from './run.ts';
import { macroLane, novelty } from './macro.ts';
import { eventSearch } from './fa2.ts';
import { reverse } from './reverse.ts';

export const lanes = ['fa2', 'macro', 'reverse', 'novelty'] as const;
export type Lane = (typeof lanes)[number];
export function* quotas(stage: number, scale: number, only?: Lane) {
  const start = stage < 0 ? 1000 : [1000, 16000, 64000][stage]!,
    limit = stage < 0 ? 32000 : [8000, 32000, 128000][stage]!;
  for (let cap = start; cap <= limit; cap *= 2)
    for (const lane of lanes) if (!only || lane === only) yield { lane, cap: cap * scale };
}
interface Saved {
  session: Session;
  lease: Lease<Shift>;
  target: number;
  spent: number;
  bytes: number;
}
type Reply = { moves?: Shift[]; reason: End | 'infeasible' | 'parse' | 'pool' };
export type Audit = (event: {
  lane: Lane;
  cap: number;
  nodes: number;
  resumed: boolean;
  reason: Reply['reason'];
  used: number;
}) => void;

/** Only continuations for the identical subproblem may survive a quota change.
 * A subproblem has its own goals and obstacles, so it cannot exchange witnesses
 * or impossibility certificates with other graphs. */
export class Jobs {
  private run: Run;
  private saved = new Map<Lane, Saved>();
  private key = '';
  private ruledOut = new Set<string>();
  private log?: Audit;
  pool = 0;
  used = 0;
  scale = 1;
  halted?: End;
  constructor(run: Run, log?: Audit) {
    this.run = run;
    this.log = log;
  }
  get free() {
    return this.pool - this.used;
  }
  get reserve() {
    return 40000 * this.scale;
  }
  get bytes() {
    let amount = 0;
    for (const j of this.saved.values()) amount += j.bytes;
    return amount;
  }
  expired() {
    this.halted ??= this.run.stop(true);
    return !!this.halted;
  }
  private start(sub: World, lane: Lane, cap: number): Saved {
    const { cfg, trial, lease, deadline } = this.run;
    const job: Saved = {
      lease: { mail: [], bytes: Math.max(0, lease.bytes - this.bytes) },
      target: cap,
      spent: 0,
      bytes: 0,
      session: undefined!,
    };
    const t = {
      projected: true,
      deadline,
      stopped: trial.stopped,
      lease: job.lease,
      pauseAt: () => job.target,
      planCap:
        cfg.nodes || cfg['factor-plancap'] <= 0
          ? Infinity
          : Math.max(1, (deadline - performance.now()) * cfg['factor-plancap']),
    };
    const options = { ...cfg, nodes: cfg.nodes ? Number.MAX_SAFE_INTEGER : 0 };
    switch (lane) {
      case 'macro':
        job.session = macroLane(sub, options, t);
        break;
      case 'novelty':
        job.session = novelty(sub, options, t);
        break;
      case 'fa2':
        job.session = eventSearch(sub, options, { ...t, shared: true });
        break;
      case 'reverse':
        job.session = reverse(
          sub,
          {
            ...options,
            'rev-lanes': 1,
            'rev-types': true,
            'rev-match': false,
            'rev-novelty': true,
            'rev-walks': true,
          },
          {
            ...t,
            phase: 0,
            plain: true,
            connect: false,
            maxNodes: Math.min(cap * 16, cfg.nodes || Infinity),
          },
        );
        break;
    }
    return job;
  }
  *solve(task: Task, lane: Lane, cap: number): Generator<Checkpoint<Shift>, Reply, void> {
    const { run } = this;
    const key = [ordered(task.walls), ordered(task.boxes), ordered(task.goals), task.player].join('/');
    const old = this.key === key ? this.saved.get(lane) : undefined;
    const before = old?.spent ?? 0;
    const allowance = Math.min(cap - before, this.free);
    if (this.expired() || allowance < (old ? 1 : 200)) return { reason: cap <= before ? 'timeout' : 'pool' };
    if (this.ruledOut.has(key)) return { reason: 'infeasible' };
    const sub = old ? undefined : projection(run.w, task);
    if (!old && !sub) return { reason: 'parse' };
    if (lane !== 'reverse') {
      if (this.key !== key) {
        this.saved.clear();
        this.key = key;
      }
      this.saved.delete(lane);
    }
    const job = old ?? this.start(sub!, lane, allowance);
    job.target = before + allowance;
    const held = this.bytes,
      weight = lane === 'reverse' ? 16 : 1;
    run.count('sub_calls');
    run.count('sub_' + lane);
    if (old) run.count('resumed');
    let result: Reply = { reason: 'timeout' };
    for (;;) {
      job.lease.bytes = Math.max(0, run.lease.bytes - held);
      const next = job.session.next();
      if (next.done) {
        const { stats, end, route } = next.value;
        job.spent = Math.ceil((lane === 'reverse' ? stats.nodes : stats.work) / weight);
        result = { reason: end, moves: route?.actions.length ? route.actions : undefined };
        if (result.moves) run.count('sub_solved');
        else if (end === 'unreachable' || end === 'exhausted') {
          this.ruledOut.add(key);
          result.reason = 'infeasible';
        }
        if (end === 'canceled') this.halted = end;
        break;
      }
      const pulse = next.value;
      job.spent = Math.ceil(pulse.expanded / weight);
      job.bytes = pulse.stored;
      if (run.trial.lease) {
        yield {
          witnesses: [],
          // Reverse walks spend local quota but only dequeues debit the pool.
          expanded: run.stats.work + (lane === 'reverse' ? 0 : Math.min(job.spent - before, allowance)),
          stored: held + pulse.stored,
          request: held + pulse.request,
        };
        run.lease.mail.length = 0;
      }
      if (this.expired()) break;
      if (held + job.bytes > run.lease.bytes) {
        result.reason = 'memory';
        break;
      }
      if (job.spent >= job.target && lane !== 'reverse') {
        this.saved.set(lane, job);
        break;
      }
    }
    const n = job.spent - before,
      charged = Math.min(n, allowance);
    this.used += charged;
    run.stats.nodes = this.used;
    run.stats.work += charged;
    run.stats.bytes = this.bytes;
    run.count('sub_expanded', n * weight);
    if (run.trial.diagnostics?.factors) {
      const part = old ? 'resume ' + lane : 'sub ' + lane + ' boxes=' + task.boxes.length;
      const elapsed = ((performance.now() - run.started) / 1000).toFixed(1);
      run.trial.diagnose?.(
        `factor: ${part} cap=${cap} nodes=${n} solved=${!!result.moves} why=${result.moves ? '' : result.reason} used=${this.used}/${this.pool} t=${elapsed}s`,
      );
    }
    this.log?.({ lane, cap, nodes: n, resumed: !!old, reason: result.reason, used: this.used });
    return result;
  }
}
