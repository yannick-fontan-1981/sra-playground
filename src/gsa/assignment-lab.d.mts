import type { Board, Prediction } from './autonomous.ts';
export class AssignmentLab {
  boundary(): void;
  propose(board: Board): Prediction | undefined;
}
