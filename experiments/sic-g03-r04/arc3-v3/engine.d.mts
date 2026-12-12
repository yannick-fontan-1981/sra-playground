import type { GameObservation } from '../../../src/runtime/browser-games.ts';

interface Session {
  readonly level: number;
  readonly cleared: number;
  readonly fast: boolean;
  readonly step: number;
  readonly round: { readonly won: boolean };
}

export function fresh(level?: number, cleared?: number, fast?: boolean, step?: number): Session;
export function observe(state: Session): GameObservation;
export function transition(state: Session, action: { id: 6; data: { x: number; y: number } }): {
  state: Session;
  observation: GameObservation;
};
