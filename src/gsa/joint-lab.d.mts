import type { Board, Prediction } from './autonomous.ts';
export class JointLab {
  share(world: unknown): void;
  boundary(): void;
  propose(board: Board): Prediction | undefined;
}
