import type {
  NativeCommand, NativeFamily, NativeObservation, NativeProposal, NativeRecord, NativeRows,
} from '../logos-engine/v6-native-types.ts';
import { composePlan, type ComposableEffect } from './effect-composer.ts';
import { sicNeedId } from './need-identity.ts';

export const nativeEffectComposerId = 'sic_native_effect_composer';

export type NativeEffectValue = boolean | number | string;
export type NativeEffectCondition = { readonly fact: string; readonly value: NativeEffectValue };
export type NativeEffectWrite = NativeEffectValue | null | { readonly tickOffset: number };
export type NativeEffectFact = { readonly value: NativeEffectValue; readonly evidence: readonly string[] };

/** This projection is supplied by the public observer, never by the evaluator. */
export interface NativeEffectSituation {
  readonly scope: string;
  readonly tick: number;
  readonly facts: Readonly<Record<string, NativeEffectFact>>;
  readonly evidence: readonly string[];
  readonly goal: { readonly id: string; readonly conditions: readonly NativeEffectCondition[] };
}

/** One acquired effect, one command, and its original native execution owner.
 * Conditional offers may be inapplicable now. P09 must establish their guards.
 * A write is a forecast only: it cannot replace an actual before-action guard. */
export interface NativeEffectOffer {
  readonly id: string;
  readonly scope: string;
  readonly command: NativeCommand;
  readonly proposal: NativeProposal;
  readonly requires: readonly NativeEffectCondition[];
  readonly maintains: readonly NativeEffectCondition[];
  readonly writes: Readonly<Record<string, NativeEffectWrite>>;
  readonly confirmation: readonly NativeEffectCondition[];
  readonly evidence: readonly string[];
  readonly reopen: readonly string[];
  readonly duration?: number;
  /** Inclusive game-clock bounds covering every tick occupied by the action. */
  readonly window?: { readonly start: number; readonly end: number; readonly evidence: readonly string[] };
  /** Predicted intermediate returns, when a final frame would hide a loss. */
  readonly during?: readonly { readonly offset: number; readonly writes: Readonly<Record<string, NativeEffectWrite>> }[];
  /** An unknown effect ends the native prefix and reopens observation. */
  readonly inquiry?: boolean;
}

export interface NativeEffectComposerConfiguration {
  readonly families: readonly NativeFamily[];
  readonly readSituation: (observation: NativeObservation, rows: NativeRows) => NativeEffectSituation | null;
  readonly budget: { readonly states: number; readonly commands?: number; readonly maxTick?: number };
  /** Optional host counter, charged in addition to the persistent local quota. */
  readonly chargeState?: () => boolean;
  /** Native runtime graph activation remains authoritative for every owner. */
  readonly familyEnabled?: (family: string) => boolean;
}

type Projected = { tick: number; facts: Record<string, NativeEffectFact>; question?: string };
type BoundEffect = { owner: string; offer: NativeEffectOffer };
type PlannedEffect = BoundEffect & { consumed: string[]; start: number; end: number };
export interface NativeEffectCompositionProposal extends NativeProposal {
  readonly kind: typeof nativeEffectComposerId;
  readonly effectSteps: readonly PlannedEffect[];
  readonly compositionScope: string;
  readonly compositionGoal: NativeEffectSituation['goal'];
  readonly compositionEvidence: readonly string[];
  readonly explored: number;
}

export interface NativeEffectRevision {
  readonly offer: string;
  readonly owner: string;
  readonly before: string;
  readonly after: string;
  readonly reason: string;
  readonly reopen: readonly string[];
  readonly previousGoal: string;
  readonly nextGoal: string | null;
}

type Memory = {
  examined: number;
  decisions: number;
  executed: number;
  confirmed: number;
  invalidated: string[];
  revisions: NativeEffectRevision[];
  records: { owner: string; offer: string; before: string; after: string; consumed: string[]; confirmed: boolean }[];
  pending: Record<string, { matched: boolean; reason: string }>;
  lastDecision: { reason: string; offers: number; explored: number; plan: string[]; owners: string[]; evidence: string[] } | null;
};

