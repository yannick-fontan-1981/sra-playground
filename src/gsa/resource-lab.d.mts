import type { Board, Prediction } from './autonomous.ts';
export class ResourceLab {
  boundary(): void;
  propose(board: Board): Prediction | undefined;
}
