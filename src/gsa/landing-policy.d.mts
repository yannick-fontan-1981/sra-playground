import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { Board } from './autonomous.ts';

export class LandingPolicy {
  boundary(): void;
  propose(board: Board): { click: NativePoint; cost: number; trace: unknown } | undefined;
  feedback(rows: NativeRows, credit: boolean): 'credit' | 'unexpected-credit' | 'confirmed' | 'revised' | 'refuted';
}
