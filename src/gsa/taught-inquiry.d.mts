import type { Board, Prediction } from './autonomous.ts';
export class TaughtInquiry {
  observe(board: Board, prediction: Prediction, next: Board): void;
  propose(board: Board): Prediction | undefined;
}
