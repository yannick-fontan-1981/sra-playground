import type { GameObservation } from '../../runtime/browser-games.ts';
import type { GameBackend } from '../../runtime/native-game-dispatcher.ts';
import { HDDMGame, LEVELS } from './engine.mjs';

const MOVEMENT_FRAME_MS = 40;

/** Only rendered consequences and public run metadata cross the worker boundary. */
function observe(game: HDDMGame): GameObservation {
  const native = game.observe();
  const frame = native.frames[native.frames.length - 1];
  if (!frame) throw new Error('HDDM returned no stable frame.');
  return {
    gameCode: 'HDDM',
    frame,
    frames: native.frames,
    frameDurationsMs: native.frameDurationsMs,
    framesOnly: true,
    state: native.state,
    availableActionIds: native.available_actions.filter(id => id <= 7),
    canUndo: native.canUndo,
    canSelectLevel: true,
    level: native.level,
    levelCount: native.levelCount,
    levelsCompleted: native.levelsCompleted,
    defaultFps: 1000 / MOVEMENT_FRAME_MS,
    palette: [...native.palette],
    enginePerceptions: {
      grid: { columns: 7, rows: 9, cellWidthPx: 7, cellHeightPx: 7, originXPx: 14, originYPx: 1 },
    },
  };
}

function practice(game: HDDMGame, level: number): void {
  if (!Number.isInteger(level) || level < 1 || level > LEVELS.length)
    throw new RangeError('Unknown HDDM level.');
  game.practice(level - 1);
}

/** HDDM: the engine owns handles, weight, doors, supports, exchanges and progression. */
export function createHddmBackend(): GameBackend {
  let game: HDDMGame | undefined;
  return {
    dispatch(request) {
      if (request.type === 'load') {
        if (request.code !== 'HDDM') throw new Error('Unknown native game.');
        // Randomize the role-to-color assignment once; the RGB palette stays canonical.
        const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
        const next = new HDDMGame(LEVELS, { seed });
        // A normal campaign URL includes level=1. Explicit level selection,
        // including selectLevel(1), remains independent practice.
        if (request.level !== undefined && request.level !== 1) practice(next, request.level);
        game = next;
        return observe(game);
      }
      if (!game) throw new Error('Load HDDM first.');
      switch (request.type) {
        case 'action': {
          if (!Number.isInteger(request.actionId) || request.actionId < 1 || request.actionId > 7)
            throw new RangeError('HDDM accepts ACTION1–ACTION7.');
          if (request.actionId === 6 && (!request.data || !Number.isInteger(request.data.x)
            || !Number.isInteger(request.data.y) || request.data.x < 0 || request.data.y < 0
            || request.data.x > 63 || request.data.y > 63))
            throw new RangeError('ACTION6 requires pixel coordinates in 0–63.');
          // Space operates mechanisms and grip. Click a cursor to select it or toggle its grip.
          game.step(request.actionId === 5 ? 8 : request.actionId, request.data ?? {});
          return observe(game);
        }
        case 'undo':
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
          throw new Error('Unsupported HDDM control.');
      }
    },
  };
}

