import type { Board, Prediction } from './autonomous.ts';
export class DisplacementLab {
  boundary(): void;
  propose(board: Board): Prediction | undefined;
}
