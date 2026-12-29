import { sicObservedTransportDeadlock, sicObservedControlRecovery, sicObservedRecoverableSupportRoute } from '../logos-engine/v6-native-types.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { compileStrategyGraph, type StrategyFact } from './strategy-agenda.ts';
import { compileFrontierConfiguration, defaultFrontierConfiguration, type FrontierConfiguration } from './frontier-configuration.ts';
import { sicNeedId } from './need-identity.ts';
import type { FamilyAgendaSetting } from './family-agenda.ts';
import type { OpeningCuriosityMode } from './opening-curiosity.ts';
import { compileInformationPreference, type InformationPreference } from './information-preference.ts';

export const contactRecoveryStrategies = Object.freeze({
  revise_rooted_contact: 'Revise the contact projection',
  reposition_root_before_contact: 'Reposition the root before aligning the pieces',
});
export type ContactStrategy = keyof typeof contactRecoveryStrategies;
export const contactRecoveryOrder = Object.freeze(['revise_rooted_contact', 'reposition_root_before_contact'] as const);

export function isContactStrategy(input: unknown): input is ContactStrategy {
  return typeof input === 'string' && Object.hasOwn(contactRecoveryStrategies, input);
}

/** Validated settings for the contact-recovery capability. */
export interface RecoveryPack {
  readonly version: 1;
  readonly mode: 'active' | 'shadow';
  readonly maxDepth: number;
  readonly maxNodes: number;
  readonly strategyOrder?: readonly ContactStrategy[];
  readonly frontier?: FrontierConfiguration;
  readonly familyAgenda?: FamilyAgendaSetting;
  readonly openingCuriosity?: OpeningCuriosityMode;
  readonly informationPreference?: InformationPreference;
  readonly reasoningMode?: 'adaptive';
  readonly relationMode?: 'observe' | 'active';
  readonly solver?: 'sic' | 'sic-fallback';
}

export const defaultRecoveryPack: RecoveryPack = Object.freeze({
  version: 1, mode: 'active', maxDepth: 88, maxNodes: 1000,
});

