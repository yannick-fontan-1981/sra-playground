import { splitHubReports } from './hub-trace.ts';
import { readWitness, fromCommands, writeWitness, type PlanStep } from './plan-witness.ts';
import type { PlanReplay } from './plan-audit.ts';
import { readStates, formatSteps } from './event-replay.ts';
import type { Diagnosis } from './path-diagnostic.ts';
import { knownPath } from './known-path.ts';
import type { State } from '../push-step.ts';
import { decodeRoute, encodeRoute } from './collection.ts';
import { drawBoard, exportTargetPlan, readTargets } from './hub-io.ts';
import { diagram } from './diagnostics.ts';
import type { Candidate } from './hub-pool.ts';
import type { LaneData } from './native-lane.ts';
import type { Resolved } from './options.ts';
import { EventOrder } from './placement.ts';
import type { Writer } from './refute.ts';
import type { Summary } from './portfolio-state.ts';
import type { Outcome, Metrics } from './run.ts';
import type { strataSnapshot } from './strata.ts';
import type { Endpoint, World } from './world.ts';

/** The graph engine has no filesystem dependency. Input and output adapters
 * can use a file, a recorder in a worker host, or a caller-owned buffer. */
export type Files = {
  read(path: string): string;
  write: Writer;
  append: Writer;
  log(line: string): void;
};
export function prepareFiles(w: World, cfg: Resolved, { read }: Pick<Files, 'read'>) {
  const data: LaneData & { seed?: number[] } = {};
  if (cfg['fx-sol'] || cfg['fx-replay'] || cfg['fx-trace']) {
    data.inspection = {};
    if (cfg['fx-sol']) {
      const commands = decodeRoute(w.problem, read(cfg['fx-sol']).trim(), w.solved(w.start.boxes), 'witness');
      if (!commands) throw Error('Invalid trace path');
      knownPath(w, commands);
      data.inspection.path = commands;
    }
    if (cfg['fx-replay']) {
      data.inspection.moves = read(cfg['fx-replay'])
        .trim()
        .split(/\r?\n/)
        .map((line) => {
          const numbers = line.trim().split(/\s+/).map(Number);
          if (numbers.length < 2 || !numbers.slice(0, 2).every(Number.isSafeInteger))
            throw Error('Expected source and destination sites');
          return [numbers[0]!, numbers[1]!];
        });
    }
    if (cfg['fx-path'])
      data.inspection.watch = read(cfg['fx-path'])
        .trim()
        .split(/\r?\n/)
        .map((s) => s.trim());
  }
  if (cfg['plan4-replay']) {
    const path = cfg['plan4-replay-sol'];
    const commands = path
      ? decodeRoute(w.problem, read(path).trim(), w.solved(w.start.boxes), 'witness')
      : undefined;
    if (path && !commands) throw Error('Invalid planner reference');
    const rows = commands ? fromCommands(w, commands) : readWitness(w, read(cfg['plan4-replay']));
    data.auditPlan = { kind: 'path', rows };
  } else if (cfg['plan4-fest-all'] || cfg['plan4-cells']) {
    const file = cfg['plan4-fest-all'] || cfg['plan4-cells'];
    data.auditPlan = {
      kind: cfg['plan4-fest-all'] ? 'tree' : 'cells',
      rows: readWitness(w, read(file), true),
    };
  }
  if (cfg['fa2-replay']) data.frames = readStates(w, read(cfg['fa2-replay']));
  if (cfg.strategy === 'pathdiag') {
    if (!cfg['pd-sol'] || !cfg.nodes) throw Error('Path diagnosis requires -nodes and -pd-sol');
    const commands = decodeRoute(w.problem, read(cfg['pd-sol']).trim(), w.solved(w.start.boxes), 'witness');
    if (!commands) throw Error('Invalid reference path');
    knownPath(w, commands);
    data.reference = commands;
  }
  if (cfg['plan-file']) {
    data.savedPlan = JSON.parse(read(cfg['plan-file']));
    EventOrder.read(w, data.savedPlan!);
  }
  if (cfg['target-file']) data.targets = readTargets(w, read(cfg['target-file']));
  if (cfg.strategy === 'tfwd' && !data.targets?.at(cfg['target-index']))
    throw Error('tfwd needs -target-file with a valid -target-index');
  if (cfg['hub-inject'])
    data.injections = readTargets(w, read(cfg['hub-inject']), true).map((row) => row.target);
  if (cfg['revive-root-seed']) {
    const seed = decodeRoute(w.problem, read(cfg['revive-root-seed']).trim());
    if (!seed) throw Error('Invalid revival prefix');
    data.seed = seed;
  }
  return data;
}

