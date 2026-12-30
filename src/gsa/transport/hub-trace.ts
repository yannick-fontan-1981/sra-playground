import type { Summary } from './portfolio-state.ts';
import { SearchHistory, type Metrics, type Run } from './run.ts';
import type { Slice } from './slices.ts';
import type { Candidate, HubPool } from './hub-pool.ts';

type Phase = { end: string; stats: Metrics };
export interface HubPhases {
  generated: boolean;
  ring: boolean;
  backward?: Phase;
  forward?: Phase;
  report: Record<string, unknown>;
}

/** Capture the most recent child recorder, not the parent session. A
 * suspended child can be released without retaining its tree or lease. */
export function phaseOf(slice?: Slice): Phase | undefined {
  const stats = slice?.tree?.run.stats;
  if (!slice || !stats || stats === slice.run.stats) return;
  const end = slice.end?.end ?? 'timeout';
  return { end, stats: slice.trial.history?.snapshot(stats, end === 'solved') ?? stats };
}
export function raceTrace(run: Run, back: Slice, last: Phase | undefined, race: boolean) {
  const e = run.stats.extra;
  const report: Record<string, unknown> = {};
  if (race) {
    for (const name of [
      'back_exp',
      'trials',
      'retries',
      'reached',
      'ext',
      'shared_skip',
      'fwd_exp',
      'strata',
      'strata_added',
      'base_runs',
      'base_exp',
    ]) {
      const k = 'race_' + name;
      report[k] = e[k] ?? 0;
    }
    if (e.race_win === 1) report.race_win = 'base';
    if (e.race_win === 2) {
      report.race_win = 'trial';
      report.race_win_trial = e.race_trials;
    }
  } else {
    report.runs = report.retarget_runs = e.race_base_runs ?? 0;
    report.rounds_back_done = !!back.end && back.end.end !== 'timeout';
    report.retarget_active_nodes = last?.stats.stored ?? 0;
  }
  const phases: HubPhases = { generated: false, ring: false, backward: phaseOf(back), forward: last, report };
  (run.stats.details ??= {}).hub_phases = phases;
}

type Entry = {
  t_ms: number;
  tier: number;
  cut: number;
  pinned: number;
  trapped_goal: number;
  hot: number;
  dist: number;
  lb: number;
  tail_len: number;
  best_on: number;
  n: number;
  pocket: boolean;
  fwd_exp: number;
  fwd_ms: number;
  end: string;
};

/** The trace is bounded independently of the number of recommitments. */
export class HubTrace {
  readonly history: SearchHistory;
  private readonly run: Run;
  private readonly entries: Entry[] = [];
  private readonly live = new Map<Candidate, Entry>();
  private forward?: Phase;
  scan = 0;
  nominate = 0;
  constructor(run: Run) {
    this.run = run;
    this.history = new SearchHistory(run.started);
  }
  commit(c: Candidate, hot: number, tail: number) {
    if (this.entries.length >= 32) return;
    const row: Entry = {
      t_ms: Math.trunc(performance.now() - this.run.started),
      tier: c.tier,
      cut: c.cut,
      pinned: c.pinned,
      trapped_goal: c.trapped,
      hot,
      dist: c.distance,
      lb: c.cost ?? 0,
      tail_len: tail,
      best_on: 0,
      n: this.run.w.goals.length,
      pocket: c.pocket,
      fwd_exp: 0,
      fwd_ms: 0,
      end: 'end',
    };
    this.entries.push(row);
    this.live.set(c, row);
  }
  update(c: Candidate, slice: Slice, end?: string) {
    this.forward = phaseOf(slice) ?? this.forward;
    const row = this.live.get(c);
    if (!row) return;
    row.best_on = slice.bestOn;
    row.fwd_exp = slice.work;
    row.fwd_ms = Math.trunc(slice.ms);
    if (end) {
      row.end = end === 'memory' ? 'memfull' : end === 'unreachable' ? 'tail' : end;
      this.live.delete(c);
    }
  }
  finish(pool: HubPool, cap: number, reason: string | undefined) {
    const run = this.run,
      e = run.stats.extra,
      gen = pool.gen;
    const mb = (n: number) => Math.floor(n / 1048576);
    const ring = run.cfg['hub-idle-ring'];
    const info: Record<string, unknown> = {
      hub_mode: true,
      hubs_nominated: pool.nominated,
      hubs_committed: e.hub_committed ?? 0,
      hubs_reached: e.hub_reached ?? 0,
      hub_gen: [gen.expanded, gen.full, mb(gen.bytes()), mb(cap)],
      hub_reach: gen.reach ? [gen.reach.classes.length, pool.reachRejected] : undefined,
      hub_tier: pool.tiers,
      hub_tier_seen: pool.seen,
      hub_reg1: [
        pool.scanned,
        1 << 30,
        Math.min(1 << 30, pool.minBlocked),
        Math.min(1 << 30, pool.minBlocked),
      ],
      hub_scan_ms: Math.trunc(this.scan),
      hub_nominate_ms: Math.trunc(this.nominate),
      hub_rounds: [
        e.hub_rounds ?? 0,
        e.hub_idle ?? 0,
        e.hub_idle_first_ms ?? 0,
        e.hub_idle_done ?? 0,
        e.hub_idle_paused ?? 0,
        e.hub_idle_sleep_ms ?? 0,
        0,
        pool.position,
        gen.candidates.length,
        mb(gen.bytes()),
        mb(run.lease.bytes),
        0,
      ],
      hub_idle_ring: ring
        ? [pool.examined, pool.rescans, reason === 'stalled' ? 'idle' : '', run.stats.ms]
        : undefined,
      hub_list: this.entries.length ? this.entries : null,
    };
    for (const name of [
      'abandoned',
      'best_on',
      'eligible',
      'exhausted',
      'extensions',
      'fallback_rej',
      'first_reach_ms',
      'infeasible',
      'memfull',
      'pool',
      'scan_skipped',
      'scanned',
      'tail_fail',
    ]) {
      const k = 'hub_' + name;
      info[k] = e[k] ?? 0;
    }
    if (run.stats.details?.generation) {
      for (const [k, v] of Object.entries(run.stats.details.generation)) info['hubgen_' + k] = v;
    }
    const phases: HubPhases = { generated: true, ring, forward: this.forward, report: info };
    (run.stats.details ??= {}).hub_phases = phases;
  }
}

