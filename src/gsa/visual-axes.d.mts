import type { Board, Prediction } from './autonomous.ts';
type LocalModel = { propose(b: Board): Prediction | undefined };
export class VisualAxes {
  boundary(): void;
  proposer(b: Board): (model: LocalModel, split?: boolean) => Prediction | undefined;
}
