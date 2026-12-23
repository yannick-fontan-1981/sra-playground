import type { Board, Prediction } from './autonomous.ts';
export class JointLab {
  boundary(): void;
  propose(board: Board): Prediction | undefined;
}
