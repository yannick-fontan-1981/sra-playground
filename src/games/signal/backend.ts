import type { GameBackend } from '../../runtime/native-game-dispatcher.ts';
import { apply, begin, campaign, complete, layout, signalSide, type Kind, type Round } from './round.ts';
import { draw, palette } from './draw.ts';

// The optional single-room configuration is for paired laboratory trials.
// The production dispatcher always starts a complete game.
export function createSignalBackend(kind: Kind, room?: { level: number; seed: number; side: 0 | 1 }): GameBackend {
  let level = 1,
    cleared = 0,
    history: Round[] = [];
  const size = room ? 1 : campaign.length;
  const prepare = () => (room ? { ...layout(kind, room.level, room.seed), side: room.side } : layout(kind, level));
  let board = prepare(),
    current = begin(board),
    loaded = false;
  function reset() {
    board = prepare();
    current = begin(board);
    history = [];
  }
  function observe(animation: number[][][] = []) {
    const frame = draw(board, current),
      done = cleared === size;
    const state = done ? 'WIN' : current.energy ? 'NOT_FINISHED' : 'GAME_OVER';
    return {
      frame,
      enginePerceptions: { signalSide: signalSide(board, current) } as const,
      frames: [...animation, frame],
      frameDurationsMs: [...animation.map((_, i) => (i ? 380 : 130)), 0],
      gameCode: kind,
      availableActionIds: state === 'NOT_FINISHED' ? [6] : [],
      state,
      level,
      levelCount: size,
      levelsCompleted: cleared,
      canUndo: history.length > 0 && !done,
      canSelectLevel: false,
      defaultFps: 24,
      palette: [...palette],
    };
  }
  return {
    dispatch(request) {
      if (request.type === 'load') {
        if (request.code !== kind || (request.level !== undefined && request.level !== 1))
          throw Error('Start at level one.');
        loaded = true;
        level = 1;
        cleared = 0;
        reset();
        return observe();
      }
      if (!loaded) throw Error('Load a game first.');
      if (request.type === 'restart' || request.type === 'reset') {
        if (request.type === 'restart' || cleared === size) {
          level = 1;
          cleared = 0;
        }
        reset();
        return observe();
      }
      if (request.type === 'undo' && history.length && cleared !== size) {
        current = history.pop()!;
        return observe();
      }
      if (request.type !== 'action' || request.actionId !== 6 || !request.data)
        throw Error('Select a key on the panel.');
      const { x, y } = request.data;
      if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x > 63 || y > 63)
        throw Error('Outside the board.');
      const index = board.points.findIndex(([l, t]) => x >= l && x < l + 13 && y >= t && y < t + 12);
      if (!current.available[index] || !current.energy || cleared === size) return observe();
      const before = current;
      history.push(before);
      current = apply(board, current, index);
      const animation = [draw(board, before, index), draw(board, current, index, true)];
      if (complete(board, current)) {
        cleared = level;
        if (level < size) {
          level++;
          reset();
        }
      }
      return observe(animation);
    },
  };
}
