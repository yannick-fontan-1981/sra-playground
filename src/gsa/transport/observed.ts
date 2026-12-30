import { verifyContinuation } from '../verified-continuation.ts';
import { finish, type Report } from '../search-coordinator.ts';
import type { PushSpace } from '../push-portfolio.ts';
import type { State } from '../push-step.ts';
import { World, observeGraph, type TransportProblem } from './world.ts';
import { resolveOptions, type Selection } from './options.ts';
import { parallelPortfolio, portfolio, type ParallelOptions } from './portfolio.ts';
import type { Outcome } from './run.ts';
import type { Summary } from './portfolio-state.ts';
import type { Sharing } from './sharing.ts';
import type { MemoryGovernor } from './memory.ts';
import { hasSuppliers, immobilized } from './residual.ts';
export type TransportDecision =
  { moves: number[]; strategy: string; workers?: Report } | { deadlock: string; expanded: number };

export interface NativeTransportOptions {
  experimental?: boolean;
  settings?: Selection;
  worker?: ParallelOptions['worker'];
  signal?: AbortSignal;
  observe?: (outcome: Outcome) => void;
}

function report(out: Outcome): Report {
  const { extra, details } = out.stats;
  const memory = details?.memory as ReturnType<MemoryGovernor['report']>;
  const exchange = details?.exchange as Sharing['stats'];
  const results = Object.values(details?.portfolio as Record<string, Summary>);
  return {
    started: extra.sessions ?? 0,
    finished: results.filter((x) => x.end !== 'stopped').length,
    failed: (details?.errors as string[])?.length ?? 0,
    grants: memory.grants,
    released: memory.released,
    peak: memory.peak,
    forwarded: exchange.forwarded,
    timeouts: results.filter((x) => x.end === 'timeout').length,
    proofsSent: exchange.proofs,
    proofsAccepted: exchange.accepted,
    proofHits: exchange.hits,
    proofsRejected: exchange.rejected,
  };
}

/** Independent closure check, used only after the strategies found no
 * witness. A cutoff, a rejected move or a heuristic failure is inconclusive. */
export function closedRoot(w: World, limit: number, stopped?: () => boolean) {
  const stack = [w.start],
    seen = new Set([w.key(w.start)]);
  let expanded = 0;
  for (const s of stack) {
    if (stopped?.() || expanded >= limit || w.solved(s.boxes)) return;
    expanded++;
    for (const { state } of w.steps(s)) {
      const k = w.key(state);
      if (seen.has(k)) continue;
      if (seen.size >= limit) return;
      seen.add(k);
      stack.push(state);
    }
  }
  return { deadlock: 'closed-component', expanded };
}

/** This boundary is shared by the player and the SRA family. Only the
 * graph and the allowed work cross a worker boundary. */
export async function searchGraph(
  problem: TransportProblem,
  remaining: number,
  options: NativeTransportOptions = {},
): Promise<TransportDecision | undefined> {
  if (!Number.isSafeInteger(remaining) || remaining < 1 || options.signal?.aborted) return;
  const cfg = resolveOptions({
    mem: 512,
    procs: Math.min(3, globalThis.navigator?.hardwareConcurrency || 3),
    nodes: 48000,
    t: 90,
    ...options.settings,
    ...(options.experimental ? { strategy: 'fa2', 'fa2-lane-solo': true } : {}),
  });
  let w: World;
  try {
    w = new World(problem, cfg['close-holes']);
  } catch (error) {
    if (error instanceof Error && error.message === 'Unsatisfiable detached component')
      return { deadlock: 'detached', expanded: 0 };
    throw error;
  }
  if (w.solved(w.start.boxes)) return;
  if (immobilized(w, w.start, cfg).misplaced) return { deadlock: 'frozen', expanded: 0 };
  if (!hasSuppliers(w, w.start.boxes, w.goals, [])) return { deadlock: 'missing-supplier', expanded: 0 };
  const worker =
    options.worker ??
    (typeof Worker === 'undefined'
      ? undefined
      : () => new Worker(new URL('./browser-worker.ts', import.meta.url), { type: 'module' }));
  const opts = { signal: options.signal, maxCommands: remaining, ceiling: cfg.nodes || undefined };
  const out = worker ? await parallelPortfolio(w, cfg, { ...opts, worker }) : finish(portfolio(w, cfg, opts));
  options.observe?.(out);
  if (options.signal?.aborted || out.end === 'canceled') return;
  if (!out.route) {
    if (out.end === 'observed' || out.end === 'memory') return;
    return closedRoot(w, Math.min(cfg.nodes || 8192, 8192), () => !!options.signal?.aborted);
  }
  if (out.route.commands.length > remaining) return;
  const winner = out.stats.details?.winner ?? out.stats.engine;
  return { moves: out.route.commands, strategy: 'transport/' + winner, workers: report(out) };
}

export async function searchObserved(
  scene: PushSpace,
  start: State,
  remaining: number,
  options: NativeTransportOptions = {},
): Promise<TransportDecision | undefined> {
  if (remaining < 1 || scene.solved(start) || options.signal?.aborted) return;
  const result = await searchGraph(observeGraph(scene, start), remaining, options);
  if (!result || 'deadlock' in result) return result;
  // A valid graph route must also execute under the public transition API.
  const proof = verifyContinuation(start, result.moves, remaining, (s, id) => {
    const next = scene.step(s, id);
    return next === s ? undefined : next;
  }, (s) => scene.solved(s));
  if (proof) return result;
}
