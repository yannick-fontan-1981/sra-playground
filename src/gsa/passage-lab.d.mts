import type { Board, Prediction } from './autonomous.ts';
export class PassageLab {
  boundary(): void;
  propose(board: Board): Prediction | undefined;
}