const fresh = (): Memory => ({ examined: 0, decisions: 0, executed: 0, confirmed: 0,
  invalidated: [], revisions: [], records: [], pending: {}, lastDecision: null });
const unique = (refs: readonly string[]) => [...new Set(refs)];
const scalar = (value: unknown): value is NativeEffectValue => typeof value === 'boolean' || typeof value === 'string'
  || typeof value === 'number' && Number.isFinite(value);
const sameCommand = (left: NativeCommand, right: NativeCommand) => left.action_ref === right.action_ref
  && JSON.stringify(Object.entries(left.data).sort()) === JSON.stringify(Object.entries(right.data).sort());
const fingerprint = ({ owner, offer }: BoundEffect) => JSON.stringify([owner, offer.scope, offer.id, [...offer.evidence].sort()]);
const goalKey = (goal: NativeEffectSituation['goal']) => JSON.stringify([goal.id,
  goal.conditions.map(condition => [condition.fact, condition.value]).sort()]);
const transitionKey = (before: NativeObservation, after: NativeObservation) => JSON.stringify([before.observation_ref, after.observation_ref]);
const validWrite = (value: unknown): value is NativeEffectWrite => value === null || scalar(value)
  || typeof value === 'object' && value !== null && Number.isSafeInteger((value as { tickOffset?: number }).tickOffset);

function holds(state: Projected, conditions: readonly NativeEffectCondition[]): boolean {
  return conditions.every(condition => state.facts[condition.fact]?.value === condition.value
    && !!state.facts[condition.fact]?.evidence.length);
}

function publicState(situation: NativeEffectSituation): Projected | null {
  if (!situation.scope || !Number.isSafeInteger(situation.tick) || situation.tick < 0
    || !situation.goal.id || !situation.goal.conditions.length) return null;
  const available = new Set(situation.evidence);
  const facts: Record<string, NativeEffectFact> = {};
  for (const [name, fact] of Object.entries(situation.facts)) {
    if (scalar(fact.value) && fact.evidence.length && fact.evidence.every(ref => available.has(ref))) {
      facts[name] = { value: fact.value, evidence: unique(fact.evidence) };
    }
  }
  return { tick: situation.tick, facts };
}

function consumed(state: Projected, offer: NativeEffectOffer): string[] {
  return unique([...offer.evidence, ...(offer.window?.evidence ?? []),
    ...[...offer.requires, ...offer.maintains].flatMap(condition => state.facts[condition.fact]?.evidence ?? [])]);
}

function write(state: Projected, writes: NativeEffectOffer['writes'], refs: readonly string[], tick: number): Projected {
  const facts = { ...state.facts };
  for (const [name, value] of Object.entries(writes)) {
    if (value === null) delete facts[name];
    else facts[name] = { value: typeof value === 'object' ? state.tick + value.tickOffset : value, evidence: refs };
  }
  return { tick, facts };
}

function valid(bound: BoundEffect, situation: NativeEffectSituation, invalidated: readonly string[]): boolean {
  const { offer } = bound, available = new Set(situation.evidence), duration = offer.duration ?? 1;
  return !!offer.id && offer.scope === situation.scope && offer.proposal.status === 'proposed'
    && offer.proposal.actions.length === 1 && sameCommand(offer.command, offer.proposal.actions[0]!)
    && Number.isSafeInteger(duration) && duration > 0 && offer.evidence.length > 0
    && offer.evidence.every(ref => available.has(ref))
    && (!offer.window || Number.isSafeInteger(offer.window.start) && Number.isSafeInteger(offer.window.end)
      && offer.window.start <= offer.window.end && offer.window.evidence.length > 0
      && offer.window.evidence.every(ref => available.has(ref)))
    // A time-only effect still predicts a positive, exact game-clock delta.
    // A fact-changing effect must name at least one factual confirmation.
    && (offer.inquiry || offer.confirmation.length > 0 || Object.keys(offer.writes).length === 0)
    && Object.values(offer.writes).every(validWrite)
    && (offer.during ?? []).every(frame => Number.isSafeInteger(frame.offset) && frame.offset > 0 && frame.offset <= duration
      && Object.values(frame.writes).every(validWrite))
    && !invalidated.includes(fingerprint(bound));
}

