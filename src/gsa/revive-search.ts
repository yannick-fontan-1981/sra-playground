import { serveSearch, type Command, type Lease, type Reply, type Search } from './search-coordinator.ts';
import { batchSize, proofTable, type ProofTable } from './deadlock-proofs.ts';

// A worker keeps its reservation and its identity in the coordinator.
// A failed phase drops its frontier before sleeping. The proof cache
// survives across phases with the same rules and goal.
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
  // The job owns the certificates. A change of queue order keeps the
  // transition model, including all already verified closed sets.
  let proofs: ProofTable | undefined;
  const create = () =>
    serveSearch<J, A, R>((job, lease) => {
      lease.proofs = proofs;
      return run(job, lease);
    });
  let advance = create(),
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
      proofs = command.exchange ? proofTable(command.exchange.mode) : undefined;
      phase = quick = spent = request = 0;
      denied = false;
      begun = now();
    }
    if (!original) throw Error('No active job');
    denied ||= command.lease.bytes < request;
    if (command.exchange) proofs?.receive(command.exchange.proofs, command.exchange.hints);
    let reply = advance({ job: command.job, lease: command.lease });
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
      const previous = reply.exchange;
      advance = create();
      if (now() - begun < 250) await sleep(Math.min(1000, 20 * 2 ** Math.min(quick++, 6)));
      else quick = 0;
      begun = now();
      request = 0;
      denied = false;
      reply = advance({
        job: { ...next, limit: original.limit - spent },
        lease: command.lease,
      });
      if (previous && reply.exchange) {
        const update = reply.exchange;
        update.accepted += previous.accepted;
        update.rejected += previous.rejected;
        update.hits += previous.hits;
        update.proofs = previous.proofs.concat(update.proofs).slice(0, batchSize);
        if (previous.hints) update.hints = previous.hints.concat(update.hints ?? []).slice(0, batchSize);
      }
    }
  };
}
