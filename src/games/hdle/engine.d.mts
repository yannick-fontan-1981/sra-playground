export type HdleColor = 'green' | 'blue' | 'brown';
export type HdleSide = 'N' | 'E' | 'S' | 'W';
export type HdleHandleType = 'push' | 'pull' | 'drag';
export interface HdlePoint { x: number; y: number }
export interface HdleHandle { side: HdleSide; type: HdleHandleType }
export interface HdleActor extends HdlePoint { id: string; released?: boolean }
export interface HdleCrate extends HdlePoint { id: string; color: HdleColor; handles: HdleHandle[] }
export interface HdleTarget extends HdlePoint { color: HdleColor }
export type HdleMechanism = HdlePoint & ({ kind: 'rotate' } | { kind: 'handle'; side: HdleSide; type: HdleHandleType });
export interface HdleLevel {
  id: string;
  floor: string[];
  actors: HdleActor[];
  crates: HdleCrate[];
  targets: HdleTarget[];
  mechanisms: HdleMechanism[];
  selectedId?: string;
}
export interface HdleState {
  levelIndex: number;
  actors: HdleActor[];
  crates: HdleCrate[];
  selectedId: string;
  moves: number;
  solved: boolean;
}
export interface HdleFlash { crates: string[]; actors: string[]; mechanisms: number[] }
export interface HdleEvent {
  changed: boolean;
  blocked: boolean;
  reason: string;
  kind: string;
  solved: boolean;
  flash: HdleFlash;
  lateralExit?: boolean;
  completedLevel?: number;
  advanced?: boolean;
}
export default class HDLEEngine {
  constructor(levels: HdleLevel[]);
  readonly levels: HdleLevel[];
  readonly state: HdleState;
  readonly level: HdleLevel;
  readonly canUndo: boolean;
  loadLevel(index: number): HdleState;
  step(action: number | string, data?: HdlePoint | Record<string, never>): HdleEvent;
  validate(): string[];
  isSolved(state?: HdleState): boolean;
}
