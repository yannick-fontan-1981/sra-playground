import type { NativePoint } from '../logos-engine/v6-native-types.ts';

export type CargoOperation = 'move' | 'attach' | 'turn' | 'drop';
export interface CargoReuseSignature {
  readonly pitch: number;
  readonly actorColor: number;
  readonly core: number;
}
type Pose = { readonly actor: NativePoint; readonly cargo: readonly (readonly NativePoint[])[]; readonly held: number; readonly delivered: number };

/** A public transition, recorded only where the native producer actually
 * acquires it. This is evidence for an operation, not for every later shape. */
export interface CargoOperationReceipt {
  readonly schema: 'sic.cargo-operation-receipt.v1';
  readonly operation: CargoOperation;
  readonly command: string;
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly confirmation: 'native_pose' | 'prior_directional_scene' | 'attachment_subset' | 'official_progress' | 'completion_animation';
  readonly signature: CargoReuseSignature;
  readonly contract: {
    readonly origin: NativePoint;
    readonly before: Pose;
    readonly expected: Pose;
    readonly subject: number;
    readonly freeColors: readonly number[];
    readonly receivingCells: readonly string[];
  };
  readonly completion?: { readonly beforeScore: number; readonly afterScore: number; readonly frameIndex?: number };
  readonly refinement?: { readonly attached: readonly NativePoint[]; readonly resting: readonly NativePoint[]; readonly wholeGroupPrediction: 'refuted' };
  readonly sourceFamily?: string;
}
export type CargoOperationEvidence = Partial<Record<CargoOperation, CargoOperationReceipt>>;

/** The caller has just checked this actual public transition. Never call this
 * from restore(), from a known flag, or by inspecting an unbound final state. */
export function cargoOperationReceipt(receipt: Omit<CargoOperationReceipt, 'schema'>): CargoOperationReceipt {
  return structuredClone({ schema: 'sic.cargo-operation-receipt.v1', ...receipt });
}

const scope = (ref: string) => /^(.*):epoch:(\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(ref);
export function linkedCargoOperation(evidence: CargoOperationEvidence | undefined, operation: CargoOperation,
  signature: CargoReuseSignature, currentRef: string): CargoOperationReceipt | undefined {
  const receipt = evidence?.[operation], current = scope(currentRef);
  if (!receipt || receipt.schema !== 'sic.cargo-operation-receipt.v1' || receipt.operation !== operation || !current
    || receipt.signature.pitch !== signature.pitch || receipt.signature.actorColor !== signature.actorColor
    || receipt.signature.core !== signature.core) return;
  const before = scope(receipt.beforeRef), after = scope(receipt.afterRef);
  if (!before || !after || before[1] !== current[1] || after[1] !== current[1]
    || Number(before[3]) >= Number(after[3]) || Number(after[3]) > Number(current[3])
    || Number(after[2]) > Number(current[2])) return;
  return receipt;
}

/** Keep the earliest retained acquired receipt. A legacy state with a known
 * flag but no receipt acquires one only after a new, actually checked return. */
export function retainCargoOperation(evidence: CargoOperationEvidence | undefined, receipt: CargoOperationReceipt): CargoOperationEvidence {
  const prior = evidence?.[receipt.operation];
  return prior ? evidence! : { ...evidence, [receipt.operation]: receipt };
}
