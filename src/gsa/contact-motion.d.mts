import type {Board, Intent} from '../sic/context-board.ts';
import type {NativeRows} from '../logos-engine/v6-native-types.ts';
export function move(b: Board, intent: Intent): Board|undefined;
export function represents(b: Board, rows: NativeRows): boolean;
export function reciprocalMaterial(b: Board,i?: number): boolean;
