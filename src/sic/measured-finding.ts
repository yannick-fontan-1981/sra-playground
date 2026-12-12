import { observedRouteStep } from './visible-route-step.ts';
import { observedLayoutStep } from './layout-return.ts';
import { observedDrop } from './drop-turn.ts';
import { alignedFall } from './aligned-fall.ts';
import { linkedFinish } from './linked-finish.ts';
import { symbolRowFinding } from './symbol-row-return.ts';
import { measureLineReturn, composeLineReturn } from './repeated-line-return.ts';
import type { RepeatedLinearChoiceFacts } from './choice-repeated-linear-rationale.ts';
import { measuredPointReturn } from './measured-point-return.ts';
import { observedContactSelection } from './contact-selection.ts';
import { slideContactFinding } from './slide-contact-return.ts';
import { controlFinding, overlapFinding } from './slide-control-return.ts';
import { slideFinding } from './slide-projection-clarity.ts';
import { framedStepFinding } from './framed-step-clarity.ts';
import { pushAccessFinding } from './push-access-clarity.ts';
import { linkedCueFinding } from './linked-cue-return.ts';
import { extensionFinding } from './extension-return.ts';
import { portPairingFinding } from './port-pairing-return.ts';
import { progressFinding } from './field-progress-return.ts';
import { workshopFinding } from './workshop-finding.ts';
import { pivotCargoFinding } from './pivot-cargo-return.ts';
import { passageFinding, filledCard, lineFinding } from './passage-and-grid-return.ts';
import { deliveryWalkFinding, deliveryWaitCompletion } from './delivery-walk-return.ts';
import { transportOccupationFinding } from './transport-occupation-clarity.ts';
import { framedFinding } from './choice-framed-rationale.ts';
import { railFinding } from './choice-rail-return.ts';
import { selectorFinding, markedCardFinding } from './selector-evidence.ts';
import { observedLinkedSupport } from './linked-support-return.ts';
import { observedCarrierReturn } from './carrier-return.ts';
import { coupledProbeReturn } from './coupled-probe-return.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { NativeResolution } from './native-resolution.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { isReasoningClause, type Clause } from './reasoning-english.ts';
import { catalogueFinding, catalogueSubmission, radialFinding } from './catalogue-and-rotation-return.ts';
import { readFramedSearchReturn, composeFramedSearchReturn } from './framed-search-explanation.ts';
import { locatedReturn } from './located-return.ts';
import { readTurnPostReturn, composeTurnPostReturn } from './arrange-turn-posts-rationale.ts';
import { readFieldIsolationReturn, composeFieldIsolationReturn } from './field-isolation-clarity.ts';
import { readProgramOriginReturn, composeProgramOriginReturn } from './program-origin-explanation.ts';
import { readCascadeReturn, composeCascadeReturn } from './gated-cascade-clarity.ts';
import { readChartRouteReturn, composeChartRouteReturn } from './chart-route-explanation.ts';
import { readMatchingEdgesReturn, composeMatchingEdgesReturn } from './settle-matching-edges-clarity.ts';
import { readPreviewPlacementReturn, composePreviewPlacementReturn, measurePreviewTranslation } from './preview-placement-clarity.ts';
import { readPeriodicProfileReturn, composePeriodicProfileReturn } from './periodic-profile-explanation.ts';
import { readStagedMarksReturn, composeStagedMarksReturn } from './staged-marks-clarity.ts';
import { readGlyphReturn, composeGlyphReturn } from './glyph-editing-clarity.ts';
import { readPairedChannelsReturn, composePairedChannelsReturn } from './paired-channels-explanation.ts';
import { readObservedActuatorReturn, composeObservedActuatorReturn } from './observed-actuator-explanation.ts';
import { readBandAlignmentReturn, composeBandAlignmentReturn } from './band-alignment-clarity.ts';
import { readPopulationPlacementReturn, composePopulationPlacementReturn } from './population-placement-clarity.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
type RecordValue = Readonly<Record<string, unknown>>;
type Reader<T> = (value: unknown, before: string, after: string) => T | undefined;
type Report = (facts: RecordValue, before: string, after: string) => Clause | undefined;