function fingerprint(s: string) {
  if (s === '0') return '0';
  if (s.startsWith('at/')) return Number(s.slice(3)).toString(16);
  let code = 14695981039346656037n;
  for (const n of s.split(/[,/]/)) code = BigInt.asUintN(64, (code ^ BigInt(n)) * 1099511628211n);
  return code.toString(16);
}
export function fileReporter(w: World, cfg: Resolved, files: Files, data: LaneData = {}) {
  const start = performance.now();
  const { write, append, log } = files;
  return (type: string, value: unknown) => {
    switch (type) {
      case 'diagnostic':
        log(String(value));
        break;
      case 'hub-ranking': {
        const file = data.diagnostics?.hubDump;
        if (!file) break;
        const { best, hubs } = value as { best?: State; hubs: State[] };
        const draws = hubs.map((state) => 'HUB\n' + diagram(w, state, 'hub'));
        if (best) draws.unshift('BEST\n' + diagram(w, best, 'hub'));
        write(file, draws.join(''));
        break;
      }
      case 'commit': {
        const file = data.diagnostics?.commits;
        const { c, target } = value as { c: Candidate; target: Endpoint };
        if (!file || c.id < 0) break;
        append(
          file,
          `COMMIT tier ${c.tier} id ${c.id} t_ms ${Math.trunc(performance.now() - start)}\n` +
            diagram(w, target.state, 'hub'),
        );
        break;
      }
      case 'target': {
        const { lane, target, work, commit, runs } = value as {
          lane: string;
          target: Endpoint;
          work: number;
          commit: boolean;
          runs: number;
        };
        const elapsed = Math.trunc(performance.now() - start);
        append(
          cfg['hub-dump'],
          `HUB lane=${lane} t_ms=${elapsed} back_exp=${work} run=${runs} tail=${target.actions.length} commit=${commit}\n` +
            drawBoard(w, target.state),
        );
        break;
      }
      case 'strata': {
        const rows = value as ReturnType<typeof strataSnapshot>;
        const prefix = cfg['hub-strata-plans'];
        const blocks = rows.map(
          ({ group, i, id, signature, depth, on, regions, rooms, hot, distance, target }, j) => {
            if (prefix)
              write(prefix + '.' + j + '.json', JSON.stringify({ ...exportTargetPlan(w, target), P: null }));
            return (
              `HUB strata=${group} k=${i} sig=${fingerprint(signature)} id=${id} depth=${depth} on_goal=${on} reg=${regions} rooms=${rooms} hot=${hot} dist=${distance}\n` +
              drawBoard(w, target.state)
            );
          },
        );
        if (cfg['hub-strata-dump']) write(cfg['hub-strata-dump'], blocks.join(''));
        break;
      }
      case 'probe': {
        const { chain, data: probe } = value as { chain?: { id: number; state: State }[]; data: unknown };
        log('HUBWALLDIFF ' + (data.targets?.at(cfg['target-index'])?.wallChanges ?? 0));
        if (cfg['hub-line'] && chain?.length)
          write(
            cfg['hub-line'],
            chain
              .map(({ id, state }, i) => `; ${i + 1} depth=${i} id=${id}\n` + drawBoard(w, state, true))
              .join(''),
          );
        log((cfg['hub-char'] ? 'HUBCHAR ' : 'TFWD ') + JSON.stringify(probe));
        break;
      }
      case 'plan4': {
        const { plan, stats } = value as { plan: unknown; stats: Record<string, unknown> };
        if (cfg['plan4-out']) write(cfg['plan4-out'], JSON.stringify(plan));
        log(
          'plan4 ' +
            Object.entries(stats)
              .map(([k, v]) => k + '=' + v)
              .join(' '),
        );
        break;
      }
      case 'plan-witness':
        log(writeWitness(w, value as PlanStep[]).trimEnd());
        break;
      case 'fx-out': {
        const { lane, body } = value as { lane: string; body: string };
        write(cfg['fx-out'] + '-' + lane + '.txt', body);
        break;
      }
      case 'fx-trace':
        append(cfg['fx-trace'], value as string);
        break;
      case 'fx-replay':
        for (const line of value as string[]) log(line);
        break;
      case 'plan-audit': {
        const { kind, data } = value as { kind: string; data: { record?: PlanReplay; summary?: unknown } };
        if (kind === 'path' && data.record && cfg['plan4-replay-out'])
          append(cfg['plan4-replay-out'], JSON.stringify(data.record) + '\n');
        log('PLAN4 ' + kind + ' ' + JSON.stringify(data.summary ?? data));
        break;
      }
      case 'fa2-replay':
        for (const line of formatSteps(value as Parameters<typeof formatSteps>[0])) log(line);
        break;
      case 'pathdiag': {
        const d = value as Diagnosis;
        if (cfg['pd-out']) append(cfg['pd-out'], JSON.stringify(d) + '\n');
        log(
          `PATHDIAG ${d.level} ${d.lane} macros=${d.macros} div=${d.div_step} cause=${d.cause} detail=${d.detail} ${d.soundness ?? ''}`,
        );
        break;
      }
      case 'refute_best':
        log('REFUTE ' + JSON.stringify(value));
        break;
    }
  };
}

