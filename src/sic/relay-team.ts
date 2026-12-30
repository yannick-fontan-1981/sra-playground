import { coordinate } from '../gsa/search-coordinator.ts';
import type { ProofMode } from '../gsa/deadlock-proofs.ts';
import type { Push, PushSpace } from '../gsa/push-portfolio.ts';
import type { State } from '../gsa/push-step.ts';
import { createTransportPortfolio } from './transport-portfolio.ts';
import type { RelayVariant } from './relay-transport.ts';

export type RelayJob = {
  floor: number[];
  directions: number[];
  goals: number[];
  start: State;
  limit: number;
  remaining: number;
  variant: RelayVariant;
};
export type RelayAnswer = { strategy: string; moves: number[]; expanded: number } | undefined;
export type RelayTeamOptions = {
  trials?: readonly { variant: RelayVariant; proofs?: ProofMode | false; limit?: number; share?: number }[];
  bytes?: number;
  worker?: (index: number) => Worker;
  signal?: AbortSignal;
  timeoutMs?: number;
};

// Independent compositions keep paths private. Only certificates and
// scoring hints for the same original problem cross this boundary.
export function relayTeam(b: PushSpace, start: State, remaining: number, options: RelayTeamOptions = {}) {
  const scene = { floor: [...b.floor], directions: [...b.directions], goals: b.goals, start };
  const scope = JSON.stringify(['relay/v1', scene]);
  const trials: NonNullable<RelayTeamOptions['trials']> = options.trials ?? [
    { variant: 'anytime' },
    { variant: 'retarget', proofs: 'read' },
  ];
  const lanes = trials.map(({ variant, proofs, limit = 60000, share = 1 }) => {
    if (!Number.isSafeInteger(limit) || limit < 1) throw RangeError('Invalid trial limit');
    return {
      job: { ...scene, variant, limit, remaining },
      share,
      proofScope: proofs === false ? undefined : scope,
      proofMode: proofs || undefined,
    };
  });
  return coordinate<RelayJob, Push, RelayAnswer>({
    lanes,
    bytes: options.bytes ?? 192 * 1024 * 1024,
    signal: options.signal,
    timeoutMs: options.timeoutMs ?? 90000,
    worker:
      options.worker ?? (() => new Worker(new URL('./relay-worker.ts', import.meta.url), { type: 'module' })),
    accept(plan, index) {
      if (!plan || plan.expanded > lanes[index]!.job.limit || plan.moves.length > remaining) return false;
      let s = start;
      for (const id of plan.moves) {
        if (!Number.isInteger(id) || id < 1 || id > b.directions.length || b.solved(s)) return false;
        const next = b.step(s, id);
        if (next === s) return false;
        s = next;
      }
      return b.solved(s);
    },
  });
}
export function createRelayTeamPortfolio(options: RelayTeamOptions = {}) {
  return createTransportPortfolio(async (scene, remaining) => {
    const { result, stats } = await relayTeam(scene, scene.start, remaining, options);
    return result && { ...result, workers: stats };
  }, true);
}