// Readers and composers are paired at compile time. A schema on its own
// cannot select a reader for a receipt from another family.
function adapter<T>(schema: string, read: Reader<T>, compose: (facts: T) => Clause): Report {
  return (facts, before, after) => {
    if (facts.schema !== schema || facts.beforeRef !== before || facts.afterRef !== after) return;
    const result = read(facts, before, after);
    return result && compose(result);
  };
}
const reports = new Map<string, Report>([
  ['sic_arrange_turn_posts', adapter('sic.turn-post-return.v1', readTurnPostReturn, composeTurnPostReturn)],
  ['sic_field_isolation', adapter('sic.field-isolation-return.v1', readFieldIsolationReturn, composeFieldIsolationReturn)],
  ['sic_program_origin', adapter('sic.program-origin-return.v1', readProgramOriginReturn, composeProgramOriginReturn)],
  ['sic_gated_cascade', adapter('sic.cascade-return.v1', readCascadeReturn, composeCascadeReturn)],
  ['sic_chart_route', adapter('sic.chart-route-return.v1', readChartRouteReturn, composeChartRouteReturn)],
  ['sic_settle_pieces_at_matching_edges', adapter('sic.matching-edges-return.v1', readMatchingEdgesReturn, composeMatchingEdgesReturn)],
  ['sic_verify_preview_placement', adapter('sic.preview-placement-return.v1', readPreviewPlacementReturn, composePreviewPlacementReturn)],
  ['sic_verify_periodic_profile_alignment', adapter('sic.periodic-profile-return.v1', readPeriodicProfileReturn, composePeriodicProfileReturn)],
  ['sic_verify_combined_marks', adapter('sic.staged-marks-return.v1', readStagedMarksReturn, composeStagedMarksReturn)],
  ['sic_verify_sequence_edits', adapter('sic.glyph-return.v1', readGlyphReturn, composeGlyphReturn)],
  ['sic_verify_channel_access', adapter('sic.paired-channels-return.v1', readPairedChannelsReturn, composePairedChannelsReturn)],
  ['sic_compose_observed_actuator_effects', adapter('sic.observed-actuator-return.v1', readObservedActuatorReturn, composeObservedActuatorReturn)],
  ['sic_verify_band_transfer', adapter('sic.band-alignment.return.v1', readBandAlignmentReturn, composeBandAlignmentReturn)],
  ['sic_verify_reference_placement', adapter('sic.population-placement.return.v1', readPopulationPlacementReturn, composePopulationPlacementReturn)],
  ['sic_learn_reference_placement', adapter('sic.population-placement.return.v1', readPopulationPlacementReturn, composePopulationPlacementReturn)],
]);

function inRange(data: RecordValue, receipt: DirectionalReturn, won: boolean, boards?: Boards): boolean {
  const completion = data.completion as RecordValue | undefined;
  const level = data.completedLevel ?? completion?.level;
  if (won ? level !== receipt.fromLevel : level != null) return false;
  // Indices attached to a physical claim must refer to retained animation
  // frames. The first board of the following level is not a substitute.
  // frameIndex is zero-based. animationFrame is the one-based public number.
  for (const [i, base] of [[data.frameIndex, 0], [completion?.frameIndex, 0],
      [completion?.animationFrame, 1], [completion?.beforeAnimationFrame, 1]] as const) {
    if (i != null && (typeof i !== 'number' || !Number.isSafeInteger(i) || i < base || !boards?.frames?.[i - base])) return false;
  }
  return true;
}

/** Use only the synchronous measurement published in this command's receipt.
 * In particular, never search later trace entries when a plan closes. */
