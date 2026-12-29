import { coordinate, type Lane } from './search-coordinator.ts';
import type { Push, PushSpace, TransportMode, Tuning } from './push-portfolio.ts';
import type { State } from './push-step.ts';

// The worker receives only cloneable graph data. This adapter assumes
// paired axes, interchangeable loads, and one slot per destination.
export type PushJob = {
  floor: number[];
  goals: number[];
  directions: number[];
  start: State;
  mode: TransportMode;
  limit: number;
  tuning?: Omit<Tuning, 'lease'>;
};
export type PushReply =
  | { status: 'solved'; moves: number[]; strategy: string; expanded: number }
  | { status: 'budget' | 'exhausted'; expanded: number };

export function transportLanes(b: PushSpace, start: State, threads: number): Lane<PushJob>[] {
  const data = { floor: [...b.floor], goals: b.goals, directions: [...b.directions], start };
  const lanes: Lane<PushJob>[] = [];
  function add(mode: TransportMode, limit: number, share: number, tuning?: PushJob['tuning']) {
    lanes.push({
      job: { ...data, mode, limit, tuning },
      share,
      channel: mode === 'features' ? 'push' : undefined,
    });
  }
  // Small graphs get two exact searches. A large graph cannot use their
  // representation, so allocate its entire budget to feature search.
  const wide = b.floor.size > 256 || b.directions.length > 16 || start.boxes.length > 30;
  const extras = wide ? Math.max(2, Math.min(4, threads)) : Math.min(2, Math.max(0, threads - 2));
  if (!wide) {
    add('least-actions', 330000, 40);
    add('compact', 270000 - 15000 * extras, 35);
  }
  const limit = wide ? Math.floor(600000 / extras) : 15000;
  if (extras > 0)
    add('features', limit, 13, {
      policies: ['macro', 'novelty', 'fa2', 'full', 'toward', 'pull'],
      experiments: {
        corral: 'grow',
        linkedZones: true,
        sideMatching: true,
        diagonal: true,
        projectionLimit: 32,
        accessNovelty: true,
        festivalOrder: true,
        planIndex: 2,
        hubRace: 'rooms',
      },
    });
  if (extras > 1)
    add('features', limit, 12, {
      policies: ['dive', 'hub-pull', 'hub-gen', 'hf', 'toward'],
      experiments: {
        corral: 'frontier',
        lazyCluster: true,
        sideMatching: true,
        pullZone: true,
        projectionLimit: 24,
        diveA: true,
        bestAncestor: true,
        hubRace: 'midpoint',
        unweightedHF: true,
      },
    });
  if (extras > 2)
    add('features', limit, 12, {
      policies: ['pull', 'hf'],
      experiments: {
        corral: 'maximal',
        diagonal: true,
        projectionLimit: 48,
        singleAdvisor: true,
        fixedTarget: true,
      },
    });
  if (extras > 3)
    add('features', limit, 12, {
      policies: ['reverse', 'fa2', 'novelty'],
      experiments: { accessNovelty: true, planIndex: 1 },
    });
  return lanes;
}

export function parallelTransport(
  b: PushSpace,
  start: State,
  remaining: number,
  options: {
    worker?: () => Worker;
    threads?: number;
    bytes?: number;
    signal?: AbortSignal;
  } = {},
) {
  const threads = options.threads ?? globalThis.navigator?.hardwareConcurrency ?? 2;
  const lanes = transportLanes(b, start, threads);
  return coordinate<PushJob, Push, PushReply>({
    lanes,
    bytes: options.bytes ?? 192 * 1024 * 1024,
    signal: options.signal,
    prefer: lanes[0]?.job.mode === 'least-actions' ? 0 : undefined,
    worker:
      options.worker ??
      (() => new Worker(new URL('./transport-worker.ts', import.meta.url), { type: 'module' })),
    accept(result) {
      if (result.status !== 'solved') return result.status === 'exhausted';
      if (result.moves.length > remaining) return false;
      let state = start;
      for (const id of result.moves) {
        if (!Number.isInteger(id) || id < 1 || id > b.directions.length || b.solved(state)) return false;
        const next = b.step(state, id);
        if (state === next) return false;
        state = next;
      }
      return b.solved(state);
    },
  });
}
