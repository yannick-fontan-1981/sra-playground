import { serveSearch, type Command } from '../gsa/search-coordinator.ts';
import { pushSteps, type Push } from '../gsa/push-portfolio.ts';
import { pushStep } from '../gsa/push-step.ts';
import type { RelayJob, RelayAnswer } from './relay-team.ts';
import { relayTransportSteps } from './relay-transport.ts';
import { experimentalLanes } from '../gsa/parallel-transport.ts';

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
  if (variant !== 'retarget') return yield* relayTransportSteps(space, start, limit, lease, variant);
  // Reserve four fifths for an uninterrupted frontier. Release the entire
  // target graph before starting that phase, even if its search was cut off.
  const probe = Math.floor(limit / 5);
  const remaining = job.remaining ?? 0;
  if (probe) {
    const trial = relayTransportSteps(space, start, probe, lease, variant);
    for (;;) {
      const step = trial.next();
      if (step.done) {
        if (step.value && step.value.moves.length <= remaining) return step.value;
        break;
      }
      yield { ...step.value, stored: lease.bytes, request: lease.bytes };
    }
  }
  const tuning = experimentalLanes(space, start, remaining)[0]!.job.tuning;
  const search = pushSteps(space, start, limit - probe, 'features', { ...tuning, lease });
  for (;;) {
    const step = search.next();
    const expanded = probe + step.value.expanded;
    if (step.done) {
      if (step.value.status !== 'solved') return;
      return { strategy: 'retarget-base', moves: step.value.moves, expanded };
    }
    yield { ...step.value, expanded };
  }
});
self.onmessage = (event: MessageEvent<Command<RelayJob, Push>>) => self.postMessage(advance(event.data));