/** The interchange format has two scopes. The public Stats record belongs
 * to the calling strategy. A full or reverse child returns a route and an
 * expansion count. FA2 owns a store but its event filters run outside the
 * main move generator. Keep the actual local counters separately as well. */
function searchCounts(extra: Metrics['extra'], stored: number) {
  return {
    stored,
    generated: extra.generated ?? 0,
    duplicates: extra.duplicates ?? 0,
    pruned_dead_square: extra.dead_square ?? 0,
    pruned_2x2: extra.square ?? 0,
    pruned_goal_area: extra['goal-area'] ?? 0,
    pruned_side_dead: extra.side ?? 0,
    pruned_inefficient: extra.inefficient ?? 0,
    pruned_cluster: extra.cluster ?? 0,
    pruned_freeze: (extra.freeze ?? 0) + (extra['pull-freeze'] ?? 0),
    pruned_assignment: extra.assignment ?? 0,
    pruned_corridor_flow: extra['corridor-flow'],
    pruned_frozen_hall: extra['frozen-hall'],
    pruned_diag: extra.diagonal,
    pruned_pair: (extra.pair ?? 0) + (extra['pair-side'] ?? 0),
    pruned_corral_dead: extra.zone,

    corral_expansions: extra.corrals ?? 0,
  };
}
// Wrapper searches have an outer result and independently sampled child
// recorders. The native branch preserves metrics absent from the Go driver.
function driverOnly(s: Metrics) {
  return (
    (s.engine === 'hf' && !!s.details?.pull_phase) ||
    ['hub', 'hub-gen', 'hub-pull', 'factor', 'hub-strata', 'tfwd', 'pathdiag'].includes(s.engine)
  );
}
function counters(s: Metrics) {
  const local = searchCounts(s.extra, s.stored);
  if (s.engine === 'full' || s.engine === 'reverse') return { ...searchCounts({}, 0), native: local };
  if (driverOnly(s)) return { ...searchCounts({}, 0), native: local };
  if (s.engine === 'fa2') return { ...searchCounts({}, s.extra.winner_stored ?? s.stored), native: local };
  return local;
}

