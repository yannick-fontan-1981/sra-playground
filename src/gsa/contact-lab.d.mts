import type { Board, Prediction } from './autonomous.ts';
export class ContactLab {
  share(world: unknown): void;
  boundary(): void;
  credit(): void;
  witness(before: Board, p: Prediction, after: Board, matched: boolean | undefined): void;
  propose(board: Board, busy?: boolean): Prediction | undefined;
}
