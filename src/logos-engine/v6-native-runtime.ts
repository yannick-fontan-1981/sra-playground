import { GsaActionLoop, type LoopMode } from '../sic/gsa-action-loop.ts';
import { createMeasureAndMatch } from '../sic/measure-and-match.ts';
import { officialLossRationale } from '../sic/choice-recovery-rationale.ts';
/**
 * Native migration runtime for explicitly registered V6 families.
 * This transfer boundary does not claim complete V6 router/V5 SRC parity.
 */
import { measureNativeObservation, ObservedInputDomain, shareMeasuredComponents, v6Canonical } from './v6-native-observer.ts';
import type { LocusWitness, MeasuredObservation } from './v6-native-observer.ts';
import { OrderedSupportTransfer } from './v6-ordered-support.ts';
import type { OrderedSupportPolicy } from './v6-ordered-support.ts';
import { SymmetricField, WindowConstraints } from './v6-field-constraints.ts';
import type { FieldProposal, SymmetryPolicy } from './v6-field-constraints.ts';
import { VisualSequences } from './v6-visual-sequences.ts';
import { FeedbackSequences } from './v6-feedback-sequences.ts';
import type { FeedbackSequenceProposal } from './v6-feedback-sequences.ts';
import { RelativeArrangements } from './v6-relative-arrangements.ts';
import type { RelativeArrangementProposal } from './v6-relative-arrangements.ts';
import { NativeFacetExamples } from './v6-facet-examples.ts';
import type { FacetExampleProposal } from './v6-facet-examples.ts';
import { OrbitConstraints } from './v6-orbit-constraints.ts';
import { Containment } from './v6-containment.ts';
import { SurfaceProgram } from './v6-surface-program.ts';
import { CodeProgram } from './v6-code-program.ts';
import { BandTransfer } from './v6-band-transfer.ts';
import { FramedTransfer } from './v6-framed-transfer.ts';
import { OutlineService } from './v6-outline-service.ts';
import { ReactiveContact } from './v6-reactive-contact.ts';
import { OrderedReaction } from './v6-ordered-reaction.ts';
import { ObservedInventory } from './v6-observed-inventory.ts';
import { TopologicalRecolor } from './v6-topological-recolor.ts';
import { ChartNavigation } from './v6-chart-navigation.ts';
import { AxialQuestion } from './v6-axial-question.ts';
import { WindowQuestion } from './v6-window-question.ts';
import { OrderedRecruitment } from './v6-ordered-recruitment.ts';
import { RankedWorkshop } from './v6-ranked-workshop.ts';
import { compileRecoveryPack, isRecoveryStop } from '../sic/active-recovery.ts';
import { nativePlanReceipt } from '../sic/native-plan-receipt.ts';
import { buildVictoryReview, victoryReviewNodeId, type SicVictoryReview } from '../sic/victory-review.ts';
import { observeFinalInputReaction, observeSettledWinningResponse } from '../sic/completion-evidence.ts';
import { createSicFieldRepair } from '../sic/field-repair.ts';
import { createSicVerifyContactOrder, learnContactOrderId } from '../sic/ordered-contact.ts';
import { createSicSupportTransfer } from '../sic/support-transfer.ts';
import { createSicLearnSupportMoves, learnObservedSupportsId } from '../sic/learn-support-moves.ts';
import { createConditionalExperiment } from '../sic/conditional-experiment.ts';
import { createSicSubsetExperiment } from '../sic/subset-experiment.ts';
import { createSicLearnScopeEffects, learnVisibleGroupEffectsId } from '../sic/learn-scope-effects.ts';
import { createSicCavityAccess } from '../sic/cavity-access.ts';
import { createSicPublicInputExploration, currentControlledMotion, currentPanelFrontier, observedPressureRecoveryGroup, projectedPublicEffectsGroup, publicInputExplorationId } from '../sic/public-input-exploration.ts';
import { createCursorRoleMemory, currentCursorRoles, cursorRoleMemoryId } from '../sic/cursor-role-memory.ts';
import { createSicRecheckDirectionalControls } from '../sic/recheck-directional-controls.ts';
import { createSicTrialRepeatedLinearControls } from '../sic/trial-repeated-linear-controls.ts';
import { acquireQueuedField } from './v6-queued-field-models.ts';
import { measureOrderedRecruitment } from './v6-ordered-recruitment-geometry.ts';
import { orderedRecruitmentSummary } from './v6-ordered-recruitment-projection.ts';
import { createSicCompareAvailableControls } from '../sic/compare-available-controls.ts';
import { createSicFramedContact, learnPatternAccessId } from '../sic/framed-contact.ts';
import { measureDirectionalMotion, type DirectionalMotion } from '../sic/observed-translation.ts';
import { createTransportContactFamilies } from '../sic/transport-contact.ts';
import { createSicVerifyBandTransfer, learnBandTransferId } from '../sic/band-alignment.ts';
import { createSicVerifySharedArrival } from '../sic/shared-arrival.ts';
import { createSicOutlineService, learnOutlineServiceId, outlineServiceId } from '../sic/outline-service.ts';
import { createSicObservedRouteIntervention } from '../sic/observed-route-intervention.ts';
import { createSicObservedSurvival, learnCorridorAdvanceId } from '../sic/observed-survival.ts';
import { createSicMetricComposition, learnMetricCompositionId } from '../sic/metric-composition.ts';
import { createSicVisibleReduction, learnVisibleReductionId } from '../sic/visible-reduction.ts';
import { createSicPairedReorientation, learnPairedReorientationId } from '../sic/paired-reorientation.ts';
import { createSicObservedRailTransfers } from '../sic/observed-rail-transfers.ts';
import { createSicColumnAlignment } from '../sic/column-alignment.ts';
import { createSicSettleMatchingEdges } from '../sic/settle-matching-edges.ts';
import { createSicLabeledSequence, learnLabeledSequenceId } from '../sic/labeled-sequence.ts';
import { createSicMarkedCollection } from '../sic/marked-collection.ts';
import { RelationEngine, type RelationMode } from '../sic/relation-engine.ts';
import { createSicVisibleConfigurationCoverage, visibleConfigurationCoverageId } from '../sic/visible-configuration-coverage.ts';
import { createSicMarkedCompartmentFlow } from '../sic/marked-compartment-flow.ts';
import { createSicObservedRelayRoute } from '../sic/observed-relay-route.ts';
import { createSicObservedPrefixQuotas } from '../sic/observed-prefix-quotas.ts';
import { createSicObservedCarrierReduction } from '../sic/observed-carrier-reduction.ts';
import { createSicObservedLinePlacement } from '../sic/observed-line-placement.ts';
import { createSicObservedPolePair } from '../sic/observed-pole-pair.ts';
import { createSicObservedSharedRelations } from '../sic/observed-shared-relations.ts';
import { createSicObservedPatternLayout } from '../sic/observed-pattern-layout.ts';
import { createSicObservedActuatorArrangement } from '../sic/observed-actuator-arrangement.ts';
import { createSicSlotTransfer } from '../sic/slot-transfer.ts';
import { createSicRemoteSupportRoute, learnRemoteAccessId } from '../sic/remote-support-route.ts';
import { createSicVerifyOccurrenceChoice } from '../sic/occurrence-recall.ts';
import { createSicVerifySlotPermutation, learnSlotPermutationId } from '../sic/slot-permutation.ts';
import { createSicSurfaceCopy, learnSurfaceCopyId } from '../sic/surface-copy.ts';
import { createSicVerifyProgramConfiguration, learnProgramConfigurationId } from '../sic/code-route.ts';
import { createSicVerifyProfileTransfer } from '../sic/profile-transfer.ts';
import { createSicOrderedReplenishment, learnOrderedReplenishmentId } from '../sic/ordered-replenishment.ts';
import { createSicProgramOrigin, learnProgramOriginId } from '../sic/program-origin.ts';
import { createSicVerifyPreviewPlacement, learnPreviewPlacementId } from '../sic/preview-placement.ts';
import { createSicSymbolContribution } from '../sic/symbol-contribution.ts';
import { createSicVerifyMarkedLattice, learnMarkedLatticeId } from '../sic/marked-lattice.ts';
import { createSicQueuedPlacement, learnQueuedPlacementId } from '../sic/queued-placement.ts';
import { createSicLegendRecolor, matchExampleId } from '../sic/legend-recolor.ts';
import { createSicVerifyPatternChoice } from '../sic/visual-pattern.ts';
import { createSicFacetGrowth, learnFacetGrowthId } from '../sic/facet-growth.ts';
import { createSicChartRoute, learnChartRouteId } from '../sic/chart-route.ts';
import { createSicVerifyReferencePlacement, learnReferencePlacementId } from '../sic/population-placement.ts';
import { createSicCarryToFrame, learnCarryToFrameId } from '../sic/carry-to-frame.ts';
import { createSicPortPairing, learnPortPairingId } from '../sic/port-pairing.ts';
import { createSicDisplayCoupling } from '../sic/display-coupling.ts';
import { createSicPeriodicProfileAlignment } from '../sic/periodic-profile-alignment.ts';
import { createSicContrastControls, contrastProbeId } from '../sic/contrast-controls.ts';
import { createSicFollowStableReference } from '../sic/framed-search.ts';
import { createSicFramedReception, learnFramedReceptionId } from '../sic/framed-reception.ts';
import { createSicWindowRelation, learnWindowRelationId } from '../sic/window-relation.ts';
import { animationContactId, createSicAnimationContact, currentRegulatedTrial, learnAnimationContactId } from '../sic/animation-contact.ts';
import { coordinateObservedMotionId, createSicReflectedPlacement } from '../sic/reflected-placement.ts';
import { createSicMaterialAssembly, learnMaterialAssemblyId } from '../sic/material-assembly.ts';
import { createSicVerifyCoupledRoute } from '../sic/coupled-motion.ts';
import { createFrameContactTrial } from '../sic/frame-contact-trial.ts';
import { createSicVerifyConnectedRoute, learnConnectedRouteId } from '../sic/material-route.ts';
import { createSicVerifyInventoryTransfer, learnInventoryTransferId } from '../sic/inventory-access.ts';
import { createSicVerifyRemoteReplay, learnRemoteReplayId } from '../sic/replay-access.ts';
import { createSicVerifyOrientedDelivery, learnOrientedDeliveryId } from '../sic/oriented-delivery.ts';
import { createSicIndicatedJump, learnIndicatedJumpId } from '../sic/indicated-jump.ts';
import { createSicHighlightedRoute, learnHighlightedRouteId } from '../sic/highlighted-route.ts';
import { createSicPairedPassage, learnPairedPassageId } from '../sic/paired-passage.ts';
import { createSicVerifyFrameContact, learnFrameAccessId } from '../sic/seated-contact.ts';
import { createSicSwitchedSurface, learnSwitchedSurfaceId } from '../sic/switched-surface.ts';
import { createSicVerifyGaugeEffect, learnGaugeEffectId } from '../sic/marked-gauge.ts';
import { createSicCoupledGaugeRoute } from '../sic/coupled-gauge-route.ts';
import { createSicMergeForDemand } from '../sic/merge-for-demand.ts';
import { createSicLinkedGroupRoute } from '../sic/linked-group-route.ts';
import { createSicVerifyReactiveMotion, learnReactiveMotionId } from '../sic/reactive-target.ts';
import { createSicVerifyChannelAccess } from '../sic/paired-channels.ts';
import { createSicVerifyCompartmentGrowth } from '../sic/compartment-growth.ts';
import { createSicVerifyPointAccess } from '../sic/point-reach.ts';
import { createSicVerifyLinkedMotion } from '../sic/linked-midpoint.ts';
import { createSicVerifyRemovableSupport, learnRemovableSupportId } from '../sic/excavate-descent.ts';
import { createSicProtectGravityRoute } from '../sic/protect-gravity-route.ts';
import { createSicGatedCascade, learnCascadeId } from '../sic/gated-cascade.ts';
import { createSicLayeredFit, learnLayeredFitId } from '../sic/layered-fit.ts';
import { createSicLitRoute, learnLitRouteId } from '../sic/lit-route.ts';
import { createSicPivotCargo, learnPivotCargoId } from '../sic/pivot-cargo.ts';
import { createSicNestedPassage, learnNestedPassageId } from '../sic/nested-passage.ts';
import { createSicTranslateCoupledPieces, learnContactAccessId } from '../sic/translate-coupled-pieces.ts';
import { createSicVerifyCombinedMarks } from '../sic/staged-marks.ts';
import { createSicMoveMaskedPieces, learnSelectedAccessId } from '../sic/move-masked-pieces.ts';
import { createSicLinkOpenings, learnLinkOpeningsId } from '../sic/link-openings.ts';
import { createSicReproduceCue, learnAnimatedCueId } from '../sic/reproduce-cue.ts';
import { measureAnimatedCells, measureAnimatedContact, returningTranslation, type AnimatedContactEvidence } from '../sic/observed-animation.ts';
import { regionChanged, singleChangedPoint, solidRegionValue, type ClickMarkerEvidence } from '../sic/observed-click-regions.ts';
import { framedRows } from './v6-coupled-displays.ts';
import { countChangesInside } from '../sic/workspace-click.ts';
import { createSicNavigateRevealedGrid } from '../sic/navigate-revealed-grid.ts';
import { createSicLearnGridAccess } from '../sic/learn-grid-access.ts';
import { createSicArrangeTurnPosts, learnTurnPostsId } from '../sic/arrange-turn-posts.ts';
import { createSicLearnCorrespondence, learnRepeatedCellsId } from '../sic/learn-correspondence.ts';
import { createSicVerifySequenceEdits } from '../sic/glyph-editing.ts';
import { createSicFieldIsolation, learnFieldIsolationId, measureClickFields, type ClickFieldEvidence } from '../sic/field-isolation.ts';
import { createSicDirectionalReception, learnDirectionalReceptionId } from '../sic/directional-reception.ts';
import { createSicWindowCoverage, learnWindowCoverageId } from '../sic/window-coverage.ts';
import { createSicVerifyPanelConfiguration } from '../sic/panel-matching.ts';
import { createSicVerifyCrossingRows, learnCrossingRowsId } from '../sic/crossing-rows.ts';
import { createSicVerifyParallelSymbolPrefixes } from '../sic/parallel-symbol-prefixes.ts';
import { createSicVerifyTraceCoverage } from '../sic/trace-coverage.ts';
import { createSicRadialConnection, learnRadialConnectionId } from '../sic/radial-connection.ts';
import { createSicVerifyCaptureRoute, learnCaptureRouteId } from '../sic/invited-capture.ts';
import { createSicVerifyBranchAlignment, learnBranchAlignmentId } from '../sic/branch-alignment.ts';
import { createSicVerifyOrderedFeedback } from '../sic/feedback-trial.ts';
import { createSicCatalogueComparison, revealedExampleId } from '../sic/catalogue-comparison.ts';
import { exposedViewValues } from './v6-occluded-catalogue-observation.ts';
import { createSicReceptionAccess, learnReceptionAccessId } from '../sic/reception-access.ts';
import { createSicVerifyMarkerPlacement } from '../sic/marker-coverage.ts';
import { createObservedActorComposition } from '../sic/observed-actor-composition.ts';
import { createRelayTeamPortfolio } from '../sic/relay-team.ts';
import { nativeTransport, type NetworkObserver, type NativeTransportOptions } from '../sic/native-transport.ts';
import { standalonePlanningGroups } from '../sic/standalone-families.ts';
import { createCompositionTrials, compositionFamily, compositionPrior, cycleGroup } from '../sic/test-observed-compositions.ts';
import { createPreparedEffects, preparedEffectsId } from '../sic/test-prepared-effects.ts';
import { preparationReturns } from '../sic/preparation-experiments.ts';
import { decidePlanContinuation, maximumCommittedActions } from '../sic/plan-step.ts';
import { FunctionalMemory } from '../sic/functional-memory.ts';
import { groupTestsExhausted } from '../sic/group-test-exhaustion.ts';
import { planningGroupsWithExperiments } from '../sic/experiment-selection-groups.ts';
import { continuePreparedControlGroup, recurrentExperimentGroup } from '../sic/experiment-arbitration.ts';
import { sourceFieldRelations } from '../sic/compose-field-relations.ts';
import { retainMissingControlTrial } from '../sic/missing-control-strategy.ts';
import { defaultFrontierConfiguration } from '../sic/frontier-configuration.ts';
import { selectStrategyFamily, type FamilyAgendaMode, type FamilyAgendaReceipt, type FamilyTrial } from '../sic/family-agenda.ts';
import { reasoningGroupOrder, selectReasoningMode, type ReasoningSituation } from '../sic/reasoning-mode.ts';
import { needCheckpoint, readSicNeed, type SicNeed } from '../sic/need-registry.ts';
import { SymbolTransactions } from './v6-symbol-transactions.ts';
import { AddressedMaterial, ADDRESSED_NATIVE_SEARCH_BOUNDS } from './v6-addressed-material.ts';
import { ObservedBinding, OBSERVED_BINDING_NATIVE_SEARCH_BOUNDS } from './v6-observed-binding.ts';
import { ReductionTransport } from './v6-reduction-transport.ts';
import { MotifAccess, MOTIF_ACCESS_NATIVE_SEARCH_BOUNDS } from './v6-motif-access.ts';
import { BranchRouting, BranchRoutingIncomplete, BRANCH_ROUTING_NATIVE_SEARCH_BOUNDS } from './v6-branch-routing.ts';
import { motifLattice, motifBody } from './v6-motif-access-geometry.ts';
import { retainedReductionSuccess, reductionAcquiredContinuationWitness, continuationProposalDigest,
  CONTINUATION_PROPOSAL_DIGEST_PROFILE } from './v6-acquired-continuation.ts';
import { createNativeSharedSeriesFamily, SHARED_SERIES_DIGEST_SCOPE } from './v6-shared-series.ts';
import { SupportNavigation } from './v6-support-navigation.ts';
import { JointTransport } from './v6-joint-transport.ts';
import { InvitedReduction } from './v6-invited-reduction.ts';
import { ContextualCompartments } from './v6-contextual-compartments.ts';
import { ConfiguredArrivals } from './v6-configured-arrivals.ts';
import { FixedOrigin } from './v6-fixed-origin.ts';
import { SubsetDiagnosis } from './v6-subset-diagnosis.ts';
import { NativePreviewPacking } from './v6-preview-packing.ts';
import type { PreviewPackingProposal } from './v6-preview-packing.ts';
import { NativeSelectedRigid } from './v6-selected-rigid.ts';
import type { SelectedRigidProposal } from './v6-selected-rigid.ts';
import { PeriodicSums } from './v6-periodic-sums.ts';
import { ReflectedCover } from './v6-reflected-cover.ts';
import { OrientedCoupling } from './v6-oriented-coupling.ts';
import { MetricComposition } from './v6-metric-composition.ts';
import { SlidingCavity } from './v6-sliding-cavity.ts';
import { AnimatedContact } from './v6-animated-contact.ts';
import { LinkedTemporalPreparation, LINKED_TEMPORAL_NATIVE_SEARCH_BOUNDS } from './v6-linked-temporal-preparation.ts';
import { summaryReturnedPublicProbe, independentReturnedProbeSupport } from './v6-returned-probe-scope.ts';
import { symbolicDigest } from './v6-hash.ts';
import { TEMPORAL_FRAGMENT_NATIVE_INTERRUPTION } from './v5-temporal-fragment-match.ts';
import { createNativeInterfaceFamilies } from './v6-native-interface-families.ts';
import { NativeCallerCoordinator } from './v6-native-caller.ts';
import { NativeMorphologyFamily } from './v6-morphology-family.ts';
import { TYPED_MATERIAL_COMPOSITION_OWNER, retainTypedMaterialParent, revalidateTypedMaterialParent,
  consumeTypedMaterialParent, recordTypedMaterialParent, typedMaterialParentGuard, suspendTypedMaterialParent } from './v6-typed-material-composition.ts';
import type { VisualSequenceProposal } from './v6-visual-sequences.ts';
import { nativeProgramDescriptions } from './v6-src-program.ts';
import type { NativeSrcReceipt } from './v6-src-program.ts';
import { arrayValue, immutableJson, objectValue, stringValue } from './canonical.ts';
import { NativeKnowledgeStore, NATIVE_STORE_PROFILE } from './v6-knowledge-store.ts';
import { retainNativeJson } from './v6-native-owned.ts';
import type { NativeStoreWrite, StoredNativeProgram } from './v6-knowledge-store.ts';
import type { DeltaCause, KnowledgeMemory, KnowledgeNode } from './kernel.ts';
import { hydrateNativeState } from './v6-native-state-graph.ts';
import { NativeEditRejected, sicProbeReset, sicReversibleProbe, isSicLevelRecovery, sicObservedGameOver, sicObservedUnplannedMaterialLoss } from './v6-native-types.ts';
import { v6LevelActiveTimeMs } from './v6-time-budget.ts';
import { NativeCompositionAuthority } from './v6-native-authority.ts';
import { projectNativeClickReturn, type NativeClickReturn } from './v6-native-click-return.ts';
import type {
  NativeAfterResult, NativeBox, NativeBudgets, NativeCommand, NativeExecution, NativeFamily, NativeInitialize, NativeObservation, NativeRows, NativeOutcome, NativeRecordResult,
  NativeAuthorizationIdentity, NativeGraphEdit, NativeProposal, NativePublicObservation, NativeRecord, NativeRuntimeSnapshot, NativeRuntimeYield, NativeSelectionGroup, NativeV6Backend, SicActionCoverage,
} from './v6-native-types.ts';

export const NATIVE_V6_REFERENCE_COMMIT = '786dcf51ca57773d8e3a8948ce9ea3655e7baf8e';
export const NATIVE_V6_IMPLEMENTATION = 'logos-engine.typescript.v6.native-migration/0.68.0';
// The implementation identity and public snapshot describe the same extensions.
const NATIVE_CALLER_EXTENSIONS = ['current_epoch_axial_packet_attribution', 'native_feedback_search_cooperative_incompletion',
  'window_cooperative_current_execution', 'window_current_guard_execution',
  'window_incomplete_search_diagnostic', 'window_exact_truncated_domain_integer',
  'window_validated_complete_checkpoint', 'window_native_guard_refusal', 'window_json_projection_domain',
  'single_owner_selected_rigid_selected_acquisition', 'conditional_selected_rigid_checkpoint_restoration',
  'bounded_selected_rigid_search_with_current_active_deadline', 'selected_rigid_source_stop_before_dispatch',
  'atomic_selected_rigid_event_validation',
  'single_owner_preview_packing_selected_acquisition', 'conditional_preview_packing_checkpoint_restoration',
  'bounded_preview_packing_calculus_with_current_deadline',
  'native_crossed_prefix_assignment_bounds', 'native_atomic_crossed_prefix_event_validation',
  'exact_crossed_prefix_zero_recolor_optimum', 'atomic_kernel_checkpoint_batching',
  'immutable_frontier_branches_with_delta_checkpoints',
  'blocking_current_proposal_refusal_preserves_selection_order',
  'bounded_linked_temporal_paths_with_current_deadline', 'single_owner_linked_temporal_passive_acquisition',
  'single_owner_addressed_material_acquisition', 'validated_addressed_material_checkpoint',
  'bounded_addressed_field_and_stock_search_with_current_deadline',
  'single_owner_observed_binding_with_shared_caller_attention',
  'validated_object_binding_checkpoint_without_duplicate_attention',
  'bounded_object_binding_search_retained_as_incomplete',
  'observed_binding_acquisition_deadline_uses_active_level_budget',
  TEMPORAL_FRAGMENT_NATIVE_INTERRUPTION,
  'atomic_framed_window_response_validation',
  'bounded_reference_population_paths_and_matching_with_current_level_deadline',
  'distinct_reception_service_and_exposed_event_owners',
  'current_epoch_reception_acquisition_and_stationary_revalidation',
  'bounded_cumulative_reception_wait_retained_as_unknown_on_exhaustion',
  'bounded_rooted_line_search_with_current_level_deadline',
  'current_observation_evidence_for_exposed_reception_proposals',
  'neutral_entity_domain_refusal_retained_as_unknown_without_registry_update',
  'retained_learned_preparation_before_unlearned_invitation', 'current_program_access_revalidation', 'measured_program_control_discovery',
  'conditional_program_relation_acquisition_and_validation', 'complete_homologous_aligned_mark_support',
  'bounded_labeled_predicate_composition_after_atomic_contradiction',
  'structural_cell_support_disambiguation_for_trace_marks',
  'immutable_linked_packet_emission_receipts',
  'current_acquired_continuation_before_unacquired_exploration',
  'kernel_correlated_official_success_for_current_continuation',
  'stationary_unlearned_contact_refusal_scope',
  'stationary_contact_continuation_in_declared_source_order',
  'current_source_sealed_ranked_workshop_inquiry',
  'transient_returned_unlearned_contact_refusal_scope',
  'current_point_witness_rebind_for_equivalent_descriptions',
  'bounded_reduction_search_retained_as_unknown',
  'bounded_motif_access_paths_with_current_deadline',
  'bounded_branch_routing_with_stable_current_inputs',
  'validated_branch_routing_public_checkpoint',
  'single_owner_branch_routing_selected_acquisition',
  'branch_routing_incomplete_public_return_and_suffix_retention',
  'single_owner_chart_navigation_selected_and_passive_acquisition',
  'validated_chart_navigation_checkpoint',
  'current_execution_chart_navigation_refusal',
  'observed_stationary_reception_from_public_packet_frames',
  'current_uniform_reception_and_required_control_questions',
  'current_typed_analogy_control_prerequisite_question',
  'observed_reception_after_support_motion_settles',
  'current_directed_intermediate_receiver_composition',
  'v5_current_required_service_before_independent_contact_question',
  'untried_acquired_public_context_required_for_service_priority',
  'outline_measurement_domain_refusal_retained_as_unknown',
  'current_required_service_witness_on_every_selection_path',
  'observed_current_epoch_final_raster_effect_inventory',
  'current_public_announcement_context_and_required_local_operator',
  'source_declared_rejoin_and_capture_current_questions',
  'current_unique_announced_access_one_primitive_composition',
  'current_unique_recalled_outline_control_conditional_revalidation',
  'bounded_previous_relation_current_observed_body_access',
  'observed_access_arrival_conditional_historical_local_test',
  'retained_typed_material_request_parent',
  'explicit_current_morphology_producer_scope',
  'bounded_exposed_reception_assignment_and_push_work_retained_as_incomplete'] as const;
const SELECTION_PROGRAM = 'v6.composition_strategy.choose';
type R = Record<string, any>;
const EPISODE = 'common-observation-frontier';
const CONTACT_SCOPE_NODE = 'native_contact_probe_scope:animated_contact';
const CALLER_COMPONENTS = ['goal', 'frontier', 'view', 'attention', 'points', 'displays', 'controls', 'counters'] as const;
const CALLER_PROVIDERS = ['goal_access', 'pre_score_contact', 'scored_local_rewrite', 'factored_material_return', 'conditional_transit',
  'attention_parent_return', 'returned_branch_contrast', 'information_goal', 'acquire_control_for_target', 'view', 'view_continuity', 'observed_frontier'] as const;
const retainedFamilyCheckpoints = new WeakMap<NativeFamily, NativeRecord>();
function familyCheckpoint(family: NativeFamily): NativeRecord {
  if (family.nativeState && family.restoreNative) return family.nativeState();
  const state = retainNativeJson(family.state(), retainedFamilyCheckpoints.get(family));
  retainedFamilyCheckpoints.set(family, state);
  return state;
}
function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freeze(child);
    Object.freeze(value);
  }
  return value;
}
interface WitnessedTransition {
  command: NativeCommand; before: MeasuredObservation; after: MeasuredObservation;
  first: NativePublicObservation; second: NativePublicObservation; index: number; outcome: NativeAfterResult;
}
interface Prefix {
  family: NativeFamily; proposal: NativeProposal; revision: number; index: number; witnessed: WitnessedTransition[];
  released: boolean; interruption: string | null;
  nativeBindings: NativeRecord[];
  sicPlan?: ReturnType<typeof nativePlanReceipt>;
}
export type { NativeSelectionGroup } from './v6-native-types.ts';
/** Feedback alone admits source passive returns without a selected proposal. */
export interface NativeFeedbackFamily extends NativeFamily {
  record(before: NativeObservation, after: NativeObservation, command: NativeCommand,
    firstRows: NativeRows, secondRows: NativeRows, proposal?: NativeProposal, index?: number,
    frames?: readonly NativeRows[]): Promise<NativeRecordResult>;
}
export interface NativeV6RuntimeConfiguration {
  gsaProgress?:{review?:import('../sic/gsa-projection.ts').ProjectionReview};
  gsaMode?: LoopMode; gsaTransfer?: {steer:boolean;fold:number;useAnalogy?:boolean};
  relationMode?: RelationMode;
  sourceDigest: string; families: readonly NativeFamily[]; maxPointOccurrences: number; now?: () => number;
  /** Source DRM groups retain their order even while some implementations are pending. */
  groups?: readonly NativeSelectionGroup[];
  /** Production supplies the original objective policy and enables the real WHY/ACT gate. */
  authorityPolicy?: { provided_objective: { definition: string } };
  /** Same source policy drives the native common caller's retained components. */
  callerStrategy?: R;
  sicFrontier?: import('../sic/frontier-configuration.ts').FrontierConfiguration;
  sicView?: 'shadow' | 'active';
  sicInformation?: 'shadow' | 'active';
  familyAgenda?: FamilyAgendaMode;
  withdrawPrimaryFamily?: boolean;
  adaptiveReasoning?: boolean;
  openingCuriosity?: import('../sic/opening-curiosity.ts').OpeningCuriosityMode;
  informationPreference?: import('../sic/information-preference.ts').InformationPreference;
  /** The same registered instances acquire passive evidence in source order. */
  acquisitionFamilies?: { supports: SupportNavigation; recall: NativeFamily; framed?: FramedTransfer; outline?: OutlineService; inventory?: ObservedInventory; reaction?: OrderedReaction; reactive?: ReactiveContact; chart?: ChartNavigation; recolor?: TopologicalRecolor; axial?: AxialQuestion; window?: WindowQuestion; recruitment?: OrderedRecruitment; workshop?: RankedWorkshop; symbols?: SymbolTransactions; morphology?: NativeMorphologyFamily; feedback?: NativeFeedbackFamily; fields?: AddressedMaterial; binding?: ObservedBinding; preparations?: LinkedTemporalPreparation; preview?: NativePreviewPacking; selectedRigid?: NativeSelectedRigid };
}

