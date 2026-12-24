import type { RelayModel, RelayState, RelayStep } from '../sic/observed-relay-plan.ts';
import type { Board } from './autonomous.ts';
import type { readActorField } from '../sic/observed-actor-composition.ts';

type Field = NonNullable<ReturnType<typeof readActorField>>;
export interface ActorStudy {
  remoteTrace?: {
    range(role: string): { id: string; span: number } | undefined;
    assign(steps: RelayStep[], claims: { id: string; span: number; actor: number }[]): void;
  };
  boundary(): void;
  credit(proposal: unknown, ref: string): void;
  recover(o: Board['o'], rows: Board['rows'], surplus?: boolean): Field | undefined;
  prepare(m: RelayModel, s: RelayState, f: Field, roles: string[], ref: string): void;
  route(m: RelayModel, s: RelayState, who: number, left: number, guard: (t: RelayStep) => boolean): RelayStep[] | undefined;
  reconcile(m: RelayModel, expected: RelayState, field: Field, prior: Field, objects: number[], mirrors: number[]): void;
  question(step: RelayStep): { probe?: unknown };
  evidence(step: RelayStep): { inference?: unknown };
  observe(trial: {
    role: string; actor: number; axis: number | undefined; before: RelayState; after: RelayState;
    model: RelayModel; ref: string; source: string; field: Field; prior: Field; expected: RelayState; select: boolean;
  }): { absent?: number[]; observed?: number[]; rebuilt?: boolean } | undefined;
}
export function actorStudy(world: unknown): ActorStudy | undefined;
