import type { Board, Prediction } from './autonomous.ts';
export class ScheduleLab {
  boundary(): void;
  propose(board: Board): Prediction | undefined;
}