// A session retains the evidence of earlier levels. Size its index once
// from the declared campaign, including a smaller session cap when present.
// Reserve four entries per ticket (observation, transition, evidence and
// composition) as a sizing estimate, not a bound on individual writes.
// The kernel continues to enforce an absolute ceiling on every transaction.
export function campaignNodeLimit(budgets: NativeBudgets): number {
  const total = budgets.levelActionCaps.reduce((sum, cap) => sum + cap, 0);
  const actions = Math.min(total, budgets.maxActions ?? total);
  return Math.max(16_384, Math.min(65_536, 4 * actions));
}

export class NativeV6Runtime implements NativeV6Backend {
  readonly sourceCommit = NATIVE_V6_REFERENCE_COMMIT;
  readonly sourceDigest: string;
  private readonly families: readonly NativeFamily[];
  private readonly groups: readonly NativeSelectionGroup[];
  private readonly domain: ObservedInputDomain;
  private readonly now: () => number;
  private readonly authorityPolicy?: { provided_objective: { definition: string } };
  private authority: NativeCompositionAuthority | null = null;
  private caller: NativeCallerCoordinator | null = null;
  private readonly callerStrategy?: R;
  private readonly sicFrontier?: import('../sic/frontier-configuration.ts').FrontierConfiguration;
  private readonly sicView?: 'shadow' | 'active';
  private readonly sicInformation?: 'shadow' | 'active';
  private readonly familyAgenda?: FamilyAgendaMode;
  private readonly withdrawPrimaryFamily: boolean;
  private withdrawnPrimaryFamily: string | null = null;
  private readonly adaptiveReasoning: boolean;
  private readonly openingCuriosity?: import('../sic/opening-curiosity.ts').OpeningCuriosityMode;
  private readonly informationPreference?: import('../sic/information-preference.ts').InformationPreference;
  private readonly acquisitionFamilies?: { supports: SupportNavigation; recall: NativeFamily; framed?: FramedTransfer; outline?: OutlineService; inventory?: ObservedInventory; reaction?: OrderedReaction; reactive?: ReactiveContact; chart?: ChartNavigation; recolor?: TopologicalRecolor; axial?: AxialQuestion; window?: WindowQuestion; recruitment?: OrderedRecruitment; workshop?: RankedWorkshop; symbols?: SymbolTransactions; morphology?: NativeMorphologyFamily; feedback?: NativeFeedbackFamily; fields?: AddressedMaterial; binding?: ObservedBinding; preparations?: LinkedTemporalPreparation; preview?: NativePreviewPacking; selectedRigid?: NativeSelectedRigid };
  private callerAcquisitions = 0;
  private callerBoundaryReplays = 0;
  private sessionId = '';
  private budgets: NativeBudgets | null = null;
  private current: NativePublicObservation | null = null;
  private observation: MeasuredObservation | null = null;
  private lastClickReturn: NativeClickReturn | null = null;
  private clickReturns: readonly NativeClickReturn[] = [];
  private omittedClickReturns = 0;
  private prefix: Prefix | null = null;
  private actions = 0;
  private recoveryCount = 0;
  private probeControls = 0;
  private undoCheckpoint: {owner:string;frameHash:string; families:Map<string,NativeRecord>} | null = null;
  private readonly fatalCommands = new Map<string, number>();
  private levelStart: { level: number; families: readonly KnowledgeNode[] } | null = null;
  private sicFamilyActions = 0;
  private readonly sicActionCoverage: Record<Exclude<keyof SicActionCoverage, 'sicOnly'>, number> & { sicOnly?: number } = {
    contactRecovery: 0, configurableFrontier: 0, fixedFrontier: 0, viewAccess: 0, information: 0, native: 0,
  };
  private revision = 0;
  private cycles = 0;
  private levelActions = new Map<number, number>();
  private levelMs = new Map<number, number>();
  private levelActiveTimeMs = v6LevelActiveTimeMs();
  private elapsedMs = 0;
  private computeStart: number | null = null;
  private computeLevel = 1;
  private kind: NativeRuntimeYield['kind'] = 'boundary';
  private reason: string | null = null;
  private closed = false;
  private readonly gsaLoop?: GsaActionLoop;
  private lastGsa?: ReturnType<GsaActionLoop['returned']>;
  inspectGsa() { return this.lastGsa ? structuredClone(this.lastGsa) : undefined; }
  private readonly relations?: RelationEngine;
  inspectRelations() { return this.relations?.report(); }
  private readonly functionalMemory = new FunctionalMemory();
  private initialized = false;
  private editing = false;
  private trace: NativeRecord[] = [];
  // These observations are counters, not reasoning owners. The authoritative
  // acquisitions and compositions already live in the knowledge graph. Keeping
  // another complete copy here retained every old prefix for the whole session.
  private acquiredRecordCount = 0;
  private compositionIds = new Set<string>();
  private lastFamily: string | null = null;
  private openPublicFrontierEpoch: number | null = null;
  private knowledge: NativeKnowledgeStore | null = null;
  private executionDigest: string | null = null;
  private selectionProgram: StoredNativeProgram | null = null;
  private selectionReceipt: NativeSrcReceipt | null = null;
  private familyAgendaReceipt: FamilyAgendaReceipt | null = null;
  private latestReasoningReturn: { level: number; matched: boolean | null } | null = null;
  private readDirectionalMotion?: NativeExecution['readDirectionalMotion'];
  private observedQueue?: { ref: string; model: ReturnType<typeof acquireQueuedField> };
  private readEncounterTransition?: NativeExecution['readEncounterTransition'];
  private readDirectionalView?: NativeExecution['readDirectionalView'];
  private readClickFields?: NativeExecution['readClickFields'];
  private readPriorClickScene?: NativeExecution['readPriorClickScene'];
  private readPriorDirectionalScene?: NativeExecution['readPriorDirectionalScene'];
  private readClickRegions?: NativeExecution['readClickRegions'];
  private readClickRegionChanges?: NativeExecution['readClickRegionChanges'];
  private readPriorFramedRows?: NativeExecution['readPriorFramedRows'];
  private readClickMarker?: NativeExecution['readClickMarker'];
  private readWorkspaceClick?: NativeExecution['readWorkspaceClick'];
  private readAnimatedCells?: NativeExecution['readAnimatedCells'];
  private readReturningTranslation?: NativeExecution['readReturningTranslation'];
  private readAnimatedContact?: NativeExecution['readAnimatedContact'];
  private latestInformationLevel: number | null = null;
  private planning: { execution: NativeExecution; inputs: readonly NativeCommand[];
    offers: Map<string, { family: NativeFamily; proposal: NativeProposal } | null>;
    entryOffers: Map<string, NativeProposal | null>; sourceStops: Map<string, NativeRecord | null>;
    coordination: R[]; refusals: R[]; observedTrials: Map<number, FamilyTrial> } | null = null;

  constructor(configuration: NativeV6RuntimeConfiguration) {
    if (!configuration.sourceDigest || !configuration.families.length
      || new Set(configuration.families.map(f => f.id)).size !== configuration.families.length
      || configuration.families.some(f => typeof f.restore !== 'function')) throw new TypeError('A native implementation identity and distinct state-restorable families are required');
    this.sourceDigest = configuration.sourceDigest;
    if (configuration.gsaMode && configuration.gsaMode !== 'off') this.gsaLoop = new GsaActionLoop(configuration.gsaMode,true,undefined,configuration.gsaTransfer?.steer,configuration.gsaTransfer?.fold,configuration.gsaTransfer?.useAnalogy,configuration.gsaProgress);
    if (configuration.relationMode) this.relations = new RelationEngine(configuration.relationMode);
    this.callerStrategy = configuration.callerStrategy ? structuredClone(configuration.callerStrategy) : undefined;
    this.sicFrontier = configuration.sicFrontier;
    this.sicView = configuration.sicView;
    this.sicInformation = configuration.sicInformation;
    this.familyAgenda = configuration.familyAgenda;
    this.withdrawPrimaryFamily = configuration.withdrawPrimaryFamily === true;
    this.adaptiveReasoning = configuration.adaptiveReasoning === true;
    this.openingCuriosity = configuration.openingCuriosity;
    this.informationPreference = configuration.informationPreference;
    this.acquisitionFamilies = configuration.acquisitionFamilies;
    if (this.callerStrategy && !configuration.authorityPolicy) throw new TypeError('The common caller requires native WHY/ACT authority');
    this.families = [...configuration.families, ...(this.callerStrategy ? nativeCallerFamilies(() => {
      if (!this.caller) throw new Error('The common caller is not initialized'); return this.caller;
    }, () => this.acquisitionFamilies?.inventory?.callerMeterForecast() ?? null,
    observation => this.acquisitionFamilies?.morphology?.currentDecision(observation) ?? null) : [])];
    if (this.acquisitionFamilies && (!this.callerStrategy || ![this.acquisitionFamilies.supports, this.acquisitionFamilies.recall,
      ...(this.acquisitionFamilies.framed ? [this.acquisitionFamilies.framed] : []),
      ...(this.acquisitionFamilies.outline ? [this.acquisitionFamilies.outline] : []),
      ...(this.acquisitionFamilies.inventory ? [this.acquisitionFamilies.inventory] : []),
      ...(this.acquisitionFamilies.reaction ? [this.acquisitionFamilies.reaction] : []),
      ...(this.acquisitionFamilies.reactive ? [this.acquisitionFamilies.reactive] : []),
      ...(this.acquisitionFamilies.chart ? [this.acquisitionFamilies.chart] : []),
      ...(this.acquisitionFamilies.recolor ? [this.acquisitionFamilies.recolor] : []),
      ...(this.acquisitionFamilies.axial ? [this.acquisitionFamilies.axial] : []),
      ...(this.acquisitionFamilies.window ? [this.acquisitionFamilies.window] : []),
      ...(this.acquisitionFamilies.recruitment ? [this.acquisitionFamilies.recruitment] : []),
      ...(this.acquisitionFamilies.workshop ? [this.acquisitionFamilies.workshop] : []),
      ...(this.acquisitionFamilies.symbols ? [this.acquisitionFamilies.symbols] : []),
      ...(this.acquisitionFamilies.morphology ? [this.acquisitionFamilies.morphology] : []),
      ...(this.acquisitionFamilies.feedback ? [this.acquisitionFamilies.feedback] : []),
      ...(this.acquisitionFamilies.fields ? [this.acquisitionFamilies.fields] : []),
      ...(this.acquisitionFamilies.binding ? [this.acquisitionFamilies.binding] : []),
      ...(this.acquisitionFamilies.preparations ? [this.acquisitionFamilies.preparations] : []),
      ...Object.values(this.acquisitionFamilies.supports.acquiredCompositions)].every(family => this.families.some(registered => registered.id === family.id)))) {
      throw new TypeError('Passive acquisition requires the registered common caller families');
    }
    if (this.acquisitionFamilies?.workshop && !this.families.includes(this.acquisitionFamilies.workshop)) {
      throw new TypeError('Ranked workshop passive acquisition requires its single registered owner');
    }
    if (this.acquisitionFamilies?.axial && !this.families.includes(this.acquisitionFamilies.axial)) {
      throw new TypeError('Axial passive acquisition requires its single registered owner');
    }
    if (this.acquisitionFamilies?.window && !this.families.includes(this.acquisitionFamilies.window)) {
      throw new TypeError('Window passive acquisition requires its single registered owner');
    }
    if (this.acquisitionFamilies?.recruitment && !this.families.includes(this.acquisitionFamilies.recruitment)) {
      throw new TypeError('Recruitment passive acquisition requires its single registered owner');
    }
    if (this.acquisitionFamilies?.chart && !this.families.includes(this.acquisitionFamilies.chart)) {
      throw new TypeError('Chart passive acquisition must use the same registered owner');
    }
    if (this.acquisitionFamilies?.symbols && !this.families.includes(this.acquisitionFamilies.symbols)) {
      throw new TypeError('Symbol transaction state retention requires its single registered owner');
    }
    if (this.acquisitionFamilies?.fields && !this.families.includes(this.acquisitionFamilies.fields)) {
      throw new TypeError('Addressed material passive acquisition requires its single registered owner');
    }
    if (this.acquisitionFamilies?.binding && !this.families.includes(this.acquisitionFamilies.binding)) {
      throw new TypeError('Observed binding acquisition requires its single registered owner');
    }
    this.acquisitionFamilies?.binding?.enableCallerContext({ attention: () => {
      if (!this.caller) throw new Error('Observed binding requires the initialized common caller');
      return this.caller.attention;
    } });
    if (this.acquisitionFamilies?.preview && !this.families.some(family => rawNativePreviewPacking(family) === this.acquisitionFamilies!.preview)) {
      throw new TypeError('Preview packing retention requires its single registered owner');
    }
    if (this.acquisitionFamilies?.selectedRigid && !this.families.some(family => rawNativeSelectedRigid(family) === this.acquisitionFamilies!.selectedRigid)) {
      throw new TypeError('Selected rigid retention requires its single registered owner');
    }
    this.acquisitionFamilies?.inventory?.enableCallerContext(() => {
      if (!this.caller) throw new Error('Inventory context requires the initialized common caller');
      return this.caller.goal.memory.models;
    });
    this.acquisitionFamilies?.morphology?.enableCallerContext({
      goal: () => { if (!this.caller) throw new Error('Morphology requires the initialized common caller'); return this.caller.goal.memory; },
      forecast: () => this.acquisitionFamilies?.inventory?.callerMeterForecast() ?? null,
      observe: (obs, rows) => this.acquisitionFamilies?.inventory?.observeCallerContext(obs, rows),
      collection: () => this.acquisitionFamilies?.inventory?.callerCollectionEvidence() ?? null,
      targetMethod: () => this.caller?.targetMethod ?? null,
    });
    this.groups = structuredClone(configuration.groups ?? this.families.map(family => ({ id: family.id, families: [family.id] })));
    if (!this.groups.length || this.groups.length > 16 || new Set(this.groups.map(group => group.id)).size !== this.groups.length
      || this.groups.some(group => group.families.some(id => !this.families.some(family => family.id === id)))) throw new TypeError('Native selection requires 1–16 declared groups of registered families');
    if (this.groups.some(group => group.entryPoints && (group.entryPoints.length !== group.families.length
      || group.entryPoints.some((entry, index) => entry !== null && (typeof entry !== 'string' || !entry
        || !this.families.find(family => family.id === group.families[index])?.proposeInSubquestion))))) {
      throw new TypeError('Native source entries require an aligned subquestion adapter on their single family owner');
    }
    this.domain = new ObservedInputDomain(configuration.maxPointOccurrences); this.now = configuration.now ?? (() => performance.now());
    this.authorityPolicy = configuration.authorityPolicy ? structuredClone(configuration.authorityPolicy) : undefined;
  }
  private check(execution: NativeExecution): void {
    if (execution.signal?.aborted) throw new DOMException('Native reasoning cancelled', 'AbortError');
    if (this.closed) throw new Error('The native reasoning session is closed');
  }
  private note(value: NativeRecord): void { this.trace.push(freeze(structuredClone(value))); this.trace = this.trace.slice(-128); }
  private runningMs(level?: number, now?: number): number {
    return this.computeStart !== null && (level === undefined || level === this.computeLevel) ? Math.max(0, (now ?? this.now()) - this.computeStart) : 0;
  }
  private async timed(level: number, operation: () => Promise<void>): Promise<void> {
    if (this.computeStart !== null) throw new Error('Native reasoning operations cannot overlap');
    this.computeLevel = level; this.computeStart = this.now();
    try { await operation(); }
    finally {
      const duration = Math.max(0, this.now() - this.computeStart);
      this.elapsedMs += duration; this.levelMs.set(level, (this.levelMs.get(level) ?? 0) + duration); this.computeStart = null;
    }
  }
  private budgetReason(): string | null {
    if (!this.current || !this.budgets) return 'not_initialized';
    if (this.current.levels_completed >= this.budgets.targetLevels) return 'target_levels_completed';
    if (['WIN', 'GAME_OVER', 'LEVEL_COMPLETE'].includes(this.current.state)) return `native_${this.current.state.toLowerCase()}`;
    const total = this.budgets.maxActions ?? this.budgets.levelActionCaps.reduce((sum, cap) => sum + cap, 0);
    if (this.actions + this.probeControls >= total) return 'session_action_budget';
    const cap = this.budgets.levelActionCaps[this.current.level - 1];
    if (cap === undefined || (this.levelActions.get(this.current.level) ?? 0) >= cap) return 'level_action_budget';
    if (this.remainingActiveMs(this.current.level) === 0) return 'level_active_time_budget';
    return null;
  }
  private remainingActiveMs(level: number, now?: number): number {
    const cap = this.budgets?.levelActiveTimeCapsMs?.[level - 1] ?? this.levelActiveTimeMs;
    return Math.max(0, cap - (this.levelMs.get(level) ?? 0) - this.runningMs(level, now));
  }
  private remaining(): number {
    if (!this.current || !this.budgets) return 0;
    const total = this.budgets.maxActions ?? this.budgets.levelActionCaps.reduce((sum, cap) => sum + cap, 0);
    return Math.max(0, Math.min(total - this.actions - this.probeControls, (this.budgets.levelActionCaps[this.current.level - 1] ?? 0) - (this.levelActions.get(this.current.level) ?? 0)));
  }
  private remainingLevelActions(): number {
    if (!this.current || !this.budgets) return 0;
    return Math.max(0, (this.budgets.levelActionCaps[this.current.level - 1] ?? 0) - (this.levelActions.get(this.current.level) ?? 0));
  }
  private stop(reason: string): void {
    this.kind = 'stopped';
    this.reason = reason;
    const prefix = this.prefix, observation = this.observation;
    if (reason === 'no_admissible_prefix' && prefix && observation) {
      const proposed = prefix.proposal.actions[prefix.index];
      const command = proposed?.action_ref;
      const gate = !command ? 'missing_command'
        : !observation.available_action_refs.includes(command) ? 'unavailable_control'
          : prefix.interruption;
      if (gate) {
        const x = proposed?.data?.x, y = proposed?.data?.y;
        const click = command === 'ACTION6' && Number.isSafeInteger(x) && Number.isSafeInteger(y) ? [x, y] : undefined;
        const lossAction = gate === 'observed_fatal_choice' && proposed
          ? this.fatalCommands.get(this.fatalCommandKey(observation, proposed)) : undefined;
        this.note({ kind: 'stop', reason, refused_command: { observation_ref: observation.observation_ref,
          sequence: this.actions, command: command ?? null, gate, ...(click ? { click } : {}),
          ...(lossAction !== undefined ? { loss_action: lossAction } : {}) } });
        return;
      }
    }
    this.note({ kind: 'stop', reason });
  }

  private fatalCommandKey(observation: NativeObservation, command: NativeCommand): string {
    return JSON.stringify([observation.level_epoch, observation.frame_hash, command.action_ref, Object.entries(command.data ?? {}).sort()]);
  }

  async initialize(input: NativeInitialize, execution: NativeExecution): Promise<NativeRuntimeYield> {
    if (this.initialized) throw new Error('Native runtime already initialized');
    this.check(execution);
    if (input.observation.level !== 1 || input.observation.levels_completed !== 0 || input.observation.step_index !== 0) throw new Error('Native V6 must begin at level 1');
    this.levelActiveTimeMs = v6LevelActiveTimeMs(input.budgets.parallelWorkers);
    this.initialized = true; this.sessionId = input.sessionId; this.current = freeze(structuredClone(input.observation)); this.budgets = freeze(structuredClone(input.budgets));
    await this.timed(this.current.level, async () => {
      this.knowledge = new NativeKnowledgeStore(this.sourceDigest, this.sessionId, campaignNodeLimit(input.budgets), execution.yieldControl);
      await this.knowledge.commit(this.families.flatMap(family => [
        { id: `family_state:${family.id}`, kind: 'family_state' as const, family: family.id, value: familyCheckpoint(family),
          relations: [{ relation: 'controlled_by', target: `family_activation:${family.id}` }] },
        { id: `family_activation:${family.id}`, kind: 'family_activation' as const, family: family.id, status: 'active' as const, value: { enabled: true } },
      ]), { workflow: SELECTION_PROGRAM, step: 'initialize', statement: 'family.install' });
      if (this.families.some(family => family.id === 'animated_contact')) await this.knowledge.commit([
        { id: CONTACT_SCOPE_NODE, kind: 'transition_evidence', component: 'native_contact_probe_scope',
          status: 'retained', value: { status: 'unobserved' } },
      ], { workflow: SELECTION_PROGRAM, step: 'initialize', statement: 'native.contact_scope.install' });
      for (const family of this.families) await family.attachPrograms?.(this.knowledge);
      this.observation = freeze(await measureNativeObservation(this.current!, 1, this.sessionId));
      if (this.authorityPolicy) {
        this.authority = new NativeCompositionAuthority(this.authorityPolicy, input.budgets.targetLevels);
        await this.authority.initialize(this.knowledge, this.observation);
      }
      if (this.callerStrategy) {
        this.caller = new NativeCallerCoordinator(this.authority!.memory, { targetLevels: input.budgets.targetLevels,
          domain: this.domain, strategy: this.callerStrategy, informationGoal: 'accessible_view_frontier',
          sicFrontier: this.sicFrontier, sicView: this.sicView, sicInformation: this.sicInformation, openingCuriosity: this.openingCuriosity,
          informationPreference: this.informationPreference });
        await this.caller.initialize(this.observation);
        await this.persistFamilies({ workflow: SELECTION_PROGRAM, step: 'initialize', statement: 'caller.install' }, this.authority!.checkpointWrites());
      }
      await this.plan(execution);
    });
    return this.output();
  }

  private async plan(execution: NativeExecution): Promise<void> {
    this.check(execution);
    const reason = this.budgetReason();
    if (reason) { this.stop(reason); return; }
    if (!this.current || !this.observation) throw new Error('No public native observation');
    if (!this.caller) this.rememberLevelStart();
    // Family instances are working copies. Persisted nodes, not object caches,
    // determine every new plan, including across natural level transitions.
    this.restoreFamilies();
    this.authority?.restore();
    if (this.caller && this.knowledge) this.caller.restoreFrom(this.knowledge);
    const parentOwner = this.typedMaterialParentFamily();
    if (parentOwner && this.caller) {
      const validation = revalidateTypedMaterialParent(this.caller.attention, parentOwner.compositionDependencyState!(),
        this.observation, this.current.frame_rows);
      if (validation && !validation.admitted) {
        this.note({ kind: 'native_composition_dependency', ...validation });
        await this.persistFamilies({ workflow: SELECTION_PROGRAM, step: 'selection', statement: 'native.parent.suspend' }, this.authority?.checkpointWrites() ?? []);
        this.stop(`composition_dependency_${validation.reason}`); return;
      }
    }
    const observation = this.observation;
    const candidates = this.domain.candidates(observation);
    const inputs = this.fatalCommands.size
      ? candidates.filter(command => !this.fatalCommands.has(this.fatalCommandKey(observation, command))) : candidates;
    if (candidates.length && !inputs.length) { this.stop('observed_fatal_choices_exhausted'); return; }
    const obligations = (await Promise.all(this.families.map(family => family.preservationObligations?.(this.observation!, this.current!.frame_rows) ?? []))).flat();
    // A preference for B over A says nothing about an unrelated C.
    // Compute it first, then check what SIC would actually displace.
    this.gsaLoop?.first(observation, inputs, this.recoveryCount, this.remaining());
    let selected = await this.selectAdmittedFamily(execution, inputs);
    // Keep multi-step commitments intact. A counterproposal competes only
    // with an isolated action for which SIC actually requested admission.
    const planned = selected?.proposal.status === 'proposed' ? selected.proposal.actions : [];
    const preferred = this.gsaLoop?.propose(observation, inputs, this.recoveryCount, planned, !!selected?.proposal.prepared_control_continuation,
      !!selected?.proposal.experiment) ?? inputs;
    if (preferred !== inputs) {
      this.restoreFamilies();
      this.authority?.restore();
      selected = await this.selectAdmittedFamily(execution, preferred);
      if (!selected || selected.proposal.status !== 'proposed') {
        this.gsaLoop?.fallback();
        this.restoreFamilies();
        this.authority?.restore();
        selected = await this.selectAdmittedFamily(execution, inputs);
      }
    }
    if (this.withdrawPrimaryFamily && !this.withdrawnPrimaryFamily && selected?.proposal.status === 'proposed'
      && selected.family.id !== publicInputExplorationId && selected.family.id !== compositionFamily && selected.family.id !== preparedEffectsId) {
      const family = selected.family.id;
      const write: NativeStoreWrite = { id: `family_activation:${family}`, kind: 'family_activation', family, value: { enabled: false } };
      const digest = await this.knowledge!.executionDigest([write]);
      this.check(execution);
      await this.knowledge!.commit([write], { workflow: SELECTION_PROGRAM, step: 'selection', statement: 'sic_fallback.withdraw_primary_family' });
      this.executionDigest = digest;
      this.withdrawnPrimaryFamily = family;
      this.note({ kind: 'sic_fallback_primary_withdrawn', family, observation_ref: this.observation.observation_ref });
      this.restoreFamilies();
      selected = await this.selectAdmittedFamily(execution, inputs);
    }
    if (selected && this.caller) {
      let [protectedProposal, rejected] = this.caller.protect(selected.proposal, obligations, this.observation, this.current.frame_rows);
      if (rejected.length) {
        const revisionInputs = new Set(obligations.flatMap(obligation => (obligation.revision_inputs ?? []) as string[]));
        selected = await this.selectAdmittedFamily(execution, inputs.filter(command => !revisionInputs.has(command.action_ref)));
        if (selected) {
          const [alternative, conflicts] = this.caller.protect(selected.proposal, obligations, this.observation, this.current.frame_rows);
          protectedProposal = { ...alternative, preservation_rejected_candidates: rejected,
            ...(conflicts.length ? { status: 'preservation_conflict', actions: [] } : {}) };
        }
      }
      if (selected) selected = { ...selected, proposal: protectedProposal as NativeProposal };
    }
    if (selected) {
      const { family } = selected; let { proposal } = selected;
      if (proposal.status !== 'proposed') {
        const decision = (proposal.sic_decision ?? proposal.sic_frontier_refusal) as R | undefined;
        const need = readSicNeed(decision?.need);
        const checkpoint = need?.status === 'open' ? [needCheckpoint(need, 'open', this.observation.observation_ref, null, this.previousSicNeed(need))] : [];
        await this.persistFamilies({ workflow: SELECTION_PROGRAM, step: 'selection', statement: 'source.refusal' },
          [...checkpoint, ...(this.authority?.checkpointWrites() ?? [])]);
        if (proposal.release_authority === false && proposal.block_unrelated_probe === true && isRecoveryStop(proposal.reason)) {
          this.note({ kind: 'sic_recovery_refusal', observation_ref: this.observation.observation_ref, reason: proposal.reason,
            decision: proposal.sic_decision, evidence: proposal.recovery_evidence });
          // Some recovery decisions arise during selection, after the preceding
          // prefix has already been sealed. Retain that source cause here too;
          // the normal post-acquisition stop path cannot see this later choice.
          const choice = family.requestedStopRationale?.(this.observation, proposal.reason);
          this.note({ kind: 'sic_recovery_choice', observation_ref: this.observation.observation_ref, reason: proposal.reason,
            ...(choice ? { choice } : {}) });
          this.stop(proposal.reason);
          return;
        }
        if (proposal.status === 'frontier_exhausted' && proposal.sic_frontier_refusal) {
          this.note({ kind: 'sic_frontier_refusal', observation_ref: this.observation.observation_ref,
            decision: proposal.sic_frontier_refusal });
        }
        // SelectedRigid's source caller stops on its current blocking reason
        // before any lower-priority question can dispatch an unrelated probe.
        const sourceStop = rawNativeSelectedRigid(family) && proposal.kind === 'native_current_proposal_refusal'
          && proposal.release_authority === false && proposal.block_unrelated_probe === true
          && typeof proposal.source_stop_reason === 'string' ? proposal.source_stop_reason : null;
        this.stop(sourceStop ?? `frontier_${proposal.status ?? 'unknown'}`); return;
      }
      // Source selection still chooses the family/entry. This explicit native
      // facade constrains its material question to the pending parent instead
      // of letting a newly matching request silently replace that obligation.
      if (this.caller && this.typedMaterialParentFamily() === family && (proposal.material_pose_plan || proposal.material_flow_plan)) {
        const replacement = await family.proposeForRetainedComposition?.(this.caller.attention.composition!.binding,
          this.observation, this.current.frame_rows, inputs, this.remaining(), execution);
        if (replacement) {
          const sourceReceipt = proposal.strategy_receipt as R | undefined;
          replacement.strategy_receipt = { ...structuredClone(sourceReceipt ?? {}), native_coordination: [
            ...(sourceReceipt?.native_coordination ?? []), {
              rule: 'retained_typed_material_request_parent', parent_ref: this.caller.attention.composition!.id,
              source_proposal_ref: proposal.proposal_id, constrained_proposal_ref: replacement.proposal_id,
              observation_ref: this.observation.observation_ref, source_family_selection_preserved: true, release_authority: false,
            }] };
          replacement.morphology = structuredClone(proposal.morphology);
        }
        const [protectedReplacement, conflicts] = replacement ? this.caller.protect(replacement, obligations, this.observation, this.current.frame_rows) : [null, []];
        if (!protectedReplacement || conflicts.length) {
          const result = suspendTypedMaterialParent(this.caller.attention, this.observation,
            conflicts.length ? 'retained_parent_preservation_conflict' : 'no_current_path_to_retained_request');
          if (result) this.note({ kind: 'native_composition_dependency', ...result });
          await this.persistFamilies({ workflow: SELECTION_PROGRAM, step: 'selection', statement: 'native.parent.suspend' }, this.authority?.checkpointWrites() ?? []);
          this.stop(`composition_dependency_${result?.reason ?? 'retained_owner_unavailable'}`); return;
        }
        proposal = protectedReplacement as NativeProposal;
      }
      if (!Array.isArray(proposal.actions) || proposal.actions.length < 1 || proposal.actions.length > Math.min(maximumCommittedActions, this.remaining())
        || !Array.isArray(proposal.steps) || proposal.steps.length !== proposal.actions.length) throw new Error(`Invalid committed prefix from ${family.id}`);
      await family.bind?.(proposal, this.domain);
      for (const step of proposal.steps) if (step.locus_witness && !step.point_binding) step.point_binding = structuredClone(step.locus_witness);
      if (this.caller && family.compositionDependencyState && (proposal.material_pose_plan
        || proposal.material_flow_plan && this.typedMaterialParentFamily() === family)) {
        const state = family.compositionDependencyState();
        const retained = await retainTypedMaterialParent(this.caller.attention, state, proposal, this.observation, this.current.frame_rows);
        const consumed = retained?.admitted === false ? retained
          : consumeTypedMaterialParent(this.caller.attention, state, proposal, this.observation, this.current.frame_rows);
        if (retained) this.note({ kind: 'native_composition_dependency', ...retained });
        if (consumed) this.note({ kind: 'native_composition_dependency', ...consumed });
        if (consumed?.admitted === false) {
          await this.persistFamilies({ workflow: SELECTION_PROGRAM, step: 'selection', statement: 'native.parent.suspend' }, this.authority?.checkpointWrites() ?? []);
          this.stop(`composition_dependency_${consumed.reason}`); return;
        }
      }
      if (this.authority) {
        await this.persistFamilies({ workflow: SELECTION_PROGRAM, step: 'selection', statement: 'caller.prepare' }, this.authority.checkpointWrites());
        const target = await this.authority.bind(proposal, this.observation);
        if (!target.admitted) { this.stop(`composition_target_${target.reason}`); return; }
      }
      this.revision = this.observation.revision;
      const frozenProposal = freeze(structuredClone(proposal));
      retainMissingControlTrial(proposal, frozenProposal);
      this.prefix = { family, proposal: frozenProposal, revision: this.revision, index: 0, witnessed: [], released: false, interruption: null, nativeBindings: [] };
      this.lastFamily = family.id;
      for (const composition of proposal.compositions ?? []) if (typeof composition.id === 'string') this.compositionIds.add(composition.id);
      this.note({ kind: 'proposal', family: family.id, revision: this.revision, actions: proposal.actions, question: proposal.question ?? null });
      if (!await this.authorize(execution)) this.stop(this.budgetReason() ?? 'no_admissible_prefix');
      return;
    }
    await this.persistFamilies({ workflow: SELECTION_PROGRAM, step: 'selection', statement: 'no_candidate' }, this.authority?.checkpointWrites() ?? []);
    this.stop('no_applicable_transferred_family');
  }

