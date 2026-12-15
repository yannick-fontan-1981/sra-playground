import type { NativeAuthorityTransition } from '../../logos-engine/v6-native-authority.ts';
import { identity } from '../inner-voice-proofs.ts';
import { observedCommandKey } from '../observed-command-frontier.ts';
import type { Trial } from './contrasts.ts';

type Stamp = Pick<NativeAuthorityTransition['before'],
  'observation_ref' | 'level_epoch' | 'revision' | 'levels_completed' | 'state'>;
type Executed = Pick<NativeAuthorityTransition, 'command'> & { before: Stamp; after: Stamp };

// The caller supplies only measured fields for one question. Never infer
// success from the ticket, a prediction or the absence of a pixel change.
export function projectTransition(
  { before, after, command }: Executed,
  measurement: Pick<Trial, 'role' | 'before' | 'outcome'>,
) {
  const session = (s: Stamp) => {
    const marker = ':epoch:' + s.level_epoch + ':revision:' + s.revision + ':frame:';
    const i = s.observation_ref.lastIndexOf(marker);
    return i > 0 && i + marker.length < s.observation_ref.length ? s.observation_ref.slice(0, i) : undefined;
  };
  const id = session(before);
  if (!id || session(after) !== id || !Number.isSafeInteger(before.level_epoch) || before.level_epoch < 0)
    return { status: 'unbound' } as const;
  if (before.level_epoch !== after.level_epoch || before.levels_completed !== after.levels_completed ||
      after.state === 'WIN' || after.state === 'GAME_OVER')
    return { status: 'boundary' } as const;
  if (!Number.isSafeInteger(before.revision) || before.revision < 0 ||
      !Number.isSafeInteger(after.revision) || after.revision !== before.revision + 1)
    return { status: 'gap' } as const;
  if (!command.action_ref || (command.action_ref === 'ACTION6' &&
      ![command.data.x, command.data.y].every(Number.isSafeInteger)))
    return { status: 'unbound' } as const;
  const origin = { before: before.observation_ref, after: after.observation_ref };
  const trial: Trial = {
    scope: id + ':epoch:' + before.level_epoch,
    revision: after.revision,
    source: identity(origin),
    command: command.action_ref,
    role: measurement.role,
    before: measurement.before,
    ...(measurement.outcome === undefined ? {} : { outcome: measurement.outcome }),
  };
  // Retain exact click coordinates for audit without using them as command classes.
  return { status: 'observed', trial, issued: observedCommandKey(command) } as const;
}
