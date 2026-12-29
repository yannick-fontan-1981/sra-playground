import { serveSearch, type Command } from './search-coordinator.ts';
import { pushSteps, type Push } from './push-portfolio.ts';
import { pushStep } from './push-step.ts';
import type { PushJob, PushReply } from './parallel-transport.ts';

const advance = serveSearch<PushJob, Push, PushReply>(function* (job, lease) {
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
  return { status: result.status, moves: result.moves, strategy: result.strategy, expanded: result.expanded };
});
self.onmessage = (event: MessageEvent<Command<PushJob, Push>>) => self.postMessage(advance(event.data));
