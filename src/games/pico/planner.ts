import { searchObserved, type NativeTransportOptions } from '../../gsa/transport/observed.ts';
import { readBoard } from './read.ts';

export type Request = Parameters<typeof readBoard>[0] & { experimental?: boolean };
export type Reply =
  | { status: 'budget' | 'deadlock' | 'failed' }
  | { status: 'solved'; strategy: string; steps: { action: number; player: number; boxes: number[] }[] };

/** Calculate from the same public position that the player is looking at.
 * Only a verified deadlock may trigger a recovery control. */
export async function preparePlayback(view: Request, options: NativeTransportOptions = {}): Promise<Reply> {
  const scene = readBoard(view);
  const decision = await searchObserved(scene, scene.start, 600, {
    ...options,
    experimental: view.experimental,
  });
  if (!decision) return { status: 'budget' };
  if ('deadlock' in decision) return { status: 'deadlock' };
  let state = scene.start;
  const steps = decision.moves.map((action) => {
    state = scene.step(state, action);
    return { action, player: state.player, boxes: state.boxes.slice().sort((a, b) => a - b) };
  });
  return { status: 'solved', steps, strategy: decision.strategy };
}
