import { EvidenceExchange } from './evidence-exchange.mjs';
import { ForecastHistory } from './forecast-arbiter.mjs';

// Listening is opt-in. Only a capability that knows how to interpret an
// observed action registers. An observed action never calls its own verifier.
export function collaboration(stream, additional = [], ranking) {
  // Withdraw peer learning independently of the ordinary pre/post
  // transaction. An open world investigation must still see its own return.
  const peers = stream !== 'private';
  const bus = new EvidenceExchange(peers ? stream : 'shared');
  const history = ranking ? new ForecastHistory() : undefined;
  let issued;
  return {
    competitive: ranking === 'skills',
    compare: history ? (b, bids, first) => history.compare(b, bids, first) : undefined,
    attach(pilot, members) {
      for (const [id, skill] of members) {
        if (peers && skill.learnFromPeer) {
          bus.subscribe('compose-' + id, {
            ready: () => skill.listening?.() ?? true,
            accept: (b, trial) => skill.watches?.(b, trial) ?? true,
            predict: (b, trial) => skill.peerForecast?.(b, trial),
            observe: (event) => skill.learnFromPeer(event),
          });
        }
      }
      if (peers && pilot.learnFromPeer) bus.subscribe('pilot', {
        predict: (b, trial) => pilot.peerForecast?.(b, trial.action),
        observe: ({ before, after, trial, credit }) =>
          pilot.learnFromPeer(before, trial.action, after, credit),
      });
      for (const [id, listener] of additional) bus.subscribe(id, listener);
    },
    boundary() {
      bus.boundary();
      history?.boundary();
      for (const [, listener] of additional) listener.boundary?.();
    },
    issue(b, vote, author, ranking) {
      issued = vote;
      const proposals = [...(ranking?.ranked ?? []), ...(vote.forecasts ?? [])];
      const arbitration = ranking || vote.forecasts ? {
        ...(ranking?.previous ? { previous: ranking.previous } : {}),
        deferred: !!ranking?.defer && author === 'pilot',
        forecastChanged: !!vote.forecastChanged,
        speakerChanged: (ranking?.index ?? 0) !== 0,
      } : undefined;
      return { ...vote, exchange: bus.submit(b, author, vote, proposals, arbitration) };
    },
    async settle(next, verdict, effects) {
      await bus.settle(next, verdict, effects);
      history?.record(issued, verdict);
      issued = undefined;
      return verdict;
    },
    receipt: () => bus.receipt,
  };
}
