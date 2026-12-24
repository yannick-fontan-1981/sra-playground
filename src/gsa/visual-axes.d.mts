import type { Board, Prediction } from './autonomous.ts';
type LocalModel = { propose(b: Board): Prediction | undefined };
export class VisualAxes {
  constructor(options?: { populated?: boolean });
  boundary(): void;
  proposer(b: Board): (model: LocalModel, split?: boolean) => Prediction | undefined;
}
