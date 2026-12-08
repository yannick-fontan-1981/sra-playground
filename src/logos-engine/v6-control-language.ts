import document from './v6/control-language.drm.json' with { type: 'json' };
import { isJsonObject } from './canonical.ts';
import { NativeDrmRegistry, projectDeclaredAlternatives } from './v6-drm-projector.ts';

const predicate = 'sic.control.maintains_activation';
const rule = 'sic.control.maintains_activation.observed_handoff';
const sourceUnit = `drm.${document.module_id}`;
const sourceHash = '80c1bc0712c851d85197c9f799fbff054793f9a1d4bdfdc71596c779d90aac2c';
const alternative = 'control_return';

export interface ControlHoldingClaim {
  readonly predicate: typeof predicate;
  readonly rule: typeof rule;
  readonly source: string;
  readonly holder: { readonly kind: 'reflector'; readonly cell: number };
  readonly control: number;
  readonly passage: number;
  readonly departingInk: number;
  readonly accentInk: number;
  readonly pull?: { readonly source: number; readonly actorDestination: number; readonly capabilityRef: string };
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
  accentInk: number;
  pull?: ControlHoldingClaim['pull'];
  returnRef: string;
}

const cell = (value: unknown): value is number => typeof value === 'number'
  && Number.isSafeInteger(value) && value >= 0 && value < 64 * 64;
const ink = (value: unknown): value is number => typeof value === 'number'
  && Number.isSafeInteger(value) && value >= 0 && value < 256;

export function readControlHoldingClaim(value: unknown, returnRef: unknown): ControlHoldingClaim | undefined {
  if (!isJsonObject(value) || value.predicate !== predicate || value.rule !== rule || value.source !== sourceUnit
    || typeof returnRef !== 'string' || !returnRef.length || value.evidenceRef !== returnRef) return;
  const { holder, control, passage, departingInk, accentInk } = value;
  if (!isJsonObject(holder) || holder.kind !== 'reflector' || !cell(control) || holder.cell !== control
    || !cell(passage) || passage === control || !ink(departingInk) || !ink(accentInk)) return;
  const motion = value.pull;
  let pull: ControlHoldingClaim['pull'];
  if (motion !== undefined) {
    if (!isJsonObject(motion) || !cell(motion.source) || !cell(motion.actorDestination)
      || typeof motion.capabilityRef !== 'string' || !motion.capabilityRef.length) return;
    const dx = control % 64 - motion.source % 64, dy = Math.floor(control / 64) - Math.floor(motion.source / 64);
    if (Math.abs(dx) + Math.abs(dy) !== 1 || motion.actorDestination % 64 !== control % 64 + dx
      || Math.floor(motion.actorDestination / 64) !== Math.floor(control / 64) + dy) return;
    pull = { source: motion.source, actorDestination: motion.actorDestination, capabilityRef: motion.capabilityRef };
  }
  return { predicate, rule, source: sourceUnit, holder: { kind: 'reflector', cell: control },
    control, passage, departingInk, accentInk, ...(pull ? { pull } : {}), evidenceRef: returnRef };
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
          observed_accent_ink: witness.accentInk,
          ...(witness.pull ? { observed_pull_source: witness.pull.source,
            observed_pull_actor_destination: witness.pull.actorDestination,
            observed_pull_capability_ref: witness.pull.capabilityRef } : {}),
          observed_return_ref: witness.returnRef,
        },
      });
      const facts = projected.alternative_facts[alternative];
      if (!projected.has_declared_eligibility_matches || !projected.projection_refs.includes(rule) || !isJsonObject(facts)) return;
      return readControlHoldingClaim({
        predicate: facts.predicate_ref, rule, source: source.source_unit,
        holder: { kind: facts.holder_kind, cell: facts.holder_cell },
        control: facts.control_cell, passage: facts.passage_cell,
        departingInk: facts.departing_ink, accentInk: facts.accent_ink, evidenceRef: facts.evidence_ref,
        ...(facts.pull_source !== undefined ? { pull: { source: facts.pull_source,
          actorDestination: facts.pull_actor_destination, capabilityRef: facts.pull_capability_ref } } : {}),
      }, witness.returnRef);
    };
  })();
}