function endText(s: Metrics, end: string) {
  if ((end === 'inapplicable' || end === 'observed') && typeof s.details?.endReason === 'string')
    return s.details.endReason;
  if (end === 'observed') return s.engine + ' done';
  if (end === 'unreachable')
    return s.engine === 'reverse' ? 'goal unreachable from start squares' : 'box on dead square';
  return end;
}

function driverEnd(s: Metrics, end: string) {
  if (end === 'canceled' || end === 'memory' || end === 'solved') return end;
  if (s.engine === 'hub-strata' && s.details?.strata) return 'hub-strata done';
  if (s.engine === 'toward' && end !== 'unreachable') return 'toward ended';
  if (s.engine === 'factor' && end !== 'inapplicable') return 'factor: unsolved';
  if (end === 'timeout' || end === 'exhausted') {
    if (s.engine === 'hf' && s.details?.pull_phase) return 'hf ended';
    if (s.engine === 'hub-pull' || s.engine === 'hub-gen' || s.engine === 'hub')
      return s.extra.gen_expanded !== undefined ? 'hub ended' : 'festb ended';
  }
  if ((s.engine === 'hub' || s.engine === 'hub-gen') && end === 'stalled') return 'hub idle';
  return endText(s, end);
}

export function describe(level: string, w: World, out: Outcome, elapsed = out.stats.ms, measured = 0) {
  const { stats: s, route } = out;
  const {
    winner,
    portfolio,
    memory,
    meet,
    exchange,
    relay,
    errors,
    pull_phase,
    forward_ms,
    generation,
    hub_phases,
    ...other
  } = s.details ?? {};
  const circular = w.solved(w.start.boxes);
  const solution =
    route &&
    (route.witness
      ? encodeRoute(w.problem, route.witness.commands, circular, 'witness')
      : encodeRoute(w.problem, route.commands, circular));
  if (route && !solution) throw Error('Solution failed verification');
  const strategy = winner || s.engine;
  const edges = meet as { posted: number; confirmed: number } | undefined;
  const peak = (memory as { peak?: number } | undefined)?.peak ?? 0;
  const pairedHF = s.engine === 'hf' && !!pull_phase;
  const reason =
    out.end === 'memory' && Array.isArray(errors) && errors.includes('memory (fuse)')
      ? 'memory (fuse)'
      : driverEnd(s, out.end);
  const extra: Metrics['extra'] = driverOnly(s) ? {} : s.extra;
  const summaries: Record<string, unknown> = {};
  let leader = '',
    maximum = -1;
  const rows = { ...(portfolio as Record<string, Summary> | undefined) };
  const generator = rows['hub-gen'] ?? rows.hub;
  const inspection = (generator?.stats?.details?.generation ?? generation) as
    Record<string, unknown> | undefined;
  if (inspection && !(generator?.stats?.details?.hub_phases ?? hub_phases)) {
    const prefixed = Object.fromEntries(Object.entries(inspection).map(([k, v]) => ['hubgen_' + k, v]));
    summaries['hub-gen-fwd'] = {
      nodes: 0,
      end: '',
      ms: 0,
      h0: 0,
      extra: {
        ...prefixed,
        hub_mode: true,
        hub_tier_seen: inspection.tier_seen,
        hub_eligible: inspection.eligible,
        hub_pool: inspection.pool,
        hub_scanned: inspection.scanned,
      },
    };
  }
  if (rows.hf?.stats || (s.engine === 'hf' && pull_phase)) {
    const metrics = rows.hf?.stats ?? s;
    const pull = metrics.details?.pull_phase as { end: string; stats: Metrics } | undefined;
    const base: Summary = rows.hf ?? { end: out.end, nodes: metrics.nodes, work: metrics.work, phases: [] };
    const { pull_phase: _, forward_ms: __, ...detail } = metrics.details ?? {};
    if (pull) {
      const result = {
        ...metrics,
        ms: Number(metrics.details?.forward_ms),
        work: metrics.work - pull.stats.work,
        details: detail,
      };
      rows.pull = {
        end: pull.end,
        nodes: pull.stats.nodes,
        work: pull.stats.work,
        phases: [],
        stats: pull.stats,
      };
      rows.toward = { ...base, work: result.work, stats: result };
    } else if (metrics.engine === 'pull') rows.pull = base;
    delete rows.hf;
    if (pairedHF) {
      leader = 'hf';
      maximum = 0;
      delete other.path_advisors;
    }
    // HF is an umbrella in the reference report. Only the two actual
    // search phases own expansions, samples and stored nodes.
    summaries.hf = {
      nodes: 0,
      end: '',
      ms: 0,
      extra: Object.fromEntries(
        Object.entries(metrics.extra).filter(([k]) => k.startsWith('target_') || k.startsWith('meet_')),
      ),
    };
  }
  if (rows.dive?.stats || (s.engine === 'dive' && !portfolio)) {
    const original = rows.dive?.stats ?? s;
    const { dive_trace: observation, ...details } = original.details ?? {};
    const trace = observation as
      (Pick<Metrics, 'nodes' | 'stored' | 'h0' | 'extra'> & { end: string }) | undefined;
    const { nodes, stored, h0 } = trace ?? original;
    const end = trace?.end ?? rows.dive?.end ?? out.end;
    const values = { ...original.extra, ...trace?.extra };
    if (trace) {
      // In paired mode the final recorder can belong to a different
      // participant than the reported solution.
      values.dive_free_dist = trace.extra.dive_free_dist ?? 0;
      values.dive_free_depth = trace.extra.dive_free_depth ?? 0;
    }
    const stats: Metrics = {
      ...original,
      nodes,
      stored,
      h0,
      extra: values,
      best_packed: -1,
      best_h: end === 'solved' ? 0 : h0,
      improvements: [],
      details: {
        ...details,
        dive_cells: [values.dive_cells_r1, values.dive_cells_r2],
        dive_pops: [values.dive_pops, values.dive_returns],
      },
    };
    rows.dive = { end, nodes, stats, work: original.work, phases: rows.dive?.phases ?? [] };
  }
  // Direct callers may run one native lane without a portfolio. Fill in
  // its recorder unless the paired, diagnostic or dive case already did.
  if (
    !portfolio &&
    (hub_phases ||
      generation ||
      (s.engine !== 'all' && !Object.keys(rows).length && !Object.keys(summaries).length))
  )
    rows[s.engine] = { nodes: s.nodes, work: s.work, phases: [], end: out.end, stats: s };
  splitHubReports(rows);
  for (const [name, item] of Object.entries(rows)) {
    const { stats, ...meta } = item;
    if (!stats) {
      summaries[name] = meta;
      continue;
    }
    const { stored, ms } = stats;
    // A probe reports through its own channel. In particular its visited
    // states are not a solved search lane or progress towards a solution.
    if (
      name === 'factor' ||
      name === 'pathdiag' ||
      name === 'tfwd' ||
      (name === 'hub-strata' && meta.end !== 'solved') ||
      ((name === 'hf' || name === 'toward') && meta.end === 'inapplicable')
    ) {
      const details =
        name === 'factor'
          ? {
              reason: meta.end === 'solved' ? '' : driverEnd(stats, meta.end),
              nodes: stats.nodes,
              ended_ms: ms,
            }
          : {};
      summaries[name] = {
        ...meta,
        end: '',
        ms: 0,
        nodes: 0,
        stored: 0,
        h0: 0,
        best_h: 0,
        best_packed: 0,
        progress: 0,
        last_improve_ms: 0,
        extra: details,
        native: { end: meta.end, nodes: stats.nodes, stored, ms, extra: stats.extra },
      };
      if (maximum < 0) {
        maximum = 0;
        leader = name;
      }
      continue;
    }
    // FA2 has a finish-only recorder. Its internal priority changes
    // are observable but do not vote in the common progress meter.
    const event = name === 'fa2';
    // FA2's shared ring has a recorder per slot. Slot zero owns the
    // published record even if another slot supplies the solution.
    const primary = event ? stats.details?.fa2_v2_end : undefined;
    const unstarted = event && (meta.end === 'inapplicable' || meta.end === 'unreachable');
    const status = unstarted
      ? ''
      : typeof primary === 'string'
        ? primary || 'solved'
        : endText(stats, meta.end);
    const h0 = event ? 0 : stats.h0,
      best_h = event ? 0 : (stats.best_h ?? h0),
      best_packed = unstarted ? 0 : event ? -1 : stats.best_packed,
      improvements = event ? [] : stats.improvements,
      samples = event ? undefined : stats.samples;
    const progress = h0 && best_h !== undefined ? Math.round((1 - best_h / h0) * 1000) / 1000 : 0;
    if (progress > maximum) {
      maximum = progress;
      leader = name;
    }
    const records = { ...stats.extra, ...stats.details };
    if (
      ['pull', 'dive', 'novelty', 'hub-pull', 'hub-gen'].includes(name) &&
      !(name === 'pull' && rows.toward)
    ) {
      const history = meta.phases.filter((entry) => entry.end !== undefined);
      const ends = history.length ? history.map((p) => p.end!) : [meta.end];
      if (name === 'dive') ends[ends.length - 1] = meta.end;
      records.cfg_end ??= ends.map((end) => (end === 'solved' ? '' : end));
      if (history.length > 1) {
        records.revives = history.length - 1;
        records.revive_ms = history.slice(1).map((p) => p.start);
      }
    }
    summaries[name] = {
      ...meta,
      end: status,
      ms,
      h0,
      best_h,
      best_packed,
      improvements,
      stored,
      samples,
      progress,
      last_improve_ms: improvements.at(-1)?.[0] ?? 0,
      ...(event
        ? {
            native: {
              h0: stats.h0,
              best_h: stats.best_h,
              best_packed: stats.best_packed,
              improvements: stats.improvements,
              samples: stats.samples,
            },
          }
        : {}),
      tracked_mb: Math.round(stats.bytes / 104857.6) / 10,
      extra: records,
    };
  }
  const advisors = Array.from({ length: 8 }, (_, i) => extra['advisor_' + i] ?? 0);
  const combined =
    (s.engine === 'macro' && extra.work_alternate !== undefined) ||
    (s.engine === 'fa2' && extra.fa2_turns !== undefined);
  const expanded = combined ? s.work : s.nodes;
  return {
    level,
    solved: !!route,
    ...(!route ? { reason } : {}),
    time_ms: Math.round(elapsed * 10) / 10,
    moves: solution?.length ?? 0,
    ...(route?.witness
      ? { playable_moves: route.commands.length, playable_pushes: route.actions.length }
      : {}),
    pushes: solution?.match(/[UDLR]/g)?.length ?? 0,
    nodes_expanded: expanded,
    peak_memory_mb: Math.ceil(Math.max(s.bytes, peak, measured) / 104857.6) / 10,
    solution,
    strategy,
    stats: {
      ...extra,
      ...counters(s),
      path_advisors: other.path_advisors ?? Array<number>(8).fill(0),
      plan_complete: extra.plan_complete === undefined ? undefined : !!extra.plan_complete,
      plan4_exp: extra.plan4_expanded,
      regrel_targets: extra.regrel_targets ?? 0,
      regrel_adjusted: extra.regrel_adjusted ?? 0,
      novel_moves: extra.novel,
      goal_macros: advisors[0],
      conn_advisor: advisors[1],
      room_advisor: advisors[2],
      advisors,
      h0: s.h0,
      best_h: s.best_h,
      best_packed: s.best_packed,
      improvements: s.improvements,
      nodes_per_sec: elapsed > 0 ? Math.round((expanded * 1000) / elapsed) : 0,
      portfolio: summaries,
      furthest: route ? strategy : leader || undefined,
      meet_posted: edges?.posted || extra.meet_posted || undefined,
      meet_confirmed: edges?.confirmed || extra.meet_confirmed || undefined,
      memory,
      meet,
      exchange,
      relay,
      errors,
      ...other,
    },
  };
}
