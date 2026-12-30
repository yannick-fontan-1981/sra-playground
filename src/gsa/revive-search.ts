import { serveSearch, type Command, type Lease, type Reply, type Search } from './search-coordinator.ts';

// A worker keeps its reservation and its identity in the coordinator.
// A failed phase drops its frontier before sleeping. Only coordinator
// publications survive. The parent can still terminate a sleeping worker.
export function revivingService<
  J extends { limit: number },
  A,
  R extends { expanded: number; status: string },
>(
  run: (job: J, lease: Lease<A>) => Search<A, R>,
  vary: (job: J, phase: number) => J | undefined,
  {
    retries = 3,
    now = () => performance.now(),
    sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)),
  } = {},
) {
  if (!Number.isSafeInteger(retries) || retries < 0) throw RangeError('Invalid revival count');
  let advance = serveSearch(run),
    original: J | undefined,
    phase = 0,
    quick = 0,
    begun = 0,
    spent = 0,
    denied = false,
    request = 0;
  return async (command: Command<J, A>): Promise<Reply<A, R>> => {
    if (command.job !== undefined) {
      original = command.job;
      phase = quick = spent = request = 0;
      denied = false;
      begun = now();
    }
    if (!original) throw Error('No active job');
    denied ||= command.lease.bytes < request;
    let reply = advance(command);
    for (;;) {
      const expanded = spent + reply.value.expanded;
      if (!Number.isSafeInteger(expanded) || expanded < spent || expanded > original.limit)
        throw Error('Invalid phase accounting');
      if (!reply.done) {
        request = reply.value.request;
        return { ...reply, value: { ...reply.value, expanded } };
      }
      const next =
        reply.value.status === 'budget' && denied && phase < retries && expanded < original.limit
          ? vary(original, phase + 1)
          : undefined;
      if (!next) {
        original = undefined;
        return { ...reply, value: { ...reply.value, expanded } };
      }
      spent = expanded;
      phase++;
      advance = serveSearch(run);
      if (now() - begun < 250) await sleep(Math.min(1000, 20 * 2 ** Math.min(quick++, 6)));
      else quick = 0;
      begun = now();
      request = 0;
      denied = false;
      reply = advance({
        job: { ...next, limit: original.limit - spent },
        lease: command.lease,
        exchange: command.exchange,
      });
    }
  };
}
