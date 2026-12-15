export type Hdl2Color = 'green' | 'blue' | 'brown';
export type Hdl2Side = 'N' | 'E' | 'S' | 'W';
export type Hdl2HandleType = 'push' | 'pull' | 'drag';
export interface Hdl2Point { x: number; y: number }
export interface Hdl2Handle { side: Hdl2Side; type: Hdl2HandleType }
export interface Hdl2Actor extends Hdl2Point { id: string; released?: boolean }
export interface Hdl2Crate extends Hdl2Point { id: string; color: Hdl2Color; handles: Hdl2Handle[] }
export interface Hdl2Target extends Hdl2Point { color: Hdl2Color }
export type Hdl2Mechanism = Hdl2Point & ({ kind: 'rotate' } | { kind: 'exchange' } | { kind: 'handle'; side: Hdl2Side; type: Hdl2HandleType });
export interface Hdl2PressurePlate extends Hdl2Point { color: number }
export interface Hdl2Gate extends Hdl2Point { color: number }
export interface Hdl2Level {
  id: string;
  floor: string[];
  actors: Hdl2Actor[];
  crates: Hdl2Crate[];
  targets: Hdl2Target[];
  mechanisms: Hdl2Mechanism[];
  plates: Hdl2PressurePlate[];
  gates: Hdl2Gate[];
  selectedId?: string;
}
export interface Hdl2State {
  levelIndex: number;
  actors: Hdl2Actor[];
  crates: Hdl2Crate[];
  selectedId: string;
  moves: number;
  solved: boolean;
}
export interface Hdl2Flash { crates: string[]; actors: string[]; mechanisms: number[]; gates?: number[]; plates?: number[] }
export interface Hdl2Event {
  changed: boolean;
  blocked: boolean;
  reason: string;
  kind: string;
  solved: boolean;
  flash: Hdl2Flash;
  lateralExit?: boolean;
  completedLevel?: number;
  advanced?: boolean;
}
export default class HDL2Engine {
  constructor(levels: Hdl2Level[]);
  readonly levels: Hdl2Level[];
  readonly state: Hdl2State;
  readonly level: Hdl2Level;
  readonly canUndo: boolean;
  loadLevel(index: number): Hdl2State;
  step(action: number | string, data?: Hdl2Point | Record<string, never>): Hdl2Event;
  validate(): string[];
  isSolved(state?: Hdl2State): boolean;
}
export function platePressed(plate: Hdl2PressurePlate, state: Hdl2State): boolean;
export function gateOpen(gate: Hdl2Gate, state: Hdl2State, level: Hdl2Level): boolean;