  /** The one existing attention owner retains only the parent obligation. No
   * material state is read on paths without an active material parent. */
  private typedMaterialParentFamily(): NativeFamily | null {
    const item = this.caller?.attention.composition;
    if (item?.owner !== TYPED_MATERIAL_COMPOSITION_OWNER || item.status !== 'pending') return null;
    const family = this.families.find(value => value.id === item.binding?.family_id && value.compositionDependencyState);
    if (!family) throw new Error('Retained material parent has no registered acquired owner');
    return family;
  }

  /** Every selection helper converges here before preservation/binding. A
   * marked native service cannot bypass its current trial gate through a
   * different coordination helper. A refused offer is never dispatched. */
  private async selectAdmittedFamily(execution: NativeExecution, inputs: readonly NativeCommand[]): Promise<{ family: NativeFamily; proposal: NativeProposal } | null> {
    const selected = await this.selectFamily(execution, inputs);
    if (!selected || selected.proposal.requires_current_service_witness !== true) return selected;
    const admitted = await this.admitCurrentRequiredService(selected.family, selected.proposal, execution);
    if (admitted) return { family: selected.family, proposal: admitted.proposal };
    this.note({ kind: 'native_proposal_refusal', family: selected.family.id,
      rule: 'current_required_service_witness_on_every_selection_path', observation_ref: this.observation!.observation_ref,
      status: 'unknown', release_authority: false, reason: 'final_current_service_trial_or_guard_not_admitted' });
    return null;
  }

  /** Each invocation gets its current cancellation signal and remaining active
   * level budget. Caller deadlines are translated from their own clock origin.
   * No planning context is retained across requests or pauses. */
  private currentExecution(execution: NativeExecution): NativeExecution {
    if (!this.current) return execution;
    const currentNow = this.now();
    const callerRemainingMs = execution.deadlineMs === undefined ? Infinity
      : Math.max(0, execution.deadlineMs - (execution.now ?? (() => performance.now()))());
    return { ...execution, now: this.now,
      knownFatalCommand: command => this.observation
        ? this.fatalCommands.get(this.fatalCommandKey(this.observation, command)) : undefined,
      deadlineMs: currentNow + Math.min(this.remainingActiveMs(this.current.level, currentNow), callerRemainingMs),
      remainingLevelActions: this.remainingLevelActions() };
  }

