import { revivingService } from './revive-search.ts';
import { pushSteps, type Push } from './push-portfolio.ts';
import { pushStep } from './push-step.ts';
import type { PushJob, PushReply } from './parallel-transport.ts';

export function reviveTransport(job: PushJob, phase: number): PushJob | undefined {
  if (job.mode !== 'features') return;
  const policies = job.tuning?.policies?.slice() ?? ['macro', 'pull', 'novelty'];
  policies.push(...policies.splice(0, phase % policies.length));
  const previous = job.tuning?.experiments;
  return {
    ...job,
    tuning: {
      ...job.tuning,
      policies,
      experiments: {
        ...previous,
        reverseTypesEvery: previous?.reverseTypesEvery ?? 4,
        accessNovelty: true,
        pairNovelty: phase % 2 === 1,
        reverseWalks: {
          after: 128,
          count: 4,
          length: 16,
          ...previous?.reverseWalks,
          seed: (phase * 2654435761) >>> 0,
        },
      },
    },
  };
}

export function revivingTransportService() {
  return revivingService<PushJob, Push, PushReply>(function* (job, lease) {
    const { goals, directions, start, limit, mode, tuning } = job;
    const floor = new Set(job.floor);
    const result = yield* pushSteps(
      {
        floor,
        goals,
        directions,
        step: pushStep(floor, directions),
        solved: (s) => s.boxes.every((p) => goals.includes(p)),
      },
      start,
      limit,
      mode,
      { ...tuning, lease },
    );
    if (result.status !== 'solved') return result;
    const { status, moves, strategy, expanded } = result;
    return { status, moves, strategy, expanded };
  }, reviveTransport);
}
