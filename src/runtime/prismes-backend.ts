import { fresh, observe, transition } from '../../experiments/sic-g03-r04/arc3-v3/engine.mjs';
import type { GameBackend } from './native-game-dispatcher.ts';

/** Only the worker owns the round. All game effects come from the original engine. */
export function createPrismesBackend(): GameBackend {
  let session: ReturnType<typeof fresh> | undefined;
  return {
    dispatch(request) {
      if (request.type === 'load') {
        if (request.code !== 'PRSM' || (request.level !== undefined && request.level !== 1)) {
          throw new Error('Prismes starts at level 1.');
        }
        session = fresh();
        return observe(session);
      }
      if (!session) throw new Error('Load Prismes first.');
      switch (request.type) {
        case 'restart':
          session = fresh(0, 0, session.fast);
          return observe(session);
        case 'reset':
          session = session.round.won
            ? fresh(0, 0, session.fast)
            : fresh(session.level, session.cleared, session.fast, session.step);
          return observe(session);
        case 'action': {
          if (request.actionId !== 6 || !request.data) throw new RangeError('Prismes requires ACTION6.');
          // The solver sees no actions after WIN. The manual host can still
          // click the trophy screen to restart or revisit an unlocked board.
          const result = transition(session, { id: 6, data: request.data });
          session = result.state;
          return result.observation;
        }
        default:
          throw new Error('Unsupported Prismes control.');
      }
    },
  };
}