export function compileRecoveryPack(input: unknown = defaultRecoveryPack): RecoveryPack {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Expected a recovery configuration.');
  const fields = Object.keys(input);
  if (fields.some(field => !['version', 'mode', 'maxDepth', 'maxNodes', 'strategyOrder', 'frontier', 'familyAgenda', 'openingCuriosity', 'informationPreference', 'reasoningMode', 'solver', 'relationMode'].includes(field))) {
    throw new TypeError('The SIC pack contains an unrecognized field.');
  }
  const pack = input as Record<string, unknown>;
  if (pack.version !== 1) throw new TypeError('Unsupported recovery configuration version.');
  if (pack.mode !== 'active' && pack.mode !== 'shadow') throw new TypeError('Recovery mode must be active or shadow.');
  const bounded = (value: unknown, maximum: number): value is number =>
    typeof value === 'number' && Number.isSafeInteger(value) && value >= 1 && value <= maximum;
  if (!bounded(pack.maxDepth, defaultRecoveryPack.maxDepth) || !bounded(pack.maxNodes, defaultRecoveryPack.maxNodes)) {
    throw new RangeError('Recovery limits must be 1–88 moves and 1–1000 states.');
  }
  if (Object.hasOwn(pack, 'relationMode') && (pack.solver !== 'sic' ||
      (pack.relationMode !== 'active' && pack.relationMode !== 'observe'))) {
    throw new TypeError('Expected a standalone SIC relation engine.');
  }
  if (Object.hasOwn(pack, 'solver')) {
    if ((pack.solver !== 'sic' && pack.solver !== 'sic-fallback') || pack.mode !== 'active'
      || fields.some(field => !['version', 'mode', 'maxDepth', 'maxNodes', 'solver', 'informationPreference', 'relationMode'].includes(field))) {
      throw new TypeError('SIC-only resolution requires an active standalone pack.');
    }
    const preference = Object.hasOwn(pack, 'informationPreference') ? compileInformationPreference(pack.informationPreference) : undefined;
    return Object.freeze({ version: 1, mode: pack.mode, maxDepth: pack.maxDepth, maxNodes: pack.maxNodes, solver: pack.solver,
      ...(pack.solver === 'sic' ? { relationMode: pack.relationMode === 'observe' ? 'observe' as const : 'active' as const } : {}),
      ...(preference ? { informationPreference: preference } : {}) });
  }
  const order = pack.strategyOrder;
  if (Object.hasOwn(pack, 'strategyOrder') && (!Array.isArray(order) || order.length !== contactRecoveryOrder.length
    || !contactRecoveryOrder.every(id => order.includes(id)))) {
    throw new TypeError('Recovery strategy order must contain each registered strategy exactly once.');
  }
  const frontier = Object.hasOwn(pack, 'frontier') ? compileFrontierConfiguration(pack.frontier) : defaultFrontierConfiguration;
  const familyAgenda = pack.familyAgenda;
  const openingCuriosity = pack.openingCuriosity;
  if (Object.hasOwn(pack, 'reasoningMode') && pack.reasoningMode !== 'adaptive') throw new TypeError('Invalid reasoning mode policy.');
  if (pack.reasoningMode === 'adaptive' && familyAgenda !== undefined && familyAgenda !== 'active') {
    throw new TypeError('Adaptive reasoning requires the active SIC agenda.');
  }
  const informationPreference = Object.hasOwn(pack, 'informationPreference') ? compileInformationPreference(pack.informationPreference) : undefined;
  if (Object.hasOwn(pack, 'familyAgenda') && familyAgenda !== 'shadow' && familyAgenda !== 'active' && familyAgenda !== 'native') throw new TypeError('Invalid family agenda mode.');
  if (Object.hasOwn(pack, 'openingCuriosity') && openingCuriosity !== 'shadow' && openingCuriosity !== 'active') throw new TypeError('Invalid opening curiosity mode.');
  return Object.freeze({ version: 1, mode: pack.mode, maxDepth: pack.maxDepth, maxNodes: pack.maxNodes,
    ...(Array.isArray(order) && order[0] !== contactRecoveryOrder[0] ? { strategyOrder: Object.freeze([...order]) } : {}),
    ...(frontier.localRule || frontier.inputOrder !== defaultFrontierConfiguration.inputOrder ? { frontier } : {}),
    ...(familyAgenda === 'shadow' || familyAgenda === 'active' || familyAgenda === 'native' ? { familyAgenda } : {}),
    ...(openingCuriosity === 'shadow' || openingCuriosity === 'active' ? { openingCuriosity } : {}),
    ...(informationPreference ? { informationPreference } : {}),
    ...(pack.reasoningMode === 'adaptive' ? { reasoningMode: pack.reasoningMode } : {}) });
}

export const rootedRecoveryStrategy = Object.freeze({
  needKind: 'restore_rooted_contact_projection',
  need: 'Restore a projection that accounts for the contact chain',
  objective: { id: 'find_ordered_contact_access', label: 'Find an access that puts the pieces in the reference order' },
});

type ContactFact = 'wholeCellContact' | 'availableRootTranslation' | 'alreadyAssigned';
export const contactRecoveryGraph = compileStrategyGraph<ContactStrategy, ContactFact>({
  id: 'rooted-contact-access',
  version: 1,
  order: 'FALLBACK',
  priorities: contactRecoveryOrder,
  strategies: {
    revise_rooted_contact: [
      { fact: 'wholeCellContact', expected: true, label: 'Whole-cell contact witnessed in the current layout' },
    ],
    reposition_root_before_contact: [
      { fact: 'wholeCellContact', expected: true, label: 'Whole-cell contact witnessed in the current layout' },
      { fact: 'alreadyAssigned', expected: false, label: 'No checked recovery step yet' },
      { fact: 'availableRootTranslation', expected: true, label: 'A measured root translation is available' },
    ],
  },
}, ['wholeCellContact', 'availableRootTranslation', 'alreadyAssigned']);