export function measuredFinding(receipt: DirectionalReturn, plan: NativeResolution | null, won: boolean, boards?: Boards): Clause | undefined {
  const check = receipt.nativeCheck, facts = check?.observationFacts;
  const choice = plan?.resolutionEvidence?.choice;
  if (!plan || !choice || !check || !receipt.sessionId || receipt.restart || receipt.gameOver
    || plan.family !== check.family || (receipt.decision && receipt.decision.family !== check.family)
    || (facts?.family !== undefined && facts.family !== check.family)) return;
  const { capturedAt } = choice;
  const before = capturedAt?.observationRef, after = check.observationRef;
  if (!before || !after || capturedAt.sequence !== receipt.sequence - 1 || capturedAt.level !== receipt.fromLevel
    || !before.startsWith(receipt.sessionId + ':epoch:' + receipt.fromLevel + ':revision:')
    || !after.startsWith(receipt.sessionId + ':epoch:' + receipt.toLevel + ':revision:')
    || (!won && receipt.fromLevel !== receipt.toLevel)) return;
  const previous = /:revision:(\d+):frame:[\da-f]+$/.exec(before);
  const next = /:revision:(\d+):frame:([\da-f]+)$/.exec(after);
  if (!previous || !next || Number(previous[1]) + 1 !== Number(next[1])
    || (check.boardFingerprint && check.boardFingerprint !== next[2])) return;
  try {
    if (!won && boards && /^(?:slots|material-assembly|lattice|highlighted-route|indicated-jump|layered-fit|orientation)\./.test(choice.criterion)) {
      const step = observedRouteStep(choice, receipt, boards);
      if (step && isReasoningClause(step)) return step;
    }
    if (!won && boards && (check.family === 'sic_compose_measured_supports' || check.family === 'sic_match_observed_pattern_layout')) {
      const step = observedLayoutStep(choice, receipt, boards);
      if (step && isReasoningClause(step)) return step;
    }
    if (!won && boards && check.family === 'sic_verify_measured_point_access') {
      const point = measuredPointReturn(choice, receipt, boards);
      if (point && isReasoningClause(point)) return point;
    }
    if (!won && boards && check.family === 'sic_translate_coupled_pieces') {
      const selection = observedContactSelection(choice, receipt, boards);
      if (selection && isReasoningClause(selection)) return selection;
    }
    if (!won && boards && check.family === 'sic_verify_coupled_route') {
      const probe = coupledProbeReturn(choice, receipt, boards);
      if (probe && isReasoningClause(probe)) return probe;
    }
    if (check.family === 'sic_link_openings') {
      const observed = observedLinkedSupport(choice, receipt, won, boards);
      if (observed && isReasoningClause(observed)) return observed;
    }
    // Carriers record their geometry with the choice and the visible
    // result in the two boards, without a separate observationFacts packet.
    if (check.family === 'sic_transport_and_reduce_visible_population') {
      const result = observedCarrierReturn(choice, receipt, won, boards);
      return result && isReasoningClause(result) ? result : undefined;
    }
    // Intermediate commands in a verified prefix need not publish the closing
    // observationFacts. Require an independent witness in both public boards.
    if (!facts) {
      if (!won && boards && check.family === 'sic_verify_preview_placement' && check.matched === true
        && check.reason === 'preview_pose_confirmed' && choice.criterion === 'preview-placement.move_preview_into_partition.v2') {
        return measurePreviewTranslation(choice.facts, receipt.command, boards.before, boards.after);
      }
      return;
    }
    if (check.family === 'sic_defend_or_complete_observed_line' && facts.schema==='sic.drop-turn.v1')
      return observedDrop(facts,choice,after,won);
    if (!won && check.family === 'sic_protect_gravity_route' && facts.schema === 'sic.aligned-fall.v1')
      return alignedFall(facts, choice, after, check.reason ?? '', check.matched);
    if (won && boards && facts.schema === 'sic.linked-finish.v1'
      && (check.family === 'sic_verify_linked_motion' || check.family === 'sic_route_by_linked_groups'))
      return linkedFinish(facts, choice, after, boards.before, boards.frames ?? []);
    if (check.family === 'sic_trial_repeated_linear_controls' && !won && check.reason === 'click_changed_interface'
      && check.matched === null && receipt.command === 6 && boards && choice.criterion.startsWith('repeated_linear.input.')
      && choice.facts.depth === 0 && facts.schema === 'sic.repeated-line-return.v1') {
      const lines = choice.facts.repeatedLines as RepeatedLinearChoiceFacts;
      if (JSON.stringify(lines.point) !== JSON.stringify(receipt.clickPosition)) return;
      const measured = measureLineReturn(boards.before, boards.after, lines, before, after);
      if (!measured || JSON.stringify(measured) !== JSON.stringify(facts)) return;
      return composeLineReturn(measured);
    }
    if (check.family === 'sic_follow_stable_reference' && !won && check.reason === 'exact_window_not_accepted'
      && check.matched === false && receipt.command === 6 && choice.criterion === 'view.submit_only_exact_window') {
      const f = readFramedSearchReturn(facts, before, after);
      if (f?.kind !== 'submission' || f.accepted || !f.selected || !receipt.clickPosition || !boards
        || f.examined !== choice.facts.examined || JSON.stringify(f.image) !== JSON.stringify(choice.facts.image)
        || JSON.stringify(f.reference) !== JSON.stringify(choice.facts.reference)
        || JSON.stringify(f.selected) !== JSON.stringify(choice.facts.window)) return;
      const [x, y] = f.selected, [l, t] = f.reference;
      if (receipt.clickPosition[0] !== x + Math.floor(f.sampleRows[0]!.length / 2)
        || receipt.clickPosition[1] !== y + Math.floor(f.sampleRows.length / 2)
        || !f.sampleRows.every((row, j) => row.every((v, i) => v === boards.before[y+j]?.[x+i] && v === boards.before[t+1+j]?.[l+1+i]))) return;
      return composeFramedSearchReturn(f);
    }
    if (check.family === 'sic_verify_parallel_symbol_prefixes' && boards) return symbolRowFinding(receipt, choice, won, boards);
    const report = reports.get(check.family);
    const finding = report ? inRange(facts, receipt, won, boards) && report(facts, before, after)
      : check.family === 'sic_test_prepared_effects' && choice.criterion === 'prepared.recheck_witnessed_preview'
        ? !won && boards && !!choice.facts.selector && selectorFinding(receipt,choice,boards.before,boards.after) as Clause | undefined
      : check.family === 'sic_follow_visible_rail_transfers' ? boards && railFinding(receipt,choice,won,boards)
      : check.family === 'sic_framed_reception' || check.family === 'sic_follow_observed_framed_transfer'
        ? boards && framedFinding(receipt,choice,won,boards)
      : check.family === 'sic_cavity_access' ? boards && (slideContactFinding(receipt, choice, won, boards)
        ?? (won ? overlapFinding(receipt, choice, boards) : controlFinding(receipt, choice, boards) ?? slideFinding(receipt, choice, boards)))
      : check.family === 'sic_framed_contact' || check.family === 'sic_verify_coupled_route' ? !won && boards && framedStepFinding(receipt, choice, boards)
      : check.family === 'sic_public_input_exploration' && choice.criterion.startsWith('push.') ? !won && pushAccessFinding(receipt,choice,boards)
      : check.family === 'sic_transport_contact' || check.family === 'sic_learn_transport_access' ? transportOccupationFinding(receipt,choice,won,boards?.frames)
      : check.family === 'sic_verify_oriented_delivery' ? (won ? boards && deliveryWaitCompletion(receipt,choice,boards) : deliveryWalkFinding(receipt,choice))
      : check.family === 'sic_paired_passage' ? boards && passageFinding(receipt,choice,won,boards)
      : check.family === 'sic_verify_pattern_choice' ? boards && filledCard(receipt,choice,won,boards)
      : check.family === 'sic_prepare_line_from_observed_responses' ? boards && lineFinding(receipt,choice,won,boards)
      : check.family === 'sic_pivot_cargo' ? !won && boards && pivotCargoFinding(receipt,choice,boards.before,boards.after)
      : ['sic_ordered_support_transfer','sic_follow_and_verify_visible_instruction','sic_verify_ordered_feedback'].includes(check.family) ? boards && workshopFinding(receipt, choice, won, boards)
      : ['sic_reception_access','sic_window_coverage','sic_verify_trace_coverage'].includes(check.family) ? boards && progressFinding(receipt,choice,won,boards)
      : check.family === 'sic_port_pairing' || (check.family === 'sic_connect_pieces_after_observed_motion' && choice.criterion === 'ports.test_local_shape_control') ? boards && portPairingFinding(receipt, choice, won, boards)
      : check.family === 'sic_route_by_measured_extensions' ? boards && extensionFinding(receipt, choice, won, boards)
      : check.family === 'sic_reproduce_cue' ? !won && boards && linkedCueFinding(receipt, choice, boards)
      : check.family === 'sic_catalogue_comparison' ? won ? boards && catalogueSubmission(receipt, choice, boards.before)
        : (catalogueFinding(receipt, choice)
        ?? (boards && (markedCardFinding(receipt,choice,boards.before,boards.after)
          ?? selectorFinding(receipt,choice,boards.before,boards.after))))
      : check.family === 'sic_radial_connection' ? boards && radialFinding(receipt, choice, won, boards)
      : !won && boards && locatedReturn(receipt, choice, boards.before, boards.after);
    return finding && isReasoningClause(finding) ? finding : undefined;
  } catch (error) {
    // Malformed optional metadata must not interrupt a solve or synthesize a
    // confirmation. The pre-existing alternatives remain independently gated.
    if (!(error instanceof TypeError || error instanceof RangeError)) throw error;
    return;
  }
}