  /** SIC and the stored SRC workflow share the actual family admission and ownership. */
  private async selectFamily(execution: NativeExecution, inputs: readonly NativeCommand[]): Promise<{ family: NativeFamily; proposal: NativeProposal } | null> {
    if (!this.current || !this.observation) throw new Error('Missing current selection context');
    this.caller?.prepare(this.observation, this.remaining());
    this.acquisitionFamilies?.morphology?.beginDecision();
    const level = this.observation.level_epoch;
    const matched = this.latestReasoningReturn?.level === level ? this.latestReasoningReturn.matched : null;
    const situation: ReasoningSituation | null = this.adaptiveReasoning ? {
      level, levelsCompleted: this.observation.levels_completed, targetLevels: this.budgets!.targetLevels,
      levelActions: this.levelActions.get(level) ?? 0, remainingActions: this.remaining(),
      latestReturn: matched === true ? 'matched' : matched === false ? 'contradicted' : 'unknown',
      acquiredInformation: this.latestInformationLevel === level, observationRef: this.observation.observation_ref,
    } : null;
    const reasoning = situation ? { ...situation, ...selectReasoningMode(situation) } : null;
    const motionState = this.adaptiveReasoning && this.knowledge?.memory.nodes[`family_state:${publicInputExplorationId}`];
    const exploration = motionState ? objectValue(this.knowledge!.value(motionState.id)) : undefined;
    const motion = exploration ? currentControlledMotion(exploration, this.observation) : undefined;
    const panelFrontier = exploration && currentPanelFrontier(exploration, this.observation);
    const observation = this.observation, rows = this.current.frame_rows;
    const relations = this.relations?.prepare(observation, rows,
      this.families.find(f => f.id === visibleConfigurationCoverageId)?.state() ?? {},
      this.families.find(f => f.id === 'sic_verify_combined_marks')?.state().planning as import('../sic/staged-marks.ts').SpanState | undefined);
    let regulatedTrialRef: string | undefined;
    if (observation.available_action_refs.includes('ACTION6')) for (const family of this.families) {
      if (family.id !== animationContactId && family.id !== learnAnimationContactId) continue;
      regulatedTrialRef = currentRegulatedTrial(family.state(), observation);
      if (regulatedTrialRef) break;
    }
    const cursorState = this.knowledge?.memory.nodes[`family_state:${cursorRoleMemoryId}`];
    const roleMemory = cursorState ? this.knowledge!.value(cursorState.id) as Parameters<typeof currentCursorRoles>[0] : undefined;
    const retainedCursorRoles = roleMemory && currentCursorRoles(roleMemory, observation);
    let controlledClickRegions: readonly NativeBox[] | undefined;
    this.planning = { execution: { ...this.currentExecution(execution), ...(reasoning ? { reasoningMode: reasoning.mode } : {}),
      ...(motion ? { observedControlledMotion: motion } : {}),
      ...(relations ? { relations,
        recordRelationRead: (ids, proposed) => this.relations?.read(observation, ids, proposed),
        recordProofRead: (f: import('../sic/inner-voice-proofs.ts').Finding) => this.relations?.proofs.read(observation.observation_ref,f),
      } : {}),
      readFunctionalMemory: () => this.functionalMemory.read(observation),
      readObservedMechanisms: () => this.families.flatMap(family => family.observedMechanisms?.() ?? []),
      ...(retainedCursorRoles?.length ? { retainedCursorRoles } : {}),
      ...(panelFrontier ? { panelFrontier } : {}),
      ...(regulatedTrialRef ? { regulatedTrialRef } : {}),
      ...(this.readDirectionalMotion ? { readDirectionalMotion: this.readDirectionalMotion } : {}),
      ...(this.observedQueue?.ref === this.observation?.observation_ref ? { observedQueue: this.observedQueue.model } : {}),
      ...(this.readEncounterTransition ? { readEncounterTransition: this.readEncounterTransition } : {}),
      ...(this.readDirectionalView ? { readDirectionalView: this.readDirectionalView } : {}),
      ...(this.readClickFields ? { readClickFields: this.readClickFields } : {}),
      ...(this.readPriorClickScene ? { readPriorClickScene: this.readPriorClickScene } : {}),
      ...(this.readPriorDirectionalScene ? { readPriorDirectionalScene: this.readPriorDirectionalScene } : {}),
      ...(this.readClickRegions ? { readClickRegions: this.readClickRegions } : {}),
      ...(this.readClickRegionChanges ? { readClickRegionChanges: this.readClickRegionChanges } : {}),
      readControlledClickRegions: () => controlledClickRegions ??= this.families.flatMap(family =>
        family.controlledClickRegions && objectValue(this.knowledge!.value(`family_activation:${family.id}`)).enabled === true
          ? family.controlledClickRegions(observation, rows) : []),
      ...(this.readPriorFramedRows ? { readPriorFramedRows: this.readPriorFramedRows } : {}),
      ...(this.readClickMarker ? { readClickMarker: this.readClickMarker } : {}),
      ...(this.readWorkspaceClick ? { readWorkspaceClick: this.readWorkspaceClick } : {}),
      ...(this.readAnimatedCells ? { readAnimatedCells: this.readAnimatedCells } : {}),
      ...(this.readReturningTranslation ? { readReturningTranslation: this.readReturningTranslation } : {}),
      ...(this.readAnimatedContact ? { readAnimatedContact: this.readAnimatedContact } : {}) },
      inputs, offers: new Map(), entryOffers: new Map(), sourceStops: new Map(), coordination: [], refusals: [], observedTrials: new Map() };
    try {
      if (!this.knowledge) throw new Error('Native knowledge store is not initialized');
      const offer = async (index: unknown): Promise<FamilyTrial> => {
      if (typeof index !== 'number' || !Number.isSafeInteger(index) || index < 0 || index >= this.groups.length || !this.planning || !this.current || !this.observation) throw new Error('Invalid native family selection cursor');
      const group = this.groups[index]!;
      if (group.id === projectedPublicEffectsGroup && this.withdrawPrimaryFamily && !this.withdrawnPrimaryFamily) {
        return { family: group.id, selected: false };
      }
      this.check(this.planning.execution); await this.planning.execution.yieldControl(); this.check(this.planning.execution);
      let offered: { family: NativeFamily; proposal: NativeProposal } | null = null;
      for (const [entryIndex, id] of group.families.entries()) {
        const family = this.families.find(candidate => candidate.id === id)!;
        if (group.id === observedPressureRecoveryGroup && id === preparedEffectsId
          && this.openPublicFrontierEpoch === this.observation.level_epoch) {
          offered = await this.openPublicInputFrontier();
          if (offered) break;
          this.openPublicFrontierEpoch = null;
        }
        const enabled = objectValue(this.knowledge!.value(`family_activation:${family.id}`)).enabled === true;
        const entry = group.entryPoints?.[entryIndex];
        const entryKey = `${group.id}:${family.id}:${entry}`;
        let proposal = !enabled ? null : this.planning.entryOffers.has(entryKey)
          ? this.planning.entryOffers.get(entryKey)! : entry
          ? await family.proposeInSubquestion!(group.id, entry, this.observation, this.current.frame_rows,
            this.planning.inputs, this.remaining(), this.planning.execution)
          : family.proposeInGroup
          ? await family.proposeInGroup(group.id, this.observation, this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : await family.propose(this.observation, this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution);
        if (proposal?.status === 'proposed' && this.gsaLoop?.deferRestored(
          this.observation.observation_ref, proposal.actions, entry === continuePreparedControlGroup ||
          !!proposal.prepared_control_continuation)) proposal = null;
        if (proposal && entry === continuePreparedControlGroup) {
          const continuation = proposal.prepared_control_continuation;
          const command = proposal.actions[0];
          if (!continuation || continuation.observation_ref !== this.observation.observation_ref
            || continuation.level_epoch !== this.observation.level_epoch || !command
            || v6Canonical(continuation.command) !== v6Canonical(command)) continue;
        }
        if (proposal?.requires_current_service_witness === true) {
          const admitted = await this.admitCurrentRequiredService(family, proposal);
          if (!admitted) {
            const refusal = { family: family.id, group: group.id, entry: entry ?? null,
              source_state_ref: `family_state:${family.id}`, refusal: {
                rule: 'current_required_service_witness_on_every_selection_path',
                observation_ref: this.observation.observation_ref, level_epoch: this.observation.level_epoch,
                frame_hash: this.observation.frame_hash, status: 'unknown', release_authority: false,
                reason: 'current_service_trial_or_guard_not_admitted' } };
            this.planning.refusals.push(refusal); this.note({ kind: 'native_proposal_refusal', ...refusal });
            continue;
          }
          proposal = admitted.proposal;
        }
        if (family.id === 'morphology') {
          const measured = this.acquisitionFamilies?.morphology?.currentMeasurementReceipt(this.observation);
          if (measured) this.note({ kind: 'morphology_measurement', ...measured });
        }
        if (enabled && !proposal) {
          const refusal = this.retainProposalRefusal(family, group.id, entry ?? null);
          if (refusal?.block_unrelated_probe === true) {
            // The current owner explicitly retained an unanswered bounded
            // question. Preserve its place in source order: lower-priority
            // probes cannot turn that unknown result into action authority.
            offered = { family, proposal: { ...refusal, status: 'unknown',
              kind: 'native_current_proposal_refusal', actions: [], steps: [] } };
            break;
          }
          // Recognition closes only this source group. Other strategy
          // groups still run; no global blocking refusal is invented.
          if (this.retainSourceGroupStop(family, group.id, entry ?? null)) break;
        }
        if (proposal && group.id === 'goal_access'
          && (await this.deferUnlearnedInvitation(proposal) || await this.scopeStationaryContactRefusal(family, proposal, index, entryIndex)
            || await this.scopeReturnedContactRefusal(family, proposal))) continue;
        if (proposal) {
          const recurrent = family.id === preparedEffectsId && entry === recurrentExperimentGroup
            || family.id === compositionFamily && proposal.trigger === cycleGroup;
          if (regulatedTrialRef && recurrent) {
            const direct = await this.openPublicInputFrontier(true);
            if (direct) {
              this.note({ kind: 'native_coordination', rule: 'open_input_after_regulated_return',
                observation_ref: this.observation.observation_ref, evidence_ref: regulatedTrialRef,
                deferred_family: family.id, preferred_family: direct.family.id });
              offered = direct; break;
            }
          }
          if (proposal.compare_public_frontier_first === true && group.families.includes(publicInputExplorationId)) {
            const preferred = await this.openPublicInputFrontier();
            if (preferred) {
              this.note({ kind: 'native_coordination', rule: 'public_frontier_before_translated_preparation',
                observation_ref: this.observation.observation_ref, deferred_family: family.id, preferred_family: preferred.family.id });
              offered = preferred; break;
            }
          }
          const preferred = await this.preferCurrentRequiredService(index, entryIndex, family, proposal)
            ?? await this.preferAcquiredContinuation(index, entryIndex, family, proposal);
          if (preferred) {
            this.planning.offers.set(preferred.group, preferred.offer);
            return { family: preferred.group, selected: true, source_trigger_group: group.id };
          }
          offered = { family, proposal }; break;
        }
      }
      this.planning.offers.set(group.id, offered);
      return { family: group.id, selected: offered !== null };
      };
      const readShadow = () => selectStrategyFamily(this.groups, async index => {
        const trial = this.planning?.observedTrials.get(index);
        return trial ?? null;
      });
      this.selectionProgram ??= await this.knowledge.registerProgram(SELECTION_PROGRAM, {
        'families.begin': () => ({ pending: true, done: false, index: 0, progress: 0, visited: [] }),
        'families.offer': async args => {
          const index = objectValue(args.session).index;
          const trial = await offer(index);
          if (this.familyAgenda === 'shadow' && typeof index === 'number') this.planning?.observedTrials.set(index, trial);
          return trial;
        },
        'families.finish': args => {
          const session = objectValue(args.session), trial = objectValue(args.trial);
          return { ...session, pending: false, done: true, progress: Number(session.progress) + 1,
            selected: stringValue(trial.family), visited: [...arrayValue(session.visited), trial.source_trigger_group ?? trial.family!] };
        },
        'families.advance': args => {
          const session = objectValue(args.session), index = Number(session.index) + 1;
          return { ...session, index, progress: index, pending: index < this.groups.length, done: index === this.groups.length,
            visited: [...arrayValue(session.visited), this.groups[index - 1]!.id] };
        },
      });
      this.executionDigest ??= await this.knowledge.executionDigest();
      const editedProgram = objectValue(this.knowledge.value(`program:${SELECTION_PROGRAM}`)).edited === true;
      this.familyAgendaReceipt = null;
      let result: { selected: unknown; visited: unknown };
      if (this.familyAgenda === 'active' && !editedProgram) {
        if (this.caller) this.caller.reasoningMode = reasoning?.mode;
        const ranking = reasoning ? reasoningGroupOrder(this.groups, reasoning.mode, reasoning.remainingActions) : null;
        const agenda = await selectStrategyFamily(this.groups, offer, ranking?.order);
        result = agenda;
        this.selectionReceipt = null;
        this.familyAgendaReceipt = freeze({ selected: agenda.selected, visited: agenda.visited, mode: 'active',
          observationRef: this.observation.observation_ref, ...(reasoning && ranking ? { reasoning: { ...reasoning, card: ranking.card } } : {}) });
      } else {
        const selected = await this.selectionProgram.run({ request: this.observation.observation_ref }, { signal: execution.signal });
        this.selectionReceipt = selected.receipt;
        this.note({ kind: 'src_selection', workflow: selected.receipt.workflow, src_hash: selected.receipt.src_hash,
          source_definition_hash: selected.receipt.source_definition_hash, native_execution_hash: selected.receipt.native_execution_hash,
          graph_chain: this.knowledge.graphChain, edited: selected.receipt.edited,
          instructions: selected.receipt.instructions, executed_statements: selected.receipt.executed_statements });
        const source = objectValue(selected.result);
        result = { selected: source.selected, visited: source.visited };
        if (this.familyAgenda === 'shadow' && !editedProgram) {
          const agenda = await readShadow();
          this.familyAgendaReceipt = freeze({ selected: agenda.selected, visited: agenda.visited, mode: 'shadow',
            observationRef: this.observation.observation_ref, matchesSource: agenda.complete
              && (source.selected ?? null) === agenda.selected && v6Canonical(source.visited) === v6Canonical(agenda.visited) });
        }
      }
      if (typeof result.selected !== 'string') return null;
      const offered = this.planning.offers.get(result.selected);
      if (!offered) throw new Error('The selection does not bind an offered native family');
      const groupTests = this.planning.refusals.filter(entry => entry.refusal?.reason === groupTestsExhausted);
      if (groupTests.some(entry => entry.refusal.lastAttemptRef === this.observation!.observation_ref)) {
        offered.proposal.resolutionSelection = { visited: result.visited, groupTests };
      }
      if (this.caller) {
        offered.proposal.strategy_receipt = { ...this.selectionReceipt, visited: result.visited, selected: result.selected, deferred_curiosity: this.caller.deferredCuriosity,
          ...(this.familyAgendaReceipt ? { agenda: this.familyAgendaReceipt } : {}),
          ...(this.planning.coordination.length ? { native_coordination: this.planning.coordination } : {}),
          ...(this.planning.refusals.length ? { native_proposal_refusals: this.planning.refusals } : {}),
          ...(this.caller.returnedAttention ? { attention_return: Object.fromEntries(['id', 'status', 'parent', 'pair_ref', 'returned_at'].map(key => [key, this.caller!.returnedAttention![key]])) } : {}) };
        offered.proposal.morphology = this.acquisitionFamilies?.morphology?.currentDecision(this.observation)
          ?? { status: 'not_evaluated', reason: 'prior_family_selected' };
      } else if (this.planning.coordination.length) {
        offered.proposal.strategy_receipt = { visited: result.visited, selected: result.selected,
          native_coordination: this.planning.coordination };
      }
      return offered;
    } finally {
      if (this.caller) this.caller.reasoningMode = undefined;
      this.planning = null;
    }
  }

  private async openPublicInputFrontier(includeClicks = false): Promise<{ family: NativeFamily; proposal: NativeProposal } | null> {
    if (!this.planning || !this.observation || !this.current) return null;
    const family = this.families.find(candidate => candidate.id === publicInputExplorationId);
    if (!family || objectValue(this.knowledge!.value(`family_activation:${family.id}`)).enabled !== true) return null;
    const { inputs, execution } = this.planning;
    const proposal = await family.propose(this.observation, this.current.frame_rows, inputs, this.remaining(), execution);
    const strategy = (proposal?.sicSituationCard as R | undefined)?.strategy;
    const direction = proposal?.actions[0]?.action_ref;
    const admittedDirection = direction && /^ACTION[1-4]$/.test(direction) && inputs.some(command => command.action_ref === direction);
    const boundClick = includeClicks && direction === 'ACTION6' && proposal?.steps?.[0]?.point_binding;
    if (proposal?.status !== 'proposed' || (strategy !== 'compare_public_input' && strategy !== 'revisit_input_frontier')
      || (!admittedDirection && !boundClick)) return null;
    return { family, proposal: { ...proposal, follows_open_public_frontier: true } };
  }

  /** Retain a current computation limit without turning it into a refutation. */
  private retainProposalRefusal(family: NativeFamily, group: string, entry: string | null): R | null {
    if (!this.planning || !this.observation) return null;
    const refusal = family.currentProposalRefusal?.(this.observation);
    if (!refusal) return null;
    if (refusal.observation_ref !== this.observation.observation_ref || refusal.level_epoch !== this.observation.level_epoch
      || refusal.frame_hash !== this.observation.frame_hash || refusal.release_authority !== false) {
      throw new TypeError('A native proposal refusal must bind the current observation without action authority');
    }
    const retained = { family: family.id, group, entry, source_state_ref: `family_state:${family.id}`, refusal: structuredClone(refusal) };
    this.planning.refusals.push(retained); this.note({ kind: 'native_proposal_refusal', ...retained });
    return retained.refusal;
  }

  /** A source recognition barrier has no action authority and closes only its
   * own remaining group. It is evaluated only after that entry returned null. */
  private retainSourceGroupStop(family: NativeFamily, group: string, entry: string | null): boolean {
    if (!this.planning || !this.observation || !family.sourceGroupStop) return false;
    const key = `${group}:${family.id}:${entry}`;
    if (this.planning.sourceStops.has(key)) return this.planning.sourceStops.get(key) !== null;
    const stop = family.sourceGroupStop(group, entry, this.observation);
    if (!stop) { this.planning.sourceStops.set(key, null); return false; }
    if (stop.observation_ref !== this.observation.observation_ref || stop.level_epoch !== this.observation.level_epoch
      || stop.frame_hash !== this.observation.frame_hash || stop.stop_group !== group
      || stop.source_entry !== entry || stop.release_authority !== false) {
      throw new TypeError('A source group stop must bind this entry and the current observation without action authority');
    }
    const retained = { family: family.id, group, entry, source_state_ref: `family_state:${family.id}`, refusal: structuredClone(stop) };
    this.planning.sourceStops.set(key, structuredClone(stop));
    this.planning.refusals.push(retained); this.note({ kind: 'source_group_stop', ...retained });
    return true;
  }

  /** Native priority look-ahead must not cross an earlier source-local stop.
   * Only declared barrier providers are evaluated, lazily and once per current
   * entry. An unrecognized interface leaves later entries available. */
  private async sourceGroupAllowsEntry(group: NativeSelectionGroup, index: number): Promise<boolean> {
    if (!this.planning || !this.knowledge || !this.current || !this.observation) return false;
    for (let prior = 0; prior < index; prior++) {
      const family = this.families.find(value => value.id === group.families[prior]);
      if (!family?.sourceGroupStop || objectValue(this.knowledge.value(`family_activation:${family.id}`)).enabled !== true) continue;
      const entry = group.entryPoints?.[prior], key = `${group.id}:${family.id}:${entry}`;
      let proposal: NativeProposal | null;
      if (this.planning.entryOffers.has(key)) proposal = this.planning.entryOffers.get(key)!;
      else {
        this.check(this.planning.execution); await this.planning.execution.yieldControl(); this.check(this.planning.execution);
        proposal = entry ? await family.proposeInSubquestion!(group.id, entry, this.observation,
          this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : family.proposeInGroup ? await family.proposeInGroup(group.id, this.observation,
            this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : await family.propose(this.observation, this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution);
        this.planning.entryOffers.set(key, proposal);
      }
      if (!proposal && this.retainSourceGroupStop(family, group.id, entry ?? null)) return false;
    }
    return true;
  }

  /**
   * Corroborate an owner's preflight reference against actual Kernel receipts.
   * Source boundary labels alone do not prove a score increase. The same owner
   * can host several entries, so the acquired prefix also binds the exact
   * entry and proposal kind. Nothing here transfers a prior coordinate law.
   */
  private acquiredContribution(family: NativeFamily, retained: R, entry: string | null): R | null {
    if (!this.knowledge || !this.current || !this.observation
      || (entry !== null && retained.source_entry !== undefined && retained.source_entry !== entry)) return null;
    const prefixes = Object.values(this.knowledge.memory.nodes).filter(node => node.kind === 'prefix_evidence' && node.family === family.id).reverse();
    for (const node of prefixes) {
      const prefix = this.knowledge.value(node.id) as R, proposal = prefix.proposal;
      if (!proposal || proposal.status !== 'proposed' || !Array.isArray(prefix.transitions)
        || !Array.isArray(prefix.composed_reconciliation?.boundary_refs)) continue;
      const selected = proposal.strategy_receipt?.selected ?? prefix.sic_family_selection?.selected;
      const sourceGroup = this.groups.find(group => group.id === selected);
      if (!this.caller && !sourceGroup?.families.includes(family.id)) continue;
      const ownerIndices = sourceGroup?.families.flatMap((id, index) => id === family.id ? [index] : []) ?? [];
      // A single declared owner entry is unambiguous even for a provider whose
      // proposal has no subquestion field. A shared owner must name its entry.
      const sourceEntry = proposal.material_access_subquestion ?? proposal.program_subquestion ?? proposal.field_subquestion
        ?? (ownerIndices.length === 1 ? sourceGroup!.entryPoints?.[ownerIndices[0]!] ?? null : null);
      if ((entry !== null && sourceEntry !== entry)
        || (retained.source_entry !== undefined && retained.source_entry !== sourceEntry)
        || (retained.source_kind !== undefined && retained.source_kind !== proposal.kind)) continue;
      const references = prefix.composed_reconciliation.boundary_refs.filter((reference: R) => reference.after === retained.success_ref);
      if (references.length !== 1) continue;
      const reference = references[0], transitionNode = this.knowledge.memory.nodes[reference.node];
      if (!transitionNode || transitionNode.kind !== 'transition_evidence' || transitionNode.component !== 'public_transition'
        || transitionNode.status !== 'observed') continue;
      const transition = this.knowledge.value(transitionNode.id) as R, boundary = transition.boundary_witness;
      const ownedIndex = prefix.transitions.findIndex((item: R) => item.before === reference.before && item.after === reference.after);
      const owned = prefix.transitions[ownedIndex], sourceComposition = proposal.bundle_template?.composition_ref;
      if (ownedIndex < 0 || transition.status !== 'official_boundary_witness' || !boundary
        || !Number.isSafeInteger(boundary.levels_completed_before) || boundary.levels_completed_before < 0
        || !Number.isSafeInteger(boundary.levels_completed_after)
        || boundary.levels_completed_after <= boundary.levels_completed_before
        || boundary.levels_completed_after !== retained.score || retained.score !== this.current.levels_completed
        || transition.levels_completed !== boundary.levels_completed_after
        || transition.before !== reference.before || transition.after !== reference.after
        || boundary.before_observation_ref !== reference.before || boundary.after_observation_ref !== reference.after
        || !Number.isSafeInteger(prefix.decision_revision) || node.id !== `prefix_evidence:${prefix.decision_revision}`
        || boundary.committed_decision_revision !== prefix.decision_revision
        || typeof sourceComposition !== 'string' || !sourceComposition
        || boundary.released_composition !== sourceComposition
        || prefix.composed_reconciliation.released_composition_ref !== sourceComposition
        || boundary.executed_prefix_actions !== ownedIndex + 1
        || v6Canonical(transition.command) !== v6Canonical(owned.command)
        || v6Canonical(boundary.last_action) !== v6Canonical(owned.command)
        || v6Canonical(proposal.actions[ownedIndex]) !== v6Canonical(owned.command)) continue;
      return { status: 'acquired_official_contribution', family: family.id, entry: sourceEntry,
        proposal_kind: proposal.kind, source_proposal_ref: proposal.proposal_id ?? sourceComposition,
        released_composition_ref: sourceComposition, committed_decision_revision: prefix.decision_revision,
        prefix_evidence_ref: node.id, prefix_evidence_revision: node.revision,
        transition_ref: transitionNode.id, transition_revision: transitionNode.revision,
        before_observation_ref: reference.before, after_observation_ref: reference.after,
        levels_completed_before: boundary.levels_completed_before, levels_completed_after: boundary.levels_completed_after,
        acquired_command: transition.command, causal_terminal_role: 'unknown', primitive_release_authorized: false,
        qualification: 'The actual selected prefix and acquired public transition corroborate this score increase for this exact provider entry. They do not establish a general terminal rule or any current physical effect.' };
    }
    return null;
  }

  /** The same current trial gate applies to a native service question whether
   * it is considered by ordinary source order or by explicit coordination.
   * A proposed experiment cannot supply its own absence-of-trial premise. */
  private async admitCurrentRequiredService(family: NativeFamily, candidate: NativeProposal, execution?: NativeExecution): Promise<{
    proposal: NativeProposal; witness: R; trial: R; guard: { admitted: boolean; reason: string };
  } | null> {
    if (!this.caller || !this.knowledge || !this.current || !this.observation
      || !family.currentRequiredServiceWitness || candidate.status !== 'proposed'
      || candidate.actions.length !== 1 || candidate.steps?.length !== 1) return null;
    const trial = await this.caller.currentUntriedServiceTrial(this.observation, candidate.actions[0]!);
    if (!trial) return null;
    trial.source_state_revision = this.knowledge.node('caller:frontier').revision;
    const witness = await family.currentRequiredServiceWitness(candidate, this.observation, this.current.frame_rows, trial) as R | null;
    if (!witness || witness.status !== 'current_required_service'
      || witness.observation_ref !== this.observation.observation_ref
      || witness.level_epoch !== this.observation.level_epoch || witness.frame_hash !== this.observation.frame_hash
      || witness.action_ref !== candidate.actions[0]!.action_ref || witness.release_authority !== false
      || witness.primitive_bound !== 1 || witness.replan_after_each_primitive !== true
      || v6Canonical(witness.current_trial) !== v6Canonical(trial)) return null;
    const proposal = candidate.requires_current_service_witness === true
      ? { ...candidate, native_current_service_witness: witness,
        native_current_service_admission: { rule: 'current_required_service_witness_on_every_selection_path',
          source_state_ref: `family_state:${family.id}`, source_state_revision: this.knowledge.node(`family_state:${family.id}`).revision,
          trial_state_ref: 'caller:frontier', trial_state_revision: trial.source_state_revision,
          observation_ref: this.observation.observation_ref, release_authority: false } }
      : candidate;
    const guard = await family.before(proposal, 0, this.current, this.observation,
      execution ? this.currentExecution(execution) : this.planning?.execution);
    return guard.admitted ? { proposal, witness, trial, guard } : null;
  }

  /**
   * V5 source-declared current service, integrated as an explicit V6 native
   * coordination extension. A unique remeasured service can precede a first
   * independent contact experiment. It must own its current witness, have an
   * actual untried public context and pass the normal source guard. Only one
   * primitive is selected; preservation and WHY/ACT still decide its release.
   * There is no family-name, game, score, palette or coordinate priority.
   */
  private async preferCurrentRequiredService(sourceIndex: number, sourceEntryIndex: number, deferredFamily: NativeFamily,
    deferredProposal: NativeProposal): Promise<{ group: string; offer: { family: NativeFamily; proposal: NativeProposal } } | null> {
    if (!this.caller || !this.planning || !this.knowledge || !this.current || !this.observation
      || deferredProposal.status !== 'proposed' || !deferredFamily.unacquiredInquiryWitness) return null;
    const independent = await deferredFamily.unacquiredInquiryWitness(deferredProposal, this.observation) as R | null;
    if (!independent || independent.status !== 'unknown_effect_inquiry_with_measured_access'
      || independent.observation_ref !== this.observation.observation_ref
      || independent.level_epoch !== this.observation.level_epoch || independent.effect_status !== 'unobserved'
      || !Array.isArray(independent.contact_evidence) || independent.contact_evidence.length) return null;
    for (const group of this.groups.slice(sourceIndex + 1)) for (const [entryIndex, id] of group.families.entries()) {
      const family = this.families.find(candidate => candidate.id === id);
      if (!family?.currentRequiredServiceWitness || objectValue(this.knowledge.value(`family_activation:${id}`)).enabled !== true) continue;
      if (!(await this.sourceGroupAllowsEntry(group, entryIndex))) continue;
      const entry = group.entryPoints?.[entryIndex], key = `${group.id}:${family.id}:${entry}`;
      let candidate: NativeProposal | null;
      if (this.planning.entryOffers.has(key)) candidate = this.planning.entryOffers.get(key)!;
      else {
        this.check(this.planning.execution); await this.planning.execution.yieldControl(); this.check(this.planning.execution);
        candidate = entry ? await family.proposeInSubquestion!(group.id, entry, this.observation,
          this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : family.proposeInGroup ? await family.proposeInGroup(group.id, this.observation,
            this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : await family.propose(this.observation, this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution);
        this.planning.entryOffers.set(key, candidate);
      }
      if (!candidate) this.retainProposalRefusal(family, group.id, entry ?? null);
      if (!candidate || candidate.status !== 'proposed' || candidate.actions.length !== 1
        || candidate.steps?.length !== 1) continue;
      const admitted = await this.admitCurrentRequiredService(family, candidate);
      if (!admitted) continue;
      candidate = admitted.proposal;
      const { witness, guard } = admitted;
      const stateRef = `family_state:${family.id}`;
      const receipt = { rule: 'v5_current_required_service_before_independent_contact_question',
        source_trigger_group: this.groups[sourceIndex]!.id, source_trigger_index: sourceIndex,
        source_trigger_entry: this.groups[sourceIndex]!.entryPoints?.[sourceEntryIndex] ?? null,
        selected_group: group.id, selected_group_index: this.groups.indexOf(group), selected_entry: entry ?? null,
        selected_subquestion: candidate.material_access_subquestion ?? candidate.program_subquestion ?? candidate.field_subquestion ?? entry ?? null,
        observation_ref: this.observation.observation_ref, deferred_family: deferredFamily.id,
        deferred_proposal_ref: deferredProposal.proposal_id ?? (deferredProposal as R).bundle_template?.composition_ref ?? null,
        preferred_family: family.id, preferred_proposal_ref: candidate.proposal_id ?? (candidate as R).bundle_template?.composition_ref ?? null,
        preferred_proposal_digest: continuationProposalDigest(candidate), preferred_proposal_digest_profile: CONTINUATION_PROPOSAL_DIGEST_PROFILE,
        independent_unknown_effect_question: independent, current_required_service: witness,
        source_state_ref: stateRef, source_state_revision: this.knowledge.node(stateRef).revision,
        guard_reason: guard.reason, primitive_bound: 1, replan_after_each_primitive: true, physical_action_authorized: false,
        scope: 'V5 declarative service conditions are reused within an explicit native V6 selection extension. Priority is restricted to commands never tried in the actual V6 public context. Full V5 caller-context and full V6 selection parity are not claimed. Ordinary preservation, binding and WHY/ACT still apply.' };
      this.planning.coordination.push(receipt); this.note({ kind: 'native_coordination', ...receipt });
      return { group: group.id, offer: { family, proposal: candidate } };
    }
    return null;
  }

  /**
   * Native arbitration, separate from the unchanged source ordering. A dated
   * official success can support re-examining its own current continuation
   * before a wholly unacquired exploration. The exact attested candidate is
   * selected, not an earlier offer borrowing its evidence. The source cursor
   * and the actual selected group remain distinct in the retained receipt.
   */
  private async preferAcquiredContinuation(sourceIndex: number, sourceEntryIndex: number, deferredFamily: NativeFamily,
    deferredProposal: NativeProposal): Promise<{ group: string; offer: { family: NativeFamily; proposal: NativeProposal } } | null> {
    if ((!this.caller && !this.adaptiveReasoning) || !this.planning || !this.knowledge || !this.current || !this.observation
      || deferredProposal.status !== 'proposed' || !deferredFamily.unacquiredInquiryWitness) return null;
    const unacquired = await deferredFamily.unacquiredInquiryWitness(deferredProposal, this.observation) as R | null;
    if (!unacquired || unacquired.status !== 'unacquired_exploration'
      || unacquired.observation_ref !== this.observation.observation_ref
      || !Array.isArray(unacquired.evidence_refs) || unacquired.evidence_refs.length) return null;
    const retainedByFamily = new Map<string, R | null>();
    for (const group of this.groups.slice(sourceIndex + 1)) for (const [entryIndex, id] of group.families.entries()) {
      const family = this.families.find(candidate => candidate.id === id);
      if (!family?.retainedSuccessWitness || !family.acquiredContinuationWitness
        || objectValue(this.knowledge.value(`family_activation:${id}`)).enabled !== true) continue;
      if (!retainedByFamily.has(id)) retainedByFamily.set(id, await family.retainedSuccessWitness(this.observation) as R | null);
      const retained = retainedByFamily.get(id)!;
      const currentWitness = (witness: R | null): witness is R => Boolean(witness
        && witness.status === 'conditional_acquired_continuation'
        && witness.observation_ref === this.observation!.observation_ref
        && witness.score === this.current!.levels_completed && typeof witness.success_ref === 'string' && witness.success_ref.length
        && Array.isArray(witness.evidence_refs) && witness.evidence_refs.includes(witness.success_ref));
      if (!currentWitness(retained)) continue;
      const entry = group.entryPoints?.[entryIndex], key = `${group.id}:${family.id}:${entry}`;
      const contribution = this.acquiredContribution(family, retained, entry ?? null);
      if (!contribution) continue;
      if (!(await this.sourceGroupAllowsEntry(group, entryIndex))) continue;
      let candidate: NativeProposal | null;
      if (entry && this.planning.entryOffers.has(key)) candidate = this.planning.entryOffers.get(key)!;
      else {
        this.check(this.planning.execution); await this.planning.execution.yieldControl(); this.check(this.planning.execution);
        candidate = entry ? await family.proposeInSubquestion!(group.id, entry, this.observation,
          this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : family.proposeInGroup ? await family.proposeInGroup(group.id, this.observation,
            this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : await family.propose(this.observation, this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution);
        if (entry) this.planning.entryOffers.set(key, candidate);
      }
      if (!candidate) this.retainProposalRefusal(family, group.id, entry ?? null);
      if (!candidate || candidate.status !== 'proposed' || !candidate.actions.length
        || candidate.kind !== contribution.proposal_kind
        || (candidate.material_access_subquestion ?? candidate.program_subquestion ?? candidate.field_subquestion ?? entry ?? null) !== contribution.entry) continue;
      const witness = await family.acquiredContinuationWitness(candidate, this.observation) as R | null;
      if (!currentWitness(witness) || witness.success_ref !== retained.success_ref) continue;
      const guard = await family.before(candidate, 0, this.current, this.observation, this.planning.execution);
      if (!guard.admitted) continue;
      const stateRef = `family_state:${family.id}`, deferredStateRef = `family_state:${deferredFamily.id}`;
      const receipt = { rule: 'current_acquired_continuation_before_unacquired_exploration',
        source_trigger_group: this.groups[sourceIndex]!.id, source_trigger_index: sourceIndex,
        source_trigger_entry: this.groups[sourceIndex]!.entryPoints?.[sourceEntryIndex] ?? null,
        selected_group: group.id, selected_group_index: this.groups.indexOf(group), selected_entry: entry ?? null,
        selected_subquestion: candidate.material_access_subquestion ?? candidate.program_subquestion ?? candidate.field_subquestion ?? entry ?? null,
        observation_ref: this.observation.observation_ref,
        deferred_family: deferredFamily.id, deferred_proposal_ref: deferredProposal.proposal_id ?? (deferredProposal as R).bundle_template?.composition_ref ?? null,
        preferred_family: family.id, preferred_proposal_ref: candidate.proposal_id ?? (candidate as R).bundle_template?.composition_ref ?? null,
        preferred_proposal_digest: continuationProposalDigest(candidate),
        preferred_proposal_digest_profile: CONTINUATION_PROPOSAL_DIGEST_PROFILE,
        unacquired_inquiry: unacquired, acquired_continuation: witness,
        acquired_kernel_contribution: contribution,
        source_state_ref: stateRef, source_state_revision: this.knowledge.node(stateRef).revision,
        deferred_state_ref: deferredStateRef, deferred_state_revision: this.knowledge.node(deferredStateRef).revision,
        guard_reason: guard.reason, physical_action_authorized: false,
        scope: 'Explicit native selection extension. Previous official success supports this remeasured inquiry, not a universal law or a known effect for an uncalibrated control. Ordinary binding, preservation and WHY/ACT authorization still apply.' };
      this.planning.coordination.push(receipt); this.note({ kind: 'native_coordination', ...receipt });
      return { group: group.id, offer: { family, proposal: candidate } };
    }
    return null;
  }

  /**
   * Explicit native coordination extension. The unchanged Python caller can
   * select a visual invitation despite an independently acquired preparation.
   * Inspect the next window choice in declared order. Its family must attest
   * actual acquired evidence and pass its current guard. No later learned
   * candidate can lend its priority to an earlier unsupported proposal.
   * Neither the evidence nor this deferral is an execution authorization.
   */
  private async deferUnlearnedInvitation(invitation: NativeProposal): Promise<boolean> {
    if (invitation.kind !== 'measured_animated_contact' || (invitation as R).animated_contact_plan?.mode !== 'invitation'
      || !this.planning || !this.knowledge || !this.current || !this.observation) return false;
    const group = this.groups.find(candidate => candidate.id === 'window_constraints');
    if (!group) return false;
    for (const [index, id] of group.families.entries()) {
      const family = this.families.find(candidate => candidate.id === id);
      if (!family || objectValue(this.knowledge.value(`family_activation:${id}`)).enabled !== true) continue;
      // A provider without this read-only contract remains in normal source
      // order; do not speculate past it or execute its question for arbitration.
      if (!family.learnedPreparationWitness) return false;
      const entry = group.entryPoints?.[index], key = `${group.id}:${family.id}:${entry}`;
      let candidate: NativeProposal | null;
      if (entry && this.planning.entryOffers.has(key)) candidate = this.planning.entryOffers.get(key)!;
      else {
        candidate = entry ? await family.proposeInSubquestion!(group.id, entry, this.observation,
          this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : family.proposeInGroup ? await family.proposeInGroup(group.id, this.observation,
            this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : await family.propose(this.observation, this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution);
        if (entry) this.planning.entryOffers.set(key, candidate);
      }
      if (!candidate) continue;
      if (candidate.status !== 'proposed') return false;
      const witness = await family.learnedPreparationWitness(candidate, this.observation);
      if (!witness || witness.status !== 'conditional_acquired_preparation'
        || witness.observation_ref !== this.observation.observation_ref
        || !witness.model_ids.length || !witness.evidence_refs.length) return false;
      const guard = await family.before(candidate, 0, this.current, this.observation, this.planning.execution);
      if (!guard.admitted) return false;
      const stateRef = `family_state:${family.id}`;
      const evidence = { rule: 'retained_learned_preparation_before_unlearned_invitation', observation_ref: this.observation.observation_ref,
        deferred_proposal_id: invitation.proposal_id, preferred_proposal_id: candidate.proposal_id,
        model_id: witness.model_ids[0], learned_preparation: witness,
        source_state_ref: stateRef, source_state_revision: this.knowledge.node(stateRef).revision,
        guard_reason: guard.reason,
        scope: 'Native coordination extension; conditional learned preparation, not an original Python selection rule.' };
      this.planning.coordination.push(evidence); this.note({ kind: 'native_coordination', ...evidence });
      return true;
    }
    return false;
  }

  /**
   * A stationary invitation without a learned contact model is a local failed
   * question. Its source refusal does not refute an independently grounded
   * current inquiry. The actual no-effect witness is read from the Kernel;
   * neither an old proposal nor an empty model alone establishes that witness.
   */
  private async scopeStationaryContactRefusal(contact: NativeFamily, refusal: NativeProposal,
    groupIndex: number, entryIndex: number): Promise<boolean> {
    if (contact.id !== 'animated_contact' || refusal.status !== 'unknown'
      || !refusal.block_unrelated_probe || refusal.reason !== 'measured_contact_continuation_requires_current_evidence'
      || !this.planning || !this.knowledge || !this.current || !this.observation
      || !Number.isSafeInteger(groupIndex) || !Number.isSafeInteger(entryIndex)
      || groupIndex < 0 || entryIndex < 0 || this.groups[groupIndex]?.families[entryIndex] !== contact.id) return false;
    if (!this.knowledge.memory.nodes[CONTACT_SCOPE_NODE]) return false;
    const state = this.knowledge.value(`family_state:${contact.id}`) as R, events: R[] = state.events;
    const scope = this.knowledge.value(CONTACT_SCOPE_NODE) as R;
    if (!scope || !Array.isArray(events) || !events.length || events.some(event => event.model || event.mode !== 'invitation')
      || scope.status !== 'stationary_unlearned_invitation' || scope.epoch !== this.observation.level_epoch
      || scope.score !== this.current.levels_completed || scope.public_state !== this.current.state
      || v6Canonical(scope.available_action_refs) !== v6Canonical(this.current.available_action_refs)) return false;
    const last = events.at(-1)!;
    if (last.epoch !== scope.epoch || last.boundary || last.after_rows_digest !== scope.frame_digest
      || v6Canonical(last.evidence) !== v6Canonical(scope.evidence) || v6Canonical(last.command) !== v6Canonical(scope.command)) return false;
    // Consult the actual remainder of the declared strategy. A null provider
    // contributes no question; the first non-null offer owns the decision and
    // cannot borrow a later family's acquired evidence or current guard.
    for (let cursor = groupIndex; cursor < this.groups.length; cursor++) {
      const group = this.groups[cursor]!;
      for (let index = cursor === groupIndex ? entryIndex + 1 : 0; index < group.families.length; index++) {
        const id = group.families[index]!, family = this.families.find(candidate => candidate.id === id);
        if (!family || objectValue(this.knowledge.value(`family_activation:${id}`)).enabled !== true) continue;
        const entry = group.entryPoints?.[index], key = `${group.id}:${family.id}:${entry}`;
        let candidate: NativeProposal | null;
        if (this.planning.entryOffers.has(key)) candidate = this.planning.entryOffers.get(key)!;
        else {
          this.check(this.planning.execution); await this.planning.execution.yieldControl(); this.check(this.planning.execution);
          candidate = entry ? await family.proposeInSubquestion!(group.id, entry, this.observation,
            this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
            : family.proposeInGroup ? await family.proposeInGroup(group.id, this.observation,
              this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
            : await family.propose(this.observation, this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution);
          this.planning.entryOffers.set(key, candidate);
        }
        if (!candidate) {
          if (this.retainProposalRefusal(family, group.id, entry ?? null)?.block_unrelated_probe === true) return false;
          if (this.retainSourceGroupStop(family, group.id, entry ?? null)) break;
          continue;
        }
        if (candidate.status !== 'proposed' || !candidate.actions.length
          || candidate.requires_current_service_witness === true || !family.groundedInquiryWitness) return false;
        const witness = await family.groundedInquiryWitness(candidate, this.observation);
        if (!witness || witness.status !== 'acquired_context_for_unknown_effect'
          || witness.observation_ref !== this.observation.observation_ref
          || !witness.context_model_ids.length || !witness.evidence_refs.length) return false;
        const guard = await family.before(candidate, 0, this.current, this.observation, this.planning.execution);
        if (!guard.admitted) return false;
        const stateRef = `family_state:${family.id}`;
        const receipt = { rule: 'stationary_unlearned_contact_refusal_is_local', observation_ref: this.observation.observation_ref,
          contact_scope_ref: CONTACT_SCOPE_NODE, contact_scope_revision: this.knowledge.node(CONTACT_SCOPE_NODE).revision,
          contact_evidence_refs: scope.evidence, preferred_proposal_id: candidate.proposal_id ?? null, grounded_inquiry: witness,
          source_state_ref: stateRef, source_state_revision: this.knowledge.node(stateRef).revision, guard_reason: guard.reason,
          scope: 'Native refusal-scope extension after an acquired stationary invitation. The next grounded question has an unknown effect and must still pass ordinary authorization.' };
        this.planning.coordination.push(receipt); this.note({ kind: 'native_coordination', ...receipt });
        return true;
      }
    }
    return false;
  }

  /**
   * A transient public effect returning to its starting image remains unknown.
   * Its local refusal can leave a distinct current relation open to inquiry.
   * Cold inquiries must avoid every observed effect pixel and the probe point;
   * later inquiries need actual acquired context, not the old image alone.
   */
  private async scopeReturnedContactRefusal(contact: NativeFamily, refusal: NativeProposal): Promise<boolean> {
    if (contact.id !== 'animated_contact' || refusal.status !== 'unknown'
      || !refusal.block_unrelated_probe || refusal.reason !== 'measured_contact_continuation_requires_current_evidence'
      || !this.planning || !this.knowledge || !this.current || !this.observation) return false;
    if (!this.knowledge.memory.nodes[CONTACT_SCOPE_NODE]) return false;
    const state = this.knowledge.value(`family_state:${contact.id}`) as R, events: R[] = state.events;
    const scope = this.knowledge.value(CONTACT_SCOPE_NODE) as R;
    if (!scope || !Array.isArray(events) || !events.length || events.some(event => event.model || event.mode !== 'invitation')
      || scope.status !== 'transient_returned_unlearned_invitation' || scope.epoch !== this.observation.level_epoch
      || scope.score !== this.current.levels_completed || scope.public_state !== this.current.state
      || v6Canonical(scope.available_action_refs) !== v6Canonical(this.current.available_action_refs)
      || !scope.public_return?.first || !scope.public_return?.second) return false;
    const last = events.at(-1)!;
    if (last.epoch !== scope.epoch || last.boundary || last.after_rows_digest !== scope.frame_digest
      || v6Canonical(last.evidence) !== v6Canonical(scope.evidence) || v6Canonical(last.command) !== v6Canonical(scope.command)) return false;
    let summary: R;
    try { summary = summaryReturnedPublicProbe(scope.public_return.first, scope.public_return.second); }
    catch { return false; }
    if (Object.keys(summary).some(key => v6Canonical(summary[key]) !== v6Canonical(scope[key]))) return false;
    const returned = scope.public_return.second;
    if (returned.level !== scope.epoch || returned.levels_completed !== scope.score || returned.state !== scope.public_state
      || v6Canonical(returned.available_action_refs) !== v6Canonical(scope.available_action_refs)) return false;
    const transitionNode = this.knowledge.memory.nodes[scope.transition_ref];
    if (!transitionNode || transitionNode.kind !== 'transition_evidence' || transitionNode.component !== 'public_transition'
      || transitionNode.status !== 'observed') return false;
    const transition = this.knowledge.value(scope.transition_ref) as R;
    if (transition.status === 'official_boundary_witness' || transition.before !== scope.evidence?.[0]
      || transition.after !== scope.evidence?.[1] || v6Canonical(transition.command) !== v6Canonical(scope.command)) return false;
    const group = this.groups.find(candidate => candidate.id === 'window_constraints');
    if (!group) return false;
    for (const [index, id] of group.families.entries()) {
      const family = this.families.find(candidate => candidate.id === id);
      if (!family || objectValue(this.knowledge.value(`family_activation:${id}`)).enabled !== true) continue;
      // Respect the first non-null question in source order. A later witness
      // cannot justify skipping an earlier unsupported question.
      if (!family.currentInquiryWitness) return false;
      const entry = group.entryPoints?.[index], key = `${group.id}:${family.id}:${entry}`;
      let candidate: NativeProposal | null;
      if (entry && this.planning.entryOffers.has(key)) candidate = this.planning.entryOffers.get(key)!;
      else {
        candidate = entry ? await family.proposeInSubquestion!(group.id, entry, this.observation,
          this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : family.proposeInGroup ? await family.proposeInGroup(group.id, this.observation,
            this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution)
          : await family.propose(this.observation, this.current.frame_rows, this.planning.inputs, this.remaining(), this.planning.execution);
        if (entry) this.planning.entryOffers.set(key, candidate);
      }
      if (!candidate) continue;
      if (candidate.status !== 'proposed' || !candidate.actions.length) return false;
      const witness = await family.currentInquiryWitness(candidate, this.observation, this.current.frame_rows) as R | null;
      if (!witness || witness.observation_ref !== this.observation.observation_ref
        || witness.proposal_ref !== candidate.proposal_id || witness.effect_requires_actual_return !== true
        || !Array.isArray(witness.evidence_refs) || !witness.evidence_refs.length
        || !Array.isArray(witness.acquisition_event_refs)) return false;
      const cold = witness.status === 'current_measured_relation_for_unknown_effect';
      const acquired = witness.status === 'acquired_context_for_unknown_effect';
      if (cold ? witness.acquisition_event_refs.length !== 0 || !independentReturnedProbeSupport(scope, witness, this.current.frame_rows)
        : !acquired || !witness.acquisition_event_refs.length || !Array.isArray(witness.context_model_ids) || !witness.context_model_ids.length) return false;
      const guard = await family.before(candidate, 0, this.current, this.observation, this.planning.execution);
      if (!guard.admitted) return false;
      const stateRef = `family_state:${family.id}`;
      const receipt = { rule: 'returned_unlearned_contact_refusal_is_local', observation_ref: this.observation.observation_ref,
        contact_scope_ref: CONTACT_SCOPE_NODE, contact_scope_revision: this.knowledge.node(CONTACT_SCOPE_NODE).revision,
        contact_evidence_refs: scope.evidence, public_return_status: scope.status,
        preferred_proposal_id: candidate.proposal_id, current_inquiry: witness,
        source_state_ref: stateRef, source_state_revision: this.knowledge.node(stateRef).revision,
        guard_reason: guard.reason, physical_action_authorized: false,
        scope: 'Explicit native coordination extension. The transient effect remains unknown. A disjoint current relation or actual acquired context supports another question; ordinary binding, preservation and WHY/ACT authorization still apply.' };
      this.planning.coordination.push(receipt); this.note({ kind: 'native_coordination', ...receipt });
      return true;
    }
    return false;
  }

  private async authorize(execution: NativeExecution): Promise<boolean> {
    this.check(execution);
    if (!this.prefix || !this.current || !this.observation) throw new Error('No native prefix to authorize');
    if (this.budgetReason()) return false;
    const { family, proposal, index } = this.prefix, command = proposal.actions[index];
    if (!command || !this.current.available_action_refs.includes(command.action_ref)) return false;
    if (this.fatalCommands.size && this.fatalCommands.has(this.fatalCommandKey(this.observation, command))) {
      this.prefix.interruption = 'observed_fatal_choice';
      return false;
    }
    let before = await family.before(proposal, index, this.current, this.observation, this.currentExecution(execution));
    if (this.caller && proposal.native_composition_dependency) {
      const parentGuard = typedMaterialParentGuard(this.caller.attention, family.compositionDependencyState?.() ?? {},
        proposal, index, this.observation, this.current.frame_rows);
      if (parentGuard?.admitted === false) before = { admitted: false, reason: parentGuard.reason };
    }
    const preserved = this.caller?.preservation(proposal, this.current, this.observation);
    if (preserved && !preserved.admitted) before = { admitted: false, reason: preserved.reason };
    const point = await ObservedInputDomain.pointGuard(this.current, command, proposal.steps![index] as { point_binding?: LocusWitness });
    this.note({ kind: 'before_guard', family: family.id, index, admitted: before.admitted, reason: before.reason, point_bound: point,
      observation_ref: this.observation.observation_ref,
      ...(before.native_binding_receipt ? { native_binding_receipt: before.native_binding_receipt } : {}) });
    this.check(execution);
    if (!before.admitted || !point || this.budgetReason()) {
      this.prefix.interruption = !before.admitted ? `path_premise_changed:${before.reason}` : !point ? 'addressed_occurrence_changed' : this.budgetReason();
      return false;
    }
    if (!this.prefix.released) {
      if (this.authority && !await this.authority.release(proposal, this.observation, before, execution)) {
        this.prefix.interruption = 'src_action_set_not_released'; return false;
      }
      if (before.native_binding_receipt) this.prefix.nativeBindings.push(freeze({ index,
        observation_ref: this.observation.observation_ref, command: structuredClone(command),
        native_binding_receipt: structuredClone(before.native_binding_receipt),
        ...(this.authority ? { evidence_node: `reasoning:binding:${this.observation.revision}` } : {}) }));
      this.prefix.released = true;
      this.note({ kind: 'why_act_release', admitted: true, decision_revision: this.prefix.revision,
        native_gate: this.authority !== null, graph_chain: this.knowledge?.graphChain ?? null });
    }
    if (!this.prefix.sicPlan) {
      const reasoning = this.familyAgendaReceipt?.reasoning;
      const receipt = nativePlanReceipt(family.id, proposal, this.observation, index,
        reasoning?.observationRef === this.observation.observation_ref ? reasoning.mode : undefined);
      this.prefix.sicPlan = freeze(receipt);
      this.note({ kind: 'sic_native_plan', ...this.prefix.sicPlan,
        ...(this.prefix.proposal.sicSrcDecision ? { src_decision: this.prefix.proposal.sicSrcDecision } : {}) });
    }
    this.gsaLoop?.release(this.observation, command, this.prefix.sicPlan.id, index, family.id);
    this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);
    this.kind = 'action'; this.reason = null; return true;
  }

  async advance(outcome: NativeOutcome, execution: NativeExecution): Promise<NativeRuntimeYield> {
    this.check(execution);
    if (this.editing) throw new Error('A native graph edit is in progress');
    const prefix = this.prefix, first = this.current, before = this.observation;
    if (this.kind !== 'action' || !prefix?.sicPlan || !first || !before || v6Canonical(outcome.command) !== v6Canonical(prefix.proposal.actions[prefix.index])
      || outcome.observation.step_index !== first.step_index + 1) throw new Error('Native outcome does not match the released prefix command');
    if (!Number.isFinite(outcome.executionMs) || outcome.executionMs < 0) throw new Error('Invalid native execution time');
    this.elapsedMs += outcome.executionMs; this.levelMs.set(first.level, (this.levelMs.get(first.level) ?? 0) + outcome.executionMs);
    const authority = prefix.sicPlan.authority;
    this.sicActionCoverage[authority] = (this.sicActionCoverage[authority] ?? 0) + 1;
    if (this.familyAgendaReceipt?.mode === 'active') this.sicFamilyActions += 1;
    this.actions += 1; this.levelActions.set(first.level, (this.levelActions.get(first.level) ?? 0) + 1); this.current = freeze(structuredClone(outcome.observation));
    await this.timed(first.level, async () => {
      const measured = await measureNativeObservation(this.current!, this.actions + this.recoveryCount + 1, this.sessionId);
      this.observation = freeze(shareMeasuredComponents(before, measured));
      const after = this.observation;
      let result = await prefix.family.after(prefix.proposal, prefix.index, before, after,
        first.frame_rows, this.current!.frame_rows, this.current!.frame_packet,
        !this.caller && authority==='sicOnly' && outcome.undoAvailable===true && this.remaining()>0,
        !this.caller && authority==='sicOnly' ? {reset:outcome.resetAvailable===true,budget:this.remaining()} : undefined);
      const publicBoundary = first.level !== this.current!.level || first.levels_completed !== this.current!.levels_completed || ['WIN', 'GAME_OVER'].includes(this.current!.state);
      this.openPublicFrontierEpoch = !publicBoundary && prefix.proposal.follows_open_public_frontier === true ? after.level_epoch : null;
      const previousQueue = this.observedQueue?.ref === before.observation_ref ? this.observedQueue.model : null;
      this.observedQueue = undefined;
      if (!publicBoundary && authority === 'sicOnly' && prefix.family.id === publicInputExplorationId &&
        /^ACTION[1-5]$/.test(outcome.command.action_ref) && !before.available_action_refs.includes('ACTION6') &&
        before.available_action_refs.filter(ref => /^ACTION[1-5]$/.test(ref)).length >= 3) {
        const model = acquireQueuedField(previousQueue, before, after, { action_ref: outcome.command.action_ref },
          first.frame_rows, this.current!.frame_rows, this.current!.frame_packet);
        if (model) this.observedQueue = { ref: after.observation_ref, model: freeze(model) };
      }
      this.readDirectionalMotion = undefined;
      this.readEncounterTransition = undefined;
      this.readDirectionalView = undefined;
      this.readClickFields = undefined;
      this.readPriorClickScene = undefined;
      this.readPriorDirectionalScene = undefined;
      this.readClickRegions = undefined;
      this.readClickRegionChanges = undefined;
      this.readPriorFramedRows = undefined;
      this.readClickMarker = undefined;
      this.readWorkspaceClick = undefined;
      this.readAnimatedCells = undefined;
      this.readReturningTranslation = undefined;
      this.readAnimatedContact = undefined;
      if (authority === 'sicOnly' && !publicBoundary && /^ACTION[1-4]$/.test(outcome.command.action_ref)) {
        const rows = this.current!.frame_rows;
        const context = { command: outcome.command.action_ref, family: prefix.family.id, beforeRef: before.observation_ref,
          afterRef: after.observation_ref, levelEpoch: after.level_epoch };
        let receipt: DirectionalMotion | undefined;
        this.readDirectionalMotion = () => this.observation?.observation_ref === context.afterRef
          ? receipt ??= freeze(measureDirectionalMotion(first.frame_rows, rows, context)) : null;
        this.readPriorDirectionalScene = project => {
          if (this.observation?.observation_ref !== context.afterRef) return null;
          const scene = project(first.frame_rows, before);
          return scene === null ? null : freeze({ ...context, scene });
        };
        this.readDirectionalView = (field, focus, references) => {
          const [left, top, right, bottom] = field;
          const stableRegions: NativeBox[] = [[left, top, right, top], [left, bottom, right, bottom],
            [left, top, left, bottom], [right, top, right, bottom], ...references];
          if (this.observation?.observation_ref !== context.afterRef ||
            stableRegions.some(box => regionChanged(first.frame_rows, rows, box))) return null;
          return freeze({ beforeRef: context.beforeRef, afterRef: context.afterRef, command: context.command,
            exposed: exposedViewValues(first.frame_rows, rows, field, focus) });
        };
      }
      if (authority === 'sicOnly' && !publicBoundary && outcome.command.action_ref === 'ACTION6' && first.frame_hash !== this.current!.frame_hash) {
        const rows = this.current!.frame_rows;
        const context = { point: [outcome.command.data.x!, outcome.command.data.y!] as const, family: prefix.family.id,
          beforeRef: before.observation_ref, afterRef: after.observation_ref, levelEpoch: after.level_epoch };
        this.readPriorClickScene = async project => {
          if (this.observation?.observation_ref !== context.afterRef) return null;
          const scene = await project(first.frame_rows, before, outcome.command);
          return scene === null || this.observation?.observation_ref !== context.afterRef ? null : freeze({ ...context, scene });
        };
        this.readPriorFramedRows = () => this.observation?.observation_ref === context.afterRef ? framedRows(before, first.frame_rows) : null;
        this.readWorkspaceClick = workspace => {
          if (this.observation?.observation_ref !== context.afterRef) return null;
          const changedInside = countChangesInside(first.frame_rows, rows, workspace);
          return changedInside ? freeze({ ...context, changedInside }) : null;
        };
        this.readClickRegions = boxes => this.observation?.observation_ref === context.afterRef ? freeze({ ...context,
          before: boxes.map(box => solidRegionValue(first.frame_rows, box)), after: boxes.map(box => solidRegionValue(rows, box)),
        }) : null;
        this.readClickRegionChanges = boxes => this.observation?.observation_ref === context.afterRef ? freeze({ ...context,
          changed: boxes.map(box => regionChanged(first.frame_rows, rows, box)),
          beforeUniform: boxes.map(box => solidRegionValue(first.frame_rows, box)),
          ...(prefix.proposal.sicSrcDecision && result.matched === false ? { predictionContradicted: true } : {}),
        }) : null;
        let markerEvidence: ClickMarkerEvidence | null | undefined;
        this.readClickMarker = () => {
          if (this.observation?.observation_ref !== context.afterRef) return null;
          if (markerEvidence === undefined) {
            const marker = singleChangedPoint(first.frame_rows, rows);
            markerEvidence = marker ? freeze({ ...context, marker, value: rows[marker[1]]![marker[0]]! }) : null;
          }
          return markerEvidence;
        };
        let receipt: ClickFieldEvidence | null | undefined;
        this.readClickFields = () => {
          if (this.observation?.observation_ref !== context.afterRef) return null;
          if (receipt === undefined) {
            const measured = measureClickFields(first.frame_rows, rows, context);
            receipt = measured ? freeze(measured) : null;
          }
          return receipt;
        };
      }
      if (authority === 'sicOnly' && !publicBoundary && this.current!.frame_packet.length > 1) {
        const { frame_rows: rows, frame_packet: frames } = this.current!;
        const context = { action: outcome.command.action_ref, family: prefix.family.id,
          beforeRef: before.observation_ref, afterRef: after.observation_ref, levelEpoch: after.level_epoch };
        if (context.family === publicInputExplorationId && context.action === 'ACTION5' &&
          after.available_action_refs.includes('ACTION6')) {
          this.readEncounterTransition = () => {
            if (this.observation?.observation_ref !== context.afterRef) return null;
            const prior = measureOrderedRecruitment(first.frame_rows), next = prior && measureOrderedRecruitment(rows, prior.order);
            if (!prior || !next) return null;
            const from = orderedRecruitmentSummary(prior), to = orderedRecruitmentSummary(next);
            return from.room === to.room && from.phase === 'COMBAT' && to.phase === 'RECRUIT' &&
              from.enemy.length > 0 && to.enemy.length === 0 && to.queue.length > 0
              ? { beforeRef: context.beforeRef, afterRef: context.afterRef } : null;
          };
        }
        this.readAnimatedCells = points => {
          if (this.observation?.observation_ref !== context.afterRef) return null;
          const cells = measureAnimatedCells(first.frame_rows, rows, frames, points);
          return cells.length ? freeze({ ...context, cells }) : null;
        };
        this.readReturningTranslation = (action, footprint) => {
          if (action !== context.action || this.observation?.observation_ref !== context.afterRef) return null;
          const displacement = returningTranslation(first.frame_rows, rows, frames, footprint);
          return displacement ? freeze({ ...context, displacement }) : null;
        };
        if (outcome.command.action_ref === 'ACTION6' && frames.length >= 3) {
          const point = [outcome.command.data.x!, outcome.command.data.y!] as const;
          let receipt: AnimatedContactEvidence | null | undefined;
          this.readAnimatedContact = () => {
            if (this.observation?.observation_ref !== context.afterRef) return null;
            if (receipt === undefined) {
              const measured = measureAnimatedContact(first.frame_rows, rows, frames, outcome.command);
              receipt = measured.contact || measured.disclosure ? freeze({ ...context, point, ...measured }) : null;
            }
            return receipt;
          };
        }
      }
      const preserved = this.caller?.preservation(prefix.proposal, this.current!, after, true, publicBoundary);
      if (preserved && !preserved.admitted) result = { matched: false, seal_prefix: true, reason: preserved.reason };
      if (this.adaptiveReasoning) this.latestReasoningReturn = { level: before.level_epoch, matched: result.matched };
      // A series can be acquired after the next ticket has already been
      // released. Bind the actual return now, before advancing the prefix.
      this.lastGsa = this.gsaLoop?.returned(before, after, outcome.command, prefix.sicPlan!.id, prefix.index, result.matched ?? null);
      this.relations?.returned(before,after,outcome.command,prefix.index,result);
      prefix.witnessed.push({ command: freeze(structuredClone(outcome.command)), before, after, first, second: this.current!, index: prefix.index, outcome: freeze(structuredClone(result)) });
      this.note({ kind: 'actual_outcome', family: prefix.family.id, index: prefix.index, ...result,
        action: this.actions, observation_ref: after.observation_ref,
        ...(prefix.sicPlan ? { sic_plan: prefix.sicPlan.id } : {}) });
      this.check(execution);
      prefix.index += 1;
      const continuation = decidePlanContinuation({ boundary: publicBoundary, matched: result.matched, sealRequested: result.seal_prefix,
        hasNextStep: prefix.index < prefix.proposal.actions.length, budgetReason: this.budgetReason() });
      prefix.interruption = continuation.interruption;
      if (!continuation.continue) await this.seal(execution);
      else if (!await this.authorize(execution)) await this.seal(execution);
    });
    // Read-only diagnostic after the native decision, outside its active clock.
    this.lastClickReturn = null;
    try {
      this.lastClickReturn = projectNativeClickReturn(outcome.command, before, this.observation!, this.current!.frame_rows, first.frame_rows);
      if (this.lastClickReturn) {
        const capacity = 32;
        if (this.clickReturns.length === capacity) this.omittedClickReturns += 1;
        this.clickReturns = [...this.clickReturns.slice(-(capacity - 1)), this.lastClickReturn];
      }
    } catch {
      // A diagnostic failure cannot change the completed transition or its reply.
    }
    return this.output();
  }

  /** Record every real primitive only after the committed prefix is sealed. */
  private async seal(execution: NativeExecution): Promise<void> {
    const prefix = this.prefix;
    if (!prefix) throw new Error('No native prefix to seal');
    // A boundary may already expose the next level. Acquisition still belongs
    // to the level whose actual primitive(s) formed this sealed prefix.
    const acquisitionLevel = prefix.witnessed[0]?.first.level ?? this.computeLevel;
    const acquisitionNow = this.now();
    const callerRemainingMs = execution.deadlineMs === undefined ? Infinity
      : Math.max(0, execution.deadlineMs - (execution.now ?? (() => performance.now()))());
    const acquisitionExecution: NativeExecution = { ...execution, now: this.now,
      deadlineMs: acquisitionNow + Math.min(this.remainingActiveMs(acquisitionLevel, acquisitionNow), callerRemainingMs) };
    const compositionReturns: R[] = [];
    const recordedEffects = new Map<string, string>();
    const resolutionCompletions = new Map<string, NonNullable<NativeRecordResult['resolutionCompletion']>>();
    const resolutionAnimations = new Map<string, NonNullable<NativeRecordResult['resolutionAnimation']>>();
    const nativeAcquisitionsIncomplete: R[] = [];
    let observedInformation = false;
    let observedView = false;
    // An unacquired BranchRouting return leaves a gap in this owner's ordered
    // history. Keep every later physical return, but do not apply its suffix
    // over that gap. Other source owners still reconcile their own returns once.
    let branchAcquisitionBarrier: { observation_ref: string; index: number } | null = null;
    const recordSelected = async (transition: WitnessedTransition): Promise<R | null> => {
      this.check(execution);
      const common = this.caller && CALLER_PROVIDERS.includes(prefix.family.id as typeof CALLER_PROVIDERS[number]);
      const selectedSupport = this.acquisitionFamilies && Boolean(prefix.proposal.support_plan);
      const selectedFamily = selectedSupport ? this.acquisitionFamilies!.supports : prefix.family;
      if(!this.caller&&(transition.outcome.reason===sicObservedUnplannedMaterialLoss||transition.outcome.reason===sicReversibleProbe||transition.outcome.returnReview?.chosen==='undo'||transition.outcome.returnReview?.chosen==='reset')){
        this.undoCheckpoint={owner:selectedFamily.id,frameHash:transition.first.frame_hash,
          families:new Map(this.families.map(family=>[family.id,familyCheckpoint(family)]))};
      }
      // These bounded selected owners consume the native scheduling argument.
      // Other source adapters retain their exact historical argument lists.
      const record = common ? null : selectedFamily.id === 'branch_routing' && branchAcquisitionBarrier
        ? { events: [], native_acquisition_incomplete: true,
          native_acquisition_refusal: branchAcquisitionRefusal(transition.after, {
            reason: 'earlier_selected_acquisition_incomplete', source_record_attempted: false,
            blocked_by: structuredClone(branchAcquisitionBarrier),
          }) }
        : selectedFamily === this.acquisitionFamilies?.binding || selectedFamily.id === 'branch_routing'
        ? await selectedFamily.record(transition.before, transition.after, transition.command,
          transition.first.frame_rows, transition.second.frame_rows, prefix.proposal, transition.index, transition.second.frame_packet, acquisitionExecution)
        : await selectedFamily.record(transition.before, transition.after, transition.command,
          transition.first.frame_rows, transition.second.frame_rows, prefix.proposal, transition.index, transition.second.frame_packet);
      this.relations?.observe(transition.before, transition.after, transition.command, transition.first.frame_rows,
        transition.second.frame_rows, prefix.proposal, transition.index, record?.contrastAnswer);
      if (transition.index === 0 || this.functionalMemory.read(transition.before)) {
        this.functionalMemory.record(selectedFamily.id, transition.index === 0 ? prefix.proposal.scopeQuestion : undefined,
          transition.command,transition.before,transition.after,transition.first.frame_rows,transition.second.frame_rows,
          transition.second.frame_packet, transition.index === 0 ? prefix.proposal.seriesTest : undefined);
      }
      if (transition.after.levels_completed > transition.before.levels_completed)
        this.relations?.proofs.retainControls(transition.after.observation_ref, this.functionalMemory.read(transition.after)?.controls);
      // Preserve the former detached-record validation, but release that copy
      // immediately: this collection was read only for its cumulative count.
      freeze(structuredClone(record));
      if (selectedFamily.id === preparedEffectsId && record?.events.length) this.note(record.events[0] as R);
      if (record?.resolutionFinding) this.note({ kind: 'sic_resolution_finding', family: prefix.family.id,
        observation_ref: transition.after.observation_ref, index: transition.index, ...record.resolutionFinding });
      if (record?.resolutionObservation) this.note({ kind: 'sic_resolution_observation', family: prefix.family.id,
        observation_ref: transition.after.observation_ref, index: transition.index, facts: record.resolutionObservation });
      if (prefix.sicPlan?.authority === 'sicOnly') {
        if (typeof record?.reviewEvidence === 'string') {
          recordedEffects.set(transition.after.observation_ref, record.reviewEvidence);
          const completion = record.resolutionCompletion;
          if (completion && transition.after.levels_completed > transition.before.levels_completed
            && (completion.frameIndex === null || transition.second.frame_packet[completion.frameIndex])) {
            resolutionCompletions.set(transition.after.observation_ref, completion);
          }
        }
        const animation = record?.resolutionAnimation;
        if (animation && (animation.frameIndex === null
          ? transition.before.level_epoch === transition.after.level_epoch
            && transition.before.state === transition.after.state && transition.second.frame_rows.length > 0
          : transition.second.frame_packet[animation.frameIndex])) {
          resolutionAnimations.set(transition.after.observation_ref, animation);
        }
      }
      this.acquiredRecordCount += 1;
      const selectedIncomplete = record?.native_acquisition_incomplete === true;
      if (selectedIncomplete && selectedFamily.id === 'branch_routing' && !branchAcquisitionBarrier) {
        branchAcquisitionBarrier = { observation_ref: transition.after.observation_ref, index: transition.index };
      }
      if (selectedIncomplete) nativeAcquisitionsIncomplete.push(this.acquisitionIncompletionReceipt(selectedFamily, 'selected', transition,
        record.native_acquisition_refusal as NativeRecord));
      if (!selectedIncomplete && record && this.caller && this.authority) this.retainSelectedAcquisition(selectedFamily, record, transition);
      if (this.acquisitionFamilies) nativeAcquisitionsIncomplete.push(...await this.acquirePassiveFamilies(transition,
        prefix.proposal, Boolean(selectedSupport), prefix.family.id, acquisitionExecution, selectedIncomplete ? selectedFamily.id : null));
      const parentFamily = this.typedMaterialParentFamily();
      if (this.caller && parentFamily) {
        const result = recordTypedMaterialParent(this.caller.attention, parentFamily.compositionDependencyState!(), prefix.proposal, transition, record);
        if (result) { compositionReturns.push(result); this.note({ kind: 'native_composition_dependency', ...result }); }
      }
      return record;
    };
    // Source ordering is per acquired transition, after physical prefix sealing:
    // Attention/View -> selected family -> Goal/Point/Control -> assessment -> Frontier.
    // A selected-family record must never be applied in an earlier separate pass.
    if (!this.caller) for (const transition of prefix.witnessed) {
      await recordSelected(transition);
      if (prefix.sicPlan?.authority !== 'sicOnly') continue;
      for (const observer of this.families) {
        if (!observer.observePublicOutcome || observer.id === prefix.family.id
          || objectValue(this.knowledge?.value(`family_activation:${observer.id}`)).enabled !== true) continue;
        await observer.observePublicOutcome(transition.before, transition.after, transition.command,
          transition.first.frame_rows, transition.second.frame_rows, transition.second.frame_packet);
      }
    }
    const composed = this.authority ? await this.authority.acquire(prefix.proposal, prefix.revision, prefix.witnessed, prefix.interruption, execution,
      this.caller ? {
        beforeAssessment: async transition => {
          const acquisition = await this.caller!.beforeAssessment(transition, prefix.proposal, () => recordSelected(transition as WitnessedTransition), () => {
            const events = this.acquisitionFamilies?.inventory?.recordCallerContext(transition.before, transition.after, transition.command,
              transition.first.frame_rows, transition.second.frame_rows, prefix.proposal, transition.index) ?? [];
            if (events.length) this.authority!.memory.put(EPISODE, `collection_events:${transition.before.revision}`, events, transition.after.observation_ref, transition.after.revision);
            this.acquisitionFamilies?.inventory?.observeCallerContext(transition.after, transition.second.frame_rows);
          });
          if (acquisition.view_result?.sic_view_return) {
            observedView ||= acquisition.view_result.sic_view_return.status !== 'unregistered';
            this.note({ kind: 'sic_view_return', ...acquisition.view_result.sic_view_return });
          }
          const information = prefix.proposal.sic_information_decision as R | undefined;
          if (information?.mode === 'active' && acquisition.information_goal_result) {
            observedInformation ||= Object.values(acquisition.information_goal_result.hypothesis_checks ?? {}).some(check => check === 'matched' || check === 'contradicted');
            this.note({ kind: 'sic_information_return', evidence: transition.after.observation_ref,
              objective: information.objective.id,
              checks: acquisition.information_goal_result.hypothesis_checks });
          }
          return acquisition;
        },
        recordAssessment: (transition, assessment) => this.caller!.recordAssessment(transition, assessment),
        boundaryWitness: transition => this.caller!.boundaryWitness(transition, prefix.proposal, prefix.revision,
          (method, witness) => this.acquisitionFamilies?.morphology?.stationHypothesisFor(method, witness) ?? null),
      } : undefined) : null;
    this.cycles += 1;
    if (this.adaptiveReasoning && (observedInformation || observedView)) this.latestInformationLevel = prefix.witnessed.at(-1)?.before.level_epoch ?? null;
    // common_frontier_runtime.py checks observed program refutations after
    // OP29/30/31 and before replaying a natural boundary. Official completion
    // takes precedence over experimental stop requests.
    const officialStop = this.current!.levels_completed >= this.budgets!.targetLevels
      || ['WIN', 'GAME_OVER'].includes(this.current!.state);
    const sourceStops = this.families.map(family => ({ family, reason: family.id === this.withdrawnPrimaryFamily ? null : family.requestedStopReason?.(this.observation!) ?? null }));
    const sourceStopEntry = sourceStops.find(entry => entry.reason !== null);
    const sourceStop = sourceStopEntry?.reason ?? null;
    const parent = this.caller?.attention.composition;
    const parentStop = parent?.owner === TYPED_MATERIAL_COMPOSITION_OWNER && parent.status === 'pending' && parent.binding?.phase === 'suspended'
      ? `composition_dependency_${parent.binding.suspension_reason}` : null;
    const incompleteStop = nativeAcquisitionsIncomplete.length ? 'native_acquisition_incomplete' : null;
    const lastWitness = prefix.witnessed.at(-1);
    const loss = !this.caller && prefix.sicPlan?.authority === 'sicOnly' && this.current!.state === 'GAME_OVER'
      && lastWitness && lastWitness.before.level_epoch === lastWitness.after.level_epoch
      && lastWitness.before.levels_completed === lastWitness.after.levels_completed ? lastWitness : undefined;
    const fatalKey = loss && this.fatalCommandKey(loss.before, loss.command);
    const recoverableLoss = fatalKey && !this.fatalCommands.has(fatalKey) && this.remaining() > 0
      && this.remainingActiveMs(this.current!.level) > 0;
    const reversible = !officialStop && !this.caller && this.undoCheckpoint
      && (lastWitness?.outcome.reason===sicReversibleProbe || lastWitness?.outcome.returnReview?.chosen==='undo') && !this.budgetReason();
    const restartProbe = !officialStop && !this.caller && !this.budgetReason()
      && lastWitness?.outcome.returnReview?.chosen==='reset';
    const stopReason = reversible ? sicReversibleProbe : restartProbe ? sicProbeReset : sourceStop===sicObservedUnplannedMaterialLoss&&this.undoCheckpoint&&!officialStop?sourceStop:recoverableLoss ? sicObservedGameOver
      : officialStop ? this.budgetReason() : sourceStop ?? incompleteStop ?? parentStop ?? this.budgetReason();
    if (stopReason && isSicLevelRecovery(stopReason)) {
      const choice = recoverableLoss && stopReason === sicObservedGameOver && lastWitness
        ? officialLossRationale({ command: lastWitness.command.action_ref, sequence: this.actions,
          remaining: this.remaining(), remainingMs: this.remainingActiveMs(this.current!.level), newFatalChoice: true,
          state: this.current!.state }, [this.observation!.observation_ref])
        : sourceStopEntry?.reason === stopReason ? sourceStopEntry.family.requestedStopRationale?.(this.observation!, stopReason) : undefined;
      this.note({ kind: 'sic_recovery_choice', observation_ref: this.observation!.observation_ref, reason: stopReason,
        ...(choice ? { choice } : {}) });
    }
    let transfer: R | null = null;
    if (this.caller) {
      this.callerAcquisitions += prefix.witnessed.length;
      const last = prefix.witnessed.at(-1)!;
      const boundary = last.after.level_epoch !== last.before.level_epoch || last.after.levels_completed > last.before.levels_completed || ['WIN', 'GAME_OVER'].includes(last.after.state);
      // The source stops immediately after the requested score / GAME_OVER.
      // Replay is for continuation into the next natural level only.
      if (boundary && !sourceStop && !incompleteStop && last.after.state !== 'GAME_OVER' && last.after.levels_completed < this.budgets!.targetLevels) {
        transfer = await this.caller.replayBoundary(last.after); this.callerBoundaryReplays += 1;
      }
      if (stopReason) this.caller.close(last.after, stopReason);
    }
    const recordedReturns = prefix.sicPlan?.authority === 'sicOnly' ? prefix.witnessed.flatMap((transition, offset) => {
      const selectedEffect = recordedEffects.get(transition.after.observation_ref);
      // This observation is only for the public summary. Policy and acquired facts use the selected owner's record.
      const scored = transition.after.levels_completed > transition.before.levels_completed;
      const ownerCompletion = resolutionCompletions.get(transition.after.observation_ref);
      const beforeOnly = ownerCompletion?.frameIndex === null && ownerCompletion.effectOnly === true;
      const changedLevel = transition.before.level_epoch !== transition.after.level_epoch || transition.before.level !== transition.after.level;
      const reaction = scored && (!selectedEffect || beforeOnly && changedLevel)
        ? observeFinalInputReaction(transition.first.frame_rows, transition.second.frame_packet,
          { command: transition.command, palette: transition.before.palette,
            settledNext: changedLevel ? transition.second.frame_rows : undefined }) : undefined;
      const witnessedCompletion = (beforeOnly ? undefined : ownerCompletion) ?? reaction?.resolutionCompletion;
      const settled = scored && !witnessedCompletion
        ? observeSettledWinningResponse(transition.before, transition.after, transition.first.frame_rows,
          transition.second.frame_rows, transition.second.frame_packet, transition.command) : undefined;
      const completion = witnessedCompletion ?? settled?.resolutionCompletion ?? ownerCompletion;
      const animation = resolutionAnimations.get(transition.after.observation_ref);
      // A selected owner can supply the crop in its record and the measured
      // wording in its checked outcome. Join them only for the public review.
      const describedAnimation = animation && typeof transition.outcome.observed === 'string' ? transition.outcome.observed.trim() : undefined;
      const additionalEffect = settled?.reviewEvidence ?? reaction?.reviewEvidence;
      const effect = additionalEffect ? [selectedEffect, additionalEffect].filter(Boolean).join(' ')
        : selectedEffect ?? describedAnimation;
      return effect ? [{ action: this.actions - prefix.witnessed.length + offset + 1, before: transition.before.observation_ref,
        after: transition.after.observation_ref, effect, ...(completion ? { completion } : {}), ...(animation ? { animation } : {}) }] : [];
    }) : [];
    this.note({ kind: 'sealed_prefix', family: prefix.family.id, revision: prefix.revision, acquired_actions: prefix.witnessed.length,
      ...(recordedReturns.length ? { through_action: this.actions, recorded_returns: recordedReturns } : {}) });
    const evidenceId = `prefix_evidence:${prefix.revision}`;
    const needWrites: NativeStoreWrite[] = [];
    const plan = prefix.sicPlan, need = plan?.need, lastReturn = prefix.witnessed.at(-1);
    const victoryWrites: NativeStoreWrite[] = [];
    if (plan?.authority === 'sicOnly' && this.knowledge && lastReturn
      && lastReturn.after.levels_completed > lastReturn.before.levels_completed) {
      const related = need ? Object.values(this.knowledge.memory.nodes)
        .filter(node => node.kind === 'prefix_evidence' && Array.isArray(node.relations)
          && node.relations.some(relation => relation?.relation === 'addresses' && relation.target === need.id))
        .flatMap(node => (this.knowledge!.value(node.id) as R).transitions as unknown[] ?? []) : [];
      const card = prefix.proposal.sicSituationCard as R | undefined;
      const outcome = lastReturn.outcome as R;
      const review = buildVictoryReview({
        level: lastReturn.before.level_epoch, score: lastReturn.after.levels_completed, winningAction: this.actions,
        command: lastReturn.command.action_ref, beforeRef: lastReturn.before.observation_ref, afterRef: lastReturn.after.observation_ref,
        need, label: typeof card?.need === 'string' ? card.need : need?.kind ?? null,
        satisfied: !!need && outcome.sic_need?.id === need.id && outcome.sic_need.status === 'satisfied',
        returns: [...related, ...prefix.witnessed.slice(0, -1).map(item => ({ after: item.after.observation_ref, outcome: item.outcome,
          observedEffect: recordedEffects.get(item.after.observation_ref) }))],
      });
      victoryWrites.push({ id: victoryReviewNodeId, kind: 'component_state', component: 'sic_victory_review',
        status: 'observed', evidence: [review.beforeRef, review.afterRef],
        value: { reviews: [...this.victoryReviews(), review] }, relations: [{ relation: 'derived_from', target: evidenceId }] });
    }
    if (plan && need && lastReturn && this.knowledge) {
      const outcome = lastReturn.outcome as R;
      const boundary = lastReturn.before.level_epoch !== lastReturn.after.level_epoch || lastReturn.before.levels_completed !== lastReturn.after.levels_completed;
      const established = (outcome.sic_need?.id === need.id ? outcome.sic_need.status : outcome.sic_frontier_outcome?.status) as unknown;
      const previous = this.previousSicNeed(need);
      const status = established === 'satisfied' || established === 'observed' || established === 'refuted' || established === 'expired'
        ? established : observedInformation || observedView || previous?.status === 'observed' ? 'observed' : boundary ? 'expired'
          : established === 'access_interrupted' || outcome.matched === false ? 'refuted' : 'assigned';
      const prerequisite = plan.prerequisite;
      if (prerequisite) needWrites.push(needCheckpoint(prerequisite, 'satisfied', plan.observationRef, plan.id,
        this.previousSicNeed(prerequisite)));
      needWrites.push(needCheckpoint(need, status, lastReturn.after.observation_ref, plan.id, previous, prerequisite?.id));
    }
    const contactScope: NativeStoreWrite[] = [];
    if (prefix.family.id === 'animated_contact' && prefix.proposal.kind === 'measured_animated_contact' && prefix.witnessed.length === 1) {
      const transition = prefix.witnessed[0]!, first = transition.first, second = transition.second;
      const summary = summaryReturnedPublicProbe(first, second);
      if ((prefix.proposal as R).animated_contact_plan?.mode !== 'invitation') summary.status = 'outside_stationary_invitation_scope';
      contactScope.push({ id: CONTACT_SCOPE_NODE, kind: 'transition_evidence', component: 'native_contact_probe_scope', status: 'observed',
        value: { ...summary,
          epoch: transition.before.level_epoch, score: second.levels_completed, public_state: second.state,
          available_action_refs: second.available_action_refs, command: transition.command,
          evidence: [transition.before.observation_ref, transition.after.observation_ref],
          transition_ref: `reasoning:transition:${transition.before.revision}`,
          ...(summary.status === 'transient_returned_unlearned_invitation' ? { public_return: { first, second } } : {}),
          qualification: 'The complete public packet distinguishes stationary, transient-returned and changed outcomes. No hidden-state equivalence or understood effect is inferred.' },
        relations: [{ relation: 'witnesses', target: `reasoning:transition:${transition.before.revision}` }] });
    }
    const losses: NativeStoreWrite[] = loss && fatalKey && !this.fatalCommands.has(fatalKey) ? [{
      id: `reasoning:fatal-choice:${loss.before.revision}`, kind: 'transition_evidence', component: 'public_fatal_choice', status: 'observed',
      value: { level_epoch: loss.before.level_epoch, frame_hash: loss.before.frame_hash, command: loss.command,
        evidence: [loss.before.observation_ref, loss.after.observation_ref] },
    }] : [];
    await this.persistFamilies({ workflow: SELECTION_PROGRAM, step: 'sealed_prefix', statement: 'outcome.acquire' }, [...needWrites, ...losses, {
      id: evidenceId, kind: 'prefix_evidence', family: prefix.family.id, status: 'observed',
      value: { decision_revision: prefix.revision, proposal: prefix.proposal, selection: this.selectionReceipt,
        ...(this.familyAgendaReceipt ? { sic_family_selection: this.familyAgendaReceipt } : {}),
        ...(prefix.sicPlan ? { sic_plan: {
          id: prefix.sicPlan.id, family: prefix.sicPlan.family, strategy: prefix.sicPlan.strategy, authority: prefix.sicPlan.authority,
          objective: prefix.sicPlan.objective, subObjective: prefix.sicPlan.subObjective,
          ...(prefix.sicPlan.strategyObjective ? { strategyObjective: prefix.sicPlan.strategyObjective } : {}),
          ...(prefix.sicPlan.missingControl ? { missingControl: prefix.sicPlan.missingControl } : {}),
          observationRef: prefix.sicPlan.observationRef, index: prefix.sicPlan.index, planned: prefix.sicPlan.planned,
          ...(prefix.sicPlan.need ? { need: prefix.sicPlan.need } : {}),
          ...(prefix.sicPlan.prerequisite ? { prerequisite: prefix.sicPlan.prerequisite } : {}),
        } } : {}),
        ...(prefix.nativeBindings.length ? { native_bindings: prefix.nativeBindings } : {}),
        ...(compositionReturns.length ? { composition_dependency_returns: compositionReturns } : {}),
        ...(nativeAcquisitionsIncomplete.length ? { native_acquisitions_incomplete: nativeAcquisitionsIncomplete } : {}),
        composed_reconciliation: composed, caller_transfer: transfer,
        transitions: prefix.witnessed.map(transition => ({ command: transition.command,
          before: transition.before.observation_ref, after: transition.after.observation_ref, outcome: transition.outcome,
          ...(recordedEffects.has(transition.after.observation_ref)
            ? { observedEffect: recordedEffects.get(transition.after.observation_ref)! } : {}) })) },
      relations: [{ relation: 'records', target: `family_state:${prefix.family.id}` },
        ...(this.selectionReceipt ? [{ relation: 'selected_by', target: `program:${SELECTION_PROGRAM}` }] : []),
        ...needWrites.map(write => ({ relation: 'addresses', target: write.id }))],
    }, ...victoryWrites, ...contactScope, ...(this.authority?.checkpointWrites() ?? [])], evidenceId);
    if (fatalKey && !this.fatalCommands.has(fatalKey)) this.fatalCommands.set(fatalKey, this.actions);
    this.restoreFamilies();
    this.kind = 'boundary'; this.reason = null;
    const reason = stopReason ?? this.budgetReason(); if (reason) this.stop(reason);
  }

  private retainSelectedAcquisition(family: NativeFamily, record: NativeRecordResult, transition: WitnessedTransition): void {
    const memory = this.authority!.memory, after = transition.after;
    const singleEventKeys: Record<string, string> = { window_constraints: 'window_constraint', regular_field_correspondence: 'symmetric_field',
      orbit_constraints: 'orbit_constraint', containment: 'containment', surface_program: 'surface', code_program: 'codes', band_transfer: 'bands', reduction_transport: 'reduction', motif_access: 'motif', branch_routing: 'branches',
      visual_sequences: 'visual_sequence_event', feedback_sequences: 'feedback_sequence_event', relative_arrangements: 'relative_arrangement_event', facet_examples: 'facet_example_event', slot_substitution: 'slots', word_interface: 'words', port_assembly: 'ports', constellation_cover: 'constellations',
      public_framed_transfer: 'framed_transfer_event', public_outline_service: 'outline_service_event',
      public_observed_inventory: 'observed_inventory_event', public_ordered_reaction: 'reaction_event', public_reactive_contact: 'reactive_event',
      public_chart_navigation: 'chart_navigation_event', public_topological_recolor: 'topological_recolor_event', public_axial_question: 'axial_question_event', public_window_question: 'window_question_event', public_ordered_recruitment: 'window_constraint', public_ranked_workshop: 'ranked_workshop_event',
      public_symbol_transaction: 'symbol_transaction_event', public_addressed_material: 'addressed_material_event', public_observed_binding: 'object_binding_event', preview_packing: 'preview_packing_event', selected_rigid: 'selected_rigid_event', morphology: 'morphology_event' };
    const key = singleEventKeys[family.id];
    // The original selected-return key has no recruitment_plan branch, so
    // Recruitment reaches window_constraint; its passive key is recruitment_event.
    if (key) memory.put(EPISODE, `${key}:${transition.before.revision}`, record.events[0] ?? null, after.observation_ref, after.revision);
    // LinkedPreparation.record returns its full list, including an empty list.
    // Keep that source envelope and do not acquire the same return passively.
    if (family.id === 'linked_temporal_preparation') {
      memory.put(EPISODE, `linked_preparation_event:${transition.before.revision}`, record.events, after.observation_ref, after.revision);
    }
    // These source record methods already return their complete envelope.
    if (family.id === 'support_navigation' || family.id === 'public_occurrence_recall') {
      memory.put(EPISODE, `${family.id === 'support_navigation' ? 'support_navigation_event' : 'window_constraint'}:${transition.before.revision}`,
        record, after.observation_ref, after.revision);
      if (family.id === 'public_occurrence_recall') this.retainFamilyState(family, 'repeated_series_state', transition);
    }
    // Ordered support is a transferred subcomposition of SupportNavigation; its
    // exact state is retained without inventing the unported wrapper's event.
    if (family.id === 'ordered_support_transfer' || family.id === 'visual_sequences') {
      const state = family.state();
      memory.put(EPISODE, family.id === 'ordered_support_transfer' ? 'ordered_support_state' : 'visual_sequence_state', state, after.observation_ref, after.revision);
      family.restore(memory.get(EPISODE, family.id === 'ordered_support_transfer' ? 'ordered_support_state' : 'visual_sequence_state').value);
    }
    if (family.id === 'relative_arrangements') this.retainFamilyState(family, 'relative_arrangement_state', transition);
    if (family.id === 'facet_examples') this.retainFamilyState(family, 'facet_example_state', transition);
    if ((family.id === 'window_constraints' || family.id === 'regular_field_correspondence')
      && (record.events[0] as R | null)?.status === 'official_boundary_witness') {
      const state = family.state();
      memory.put(EPISODE, family.id === 'window_constraints' ? 'window_prior' : 'symmetry_prior', state.prior, after.observation_ref, after.revision);
    }
  }

  private retainFamilyState(family: NativeFamily, key: string, transition: WitnessedTransition): void {
    const memory = this.authority!.memory, after = transition.after;
    if (family.nativeState && family.restoreNative) {
      memory.nativePut(EPISODE, key, family.nativeState(), after.observation_ref, after.revision);
      family.restoreNative(memory.nativeGet(EPISODE, key).value);
      return;
    }
    memory.put(EPISODE, key, family.state(), after.observation_ref, after.revision);
    family.restore(memory.get(EPISODE, key).value);
  }

  /** Source common_frontier_runtime.py acquisitions, once per sealed transition. */
  private acquisitionIncompletionReceipt(family: NativeFamily, mode: 'selected' | 'passive',
    transition: WitnessedTransition, refusal: NativeRecord | null | undefined): R {
    const after = transition.after, frontier = refusal?.frontier as R | undefined;
    if (!refusal || refusal.status !== 'unknown' || refusal.observation_ref !== after.observation_ref
      || refusal.level_epoch !== after.level_epoch || refusal.frame_hash !== after.frame_hash
      || refusal.release_authority !== false || frontier?.complete !== false) {
      throw new TypeError('An incomplete acquisition must bind its actual return without action authority');
    }
    const receipt = { family: family.id, mode, before: transition.before.observation_ref,
      after: after.observation_ref, command: structuredClone(transition.command), refusal: structuredClone(refusal),
      ...(family.id === 'branch_routing' ? {
        acquired: false, release_authority: false,
        proposal_ref: `prefix_evidence:${this.prefix!.revision}`,
        public_transition: structuredClone(transition),
        continuation: 'terminal_stop_without_automatic_reacquisition',
      } : {}) };
    this.note({ kind: 'native_acquisition_incomplete', ...receipt });
    return receipt;
  }

  private async acquirePassiveFamilies(transition: WitnessedTransition, proposal: NativeProposal, selectedSupport: boolean,
    selectedId: string, execution: NativeExecution, incompleteSelectedId: string | null): Promise<R[]> {
    const { supports, recall, framed, outline, inventory, reaction, reactive, chart, recolor, axial, window, recruitment, workshop, symbols, morphology, feedback, fields, binding, preparations, preview, selectedRigid } = this.acquisitionFamilies!, { before, after, command, first, second, index } = transition;
    const memory = this.authority!.memory;
    const incomplete: R[] = [];
    if (!selectedSupport) {
      const result = await supports.record(before, after, command, first.frame_rows, second.frame_rows, undefined, undefined, second.frame_packet);
      if (result.events.length) memory.put(EPISODE, `support_navigation_event:${before.revision}`, result, after.observation_ref, after.revision);
    }
    const retain = (id: string, key: string, when: (state: R) => boolean): void => {
      const family = supports.acquiredCompositions[id];
      if (family && when(family.state())) this.retainFamilyState(family, key, transition);
    };
    retain('joint_transport', 'joint_transport_state', state => Boolean(state.refs?.length));
    retain('invited_reduction', 'invited_reduction_state', state => Boolean(state.refs?.length || state.events?.length));
    retain('animated_contact', 'animated_contact_state', state => Boolean(state.events?.length));
    retain('periodic_sums', 'periodic_sums_state', state => Boolean(state.refs?.length || state.bootstrap_attempts?.length));
    retain('subset_diagnosis', 'subset_diagnosis_state', state => Boolean(state.method_refs?.length || state.events?.length));
    retain('fixed_origin', 'fixed_origin_state', state => state.pending != null || Boolean(state.executions?.length || state.inert?.length));
    retain('ordered_support_transfer', 'ordered_support_state', state => Boolean(state.events?.length || state.closed?.length));
    retain('sliding_cavity', 'sliding_cavity_state', state => state.body_type != null || Boolean(state.scored?.length));
    retain('metric_composition', 'metric_composition_state', state => state.current != null || Boolean(state.control_samples?.length));
    // Source order: support owners, AddressedMaterial, LinkedPreparation, then
    // the shared series owner. A truthy field envelope is retained even when
    // its events list is empty; a selected field return was already acquired.
    if (fields && selectedId !== fields.id) {
      const result = fields.recordSource(before, after, command, first.frame_rows, second.frame_rows, undefined, undefined, second.frame_packet);
      memory.put(EPISODE, `addressed_material_event:${before.revision}`, result, after.observation_ref, after.revision);
    }
    if (preparations && selectedId !== preparations.id) {
      const events = preparations.recordSource(before, after, command, first.frame_rows, second.frame_rows);
      if (events.length) memory.put(EPISODE, `linked_preparation_event:${before.revision}`, events, after.observation_ref, after.revision);
    }
    // This implements recall's retained series/events closure. Other series
    // planning providers remain explicitly pending in the migration inventory.
    if (selectedId !== recall.id) {
      const result = await recall.record(before, after, command, first.frame_rows, second.frame_rows, proposal, index, second.frame_packet);
      if (result.events.length) this.retainFamilyState(recall, 'repeated_series_state', transition);
    }
    // Original caller: a foreign selected action may reveal the mode contrast.
    // The selected workshop owner already recorded above, so never repeat it.
    if (workshop && selectedId !== workshop.id) {
      const result = workshop.recordSource(before, after, command, first.frame_rows, second.frame_rows);
      if (result) memory.put(EPISODE, `ranked_workshop_event:${before.revision}`, result, after.observation_ref, after.revision);
    }
    // Source common caller: Recruitment follows Workshop and precedes the
    // selected-rigid/preview saves. A selected recruitment return is already
    // acquired; foreign returns are observed once with their full public packet.
    // The source fact predicate is separate from the complete native checkpoint.
    if (recruitment) {
      if (selectedId !== recruitment.id) {
        const result = recruitment.recordSource(before, after, command, first.frame_rows, second.frame_rows, null, index, second.frame_packet);
        if (result) memory.put(EPISODE, `recruitment_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      if (recruitment.sourceStateShouldPersist()) {
        memory.put(EPISODE, 'recruitment_state', recruitment.state(), after.observation_ref, after.revision);
        recruitment.restore(memory.get(EPISODE, 'recruitment_state').value);
      }
    }
    // Source order: retained rigid events are checkpointed before Preview,
    // including after foreign actions. This does not acquire a passive return.
    if (selectedRigid?.hasRetainedEvents()) {
      memory.put(EPISODE, 'selected_rigid_state', selectedRigid.sourceState(), after.observation_ref, after.revision);
      selectedRigid.restoreSourceState(memory.get(EPISODE, 'selected_rigid_state').value);
    }
    // Preview has no passive record path. The original caller nevertheless
    // retains and actually restores its acquired model after every action.
    if (preview?.hasRetainedModel()) {
      memory.put(EPISODE, 'preview_packing_state', preview.sourceState(), after.observation_ref, after.revision);
      preview.restoreSourceState(memory.get(EPISODE, 'preview_packing_state').value);
    }
    // The source Window owner acquires foreign returns once. Its reasoning fact
    // uses the original edits/portable/attempts condition; the complete native
    // checkpoint remains independent, including launches and last alone.
    if (window) {
      if (selectedId !== window.id) {
        const result = window.recordSource(before, after, command, first.frame_rows, second.frame_rows, null, index, second.frame_packet);
        if (result) memory.put(EPISODE, `window_question_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      if (window.sourceStateShouldPersist()) {
        memory.put(EPISODE, 'window_question_state', window.state(), after.observation_ref, after.revision);
        window.restore(memory.get(EPISODE, 'window_question_state').value);
      }
    }
    // Original Axial follows Window and the still pending settlement acquisition
    // and precedes the Channels/Regions/Chart chain. Its passive path acquires selection
    // contrasts; an active rotation return has already been recorded once.
    if (axial) {
      if (selectedId !== axial.id) {
        const result = axial.recordObserved(before, after, command, first.frame_rows, second.frame_rows, null, index, second.frame_packet);
        if (result) memory.put(EPISODE, `axial_question_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      if (axial.selection || axial.rotations.length || axial.portable.length) {
        // Keep the source reasoning fact separate from the native owner envelope.
        // Attempts/last alone do not trigger this source publication condition.
        const state = axial.state();
        memory.put(EPISODE, 'axial_question_state', state, after.observation_ref, after.revision);
        axial.restore(memory.get(EPISODE, 'axial_question_state').value);
      }
    }
    // Source order is Channels -> Regions -> Chart -> Recolor. Channels and
    // Regions are still pending. A selected chart return was acquired above;
    // a foreign return reaches the same owner once with all intermediate frames.
    if (chart) {
      if (selectedId !== chart.id) {
        const result = chart.recordSource(before, after, command, first.frame_rows, second.frame_rows, null, index, second.frame_packet);
        if (result) memory.put(EPISODE, `chart_navigation_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      if (chart.sourceStateShouldPersist()) {
        memory.put(EPISODE, 'chart_navigation_state', chart.state(), after.observation_ref, after.revision);
        chart.restore(memory.get(EPISODE, 'chart_navigation_state').value);
      }
    }
    // Source Recolor retains selected evidence before FramedTransfer. It does
    // not record foreign actions: a visible change is not a recolor experiment.
    if (recolor) {
      const state = recolor.state();
      if (state.selection.length || state.writes.length || Object.keys(state.attempts).length) {
        memory.put(EPISODE, 'topological_recolor_state', state, after.observation_ref, after.revision);
        recolor.restore(memory.get(EPISODE, 'topological_recolor_state').value);
      }
    }
    // common_frontier_runtime.py retains this independent owner after the
    // support and repeated-series acquisitions. Foreign actual actions can
    // teach a framed relation; a selected framed action is never recorded twice.
    if (framed) {
      if (selectedId !== framed.id) {
        const result = await framed.recordPublicTransition(before, after, command, first.frame_rows, second.frame_rows,
          null, index, second.frame_packet);
        if (result) memory.put(EPISODE, `framed_transfer_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      const state = framed.state();
      if (state.spans.length || state.receipts.length || Object.keys(state.attempts).length) {
        // The source reasoning fact is the six-field state; the native graph
        // owner separately carries its validated checkpoint envelope.
        memory.put(EPISODE, 'framed_transfer_state', state, after.observation_ref, after.revision);
        // persistFamilies/restoreFamilies round-trip the complete native owner.
        // Restoring this source-only projection would discard independently
        // acquired public-packet evidence from its versioned native annex.
      }
    }
    // The original common caller acquires OutlineService after FramedTransfer.
    // Actual foreign actions may establish an outline control, without being
    // relabeled as local-operator experiments owned by this family.
    if (outline) {
      if (selectedId !== outline.id) {
        const result = await outline.recordPublicTransition(before, after, command, first.frame_rows, second.frame_rows, null, index);
        if (result) memory.put(EPISODE, `outline_service_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      const state = outline.state();
      if (state.control || Object.keys(state.tracks as R).length) {
        memory.put(EPISODE, 'outline_service_state', state, after.observation_ref, after.revision);
        // The seven-field source projection stays distinct from the native
        // owner. The full checkpoint below preserves any actual public-return
        // context; restoring this projection alone would discard that context.
      }
    }
    // Original inventory acquisition sits between Outline and OrderedReaction.
    // Foreign selected actions carry no inventory proposal attribution.
    if (inventory) {
      if (selectedId !== inventory.id) {
        const result = inventory.recordSource(before, after, command, first.frame_rows, second.frame_rows, null, index);
        if (result) memory.put(EPISODE, `observed_inventory_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      const state = inventory.state();
      if (state.tracker.core || state.seen_pairs.length) {
        memory.put(EPISODE, 'observed_inventory_state', state, after.observation_ref, after.revision);
        inventory.restore(memory.get(EPISODE, 'observed_inventory_state').value);
      }
    }
    // OrderedReaction immediately follows the same acquired inventory owner.
    if (reaction) {
      if (selectedId !== reaction.id) {
        const result = reaction.recordSource(before, after, command, first.frame_rows, second.frame_rows, null, index, second.frame_packet);
        if (result) memory.put(EPISODE, `reaction_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      const state = reaction.state();
      if (state.control.length || state.packets.length || state.history.length) {
        memory.put(EPISODE, 'reaction_state', state, after.observation_ref, after.revision);
        reaction.restore(memory.get(EPISODE, 'reaction_state').value);
      }
    }
    // ReactiveContact follows OrderedReaction in the source sequence.
    // A selected reactive return is already acquired above; a foreign return
    // carries no reactive proposal or selected-contact experiment attribution.
    if (reactive) {
      if (selectedId !== reactive.id) {
        const result = await reactive.recordSource(before, after, command, first.frame_rows, second.frame_rows, null, index, second.frame_packet);
        if (result) memory.put(EPISODE, `reactive_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      const state = reactive.state();
      if (state.control || state.question) {
        memory.put(EPISODE, 'reactive_state', state, after.observation_ref, after.revision);
        reactive.restore(memory.get(EPISODE, 'reactive_state').value);
      }
    }
    // Symbols acquires only its selected proposal, already recorded above.
    // Preserve the source caller's state position after ReactiveContact and
    // before Workshop, without widening this owner to foreign returns.
    if (symbols && selectedId === symbols.id) {
      const state = symbols.state();
      memory.put(EPISODE, 'observed_symbol_transactions_state', state, after.observation_ref, after.revision);
      symbols.restore(memory.get(EPISODE, 'observed_symbol_transactions_state').value);
    }
    // Keep the original source reasoning fact separate from the native owner
    // envelope. Its methods survive scopes; current admission is remeasured.
    if (workshop && (workshop.mode_evidence.length || workshop.events.length)) {
      const state = workshop.state();
      memory.put(EPISODE, 'observed_ranked_workshop_state', state, after.observation_ref, after.revision);
      workshop.restore(memory.get(EPISODE, 'observed_ranked_workshop_state').value);
    }
    // Original order: Workshop state, ObservedBinding, then Cargo (pending)
    // and Feedback. Foreign returns have no selected binding proposal/index.
    if (binding) {
      let acquisitionIncomplete = incompleteSelectedId === binding.id;
      if (selectedId !== binding.id) {
        const result = await binding.recordSource(before, after, command, first.frame_rows, second.frame_rows, undefined, 0, execution);
        const refusal = binding.currentProposalRefusal(after);
        if (refusal) {
          acquisitionIncomplete = true;
          incomplete.push(this.acquisitionIncompletionReceipt(binding, 'passive', transition, refusal));
        } else if (result) memory.put(EPISODE, `object_binding_event:${before.revision}`, result, after.observation_ref, after.revision);
      }
      if (!acquisitionIncomplete) {
        const state = binding.state();
        if (state.core || state.methods.length) {
          memory.put(EPISODE, 'observed_object_binding_state', state, after.observation_ref, after.revision);
          binding.restore(memory.get(EPISODE, 'observed_object_binding_state').value);
        }
      }
    }
    // Feedback owns its ordered interface independently of SharedSeries. The
    // source passively observes foreign actions at this position, but selected
    // Feedback returns have already been acquired above and must not be replayed.
    if (feedback) {
      if (selectedId !== feedback.id) {
        await feedback.record(before, after, command, first.frame_rows, second.frame_rows);
      }
      const state = feedback.state();
      // An official boundary clears layout while retaining the conditional
      // entry method. Both source cases require persistence and restoration.
      if (state.layout != null || state.entry_method != null) {
        this.retainFamilyState(feedback, 'feedback_sequence_state', transition);
      }
    }
    // Source passive departure acquisition occurs once after selected/family
    // returns and before the common GoalAccess transition owner.
    if (morphology) {
      const departures = await morphology.observeDepartures(before, after, first.frame_rows, second.frame_rows, command);
      if (departures.length) memory.put(EPISODE, `morphology_departure:${before.revision}`, departures, after.observation_ref, after.revision);
    }
    return incomplete;
  }

  async resume(execution: NativeExecution): Promise<NativeRuntimeYield> {
    this.check(execution);
    if (this.editing) throw new Error('A native graph edit is in progress');
    if (!this.current) throw new Error('No initialized native observation');
    if (this.kind !== 'boundary') return this.output();
    this.prefix = null; await this.timed(this.current.level, () => this.plan(execution)); return this.output();
  }

  private rememberLevelStart(): void {
    const level = this.current!.level;
    if (this.levelStart?.level === level) return;
    this.levelStart = { level, families: this.families.map(family => this.knowledge!.node(`family_state:${family.id}`)) };
  }

  private canResetCurrentLevel(): boolean {
    return !this.caller && !this.closed && !this.editing && this.kind !== 'action' && !!this.current && !!this.budgets
      && this.current.state !== 'WIN' && this.current.levels_completed < this.budgets.targetLevels;
  }

  private canUndoCurrentAction():boolean {
    return this.canResetCurrentLevel()&&this.kind==='stopped'&&(this.reason===sicObservedUnplannedMaterialLoss||this.reason===sicReversibleProbe)&&!!this.undoCheckpoint;
  }

  async undoAction(packet:NativePublicObservation,execution:NativeExecution):Promise<NativeRuntimeYield>{
    this.check(execution);
    const checkpoint=this.undoCheckpoint,before=this.observation,current=this.current,knowledge=this.knowledge;
    if(!this.canUndoCurrentAction()||!checkpoint||!before||!current||!knowledge
      ||packet.frame_hash!==checkpoint.frameHash||packet.level!==current.level||packet.levels_completed!==current.levels_completed
      ||packet.step_index!==current.step_index||packet.state!=='NOT_FINISHED')throw new Error('UNDO must restore the observed board before the lost action');
    const next=freeze(structuredClone(packet));
    const measured=freeze(await measureNativeObservation(next,this.actions+this.recoveryCount+2,this.sessionId));
    const cause = this.reason!;
    const writes:NativeStoreWrite[]=this.families.map(family=>{
      const entry=checkpoint.families.get(family.id)!;
      const learned = family.id===checkpoint.owner
        ? family.stateAfterActionUndo?.(entry,{cause,observed:before,restored:measured}) : undefined;
      if(cause===sicReversibleProbe && family.id===checkpoint.owner && !learned)
        throw Error('Undo could not rebind the experiment evidence');
      return {id:`family_state:${family.id}`,kind:'family_state',family:family.id,value:learned??entry};
    });
    const receipt={level:next.level,observation_ref:measured.observation_ref,before_observation_ref:before.observation_ref,
      action_ref:'UNDO',cause};
    writes.push({id:`reasoning:action-undo:${measured.revision}`,kind:'component_state',component:'public_action_undo',
      status:'observed',value:receipt,evidence:[before.observation_ref,measured.observation_ref]});
    this.check(execution);
    await knowledge.commit(writes,{workflow:SELECTION_PROGRAM,step:'recovery',statement:'official_action_undo'});
    if(cause===sicReversibleProbe){
      this.probeControls++;
      this.levelActions.set(next.level,(this.levelActions.get(next.level)??0)+1);
    }
    this.relations?.expire();
    this.current=next;this.observation=measured;this.recoveryCount++;
    this.openPublicFrontierEpoch = null;
    this.undoCheckpoint=null;this.prefix=null;this.kind='boundary';this.reason=null;
    this.latestReasoningReturn=null;this.observedQueue=undefined;this.lastClickReturn=null;
    this.restoreFamilies();
    this.note({kind:'action_undo',...receipt});
    return this.output();
  }

  /** RESET is a host control at an acquired boundary. It retains the physical
   * return and restores planning state from the entry of this same level. */
  async resetLevel(packet: NativePublicObservation, execution: NativeExecution): Promise<NativeRuntimeYield> {
    this.check(execution);
    const before = this.observation, current = this.current, knowledge = this.knowledge;
    if (!this.canResetCurrentLevel() || !before || !current || !knowledge
      || packet.level !== current.level || packet.levels_completed !== current.levels_completed
      || packet.step_index !== current.step_index || packet.state !== 'NOT_FINISHED' || !packet.available_action_refs.length) {
      throw new Error('RESET must return the same unfinished level at the current acquired boundary');
    }
    this.rememberLevelStart();
    const next = freeze(structuredClone(packet));
    const measured = freeze(await measureNativeObservation(next, this.actions + this.recoveryCount + 2, this.sessionId));
    const recovery = isSicLevelRecovery(this.reason) ? this.reason : undefined;
    const retained = new Map<string, NativeRecord>();
    if (recovery) for (const family of this.families) {
      if (recovery!==sicProbeReset && family.requestedStopReason?.(before) !== recovery) continue;
      if(recovery===sicProbeReset && this.undoCheckpoint?.owner!==family.id)continue;
      const entry = this.levelStart!.families.find(node => node.family === family.id);
      const learned = family.stateAfterLevelReset?.(measured, next.frame_rows, entry
        ? hydrateNativeState(entry.value, id => knowledge.memory.nodes[id]?.value) as NativeRecord : undefined, recovery);
      if (learned) retained.set(family.id, learned);
    }
    if(recovery===sicProbeReset && !retained.size)throw Error('Reset did not restore the witnessed entry');
    const writes: NativeStoreWrite[] = this.levelStart!.families.map(node => ({
      id: node.id, kind: 'family_state', family: node.family as string,
      value: retained.get(node.family as string) ?? hydrateNativeState(node.value, id => knowledge.memory.nodes[id]?.value),
    }));
    const receipt = { observation_ref: measured.observation_ref, before_observation_ref: before.observation_ref,
      level: next.level, levels_completed: next.levels_completed, action_ref: 'RESET', after_packet: next,
      ...(recovery ? { cause: recovery } : {}) };
    writes.push({ id: `reasoning:level-reset:${measured.revision}`, kind: 'component_state', component: 'public_level_reset',
      status: 'observed', value: receipt, evidence: [before.observation_ref, measured.observation_ref] });
    this.check(execution);
    await knowledge.commit(writes, { workflow: SELECTION_PROGRAM, step: 'recovery', statement: 'official_level_reset' });
    if(recovery===sicProbeReset){
      this.probeControls++;
      this.levelActions.set(next.level,(this.levelActions.get(next.level)??0)+1);
    }
    this.relations?.expire();
    this.current = next; this.observation = measured; this.recoveryCount++;this.undoCheckpoint=null;
    this.openPublicFrontierEpoch = null;
    this.prefix = null; this.kind = 'boundary'; this.reason = null;
    this.latestReasoningReturn = null; this.observedQueue = undefined; this.lastClickReturn = null;
    this.note({ kind: 'level_reset', level: next.level, before_observation_ref: before.observation_ref, observation_ref: measured.observation_ref,
      ...(recovery ? { cause: recovery } : {}) });
    return this.output();
  }

  private restoreFamilies(): void {
    if (!this.knowledge) throw new Error('Native knowledge store is not initialized');
    for (const family of this.families) {
      // stateValue validates both the root and all referenced fragments before
      // it reuses an immutable hydration. Never bypass that source of truth.
      const state = objectValue(this.knowledge.value(`family_state:${family.id}`));
      if (family.nativeState && family.restoreNative) family.restoreNative(state);
      else family.restore(structuredClone(state));
    }
  }

  private async persistFamilies(cause: DeltaCause, extra: NativeStoreWrite[] = [], evidenceId?: string): Promise<void> {
    if (!this.knowledge) throw new Error('Native knowledge store is not initialized');
    const committed = await this.knowledge.commit([...extra, ...(this.caller?.checkpointWrites() ?? []), ...(this.caller ? [{
      id: 'caller:lifecycle', kind: 'component_state' as const, component: 'common_caller.lifecycle',
      value: { acquiredTransitions: this.callerAcquisitions, boundaryReplays: this.callerBoundaryReplays },
      relations: [{ relation: 'reconciles_with', target: 'reasoning:memory' }],
    }] : []), ...this.families.map(family => ({
      id: `family_state:${family.id}`, kind: 'family_state' as const, family: family.id, value: familyCheckpoint(family),
      ...(evidenceId ? { evidence: [evidenceId] } : {}),
    }))], cause);
    this.authority?.didCheckpoint(committed);
  }

  /** This is the real immutable Kernel graph, not a second inspection model. */
  inspectKnowledge(): KnowledgeMemory {
    if (!this.knowledge) throw new Error('Native knowledge store is not initialized');
    return this.knowledge.memory;
  }

  private previousSicNeed(need: SicNeed) {
    if (!this.knowledge?.memory.nodes[need.id]) return null;
    const previous = objectValue(this.knowledge.stateValue(need.id));
    return { firstPlan: typeof previous.firstPlan === 'string' ? previous.firstPlan : undefined,
      latestPlan: typeof previous.latestPlan === 'string' ? previous.latestPlan : undefined, status: previous.status,
      evidence: Array.isArray(previous.evidence) ? previous.evidence.filter((ref): ref is string => typeof ref === 'string') : [] };
  }

  /** Validate the whole transaction before changing a single executable node. */
  async edit(input: NativeGraphEdit, execution: NativeExecution): Promise<NativeRuntimeYield> {
    this.check(execution);
    if (this.editing || this.kind !== 'boundary' || this.computeStart !== null || !this.knowledge) throw new NativeEditRejected('busy_edit', 'Edits require a sealed prefix with no planning or action in flight.');
    this.editing = true;
    try { return await this.applyEdit(input, execution); }
    finally { this.editing = false; }
  }

  private async applyEdit(input: NativeGraphEdit, execution: NativeExecution): Promise<NativeRuntimeYield> {
    const store = this.knowledge;
    if (!store) throw new NativeEditRejected('invalid_edit', 'Native knowledge has not been initialized.');
    let request: NativeGraphEdit;
    try { request = objectValue(immutableJson(input)) as unknown as NativeGraphEdit; }
    catch { throw new NativeEditRejected('invalid_edit', 'The edit must contain plain finite JSON data.'); }
    if (request.expectedGraphChain !== store.graphChain) throw new NativeEditRejected('stale_edit', 'The knowledge graph has changed since this edit was prepared.');
    const writes: NativeStoreWrite[] = [];
    const seen = new Set<string>();
    try {
      if (Object.keys(request).some(key => !['expectedGraphChain', 'reason', 'changes'].includes(key))
        || typeof request.reason !== 'string' || !request.reason.trim() || request.reason.length > 1000
        || !Array.isArray(request.changes) || request.changes.length < 1 || request.changes.length > 32) throw new Error('Invalid native graph edit transaction');
      for (const change of request.changes) {
        let write: NativeStoreWrite;
        if (change.type === 'set_family_enabled') {
          if (Object.keys(change).some(key => !['type', 'familyId', 'enabled'].includes(key)) || typeof change.enabled !== 'boolean'
            || !this.families.some(family => family.id === change.familyId)) throw new Error('An activation edit requires a registered family and a boolean');
          write = { id: `family_activation:${change.familyId}`, kind: 'family_activation', family: change.familyId, value: { enabled: change.enabled } };
        } else if (change.type === 'replace_program') {
          if (Object.keys(change).some(key => !['type', 'programId', 'module'].includes(key))) throw new Error('Invalid program replacement');
          write = await store.programReplacement(change.programId, change.module);
        } else throw new Error('Unsupported native knowledge edit');
        if (seen.has(write.id)) throw new Error('An edit can replace each node only once');
        seen.add(write.id); writes.push(write);
      }
    } catch (error) { throw new NativeEditRejected('invalid_edit', error instanceof Error ? error.message : String(error)); }
    this.check(execution);
    if (request.expectedGraphChain !== store.graphChain) throw new NativeEditRejected('stale_edit', 'The knowledge graph changed during edit validation.');
    const executionDigest = await store.executionDigest(writes);
    this.check(execution);
    await store.commit(writes, { workflow: 'native.graph.edit', step: 'sealed_prefix', statement: 'validated_transaction', reason: request.reason }, request.expectedGraphChain);
    this.executionDigest = executionDigest;
    this.note({ kind: 'knowledge_edit', reason: request.reason, nodes: writes.map(write => write.id),
      previous_graph_chain: request.expectedGraphChain, graph_chain: store.graphChain, native_execution_digest: executionDigest });
    return this.output();
  }

  authorizationIdentity(): NativeAuthorizationIdentity {
    const graphChain = this.knowledge?.graphChain;
    if (!graphChain || !this.executionDigest) throw new Error('Native authority is not initialized');
    // Read the live authoritative owners on every check. No ticket/result cache.
    return Object.freeze({ graphChain, nativeExecutionDigest: this.executionDigest });
  }

  private victoryReviews(): readonly SicVictoryReview[] {
    const store = this.knowledge;
    return store?.memory.nodes[victoryReviewNodeId] ? (store.value(victoryReviewNodeId) as R).reviews as SicVictoryReview[] : [];
  }

  snapshot(): NativeRuntimeSnapshot {
    const reviews = this.victoryReviews();
    return freeze({
      actions: this.actions, cycles: this.cycles, nodeCount: this.knowledge?.nodeCount ?? null, hypothesisCount: null, compositionCount: this.compositionIds.size,
      sicActionCoverage: { ...this.sicActionCoverage },
      levelsCompleted: this.current?.levels_completed ?? 0, level: this.current?.level ?? 1,
      // note() owns and deeply freezes every entry. A fresh list preserves old
      // snapshots while sharing those immutable values. The service keeps its
      // detached copies; worker transport still copies each complete response.
      activeSeconds: (this.elapsedMs + this.runningMs()) / 1000, lastDecision: this.lastFamily, trace: this.trace.slice(), reason: this.reason,
      ...(this.kind === 'action' && this.relations?.proofs.draft ? {voiceProof:this.relations.proofs.draft} : {}),
      sourceCommit: this.sourceCommit, sourceDigest: this.sourceDigest, proposal: this.prefix?.proposal ?? null,
      canResetLevel: this.canResetCurrentLevel(),
      canUndoAction: this.canUndoCurrentAction(),
      ...(this.lastClickReturn ? { lastClickReturn: this.lastClickReturn } : {}),
      ...(reviews.length ? { victoryReviews: reviews } : {}),
      ...(this.clickReturns.length ? { clickReturns: this.clickReturns, omittedClickReturns: this.omittedClickReturns } : {}),
      implementation: NATIVE_V6_IMPLEMENTATION, coverage: { status: 'in_progress', registeredFamilies: this.families.map(f => f.id),
        sourceGroups: this.groups, emptySourceGroups: this.groups.filter(group => !group.families.length).map(group => group.id),
        partialEntryPoints: {},
        observedCompositionBranches: this.groups.some(group => group.entryPoints?.includes('observed_composition_services')) ? {
          owner: 'public_occurrence_recall', status: 'all_declared_branches_connected',
          connectedBranches: ['panel_service_plan', 'chamber_relation_plan', 'exposed_reception_plan', 'rooted_line_plan', 'reception_service_plan', 'reference_population_plan'],
          pendingBranches: [],
          qualification: 'Complete declared entry registration; inherited source closure and full original-caller parity remain partial.',
        } : null,
        sharedSeriesMemory: 'crossed_prefix_single_ancestor_owner_occurrence_recall_ancestors_observed_program_native_relations_typed_material_and_pose_radial_ports_field_service_rooted_quota_native_mark_support_framed_window_occluded_catalogue_and_view_queued_field_product_panel_labeled_sequence_trace_field_linked_packet_cell_placement_alternating_graph_coupled_support_composition_exposed_reception_relational_chamber_panel_service_rooted_line_reception_service_and_reference_population; observed_composition_services 6/6 declared branches connected; inherited ObservedCompositionConstraint source closure remains partial',
        sharedSeriesDigestScope: SHARED_SERIES_DIGEST_SCOPE,
        nativeCallerExtensions: NATIVE_CALLER_EXTENSIONS,
        supportSubcompositionsPending: this.acquisitionFamilies?.supports.pendingSubcompositions ?? null, fullV6Parity: false },
      srcDecision: this.selectionReceipt,
      ...(this.familyAgendaReceipt ? { sicFamilySelection: this.familyAgendaReceipt } : {}),
      ...(this.familyAgenda ? { sicFamilyActions: this.sicFamilyActions } : {}),
      whyAct: this.authority?.snapshot() ?? { enabled: false, scope: 'injected_family_test_runtime' },
      caller: this.caller ? { enabled: true, acquiredTransitions: this.callerAcquisitions, boundaryReplays: this.callerBoundaryReplays,
        goalEvents: this.caller.goalEventCount, frontierDeltas: this.caller.deltaSequence,
        components: Object.fromEntries(CALLER_COMPONENTS.map(component => {
          const id = `caller:${component}`; return [component, { id, revision: this.knowledge!.node(id).revision }];
        })), pendingSourceProviders: ['morphology'],
        morphologyProvider: { status: 'partial_current_measurements_control_attention_and_methods',
          state_owner: 'family_state:morphology', motion_owner: 'caller:goal',
          forecast_owner: 'family_state:public_observed_inventory',
          current_decision_scope: 'one_source_selection_cycle', attention_owner: 'caller:attention',
          method_owner: 'caller:counters.targetMethod', entry_return_owner: 'family_state:morphology.entry_access_return',
          connected_methods: ['retained_station_method', 'entry_access_return', 'entry_rebind',
            'entry_probe', 'managed_capacity', 'target_extension_continuation'],
          pending: ['complete_original_caller_parity_and_domain_closure'] },
        scope: 'native common acquisition and connected providers; remaining source families are still in migration' }
        : { enabled: false, scope: 'injected_family_test_runtime' },
      ...(this.knowledge?.graphChain ? { graphChain: this.knowledge.graphChain, graphRevision: this.knowledge.revision } : {}),
      ...(this.executionDigest ? { nativeExecutionDigest: this.executionDigest } : {}),
      knowledgeProfile: NATIVE_STORE_PROFILE,
      prefix: this.prefix ? { revision: this.prefix.revision, planned: this.prefix.proposal.actions.length, executed: this.prefix.witnessed.length, nextIndex: this.prefix.index } : null,
      acquiredRecords: this.acquiredRecordCount, levelActions: Object.fromEntries(this.levelActions),
      familyStateRefs: Object.fromEntries(this.families.map(f => {
        const id = `family_state:${f.id}`; return [f.id, { id, revision: this.knowledge?.memory.nodes[id]?.revision ?? null }];
      })),
    });
  }
  private output(): NativeRuntimeYield {
    const prefix = this.prefix;
    return freeze({ kind: this.kind, reason: this.reason,
      command: this.kind === 'action' && prefix ? prefix.proposal.actions[prefix.index]! : null,
      authorization: this.kind === 'action' && prefix && this.observation ? {
        observation_ref: this.observation.observation_ref, decision_revision: prefix.revision, action_index: prefix.index,
      } : null, snapshot: this.snapshot() });
  }
  close(reason: string): void { this.closed = true; this.kind = 'stopped'; this.reason = reason; }
}

/** Shared caller providers use the same retained Goal/Frontier/View objects. */
function nativeCallerFamilies(getCaller: () => NativeCallerCoordinator, meterForecast: () => R | null = () => null,
  morphologyDecision: (observation: Parameters<NativeFamily['propose']>[0]) => R | null = () => null): NativeFamily[] {
  type Offer = (caller: NativeCallerCoordinator, observation: Parameters<NativeFamily['propose']>[0],
    rows: Parameters<NativeFamily['propose']>[1], inputs: Parameters<NativeFamily['propose']>[2], remaining: number) => Promise<NativeProposal | R | null> | NativeProposal | R | null;
  const offers: Record<typeof CALLER_PROVIDERS[number], Offer> = {
    goal_access: (caller, observation, rows, inputs, remaining) => caller.goalOffer(observation, rows, inputs, remaining),
    pre_score_contact: (caller, observation, rows, inputs, remaining) => caller.preScoreOffer(observation, rows, inputs, remaining),
    scored_local_rewrite: (caller, observation, rows, inputs, remaining) => caller.scoredOffer(observation, rows, inputs, remaining),
    factored_material_return: (caller, observation, _rows, inputs, remaining) => caller.factoredOffer(observation, inputs, remaining),
    conditional_transit: (caller, observation, rows, inputs, remaining) => caller.passageOffer(observation, rows, inputs, remaining),
    attention_parent_return: (caller, observation, rows, inputs) => caller.attentionParentReturnOffer(observation, rows, inputs, morphologyDecision(observation)),
    returned_branch_contrast: (caller, observation, _rows, inputs) => caller.returnedBranchOffer(observation, inputs),
    information_goal: (caller, observation, rows, inputs, remaining) => caller.currentInformationOffer(observation, rows, inputs, remaining, meterForecast(), morphologyDecision(observation)),
    acquire_control_for_target: (caller, observation, rows, inputs) => caller.acquireControlForTarget(observation, rows, inputs, morphologyDecision(observation)),
    view: (caller, observation, rows, inputs, remaining) => caller.viewOffer(observation, rows, inputs, remaining),
    view_continuity: (caller, observation, _rows, inputs) => caller.continuityOffer(observation, inputs),
    observed_frontier: (caller, observation, _rows, inputs) => caller.frontierOffer(observation, inputs),
  };
  return CALLER_PROVIDERS.map(id => {
    const descriptor = { schema: 'logos-engine.v6.caller-provider.v1', provider: id, state_owner: 'caller' };
    return {
      id,
      propose: async (observation, rows, inputs, remaining) => {
        const result = await offers[id](getCaller(), observation, rows, inputs, remaining);
        if (result && (id === 'factored_material_return' || id === 'conditional_transit')) result.material_access_subquestion = id;
        return result as NativeProposal | null;
      },
      bind: proposal => getCaller().bind(proposal),
      unacquiredInquiryWitness: (proposal, observation) => getCaller().unacquiredInquiryWitness(proposal, observation),
      before: async (proposal, index, publicPacket, observation) => await getCaller().before(proposal, index, publicPacket, observation) as { admitted: boolean; reason: string },
      after: (proposal, index, before, after, first, second) =>
        getCaller().after(proposal, index, before, after, first, second) as NativeAfterResult,
      // Goal/View/Frontier acquisition is universal and ordered by the common
      // caller; a selected provider must not replay it a second time.
      record: () => ({ events: [] }),
      state: () => ({ ...descriptor }),
      restore: state => { if (v6Canonical(state) !== v6Canonical(descriptor)) throw new TypeError('Caller provider state must reference the common owner'); },
    } satisfies NativeFamily;
  });
}

function fieldFamily(field: WindowConstraints): NativeFamily {
  const proposal = (value: NativeProposal) => value as unknown as FieldProposal;
  return {
    id: field.familyId,
    propose: async (observation, rows, inputs, remaining) => await field.propose(observation, rows, inputs, remaining) as unknown as NativeProposal | null,
    bind: (value, domain) => field.bind(proposal(value), domain),
    before: (value, index, publicPacket, observation) => field.before(proposal(value), index, observation, publicPacket.frame_rows),
    after: (value, index, before, after, _firstRows, secondRows) => field.after(proposal(value), index, before, after, secondRows),
    record: async (before, after, command, firstRows, secondRows, value, index) => ({ events: [field.record(before, after, command, firstRows, secondRows, proposal(value), index)] }),
    state: () => field.state(), restore: state => field.restore(state),
  };
}

/** These original families return one event and preserve absent action data. */
function originalEventFamily(family: OrbitConstraints | Containment | SurfaceProgram | CodeProgram | BandTransfer | ReductionTransport | MotifAccess | BranchRouting): NativeFamily {
  return {
    id: family.familyId,
    propose: async (observation, rows, inputs, remaining) => await family.propose(observation, rows, inputs, remaining) as NativeProposal | null,
    bind: (proposal, domain) => family.bind(proposal, domain),
    before: async (proposal, index, publicPacket, observation) => await family.before(proposal, index, publicPacket, observation) as { admitted: boolean; reason: string },
    after: (proposal, index, before, after, first, second) => family.after(proposal, index, before, after, first, second) as NativeAfterResult,
    record: (before, after, command, first, second, proposal, index, frames) => ({ events: [family.record(before, after, command, first, second, proposal, index, frames)] }),
    state: () => family.state(), restore: state => family.restore(state),
  };
}

/** An incomplete computation is not a negative physical response. These fields
 * bind the unacquired official return consumed by the common sealing protocol. */
function branchAcquisitionRefusal(after: NativeObservation, detail: R): R {
  return { schema: 'logos-engine.native.bounded-acquisition-refusal.v1', rule: 'native.bounded_branch_routing_acquisition',
    provider: 'branch_routing', status: 'unknown', release_authority: false,
    observation_ref: after.observation_ref, level_epoch: after.level_epoch, frame_hash: after.frame_hash,
    revision: after.revision, levels_completed: after.levels_completed,
    frontier: { complete: false }, ...detail };
}

/** Keep source method signatures inside the owner. The common adapter owns
 * immutable measured inputs, scheduling, refusal barriers and return retention. */
function branchRoutingFamily(): NativeFamily {
  const owner = new BranchRouting({ boundedSearch: BRANCH_ROUTING_NATIVE_SEARCH_BOUNDS });
  return {
    ...originalEventFamily(owner),
    propose: async (observation, rows, inputs, remaining, execution) => {
      const stable = freeze(structuredClone({ observation, rows, inputs }));
      return await owner.propose(stable.observation, stable.rows, stable.inputs, remaining, execution) as NativeProposal | null;
    },
    currentProposalRefusal: observation => {
      const refusal = owner.currentProposalRefusal(observation);
      return refusal ? { ...refusal, block_unrelated_probe: true, frontier: { complete: false } } : null;
    },
    record: (before, after, command, first, second, proposal, index, frames, execution) => {
      try { return { events: [owner.record(before, after, command, first, second, proposal, index, frames, execution)] }; }
      catch (error) {
        if (!(error instanceof BranchRoutingIncomplete)) throw error;
        return { events: [], native_acquisition_incomplete: true,
          native_acquisition_refusal: branchAcquisitionRefusal(after, {
            reason: 'branch_routing_acquisition_incomplete', source_record_attempted: true,
            search_status: 'resource_bound', search_phase: error.phase, reached_bound: error.cause,
            examined: error.examined, bounds: { ...error.bounds },
          }) };
      }
    },
  };
}

/** Preserve the original strategy wrapper's semantic subquestion on the offer. */
function subquestionFamily(family: NativeFamily<any>, field: string, subquestion: string): NativeFamily {
  return {
    id: family.id,
    ...(family.attachPrograms ? { attachPrograms: (registry: Parameters<NonNullable<NativeFamily['attachPrograms']>>[0]) => family.attachPrograms!(registry) } : {}),
    propose: async (...args) => { const proposal = await family.propose(...args); if (proposal) proposal[field] = subquestion; return proposal; },
    ...(family.proposeInGroup ? { proposeInGroup: async (...args: Parameters<NonNullable<NativeFamily['proposeInGroup']>>) => {
      const proposal = await family.proposeInGroup!(...args); if (proposal) proposal[field] = subquestion; return proposal;
    } } : {}),
    ...(family.proposeInSubquestion ? { proposeInSubquestion: (...args: Parameters<NonNullable<NativeFamily['proposeInSubquestion']>>) => family.proposeInSubquestion!(...args) } : {}),
    ...(family.currentProposalRefusal ? { currentProposalRefusal: (...args: Parameters<NonNullable<NativeFamily['currentProposalRefusal']>>) => family.currentProposalRefusal!(...args) } : {}),
    ...(family.sourceGroupStop ? { sourceGroupStop: (...args: Parameters<NonNullable<NativeFamily['sourceGroupStop']>>) => family.sourceGroupStop!(...args) } : {}),
    ...(family.groundedInquiryWitness ? { groundedInquiryWitness: (...args: Parameters<NonNullable<NativeFamily['groundedInquiryWitness']>>) => family.groundedInquiryWitness!(...args) } : {}),
    ...(family.currentRequiredServiceWitness ? { currentRequiredServiceWitness: (...args: Parameters<NonNullable<NativeFamily['currentRequiredServiceWitness']>>) => family.currentRequiredServiceWitness!(...args) } : {}),
    ...(family.preservationObligations ? { preservationObligations: (...args: Parameters<NonNullable<NativeFamily['preservationObligations']>>) => family.preservationObligations!(...args) } : {}),
    ...(family.controlledClickRegions ? { controlledClickRegions: (...args: Parameters<NonNullable<NativeFamily['controlledClickRegions']>>) => family.controlledClickRegions!(...args) } : {}),
    ...(family.retainedSuccessWitness ? { retainedSuccessWitness: (...args: Parameters<NonNullable<NativeFamily['retainedSuccessWitness']>>) => family.retainedSuccessWitness!(...args) } : {}),
    ...(family.acquiredContinuationWitness ? { acquiredContinuationWitness: (...args: Parameters<NonNullable<NativeFamily['acquiredContinuationWitness']>>) => family.acquiredContinuationWitness!(...args) } : {}),
    ...(family.unacquiredInquiryWitness ? { unacquiredInquiryWitness: (...args: Parameters<NonNullable<NativeFamily['unacquiredInquiryWitness']>>) => family.unacquiredInquiryWitness!(...args) } : {}),
    ...(family.bind ? { bind: (proposal: NativeProposal, domain: ObservedInputDomain) => family.bind!(proposal, domain) } : {}),
    before: (...args) => family.before(...args), after: (...args) => family.after(...args), record: (...args) => family.record(...args),
    state: () => family.state(), restore: state => family.restore(state),
    ...(family.nativeState ? { nativeState: () => family.nativeState!() } : {}),
    ...(family.restoreNative ? { restoreNative: (state: Readonly<NativeRecord>) => family.restoreNative!(state) } : {}),
  };
}

/** A source child can be offered by goal access and material access without
 * carrying the latter wrapper's annotation into the former proposal. */
function groupedSubquestionFamily(family: NativeFamily<any>, group: string, field: string, subquestion: string): NativeFamily {
  const wrapped = subquestionFamily(family, field, subquestion);
  return { ...wrapped, propose: (...args) => family.propose(...args),
    proposeInGroup: async (selectedGroup, ...args) => {
      const proposal = family.proposeInGroup ? await family.proposeInGroup(selectedGroup, ...args) : await family.propose(...args);
      if (proposal && selectedGroup === group) proposal[field] = subquestion;
      return proposal;
    } };
}

/** Explicit adapter: the original visual family records one event, not a list. */
export function visualSequenceFamily(visual = new VisualSequences(), minimumRows?: number): NativeFamily {
  const proposal = (value: NativeProposal) => value as VisualSequenceProposal;
  return {
    id: 'visual_sequences',
    attachPrograms: registry => visual.attachPrograms(registry),
    propose: (observation, rows, inputs, remaining) => visual.propose(observation, rows, inputs, remaining),
    proposeInGroup: (group, observation, rows, inputs, remaining) => group === 'scored_local_rewrite'
      ? minimumRows ? visual.proposeContinuation(observation, rows, inputs, remaining, minimumRows) : null
      : visual.propose(observation, rows, inputs, remaining),
    bind: (value, domain) => visual.bind(proposal(value), domain),
    before: (value, index, publicPacket, observation) => visual.before(proposal(value), index, publicPacket, observation),
    after: (value, index, before, after, firstRows, secondRows) => visual.after(proposal(value), index, before, after, firstRows, secondRows),
    record: (before, after, command, firstRows, secondRows, value, index) => ({ events: [visual.record(before, after, command, firstRows, secondRows, proposal(value), index)] }),
    state: () => visual.state(), restore: state => visual.restore(state),
  };
}

/** One Feedback owner serves both source selection paths and passive returns. */
export function feedbackSequenceFamily(feedback = new FeedbackSequences()): NativeFeedbackFamily {
  const proposal = (value: NativeProposal) => value as FeedbackSequenceProposal;
  return {
    id: 'feedback_sequences',
    attachPrograms: registry => feedback.attachPrograms(registry),
    propose: (...args) => feedback.propose(...args),
    proposeInSubquestion: (_group, entry, ...args) => entry === 'observed_feedback_sequence'
      ? feedback.propose(...args) : null,
    currentProposalRefusal: observation => feedback.currentProposalRefusal(observation),
    bind: (value, domain) => feedback.bind(proposal(value), domain),
    before: (value, index, publicPacket, observation) => feedback.before(proposal(value), index, publicPacket, observation),
    after: (value, index, before, after, firstRows, secondRows) => feedback.after(proposal(value), index, before, after, firstRows, secondRows),
    record: async (before, after, command, firstRows, secondRows, value, index) => ({
      events: [await feedback.record(before, after, command, firstRows, secondRows,
        value ? proposal(value) : undefined, index)],
    }),
    state: () => feedback.state(), restore: state => feedback.restore(state),
  };
}
/** RelativeArrangements acquires only its selected, initially bound experiment. */
export function relativeArrangementFamily(arrangements = new RelativeArrangements()): NativeFamily {
  const sourceProposal = (value: NativeProposal) => value as RelativeArrangementProposal;
  const offer: NativeFamily['propose'] = async (observation, rows, inputs, remaining) => {
    const value = await arrangements.propose(observation, rows, inputs, remaining);
    if (value) value.field_subquestion = 'relative_arrangement';
    return value;
  };
  return {
    id: 'relative_arrangements',
    attachPrograms: registry => arrangements.attachPrograms(registry),
    propose: offer,
    proposeInSubquestion: (group, entry, ...args) => group === 'window_constraints' && entry === 'relative_arrangement'
      ? offer(...args) : null,
    sourceGroupStop: (group, entry, observation) => group === 'window_constraints' && entry === 'relative_arrangement'
      && arrangements.recognizedCurrentInterface(observation) ? {
        status: 'recognized_arrangement_without_admissible_experiment', stop_group: group, source_entry: entry,
        observation_ref: observation.observation_ref, level_epoch: observation.level_epoch, frame_hash: observation.frame_hash,
        reason: 'measured_control_interface_is_not_a_point_repair_field', release_authority: false,
      } : null,
    bind: (value, domain) => arrangements.bind(sourceProposal(value), domain),
    before: (value, index, publicPacket, observation) => arrangements.before(sourceProposal(value), index, publicPacket, observation),
    after: (value, index, before, after, firstRows, secondRows) => arrangements.after(sourceProposal(value), index, before, after, firstRows, secondRows),
    record: async (before, after, command, firstRows, secondRows, value, index) => ({
      events: [await arrangements.record(before, after, command, firstRows, secondRows, sourceProposal(value), index)],
    }),
    state: () => arrangements.state(), restore: state => arrangements.restore(state),
  };
}
const previewPackingOwners = new WeakMap<NativeFamily, NativePreviewPacking>();

/** Read-only diagnostic access to the single raw provider behind its adapter. */
export function rawNativePreviewPacking(family: NativeFamily): NativePreviewPacking | null {
  return previewPackingOwners.get(family) ?? null;
}

/** The source can return a blocking unknown, which is not an actionable offer. */
export function previewPackingFamily(preview = new NativePreviewPacking()): NativeFamily {
  let refusal: R | null = null;
  const sourceProposal = (value: NativeProposal) => value as unknown as PreviewPackingProposal;
  const offer: NativeFamily['propose'] = async (observation, rows, inputs, remaining, execution) => {
    refusal = null;
    const value = await preview.propose(observation, rows, inputs, remaining, execution);
    if (value?.status === 'unknown' && value.block_unrelated_probe === true) {
      refusal = { ...structuredClone(value), observation_ref: observation.observation_ref,
        level_epoch: observation.level_epoch, frame_hash: observation.frame_hash, release_authority: false };
      return null;
    }
    return value as unknown as NativeProposal | null;
  };
  const family: NativeFamily = {
    id: preview.id,
    propose: offer,
    proposeInSubquestion: (group, entry, ...args) => group === 'goal_access' && entry === 'preview_packing' ? offer(...args) : null,
    currentProposalRefusal: observation => refusal?.observation_ref === observation.observation_ref
      && refusal.level_epoch === observation.level_epoch && refusal.frame_hash === observation.frame_hash
      ? structuredClone(refusal) : null,
    bind: (value, domain) => preview.bind(sourceProposal(value), domain),
    before: (value, index, publicPacket, observation) => preview.before(sourceProposal(value), index, publicPacket, observation),
    after: (value, index, before, after, firstRows, secondRows) => preview.after(sourceProposal(value), index, before, after, firstRows, secondRows),
    record: async (before, after, command, firstRows, secondRows, value, index, frames) => {
      const result = await preview.record(before, after, command, firstRows, secondRows, sourceProposal(value), index, frames);
      return { events: result == null ? [] : [result] };
    },
    state: () => preview.state(), restore: state => preview.restore(state),
    nativeState: () => preview.nativeState(), restoreNative: state => preview.restoreNative(state),
  };
  previewPackingOwners.set(family, preview);
  return family;
}

const selectedRigidOwners = new WeakMap<NativeFamily, NativeSelectedRigid>();

/** Diagnostic access to the same owner that selects, acquires and restores. */
export function rawNativeSelectedRigid(family: NativeFamily): NativeSelectedRigid | null {
  return selectedRigidOwners.get(family) ?? null;
}

/** Source refusals retain their exact stop reason without action authority. */
export function selectedRigidFamily(rigid = new NativeSelectedRigid()): NativeFamily {
  let refusal: R | null = null;
  const sourceProposal = (value: NativeProposal) => value as unknown as SelectedRigidProposal;
  const offer: NativeFamily['propose'] = async (observation, rows, inputs, remaining, execution) => {
    refusal = null;
    rigid.setCurrentBudget(execution, execution?.remainingLevelActions ?? remaining);
    const value = await rigid.propose(observation, rows, inputs, remaining, execution);
    if (value?.status === 'unknown' && value.block_unrelated_probe === true) {
      refusal = { ...structuredClone(value), source_stop_reason: value.reason,
        observation_ref: observation.observation_ref, level_epoch: observation.level_epoch,
        frame_hash: observation.frame_hash, release_authority: false };
      return null;
    }
    return value as unknown as NativeProposal | null;
  };
  const family: NativeFamily = {
    id: rigid.id,
    propose: offer,
    proposeInSubquestion: (group, entry, ...args) => group === 'goal_access' && entry === 'selected_rigid' ? offer(...args) : null,
    currentProposalRefusal: observation => refusal?.observation_ref === observation.observation_ref
      && refusal.level_epoch === observation.level_epoch && refusal.frame_hash === observation.frame_hash
      ? structuredClone(refusal) : null,
    bind: (value, domain) => rigid.bind(sourceProposal(value), domain),
    before: (value, index, publicPacket, observation, execution) => {
      // Use the common caller's current clock conversion and tighter deadline.
      // A paused prefix retains its source evidence, not an old wall-clock limit.
      if (execution !== undefined) rigid.setCurrentBudget(execution, execution.remainingLevelActions ?? null);
      return rigid.before(sourceProposal(value), index, publicPacket, observation);
    },
    after: (value, index, before, after, firstRows, secondRows) => rigid.after(sourceProposal(value), index, before, after, firstRows, secondRows),
    record: async (before, after, command, firstRows, secondRows, value, index, frames) => {
      const result = await rigid.record(before, after, command, firstRows, secondRows, sourceProposal(value), index, frames);
      return { events: result == null ? [] : [result] };
    },
    state: () => rigid.state(), restore: state => rigid.restore(state),
    nativeState: () => rigid.nativeState(), restoreNative: state => rigid.restoreNative(state),
  };
  selectedRigidOwners.set(family, rigid);
  return family;
}

/** FacetExamples observes only its selected experiment. A null proposal lets
 * the remaining source program-construction providers continue. */
export function facetExampleFamily(facets = new NativeFacetExamples()): NativeFamily {
  const sourceProposal = (value: NativeProposal) => value as FacetExampleProposal;
  const offer: NativeFamily['propose'] = async (observation, rows, inputs, remaining) => {
    const value = await facets.propose(observation, rows, inputs, remaining);
    if (value) value.program_subquestion = 'facet_example';
    return value;
  };
  return {
    id: 'facet_examples',
    attachPrograms: registry => facets.attachPrograms(registry),
    propose: offer,
    proposeInSubquestion: (group, entry, ...args) => group === 'surface' && entry === 'facet_example' ? offer(...args) : null,
    bind: (value, domain) => facets.bind(sourceProposal(value), domain),
    before: (value, index, publicPacket, observation) => facets.before(sourceProposal(value), index, publicPacket, observation),
    after: (value, index, before, after, firstRows, secondRows) => facets.after(sourceProposal(value), index, before, after, firstRows, secondRows),
    record: async (before, after, command, firstRows, secondRows, value, index) => ({
      events: [await facets.record(before, after, command, firstRows, secondRows, sourceProposal(value), index)],
    }),
    state: () => facets.state(), restore: state => facets.restore(state),
  };
}
export interface NativeV6Declarations {
  common: { provided_objective: { definition: string }; input_domain: { max_point_occurrences: number }; ordered_support_transfer: OrderedSupportPolicy };
  strategy: { declarations: { configuration: R & {
    families: readonly string[]; regular_field_correspondence: SymmetryPolicy; information_goal?: { visual_sequences_first?: boolean; feedback_sequences_first?: boolean };
    program_construction: { ordered_subquestions: readonly string[] };
    factored_material_return: { ordered_subquestions: readonly string[] };
    window_constraints: { ordered_subquestions: readonly string[] };
  } }[] };
}
export async function loadNativeV6Declarations(): Promise<NativeV6Declarations> {
  const commonUrl = new URL('../../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/laya_proto/common_frontier_policy.drm.json', import.meta.url);
  const strategyUrl = new URL('../../reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/morphology_policy/strategy.drm', import.meta.url);
  const load = async (url: URL) => { const response = await fetch(url); if (!response.ok) throw new Error(`Native V6 declarations could not be loaded (${response.status})`); return response.json(); };
  const [common, strategy] = await Promise.all([load(commonUrl), load(strategyUrl)]); return { common, strategy };
}
/** Identifies native declarations/version, not a Python runtime or source binary. */
export async function createNativeV6Runtime(declarations?: NativeV6Declarations,
  options: { experimentalTransport?: boolean | 'relay' | 'portfolio'; transportNetwork?: NetworkObserver; transportOptions?: Pick<NativeTransportOptions, 'settings' | 'observe' | 'worker'>; gsaMode?: LoopMode; gsaPriority?:'first'|'reference'; gsaTransfer?: {steer:boolean;fold:number;useAnalogy?:boolean}; now?: () => number; recovery?: import('../sic/active-recovery.ts').RecoveryPack; coherenceEvidence?: import('../sic/expected-coherence.ts').EvidenceMask; reviseLinkedSource?: boolean } = {}): Promise<NativeV6Runtime> {
  const recovery = compileRecoveryPack(options.recovery);
  const loaded = declarations ?? await loadNativeV6Declarations();
  const symmetry = loaded.strategy.declarations[0]?.configuration.regular_field_correspondence;
  if (!symmetry || !loaded.common.ordered_support_transfer || !loaded.common.input_domain) throw new Error('Incomplete native V6 declarations');
  if (recovery.solver === 'sic' || recovery.solver === 'sic-fallback') {
    const configuration = loaded.strategy.declarations[0]!.configuration;
    const policy = configuration.observed_composition_services.rooted_line_question;
    const sequence = (configuration.window_constraints as R).labeled_sequence_composition.labeled_sequence_question;
    const now = options.now ?? (() => performance.now());
    const withdrawPrimaryFamily = recovery.solver === 'sic-fallback';
    const preferCoverage = recovery.informationPreference?.mode === 'active'
      && ['prefer_a_verified_coverage_experiment', 'compose_a_sustained_crossing', 'bind_earlier_motions_to_registered_subjects'].includes(recovery.informationPreference.strategy);
    const groups = planningGroupsWithExperiments(standalonePlanningGroups, preferCoverage, withdrawPrimaryFamily);
    const support = loaded.common.ordered_support_transfer;
    const routeIntervention = createSicObservedRouteIntervention();
    const transportContacts = createTransportContactFamilies();
    const gsaMode = options.gsaMode ?? (withdrawPrimaryFamily ? 'off' : 'active');
    const gsaPriority = options.gsaPriority ?? 'first';
    const gsaProgress: { review?:import('../sic/gsa-projection.ts').ProjectionReview } | undefined =
      gsaMode === 'active' && gsaPriority === 'first' ? {} : undefined;
    const manifest = { implementation: NATIVE_V6_IMPLEMENTATION, solver: 'sic', gsaMode, gsaPriority, gsaTransfer:options.gsaTransfer, revision: withdrawPrimaryFamily ? 250 : 290, coherenceEvidence: options.coherenceEvidence ?? 'all', reviseLinkedSource: options.reviseLinkedSource ?? true,
      groups, symmetry, policy, sequence, support, recovery, compositionPrior, preparationReturns, sourceFieldRelations };
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(manifest)));
    const sourceDigest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
    return new NativeV6Runtime({ sourceDigest, groups, families: [
      options.experimentalTransport === 'relay' ? createRelayTeamPortfolio() : nativeTransport({
        ...options.transportOptions,
        experimental: options.experimentalTransport === true,
        network: options.transportNetwork,
      }), createMeasureAndMatch(options.coherenceEvidence, options.reviseLinkedSource), createFrameContactTrial(), createCompositionTrials(), createPreparedEffects(recovery.informationPreference, recovery, routeIntervention.reviewCompletion), createCursorRoleMemory(), createObservedActorComposition(undefined,true,undefined,gsaProgress ? review => {gsaProgress.review = review;} : undefined),
      createSicFieldRepair(symmetry), createSicVerifyContactOrder(policy, recovery), createSicVerifyContactOrder(policy, recovery, learnContactOrderId), createSicSupportTransfer(support), createSicLearnSupportMoves(), createSicLearnSupportMoves(learnObservedSupportsId),
      createSicVerifyParallelSymbolPrefixes(), createSicPeriodicProfileAlignment(),
      createSicLearnGridAccess(), createSicMoveMaskedPieces(learnSelectedAccessId), createSicTranslateCoupledPieces(learnContactAccessId),
      createConditionalExperiment(), createSicSubsetExperiment(), createSicLearnScopeEffects(), createSicLearnScopeEffects(learnVisibleGroupEffectsId), createSicFramedContact(), createSicFramedContact(learnPatternAccessId), createSicReceptionAccess(learnReceptionAccessId), transportContacts.learned, createSicVerifyCombinedMarks(), transportContacts.direct, createSicVerifyBandTransfer(), createSicVerifyBandTransfer(learnBandTransferId),
      createSicVerifySharedArrival(), createSicOutlineService(outlineServiceId, routeIntervention.learn),
      createSicOutlineService(learnOutlineServiceId, routeIntervention.learn), routeIntervention, createSicObservedSurvival(), createSicObservedSurvival(learnCorridorAdvanceId), createSicMetricComposition(), createSicMetricComposition(learnMetricCompositionId), createSicVisibleReduction(), createSicVisibleReduction(learnVisibleReductionId), createSicPairedReorientation(), createSicPairedReorientation(learnPairedReorientationId), createSicObservedRailTransfers(),
      createSicSettleMatchingEdges(), createSicColumnAlignment(),
      createSicLabeledSequence(sequence, now), createSicLabeledSequence(sequence, now, learnLabeledSequenceId),
      createSicMarkedCollection(), createSicVisibleConfigurationCoverage(), createSicMarkedCompartmentFlow(), createSicObservedRelayRoute(), createSicObservedPrefixQuotas(),
      createSicObservedCarrierReduction(), createSicObservedLinePlacement(), createSicObservedPolePair(), createSicObservedSharedRelations(),
      createSicObservedPatternLayout(), createSicObservedActuatorArrangement(),
      createSicSlotTransfer(), createSicRemoteSupportRoute(), createSicRemoteSupportRoute(learnRemoteAccessId), createSicVerifyOccurrenceChoice(),
      createSicVerifySlotPermutation(), createSicVerifySlotPermutation(learnSlotPermutationId, true), createSicSurfaceCopy(), createSicSurfaceCopy(learnSurfaceCopyId), createSicVerifyProgramConfiguration(), createSicVerifyProgramConfiguration(learnProgramConfigurationId), createSicProgramOrigin(), createSicProgramOrigin(learnProgramOriginId), createSicVerifyProfileTransfer(),
      createSicOrderedReplenishment(), createSicOrderedReplenishment(learnOrderedReplenishmentId, true), createSicVerifyPreviewPlacement(), createSicVerifyPreviewPlacement(learnPreviewPlacementId), createSicSymbolContribution(), createSicVerifyMarkedLattice(), createSicVerifyMarkedLattice(learnMarkedLatticeId),
      createSicQueuedPlacement(), createSicQueuedPlacement(learnQueuedPlacementId), createSicLegendRecolor(), createSicLegendRecolor(matchExampleId), createSicVerifyPatternChoice(), createSicFacetGrowth(), createSicFacetGrowth(learnFacetGrowthId, true), createSicChartRoute(), createSicChartRoute(learnChartRouteId), createSicVerifyReferencePlacement(), createSicVerifyReferencePlacement(learnReferencePlacementId, true), createSicCarryToFrame(), createSicCarryToFrame(learnCarryToFrameId), createSicPortPairing(), createSicPortPairing(learnPortPairingId), createSicFollowStableReference(), createSicVerifySequenceEdits(), createSicDisplayCoupling(), createSicContrastControls(), createSicFieldIsolation(), createSicFieldIsolation(learnFieldIsolationId), createSicDirectionalReception(), createSicDirectionalReception(learnDirectionalReceptionId, true), createSicWindowCoverage(), createSicWindowCoverage(learnWindowCoverageId), createSicVerifyPanelConfiguration(), createSicVerifyCrossingRows(), createSicVerifyCrossingRows(learnCrossingRowsId, true), createSicVerifyTraceCoverage(), createSicRadialConnection(), createSicRadialConnection(learnRadialConnectionId), createSicVerifyCaptureRoute(), createSicVerifyCaptureRoute(learnCaptureRouteId), createSicVerifyBranchAlignment(), createSicVerifyBranchAlignment(learnBranchAlignmentId), createSicVerifyOrderedFeedback(), createSicCatalogueComparison(), createSicCatalogueComparison(revealedExampleId), createSicReceptionAccess(), createSicVerifyMarkerPlacement(), createSicFramedReception(), createSicFramedReception(learnFramedReceptionId), createSicWindowRelation(), createSicWindowRelation(learnWindowRelationId), createSicAnimationContact(), createSicAnimationContact(learnAnimationContactId, true), createSicReflectedPlacement(), createSicReflectedPlacement(coordinateObservedMotionId), createSicMaterialAssembly(), createSicMaterialAssembly(learnMaterialAssemblyId), createSicTranslateCoupledPieces(), createSicVerifyCoupledRoute(), createSicVerifyConnectedRoute(), createSicVerifyConnectedRoute(learnConnectedRouteId), createSicVerifyInventoryTransfer(), createSicVerifyInventoryTransfer(learnInventoryTransferId), createSicVerifyRemoteReplay(), createSicVerifyRemoteReplay(learnRemoteReplayId), createSicVerifyOrientedDelivery(), createSicVerifyOrientedDelivery(learnOrientedDeliveryId), createSicIndicatedJump(), createSicIndicatedJump(learnIndicatedJumpId), createSicHighlightedRoute(), createSicHighlightedRoute(learnHighlightedRouteId), createSicPairedPassage(), createSicPairedPassage(learnPairedPassageId, true), createSicVerifyFrameContact(), createSicVerifyFrameContact(learnFrameAccessId, true), createSicSwitchedSurface(), createSicSwitchedSurface(learnSwitchedSurfaceId, true), createSicVerifyGaugeEffect(), createSicVerifyGaugeEffect(learnGaugeEffectId), createSicCoupledGaugeRoute(), createSicVerifyReactiveMotion(), createSicVerifyReactiveMotion(learnReactiveMotionId), createSicVerifyChannelAccess(), createSicVerifyCompartmentGrowth(), createSicVerifyPointAccess(), createSicMergeForDemand(), createSicVerifyLinkedMotion(), createSicLinkedGroupRoute(), createSicVerifyRemovableSupport(), createSicVerifyRemovableSupport(learnRemovableSupportId), createSicProtectGravityRoute(), createSicGatedCascade(), createSicGatedCascade(learnCascadeId), createSicLayeredFit(), createSicLayeredFit(learnLayeredFitId), createSicLitRoute(), createSicLitRoute(learnLitRouteId), createSicPivotCargo(), createSicPivotCargo(learnPivotCargoId, true), createSicMoveMaskedPieces(), createSicNestedPassage(), createSicNestedPassage(learnNestedPassageId), createSicLinkOpenings(), createSicLinkOpenings(learnLinkOpeningsId), createSicReproduceCue(), createSicReproduceCue(learnAnimatedCueId, true), createSicNavigateRevealedGrid(), createSicArrangeTurnPosts(), createSicArrangeTurnPosts(learnTurnPostsId), createSicCavityAccess(), createSicLearnCorrespondence(), createSicLearnCorrespondence(learnRepeatedCellsId), createSicCompareAvailableControls(), createSicPublicInputExploration(true), createSicRecheckDirectionalControls(), createSicTrialRepeatedLinearControls(), createSicContrastControls(contrastProbeId),
    ],
      authorityPolicy: loaded.common, familyAgenda: 'active', withdrawPrimaryFamily, relationMode: recovery.relationMode, gsaMode, gsaProgress, gsaTransfer:options.gsaTransfer,
      informationPreference: recovery.informationPreference,
      adaptiveReasoning: true, maxPointOccurrences: loaded.common.input_domain.max_point_occurrences,
      ...(options.now ? { now: options.now } : {}) });
  }
  // Each selected proposal is returned only to the family that created it.
  const configuration = loaded.strategy.declarations[0]!.configuration;
  const ordered = subquestionFamily(new OrderedSupportTransfer(loaded.common.ordered_support_transfer) as unknown as NativeFamily,
    'material_access_subquestion', 'ordered_support_transfer');
  const visualFirst = configuration.information_goal?.visual_sequences_first === true;
  const feedbackFirst = configuration.information_goal?.feedback_sequences_first === true;
  const feedback = feedbackSequenceFamily();
  const arrangements = relativeArrangementFamily();
  const facets = facetExampleFamily();
  const previewOwner = new NativePreviewPacking(), preview = previewPackingFamily(previewOwner);
  const selectedRigidOwner = new NativeSelectedRigid(configuration.selected_rigid_question), selectedRigid = selectedRigidFamily(selectedRigidOwner);
  const windows = subquestionFamily(fieldFamily(new WindowConstraints()), 'field_subquestion', 'multiscale_constraints');
  const symmetricSource = fieldFamily(new SymmetricField(symmetry));
  // Original strategy.py excludes a uniquely observed motif-control interface
  // only from this final field-repair fallback. Earlier field entries and later
  // strategy groups retain their original positions and independent guards.
  const symmetric: NativeFamily = { ...symmetricSource,
    propose: async (observation, rows, inputs, remaining, execution) => {
      if (symmetry.exclude_observed_control_interface) {
        const field = motifLattice(observation, rows, inputs);
        if (field) {
          const top = Math.min(...field.cards.map(card => card.box[1]), ...field.points.map(point => point[1]));
          if (motifBody(rows, top)) return null;
        }
      }
      return symmetricSource.propose(observation, rows, inputs, remaining, execution);
    },
  };
  const orbit = originalEventFamily(new OrbitConstraints()), containment = originalEventFamily(new Containment());
  const surface = subquestionFamily(originalEventFamily(new SurfaceProgram()), 'program_subquestion', 'surface_rewrite');
  const code = subquestionFamily(originalEventFamily(new CodeProgram()), 'program_subquestion', 'learned_code_program');
  const band = subquestionFamily(originalEventFamily(new BandTransfer()), 'material_access_subquestion', 'conserved_band_transfer');
  const framed = await FramedTransfer.create({ currentPointWitnessBinding: true, currentPublicPacketReceptions: true,
    currentUniformReceptionQuestions: true, currentSettledSupportReceptions: true,
    currentDirectedReceptionComposition: true });
  const outlineOwner = await OutlineService.create({ retainDomainRefusal: true, currentPublicAnnouncementContext: true, currentRecoveryQuestions: true });
  const outline = subquestionFamily(outlineOwner, 'material_access_subquestion', 'observed_outline_service');
  const reactive = await ReactiveContact.create(configuration.reactive_contact_continuation);
  const reaction = await OrderedReaction.create();
  const inventory = await ObservedInventory.create();
  const chart = await ChartNavigation.create();
  const recolor = await TopologicalRecolor.create();
  const axial = await AxialQuestion.create();
  const window = await WindowQuestion.create();
  const recruitment = await OrderedRecruitment.create();
  const workshop = await RankedWorkshop.create();
  const symbols = await SymbolTransactions.create();
  const morphology = await NativeMorphologyFamily.create();
  const reductionOwner = new ReductionTransport({ boundedSearch: { maximumStates: 8192, maximumFrontier: 16384 } });
  const reduction = subquestionFamily({ ...originalEventFamily(reductionOwner),
    propose: async (observation, rows, inputs, remaining, execution) => await reductionOwner.propose(observation, rows, inputs, remaining, execution) as NativeProposal | null,
    currentProposalRefusal: observation => reductionOwner.currentProposalRefusal(observation),
    retainedSuccessWitness: observation => retainedReductionSuccess(reductionOwner.state(), observation),
    acquiredContinuationWitness: (proposal, observation) => reductionAcquiredContinuationWitness(reductionOwner.state(), proposal, observation),
  }, 'material_access_subquestion', 'supported_ternary_reduction');
  const motifOwner = new MotifAccess({ boundedSearch: MOTIF_ACCESS_NATIVE_SEARCH_BOUNDS });
  const motifs = subquestionFamily({ ...originalEventFamily(motifOwner),
    propose: async (observation, rows, inputs, remaining, execution) => await motifOwner.propose(observation, rows, inputs, remaining, execution) as NativeProposal | null,
    currentProposalRefusal: observation => motifOwner.currentProposalRefusal(observation),
  }, 'material_access_subquestion', 'motif_conditioned_access');
  const branches = subquestionFamily(branchRoutingFamily(), 'material_access_subquestion', 'parallel_branch_routing');
  const visualContinuation = configuration.scored_local_rewrite.minimum_completed_rows_for_visual_continuation as number | undefined;
  const visual = visualFirst || visualContinuation ? visualSequenceFamily(new VisualSequences(), visualContinuation) : null;
  const interfaces = createNativeInterfaceFamilies();
  const recall = createNativeSharedSeriesFamily((configuration.window_constraints as R).occurrence_recall,
    configuration.coupled_support_composition, configuration.alternating_graph_composition,
    (configuration.window_constraints as R).cell_patch_composition,
    { currentProgramAccess: true, programControlDiscovery: true, programRelationLearning: true, extendedRootedMarkSupport: true,
      composedLabeledPredicates: true, distinguishTraceCellSupport: true },
    (configuration.window_constraints as R).radial_port_composition, (configuration.window_constraints as R).rooted_quota_composition,
    (configuration.window_constraints as R).product_panel_composition, (configuration.window_constraints as R).labeled_sequence_composition,
    (configuration.window_constraints as R).trace_field_composition, (configuration.window_constraints as R).linked_packet_composition,
    (configuration.window_constraints as R).queued_field_composition, (configuration.window_constraints as R).occluded_catalogue_composition,
    (configuration.window_constraints as R).typed_material_flow, (configuration.window_constraints as R).field_service_composition,
    { ...configuration.observed_composition_services, sic_recovery: recovery }, (configuration.window_constraints as R).framed_window_composition,
    configuration.window_constraints as R, configuration.window_constraints as R);
  const policy = loaded.common as R;
  const fields = new AddressedMaterial(policy.addressed_field, { boundedSearch: ADDRESSED_NATIVE_SEARCH_BOUNDS });
  const binding = new ObservedBinding({ boundedSearch: OBSERVED_BINDING_NATIVE_SEARCH_BOUNDS });
  const preparations = new LinkedTemporalPreparation(policy.linked_contact,
    { boundedSearch: LINKED_TEMPORAL_NATIVE_SEARCH_BOUNDS });
  const linkedTemporal = subquestionFamily(preparations, 'program_subquestion', 'linked_temporal_preparation');
  const supportChildren: Record<string, NativeFamily<any>> = {
    ordered_support_transfer: ordered,
    joint_transport: new JointTransport(policy.joint_transport_question),
    invited_reduction: groupedSubquestionFamily(new InvitedReduction(policy.invited_reduction), 'factored_material_return', 'material_access_subquestion', 'invited_reduction'),
    contextual_compartments: subquestionFamily(new ContextualCompartments(policy.contextual_compartments), 'material_access_subquestion', 'contextual_compartments'),
    configured_arrivals: subquestionFamily(new ConfiguredArrivals(policy.configured_arrivals), 'program_subquestion', 'configured_arrivals'),
    fixed_origin: subquestionFamily(new FixedOrigin(policy), 'program_subquestion', 'fixed_origin'),
    subset_diagnosis: new SubsetDiagnosis(policy.subset_diagnosis),
    periodic_sums: subquestionFamily(new PeriodicSums(policy.periodic_sums), 'field_subquestion', 'periodic_sums'),
    reflected_cover: subquestionFamily(new ReflectedCover(policy.reflected_cover), 'field_subquestion', 'reflected_cover'),
    oriented_coupling: subquestionFamily(new OrientedCoupling(policy.oriented_coupling), 'material_access_subquestion', 'oriented_coupling'),
    metric_composition: subquestionFamily(new MetricComposition(policy.metric_composition), 'material_access_subquestion', 'metric_composition'),
    sliding_cavity: subquestionFamily(new SlidingCavity(policy), 'material_access_subquestion', 'sliding_cavity'),
    animated_contact: new AnimatedContact(policy.animated_contact_question),
  };
  const supports = new SupportNavigation(supportChildren, policy);
  const families: NativeFamily[] = [windows, symmetric, orbit, containment, surface, code, band, framed, outline, inventory, reactive, reaction, chart, recolor, axial, window, recruitment, workshop, symbols, fields, binding, morphology, reduction, motifs, branches, recall, supports, feedback, arrangements, facets, preview, selectedRigid, linkedTemporal, ...Object.values(supportChildren), ...(visual ? [visual] : []), ...Object.values(interfaces)];
  const registeredSubquestions = (order: readonly string[], registered: Record<string, NativeFamily>): string[] =>
    order.flatMap(question => registered[question] ? [registered[question].id] : []);
  // The cell, occurrence and program source entries share one acquired journal, but
  // each is consulted only at its own position in the original DRM order.
  const windowProviders: Record<string, NativeFamily> = {
    relative_arrangement: arrangements, multiscale_constraints: windows, occluded_catalogue_composition: recall, queued_field_composition: recall, product_panel_composition: recall, labeled_sequence_composition: recall,
    linked_packet_composition: recall, trace_field_composition: recall,
    cell_patch_composition: recall, observed_occurrence_recall: recall,
    observed_program_composition: recall, typed_material_flow: recall, radial_port_composition: recall, observed_framed_analogy: framed,
    field_service_composition: recall, rooted_quota_composition: recall, framed_window_composition: recall, coupled_prefix_reference: recall, recurrent_series: recall, ...supportChildren,
  };
  const windowEntries = (configuration.window_constraints.ordered_subquestions as string[])
    .filter(question => windowProviders[question]);
  const surfaceProviders: Record<string, NativeFamily> = {
    facet_example: facets, surface_rewrite: surface, learned_code_program: code,
    linked_temporal_preparation: linkedTemporal, ...interfaces, ...supportChildren,
  };
  const surfaceEntries = configuration.program_construction.ordered_subquestions.filter(question => surfaceProviders[question]);
  const groupMembers: Record<string, readonly string[]> = {
    goal_access: (configuration.goal_access_subquestions as string[]).flatMap(question => {
      if (['observed_composition_services', 'coupled_support_composition', 'alternating_graph_composition'].includes(question)) return [recall.id];
      if (question === 'scored_relation_access') return ['goal_access'];
      if (question === 'observed_support_access') return [supports.id];
      if (question === 'observed_feedback_sequence') return [feedback.id];
      if (question === 'preview_packing') return [preview.id];
      if (question === 'selected_rigid') return [selectedRigid.id];
      return supportChildren[question] ? [supportChildren[question]!.id] : [];
    }),
    window_constraints: [...windowEntries.map(question => windowProviders[question]!.id), symmetric.id],
    orbit_constraints: [orbit.id], containment: [containment.id],
    surface: registeredSubquestions(configuration.program_construction.ordered_subquestions, surfaceProviders),
    pre_score_contact: ['pre_score_contact'],
    scored_local_rewrite: ['scored_local_rewrite', ...(visual && visualContinuation ? [visual.id] : [])],
    factored_material_return: configuration.factored_material_return.ordered_subquestions.flatMap(question => {
      const registered: Record<string, string> = { factored_material_return: 'factored_material_return', conditional_transit: 'conditional_transit',
        conserved_band_transfer: band.id, supported_ternary_reduction: reduction.id, motif_conditioned_access: motifs.id, parallel_branch_routing: branches.id, ordered_support_transfer: ordered.id,
        observed_framed_transfer: framed.id, observed_outline_service: outline.id, observed_inventory_composition: inventory.id,
        reactive_contact_continuation: reactive.id, reactive_contact: reactive.id, ordered_reaction: reaction.id, chart_navigation: chart.id, topological_recolor: recolor.id,
        axial_question: axial.id, window_question: window.id, ordered_recruitment: recruitment.id, observed_ranked_workshop: workshop.id, observed_symbol_transaction: symbols.id, observed_addressed_material: fields.id, observed_object_binding: binding.id };
      return registered[question] ? [registered[question]!] : supportChildren[question] ? [supportChildren[question]!.id] : [];
    }),
    returned_branch_contrast: ['returned_branch_contrast'],
    morphology: [morphology.id],
    attention_parent_return: ['attention_parent_return'],
    information_goal: [...(visual && visualFirst ? [visual.id] : []), ...(feedbackFirst ? [feedback.id] : []), 'information_goal'],
    acquire_control_for_target: ['acquire_control_for_target'],
    view: ['view', recall.id], view_continuity: ['view_continuity'], observed_frontier: ['observed_frontier'],
  };
  const goalEntryPoints = (configuration.goal_access_subquestions as string[]).flatMap<string | null>(question => {
    if (['observed_composition_services', 'coupled_support_composition', 'alternating_graph_composition'].includes(question)) return [question];
    if (question === 'observed_feedback_sequence' || question === 'preview_packing' || question === 'selected_rigid') return [question];
    return ['scored_relation_access', 'observed_support_access'].includes(question) || supportChildren[question] ? [null] : [];
  });
  const materialEntryPoints = configuration.factored_material_return.ordered_subquestions.flatMap<string | null>(question => {
    if (['observed_framed_transfer', 'observed_inventory_composition', 'reactive_contact_continuation', 'reactive_contact', 'ordered_reaction', 'chart_navigation', 'topological_recolor', 'axial_question', 'window_question', 'ordered_recruitment', 'observed_ranked_workshop', 'observed_symbol_transaction', 'observed_addressed_material', 'observed_object_binding'].includes(question)) return [question];
    return ['factored_material_return', 'conditional_transit', 'motif_conditioned_access', 'parallel_branch_routing', 'conserved_band_transfer', 'supported_ternary_reduction', 'ordered_support_transfer', 'observed_outline_service'].includes(question)
      || supportChildren[question] ? [null] : [];
  });
  const groups: NativeSelectionGroup[] = loaded.strategy.declarations[0]!.configuration.families.map(id => ({
    id, families: groupMembers[id] ?? [], ...(id === 'goal_access' ? { entryPoints: goalEntryPoints }
      : id === 'window_constraints' ? { entryPoints: [...windowEntries.map(question => [recall, framed, arrangements].includes(windowProviders[question]!) ? question : null), null] }
      : id === 'surface' ? { entryPoints: surfaceEntries.map(question => question === 'facet_example' ? question : null) }
      : id === 'factored_material_return' ? { entryPoints: materialEntryPoints } : {}),
  }));
  // Some original policy declarations contain non-integer thresholds. This
  // implementation manifest uses explicit JSON.stringify encoding, as does the
  // existing V7 implementation manifest; it is not a V7 portable-JSON datum.
  const manifest = { sourceEncoding: 'json-stringify-v1', implementation: NATIVE_V6_IMPLEMENTATION, referenceCommit: NATIVE_V6_REFERENCE_COMMIT,
    declarations: loaded, families: [...families.map(f => f.id), ...CALLER_PROVIDERS], groups, authority: 'native_original_why_act', caller: 'native_common_coordinator',
    selectionProgram: nativeProgramDescriptions().find(program => program.id === 'v6.composition_strategy.choose')?.transitiveSourceHash ?? null,
    nativeCallerExtensions: NATIVE_CALLER_EXTENSIONS, sicRecovery: recovery, sicView: { access: 'active', continuity: 'active' }, sicInformation: 'active',
    fullV6Parity: false };
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(manifest)));
  const sourceDigest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
  return new NativeV6Runtime({ sourceDigest, families, groups, authorityPolicy: loaded.common, callerStrategy: configuration,
    sicFrontier: recovery.frontier ?? defaultFrontierConfiguration, sicView: 'active', sicInformation: 'active',
    familyAgenda: recovery.reasoningMode === 'adaptive' ? 'active' : recovery.familyAgenda === 'native' ? undefined : recovery.familyAgenda,
    adaptiveReasoning: recovery.reasoningMode === 'adaptive',
    openingCuriosity: recovery.openingCuriosity,
    informationPreference: recovery.informationPreference,
    acquisitionFamilies: { supports, recall, framed, outline: outlineOwner, inventory, reaction, reactive, chart, recolor, axial, window, recruitment, workshop, symbols, morphology, feedback, fields, binding, preparations, preview: previewOwner, selectedRigid: selectedRigidOwner },
    maxPointOccurrences: loaded.common.input_domain.max_point_occurrences, ...(options.now ? { now: options.now } : {}) });
}
