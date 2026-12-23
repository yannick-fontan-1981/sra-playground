interface HddmObservation {
  state: 'NOT_FINISHED' | 'WIN';
  level: number;
  levelCount: number;
  levelsCompleted: number;
  canUndo: boolean;
  frames: number[][][];
  frameDurationsMs: number[];
  available_actions: number[];
  palette: readonly string[];
}

export const LEVELS: readonly object[];
export class HDDMGame {
  constructor(levels: typeof LEVELS, options?: { seed?: number | string });
  observe(): HddmObservation;
  reset(options?: { full?: boolean }): HddmObservation;
  practice(index: number): HddmObservation;
  step(action: number, data?: { x?: number; y?: number }): HddmObservation;
}