function project(state: Projected, bound: BoundEffect, maxTick: number): ComposableEffect<Projected, PlannedEffect> | null {
  const { offer } = bound, end = state.tick + (offer.duration ?? 1);
  if (end > maxTick || !holds(state, offer.requires) || !holds(state, offer.maintains)
    || offer.window && (state.tick + 1 < offer.window.start || end > offer.window.end)) return null;
  const evidence = consumed(state, offer);
  const after = write(state, offer.writes, evidence, end);
  const during = (offer.during ?? []).map(frame => write(state, frame.writes, evidence, state.tick + frame.offset));
  if (!holds(after, offer.maintains) || during.some(frame => !holds(frame, offer.maintains))) return null;
  if (!offer.inquiry && !holds(after, offer.confirmation)) return null;
  return { action: { ...bound, start: state.tick, end, consumed: evidence }, after, during, evidence,
    requires: offer.requires.map(condition => ({ relation: condition.fact, holds: current => holds(current, [condition]) })),
    maintains: offer.maintains.map(condition => ({ relation: condition.fact, holds: current => holds(current, [condition]) })),
    ensures: offer.inquiry ? [] : offer.confirmation.map(condition => ({ relation: condition.fact, holds: current => holds(current, [condition]) })) };
}

/** Assemble newly ordered effects without an inventory of complete procedures.
 * Providers retain their own acquired models and all native execution methods. */
