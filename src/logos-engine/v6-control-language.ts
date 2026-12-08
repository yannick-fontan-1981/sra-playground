import document from './v6/control-language.drm.json' with { type: 'json' };
import { isJsonObject } from './canonical.ts';
import { NativeDrmRegistry, projectDeclaredAlternatives } from './v6-drm-projector.ts';

const predicate = 'sic.control.maintains_activation';
const rule = 'sic.control.maintains_activation.observed_handoff';
const sourceUnit = `drm.${document.module_id}`;
const sourceHash = 'b4c783d897f884b326786cce9b4573b1f6abe3561e4dc6b8df12eec954f7245a';
const alternative = 'control_return';

export interface ControlHoldingClaim {
  readonly predicate: typeof predicate;
  readonly rule: typeof rule;
  readonly source: string;
  readonly holder: { readonly kind: 'reflector'; readonly cell: number };
  readonly control: number;
  readonly passage: number;
  readonly departingInk: number;
  readonly evidenceRef: string;
}

interface ControlReturn {
  sameLevel: boolean;
  matched: boolean;
  reflectorHoldsControl: boolean;
  controlledPiecesOffControl: boolean;
  passageOpenBefore: boolean;
  passageOpenAfter: boolean;
  holderCell: number;
  controlCell: number;
  passageCell: number;
  departingInk: number;
  returnRef: string;
}

const cell = (value: unknown): value is number => typeof value === 'number'
  && Number.isSafeInteger(value) && value >= 0 && value < 64 * 64;
const ink = (value: unknown): value is number => typeof value === 'number'
  && Number.isSafeInteger(value) && value >= 0 && value < 256;

export function readControlHoldingClaim(value: unknown, returnRef: unknown): ControlHoldingClaim | undefined {
  if (!isJsonObject(value) || value.predicate !== predicate || value.rule !== rule || value.source !== sourceUnit
    || typeof returnRef !== 'string' || !returnRef.length || value.evidenceRef !== returnRef) return;
  const { holder, control, passage, departingInk } = value;
  if (!isJsonObject(holder) || holder.kind !== 'reflector' || !cell(control) || holder.cell !== control
    || !cell(passage) || passage === control || !ink(departingInk)) return;
  return { predicate, rule, source: sourceUnit, holder: { kind: 'reflector', cell: control },
    control, passage, departingInk, evidenceRef: returnRef };
}

let loadedPolicy: Promise<(witness: ControlReturn) => ControlHoldingClaim | undefined> | undefined;

export function loadControlHoldingPolicy() {
  return loadedPolicy ??= (async () => {
    const drm = new NativeDrmRegistry();
    const source = await drm.registerSource(JSON.stringify(document), sourceHash);
    drm.seal();
    return (witness: ControlReturn) => {
      const projected = projectDeclaredAlternatives({
        drm, selection_policy_ref: predicate, alternative_refs: [],
        descriptive_facts: {
          same_level: witness.sameLevel,
          matched_return: witness.matched,
          reflector_holds_control: witness.reflectorHoldsControl,
          controlled_pieces_off_control: witness.controlledPiecesOffControl,
          passage_open_before: witness.passageOpenBefore,
          passage_open_after: witness.passageOpenAfter,
          observed_holder_cell: witness.holderCell,
          observed_control_cell: witness.controlCell,
          observed_passage_cell: witness.passageCell,
          observed_departing_ink: witness.departingInk,
          observed_return_ref: witness.returnRef,
        },
      });
      const facts = projected.alternative_facts[alternative];
      if (!projected.has_declared_eligibility_matches || !projected.projection_refs.includes(rule) || !isJsonObject(facts)) return;
      return readControlHoldingClaim({
        predicate: facts.predicate_ref, rule, source: source.source_unit,
        holder: { kind: facts.holder_kind, cell: facts.holder_cell },
        control: facts.control_cell, passage: facts.passage_cell,
        departingInk: facts.departing_ink, evidenceRef: facts.evidence_ref,
      }, witness.returnRef);
    };
  })();
}
