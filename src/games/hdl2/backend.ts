import type { GameObservation } from '../../runtime/browser-games.ts';
import type { GameBackend } from '../../runtime/native-game-dispatcher.ts';
import HDL2Game from './campaign.mjs';
import levels from './levels.mjs';
import { PALETTE } from './render.mjs';

const FRAME_DURATION_MS = 160;

/** Publish only native frames and public run metadata; the worker owns the physics. */
function observe(game: HDL2Game, animate = true): GameObservation {
  const native = game.observe();
  const frame = native.frame[native.frame.length - 1];
  if (!frame) throw new Error('HDL2 returned no stable frame.');
  const frames = animate ? native.frame : [frame];
  return {
    gameCode: 'HDL2',
    frame,
    frames,
    frameDurationsMs: frames.map((_, index) => index === frames.length - 1 ? 0 : FRAME_DURATION_MS),
    framesOnly: true,
    state: native.state,
    availableActionIds: [...native.available_actions],
    canUndo: native.state === 'NOT_FINISHED' && game.engine.canUndo,
    canSelectLevel: true,
    level: game.engine.state.levelIndex + 1,
    levelCount: levels.length,
    levelsCompleted: native.levels_completed,
    defaultFps: 1000 / FRAME_DURATION_MS,
    palette: [...PALETTE],
    enginePerceptions: {
      grid: { columns: 12, rows: 12, cellWidthPx: 5, cellHeightPx: 5, originXPx: 2, originYPx: 1 },
    },
  };
}

function practice(game: HDL2Game, level: number): void {
  if (!Number.isInteger(level) || level < 1 || level > levels.length) throw new RangeError('Unknown HDL2 level.');
  game.practice(level - 1);
}

/** Handle Labyrinth: native frames and controls for eight cooperative Sokoban rooms. */
export function createHdl2Backend(): GameBackend {
  let game: HDL2Game | undefined;
  return {
    dispatch(request) {
      if (request.type === 'load') {
        if (request.code !== 'HDL2') throw new Error('Unknown native game.');
        const next = new HDL2Game(levels);
        // The player writes level=1 into a normal campaign URL; a reload must
        // keep that entry point as the complete eight-room campaign.
        if (request.level !== undefined && request.level !== 1) practice(next, request.level);
        game = next;
        return observe(game);
      }
      if (!game) throw new Error('Load HDL2 first.');
      switch (request.type) {
        case 'action': {
          if (!Number.isInteger(request.actionId) || request.actionId < 1 || request.actionId > 7)
            throw new RangeError('HDL2 accepts ACTION1–ACTION7.');
          if (request.actionId === 6 && (!request.data || !Number.isInteger(request.data.x)
            || !Number.isInteger(request.data.y) || request.data.x < 0 || request.data.y < 0
            || request.data.x > 63 || request.data.y > 63))
            throw new RangeError('ACTION6 requires pixel coordinates in 0–63.');
          if (game.status !== 'NOT_FINISHED') return observe(game, false);
          game.step(request.actionId, request.data ?? {});
          return observe(game);
        }
        case 'undo':
          if (game.status !== 'NOT_FINISHED') return observe(game, false);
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
          throw new Error('Unsupported HDL2 control.');
      }
    },
  };
}
