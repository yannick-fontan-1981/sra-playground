import { EvidenceExchange } from './evidence-exchange.mjs';

// Listening is opt-in. Only a capability that knows how to interpret an
// observed action registers. An observed action never calls its own verifier.
export function collaboration(stream, additional = []) {
  const bus = new EvidenceExchange(stream);
  return {
    attach(pilot, members) {
      for (const [id, skill] of members) {
        if (skill.learnFromPeer) {
          bus.subscribe('compose-' + id, {
            accept: (b, trial) => skill.watches?.(b, trial) ?? true,
            predict: (b, trial) => skill.peerForecast?.(b, trial),
            observe: (event) => skill.learnFromPeer(event),
          });
        }
      }
      if (pilot.learnFromPeer) bus.subscribe('pilot', {
        predict: (b, trial) => pilot.peerForecast?.(b, trial.action),
        observe: ({ before, after, trial, credit }) =>
          pilot.learnFromPeer(before, trial.action, after, credit),
      });
      for (const [id, listener] of additional) bus.subscribe(id, listener);
    },
    boundary() {
      bus.boundary();
      for (const [, listener] of additional) listener.boundary?.();
    },
    issue(b, vote, author, proposals, arbitration) {
      return { ...vote, exchange: bus.submit(b, author, vote, proposals, arbitration) };
    },
    async settle(next, verdict, effects) {
      await bus.settle(next, verdict, effects);
      return verdict;
    },
    receipt: () => bus.receipt,
  };
}
