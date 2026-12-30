import { serveSearch, type Command } from '../gsa/search-coordinator.ts';
import type { Push } from '../gsa/push-portfolio.ts';
import { pushStep } from '../gsa/push-step.ts';
import type { RelayJob, RelayAnswer } from './relay-team.ts';
import { relayTransportSteps } from './relay-transport.ts';

const advance = serveSearch<RelayJob, Push, RelayAnswer>(function* (job, lease) {
  const floor = new Set(job.floor);
  const { directions, goals, start, limit, variant } = job;
  const space = {
    floor,
    directions,
    goals,
    step: pushStep(floor, directions),
    solved: (s: typeof start) => s.boxes.every((x) => goals.includes(x)),
  };
  return yield* relayTransportSteps(space, start, limit, lease, variant);
});
self.onmessage = (event: MessageEvent<Command<RelayJob, Push>>) => self.postMessage(advance(event.data));
