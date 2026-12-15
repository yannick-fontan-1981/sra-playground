import type { GameObservation } from '../../runtime/browser-games.ts';
import type { GameBackend } from '../../runtime/native-game-dispatcher.ts';
import { HDL3Game } from './engine.mjs';
import { LEVELS } from './levels.mjs';
import { PALETTE } from './render.mjs';

const MOVEMENT_FRAME_MS = 50;

/** Only rendered consequences and public run metadata cross the worker boundary. */
function observe(game: HDL3Game): GameObservation {
  const native = game.observe();
  const frame = native.frames[native.frames.length - 1];
  if (!frame) throw new Error('HDL3 returned no stable frame.');
  return {
    gameCode: 'HDL3',
    frame,
    frames: native.frames,
    frameDurationsMs: native.frameDurationsMs,
    framesOnly: true,
    state: native.state,
    availableActionIds: [...native.available_actions],
    canUndo: native.canUndo,
    canSelectLevel: true,
    level: native.level,
    levelCount: native.levelCount,
    levelsCompleted: native.levelsCompleted,
    defaultFps: 1000 / MOVEMENT_FRAME_MS,
    palette: [...PALETTE],
    enginePerceptions: {
      grid: { columns: 12, rows: 12, cellWidthPx: 5, cellHeightPx: 5, originXPx: 2, originYPx: 2 },
    },
  };
}

function practice(game: HDL3Game, level: number): void {
  if (!Number.isInteger(level) || level < 1 || level > LEVELS.length)
    throw new RangeError('Unknown HDL3 level.');
  game.practice(level - 1);
}

/** Handle Interlock: the engine resolves moves, animation, credit and progression. */
export function createHdl3Backend(): GameBackend {
  let game: HDL3Game | undefined;
  return {
    dispatch(request) {
      if (request.type === 'load') {
        if (request.code !== 'HDL3') throw new Error('Unknown native game.');
        const next = new HDL3Game(LEVELS);
        // A normal campaign URL includes level=1. Explicit level selection,
        // including selectLevel(1), remains independent practice.
        if (request.level !== undefined && request.level !== 1) practice(next, request.level);
        game = next;
        return observe(game);
      }
      if (!game) throw new Error('Load HDL3 first.');
      switch (request.type) {
        case 'action': {
          if (!Number.isInteger(request.actionId) || request.actionId < 1 || request.actionId > 7)
            throw new RangeError('HDL3 accepts ACTION1–ACTION7.');
          if (request.actionId === 6 && (!request.data || !Number.isInteger(request.data.x)
            || !Number.isInteger(request.data.y) || request.data.x < 0 || request.data.y < 0
            || request.data.x > 63 || request.data.y > 63))
            throw new RangeError('ACTION6 requires pixel coordinates in 0–63.');
          game.step(request.actionId, request.data ?? {});
          return observe(game);
        }
        case 'undo':
          // The winning move is reversible, including a campaign's final room.
          game.step(7);
          return observe(game);
        case 'reset':
          game.reset();
          return observe(game);
        case 'restart':
          game.reset({ full: true });
          return observe(game);
        case 'selectLevel':
          practice(game, request.level);
          return observe(game);
        default:
          throw new Error('Unsupported HDL3 control.');
      }
    },
  };
}
