import type { GameObservation } from '../../runtime/browser-games.ts';
import { board } from './board.ts';

// Interpret only the displayed cells. No level number, solution or undo stack.
export function readBoard({
  frame,
  enginePerceptions,
}: Pick<GameObservation, 'frame' | 'enginePerceptions'>) {
  const g = enginePerceptions?.grid;
  if (!g) throw Error('Missing grid');
  const rows: string[] = [];
  for (let r = 0; r < g.rows; r++) {
    let row = '';
    for (let c = 0; c < g.columns; c++) {
      const x = g.originXPx + c * g.cellWidthPx,
        y = g.originYPx + r * g.cellHeightPx;
      const tile = frame[y]![x],
        pawn = frame[y + 1]![x + 1] === 0;
      switch (tile) {
        case 3:
          row += '#';
          break;
        case 12:
          row += '$';
          break;
        case 14:
          row += '*';
          break;
        case 10:
          row += pawn ? '+' : '.';
          break;
        case 4:
          row += pawn ? '@' : ' ';
          break;
        case 5:
          row += ' ';
          break;
        default:
          throw Error('Unknown tile');
      }
    }
    rows.push(row);
  }
  return board(rows.join('\n'));
}