export function createNativeEffectComposer(configuration: NativeEffectComposerConfiguration): NativeFamily<NativeEffectCompositionProposal> {
  const owners = new Map(configuration.families.map(family => [family.id, family]));
  if (owners.size !== configuration.families.length || owners.has(nativeEffectComposerId)) {
    throw new TypeError('Effect composition requires distinct original native owners.');
  }
  if (!Number.isSafeInteger(configuration.budget.states) || configuration.budget.states < 1) {
    throw new TypeError('Effect composition requires a finite positive state quota.');
  }
  let memory = fresh();
  const owner = (step: PlannedEffect) => {
    const family = owners.get(step.owner);
    if (!family) throw new TypeError('An effect has lost its original native owner.');
    return family;
  };
  const read = configuration.readSituation;
  return {
    id: nativeEffectComposerId,
    async propose(observation, rows, inputs, remaining, execution) {
      const situation = read(observation, rows), initial = situation && publicState(situation);
      if (!situation || !initial || remaining < 1) return null;
      const all: BoundEffect[] = [];
      for (const family of configuration.families) {
        if (!family.effectOffers || configuration.familyEnabled?.(family.id) === false) continue;
        for (const offer of await family.effectOffers(observation, rows, inputs, remaining, execution)) {
          all.push({ owner: family.id, offer });
        }
      }
      const offered = all.filter(bound => valid(bound, situation, memory.invalidated));
      const commands = Math.min(remaining, configuration.budget.commands ?? remaining);
      const maxTick = configuration.budget.maxTick ?? Number.MAX_SAFE_INTEGER;
      let explored = 0;
      const exhausted = Symbol('P09 state quota');
      // Without a temporal dependency, a later identical fact configuration
      // adds no choice. This is semantic deduplication, not an action shortcut.
      const dated = configuration.budget.maxTick !== undefined || offered.some(({ offer }) => offer.window || offer.during?.length
        || Object.values(offer.writes).some(value => value !== null && typeof value === 'object'));
      const search = (question: boolean) => {
        try {
          return composePlan<Projected, PlannedEffect>({ initial,
          key: state => JSON.stringify([dated ? state.tick : null, state.question ?? null,
            Object.entries(state.facts).map(([key, fact]) => [key, fact.value]).sort()]),
          budget: { commands, states: Math.max(0, configuration.budget.states - memory.examined) },
          goal: { relation: question ? 'reach_observable_question' : situation.goal.id, holds(state) {
            if (memory.examined >= configuration.budget.states || configuration.chargeState && !configuration.chargeState()) throw exhausted;
            memory.examined++; explored++;
            return question ? state.question !== undefined : holds(state, situation.goal.conditions);
          } },
          choices: function* (state) {
            if (state.question) return;
            for (const bound of offered) {
              // Discoveries are reconsidered after their return; their unknown
              // consequences cannot justify a later command in this search.
              if (bound.offer.inquiry && !question) continue;
              const effect = project(state, bound, maxTick);
              if (effect) yield bound.offer.inquiry ? { ...effect,
                after: { ...effect.after, question: `${bound.owner}:${bound.offer.id}` } } : effect;
            }
          },
        });
        } catch (error) { if (error !== exhausted) throw error; }
      };
      const composition = search(false);
      let steps = composition?.effects.map(effect => effect.action) ?? [];
      let reason = steps.length ? 'composed_observed_effects' : 'no_composition_with_current_evidence';
      if (!steps.length && !holds(initial, situation.goal.conditions)) {
        const inquiry = offered.some(bound => bound.offer.inquiry) ? search(true) : undefined;
        if (inquiry?.effects.length) {
          steps = inquiry.effects.map(effect => effect.action);
          reason = 'prepare_observation_before_reopening_composition';
        }
      }
      const evidence = unique(steps.flatMap(step => step.consumed));
      memory.decisions++;
      memory.lastDecision = { reason, offers: offered.length, explored, plan: steps.map(step => step.offer.id),
        owners: steps.map(step => step.owner), evidence };
      if (!steps.length) return null;
      const prefix = steps.slice(0, Math.min(16, remaining)), actions = prefix.map(step => step.offer.command);
      const identity = { kind: 'compose_observed_effects', scope: situation.scope,
        subjects: situation.goal.conditions.map(condition => condition.fact), parentObjective: 'G_official_completion',
        satisfactionContract: situation.goal.id };
      const need = { ...identity, id: sicNeedId(identity), status: 'assigned' as const, evidence };
      const compositionId = `effect-composition:${need.id}`;
      return { status: 'proposed', kind: nativeEffectComposerId, actions,
        effectSteps: prefix, compositionScope: situation.scope, compositionGoal: structuredClone(situation.goal),
        compositionEvidence: evidence, explored,
        binding: { observation_ref: observation.observation_ref, level_epoch: observation.level_epoch },
        steps: prefix.map(step => ({ expected_after: null, ...step.offer.proposal.steps?.[0],
          owner: step.owner, effect: step.offer.id, command: step.offer.command,
          requires: step.offer.requires, maintains: step.offer.maintains, confirmation: step.offer.confirmation,
          scope: step.offer.scope, reopen: step.offer.reopen, evidence: step.consumed,
          start: step.start, end: step.end, ...(step.offer.inquiry ? { seal_after: true } : {}) })),
        question: { reason, hypothesis_refs: evidence },
        compositions: [{ id: compositionId, observed: false, open_question: reason,
          relations: ['contributes_to:G_official_completion'] }],
        sicLocalDecision: { strategy: 'compose_observed_effects', objective: { id: compositionId,
          label: situation.goal.id, parent: 'G_official_completion' }, need },
        bundle_template: { operation_key: 'OP18', composition_ref: compositionId, objective_ref: 'G_official_completion',
          purpose: reason, preconditions: {}, preserve_refs: [], evidence, actions,
          outcome_guard: { path: ['value'], contains: compositionId } },
      };
    },
    async bind(proposal, domain) {
      for (const [index, step] of proposal.effectSteps.entries()) {
        await owner(step).bind?.(step.offer.proposal, domain);
        const source = step.offer.proposal.steps?.[0], target = proposal.steps?.[index];
        if (source && target) for (const key of ['point_binding', 'locus_witness']) {
          if (source[key] !== undefined) target[key] = structuredClone(source[key]);
        }
      }
    },
    async before(proposal, index, packet, observation, execution) {
      const step = proposal.effectSteps[index], situation = read(observation, packet.frame_rows);
      const state = situation && publicState(situation);
      if (!step || !situation || !state || situation.scope !== proposal.compositionScope
        || configuration.familyEnabled?.(step.owner) === false
        || goalKey(situation.goal) !== goalKey(proposal.compositionGoal) || state.tick !== step.start
        || !observation.available_action_refs.includes(step.offer.command.action_ref)
        || !valid(step, situation, memory.invalidated) || !project(state, step, configuration.budget.maxTick ?? Number.MAX_SAFE_INTEGER)) {
        return { admitted: false, reason: 'effect_precondition_or_evidence_no_longer_current' };
      }
      return owner(step).before(step.offer.proposal, 0, packet, observation, execution);
    },
    async after(proposal, index, before, after, firstRows, secondRows, frames) {
      const step = proposal.effectSteps[index]!;
      const original = await owner(step).after(step.offer.proposal, 0, before, after, firstRows, secondRows, frames);
      const situation = read(after, secondRows), state = situation && publicState(situation);
      const maintained = !!state && holds(state, step.offer.maintains) && (frames ?? []).every(rows => {
        const frame = read(after, rows), value = frame && publicState(frame);
        return !!value && holds(value, step.offer.maintains);
      });
      const confirmed = !!state && holds(state, step.offer.confirmation);
      const current = !!situation && situation.scope === proposal.compositionScope;
      const changedGoal = !!situation && goalKey(situation.goal) !== goalKey(proposal.compositionGoal);
      const matched = original.matched !== false && current && maintained && confirmed && state?.tick === step.end;
      const reason = !current ? 'effect_scope_changed' : original.matched === false ? original.reason
        : !maintained ? 'effect_maintenance_contradicted'
          : !confirmed ? 'effect_confirmation_contradicted' : state?.tick !== step.end ? 'effect_duration_contradicted'
            : changedGoal ? 'official_return_reopened_goal' : original.reason;
      memory.pending[transitionKey(before, after)] = { matched, reason };
      return { matched, seal_prefix: original.seal_prefix || !matched || !!step.offer.inquiry || changedGoal, reason };
    },
    async record(before, after, command, firstRows, secondRows, proposal, index, frames, execution) {
      const step = proposal.effectSteps[index]!;
      if (!sameCommand(command, step.offer.command)) throw new TypeError('An effect cannot acquire another command.');
      const duplicate = memory.records.some(record => record.before === before.observation_ref && record.after === after.observation_ref);
      if (duplicate) throw new TypeError('An executed effect must be reconciled exactly once.');
      const verdict = memory.pending[transitionKey(before, after)];
      if (!verdict) throw new TypeError('An effect requires its native after-action verdict before acquisition.');
      const result = await owner(step).record(before, after, command, firstRows, secondRows, step.offer.proposal, 0, frames, execution);
      const situation = read(after, secondRows), state = situation && publicState(situation);
      const confirmed = verdict.matched && !!state && situation?.scope === proposal.compositionScope;
      const changedGoal = !!situation && goalKey(situation.goal) !== goalKey(proposal.compositionGoal);
      memory.executed++;
      if (confirmed) memory.confirmed++;
      if (!confirmed || changedGoal || situation?.scope !== proposal.compositionScope) {
        const revision = { offer: step.offer.id, owner: step.owner, before: before.observation_ref,
          after: after.observation_ref, reason: changedGoal ? 'official_return_reopened_goal' : verdict.reason,
          reopen: unique([...step.offer.reopen, proposal.compositionGoal.id]), previousGoal: proposal.compositionGoal.id,
          nextGoal: situation?.goal.id ?? null };
        memory.revisions.push(revision);
        if (!confirmed) memory.invalidated = unique([...memory.invalidated, fingerprint(step)]);
      }
      const beforeSituation = read(before, firstRows), beforeState = beforeSituation && publicState(beforeSituation);
      const receipt = { owner: step.owner, offer: step.offer.id, before: before.observation_ref,
        after: after.observation_ref, consumed: unique([...step.consumed, ...(beforeState ? consumed(beforeState, step.offer) : [])]), confirmed };
      memory.records.push(receipt);
      delete memory.pending[transitionKey(before, after)];
      return { ...result, events: [...result.events, { kind: 'native_composed_effect_return', ...receipt,
        command, scope: step.offer.scope, reopen: step.offer.reopen, gameTick: situation?.tick ?? null }],
        effectComposition: receipt };
    },
    state: () => structuredClone(memory) as unknown as NativeRecord,
    restore(value) { memory = structuredClone(value) as unknown as Memory; },
  };
}