export function contactSituation(choice: { needId: string; evidence: readonly [string, string]; assignmentRef: string | null },
  observationRef: string, observedTranslations: readonly string[]) {
  const facts: Record<ContactFact, StrategyFact> = {
    wholeCellContact: { value: true, evidence: choice.evidence },
    alreadyAssigned: choice.assignmentRef ? { value: true, evidence: [choice.assignmentRef] }
      : { value: false, evidence: [observationRef, ...choice.evidence] },
    availableRootTranslation: observedTranslations.length
      ? { value: true, evidence: [observationRef, ...new Set(observedTranslations)] } : { value: 'unknown' },
  };
  return { id: 'sic-situation:' + symbolicDigest([contactRecoveryGraph.id, choice.needId]), revision: observationRef, facts };
}

export function isRecoveryStop(reason: unknown): reason is typeof sicObservedTransportDeadlock | 'sic_recovery_shadow' | 'rooted_cell_access_unresolved'
  | typeof sicObservedRecoverableSupportRoute | typeof sicObservedControlRecovery {
  return reason === sicObservedTransportDeadlock || reason === 'sic_recovery_shadow' || reason === 'rooted_cell_access_unresolved'
    || reason === sicObservedRecoverableSupportRoute || reason === sicObservedControlRecovery;
}

type ReturnWitness = {
  readonly before: string;
  readonly after: string;
  readonly cell_push_witness?: boolean;
  readonly layout?: string;
};

export interface ContactRecoveryNeed {
  readonly id: string;
  readonly kind: typeof rootedRecoveryStrategy.needKind;
  readonly subject: string;
  readonly scope: string;
  readonly parentObjective: 'G_official_completion';
  readonly satisfactionContract: 'official_progress_under_guarded_access';
  readonly evidence: readonly [string, string];
  readonly status: 'admitted' | 'assigned' | 'satisfied' | 'refuted' | 'expired';
  readonly outcomeRef?: string;
}

function readObservationRef(value: string) {
  const match = /^(.+:epoch:[1-9]\d*):revision:([1-9]\d*):frame:.+$/.exec(value);
  const scope = match?.[1];
  const revision = Number(match?.[2]);
  return scope && Number.isSafeInteger(revision) ? { scope, revision } : null;
}

export function admitContactRecoveryNeed(witness: ReturnWitness, layout: string): ContactRecoveryNeed | null {
  const before = readObservationRef(witness.before), after = readObservationRef(witness.after);
  if (!before || !after || before.scope !== after.scope || before.revision + 1 !== after.revision
    || !layout || witness.layout !== layout || witness.cell_push_witness !== true) return null;
  const parentObjective = 'G_official_completion', satisfactionContract = 'official_progress_under_guarded_access';
  return {
    id: sicNeedId({ kind: rootedRecoveryStrategy.needKind, subjects: [layout, witness.after], scope: after.scope, satisfactionContract, parentObjective }),
    kind: rootedRecoveryStrategy.needKind, subject: layout, scope: after.scope, parentObjective, satisfactionContract,
    evidence: [witness.before, witness.after], status: 'admitted',
  };
}

export function selectRootedRecovery(pack: RecoveryPack, refutations: readonly ReturnWitness[], layout: string, observationRef: string,
  retained?: ContactRecoveryNeed) {
  const [witness] = refutations;
  if (!witness) return { status: 'unneeded' } as const;
  const need = admitContactRecoveryNeed(witness, layout);
  const current = readObservationRef(observationRef), after = readObservationRef(witness.after);
  const applicable = refutations.length === 1 && need && current && after
    && need.scope === current.scope && after.revision <= current.revision;
  if (!applicable) return { status: 'unresolved' } as const;
  if (retained?.id === need.id && retained.status !== 'admitted' && retained.status !== 'assigned') return { status: 'unresolved' } as const;
  return {
    status: pack.mode === 'active' ? 'selected' : 'shadow',
    needId: need.id, need: { ...need, subjects: [layout, witness.after] }, evidence: need.evidence, configuration: pack,
    assignmentRef: retained?.id === need.id && retained.status === 'assigned' ? retained.outcomeRef ?? observationRef : null,
  } as const;
}