/** Forward and backward expansions have different units. The generator
 * never writes to the backward FESS recorder. Keep the aggregate work
 * and restart history with the enclosing session. */
export function splitHubReports(rows: Record<string, Summary>) {
  for (const name of ['hub-pull', 'hub-gen', 'hub']) {
    const parent = rows[name],
      metrics = parent?.stats;
    const phases = metrics?.details?.hub_phases as HubPhases | undefined;
    if (!parent || !metrics || !phases) continue;
    const { backward, forward, report } = phases;
    const clocks = parent.phases.filter((p) => p.end !== undefined);
    const reason = (x: string, alternate = false) => {
      if (x === 'solved') return '';
      if (x === 'stalled') return 'hub idle';
      if (x === 'exhausted' || x === 'timeout')
        return phases.generated && !alternate ? 'hub ended' : 'festb ended';
      return x;
    };
    const extra: Record<string, unknown> = {
      cfg_end: clocks.length ? clocks.map((p) => reason(p.end!, p.alternate)) : [reason(parent.end)],
    };
    if (backward) {
      extra.pull_exp_cum = backward.stats.nodes;
      if (name !== 'hub-pull' || report.retarget_runs !== undefined)
        extra.pull_stored = backward.stats.stored;
    }
    if (phases.ring) {
      extra.idle_ring = clocks.length
        ? clocks.map((p) => [p.phase, !p.alternate, reason(p.end!, p.alternate), p.ms])
        : [[metrics.phase, true, reason(parent.end), metrics.ms]];
      extra.idle_ring_ms = [metrics.extra.hub_idle_sleep_ms ?? 0, metrics.ms];
    }
    const summarize = (p: Phase | undefined, details: Record<string, unknown>, forward: boolean): Summary => {
      const stats = p?.stats ?? {
        engine: metrics.engine,
        phase: metrics.phase,
        ms: 0,
        nodes: 0,
        stored: 0,
        work: 0,
        bytes: 0,
        h0: 0,
        best_h: 0,
        best_packed: 0,
        improvements: [],
        extra: {},
      };
      return {
        end: p?.end ?? '',
        nodes: stats.nodes,
        work: stats.work,
        phases: forward ? [] : parent.phases,
        stats: { ...stats, details: { ...stats.details, ...details } },
      };
    };
    rows[name] = summarize(backward, extra, false);
    if (forward || Object.keys(report).length)
      rows[(name === 'hub' ? 'hub-gen' : name) + '-fwd'] = summarize(forward, report, true);
  }
}
