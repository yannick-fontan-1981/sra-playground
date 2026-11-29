import { composePlan } from './effect-composer.ts';
import { CausalTemporalBelief, projectCausal, type CausalAlternative, type CausalFrame, type CausalTask, type TemporalCommand } from './causal-temporal-evidence.ts';

export type CausalBudget = { actions: number; ticks: number; states: number };
export type CausalVariant = 'universal' | 'optimistic-v0' | 'universal-before-renewal-fix';
const unique = <T>(list: T[]) => [...new Set(list)];
const stateKey = (alternatives: CausalAlternative[]) => JSON.stringify(alternatives.map(a => [a.id, a.state]));
const entropy = (sizes: number[], total: number) => sizes.reduce((sum, n) => sum - n / total * Math.log2(n / total), 0);

/** A measured P14 service: re-observe after each command; P09 only proposes a route. */
export class CausalTemporalAccess {
  readonly task: CausalTask;
  readonly limits: CausalBudget;
  readonly variant: CausalVariant;
  readonly belief: CausalTemporalBelief;
  commands = 0;
  explored = 0;
  lastCommand: string | null = null;
  lastPrediction: ReturnType<CausalTemporalBelief['proof']>;
  invalidations: { at: number; reason: string; ref: string }[] = [];
  constructor(task: CausalTask, budget: CausalBudget, initial: CausalFrame, variant: CausalVariant = 'universal') {
    this.task = structuredClone(task); this.limits = { ...budget }; this.variant = variant;
    this.belief = new CausalTemporalBelief(task, initial);
  }
  consume(action: string, frames: readonly CausalFrame[]) {
    if (this.lastPrediction) {
      if (this.lastPrediction.action !== action) this.invalidations.push({ at: frames[0]!.time, reason: 'different_command', ref: frames[0]!.ref });
      for (const frame of frames) {
        const predicted = this.lastPrediction.values.find(v => v.time === frame.time);
        const observed = frame.channels[this.task.channels.gate];
        if (predicted && observed !== null && observed !== predicted.value) this.invalidations.push({ at: frame.time, reason: 'contradicting_return', ref: frame.ref });
      }
      this.invalidations.push({ at: frames.at(-1)!.time, reason: 'validity_end', ref: frames.at(-1)!.ref });
    }
    this.belief.consume(action, frames); this.commands++; this.lastCommand = action; this.lastPrediction = undefined;
  }
  remaining() { return { actions: this.limits.actions - this.commands, ticks: this.limits.ticks - this.belief.latest.time, states: this.limits.states - this.explored }; }
  charge() { if (this.explored >= this.limits.states) return false; this.explored++; return true; }
  available() {
    const remaining = this.remaining();
    return this.task.actions.filter(a => a.duration <= remaining.ticks && (a.kind !== 'prepare' || this.belief.latest.prepared < this.task.prepareSteps))
      .sort((a, b) => this.shape(a).localeCompare(this.shape(b)));
  }
  shape(action: TemporalCommand) { return JSON.stringify([action.kind, action.control === undefined ? -1 : this.task.controls.indexOf(action.control), action.value ?? -1, action.duration]); }
  project(alternatives: CausalAlternative[], command: TemporalCommand) { return alternatives.map(a => projectCausal(this.task, a, command)); }
  route(alternatives: CausalAlternative[]) {
    const remaining = this.remaining(), localLimit = Math.min(192, remaining.states), startCount = this.explored;
    if (!alternatives.length || localLimit < 1 || remaining.actions < 1) return null;
    // An autonomous periodic rival cannot be altered by a controller command.
    // If their common windows exclude every start in this bounded search horizon,
    // a conformant route is impossible here; spend the next command measuring.
    const clocks = alternatives.filter(a => a.law.kind === 'periodic');
    if (clocks.length > 1) {
      let common = false;
      const end = Math.min(this.limits.ticks - this.task.crossDuration, this.belief.latest.time + 24);
      for (let at = this.belief.latest.time; at <= end && !common; at++) {
        if (!this.charge()) return null;
        common = clocks.every(a => Array.from({ length: this.task.crossDuration + 1 }, (_, d) =>
          (at + d + a.law.phase!) % a.law.period! < a.law.width!).every(Boolean));
      }
      if (!common) return null;
    }
    const actions = this.available();
    const exhausted = Symbol('cumulative search budget');
    const firstTime = this.belief.latest.time;
    const passive = actions.filter(a => a.kind === 'wait' || a.kind === 'inspect').sort((a, b) => a.duration - b.duration)[0];
    try {
      return composePlan({ initial: alternatives, key: stateKey,
        goal: { relation: 'predicted_crossing_in_all_compatible_causes', holds: state => {
          if (this.explored - startCount >= localLimit || !this.charge()) throw exhausted;
          return state.every(a => a.state.status === 'CROSSED');
        } }, budget: { commands: Math.min(remaining.actions, 16), states: localLimit },
        choices: function* (this: CausalTemporalAccess, state: CausalAlternative[]) {
          const current = state[0]!.state;
          if (current.time > firstTime + 24) return;
          for (const action of actions) {
            if (current.time + action.duration > this.limits.ticks || action.kind === 'reset') continue;
            if (action.kind === 'prepare' && current.prepared >= this.task.prepareSteps) continue;
            if ((action.kind === 'wait' || action.kind === 'inspect') && action !== passive) continue;
            // A repeated pose is not a repeated effect: queue requests and armed commands
            // can still act. The retained pre-correction variant reproduces that defect.
            if (action.kind === 'set' && (action.value === 0 || current.controllers[this.task.controls.indexOf(action.control!)] === 1
              && !state.some(a => a.law.kind === 'expiry' || this.variant !== 'universal-before-renewal-fix'
                && (a.law.kind === 'queue' || a.law.kind === 'next-command')))) continue;
            const projected = this.project(state, action);
            if (projected.some(p => !p.safe)) continue;
            yield { action, after: projected.map(p => p.alternative), evidence: this.belief.evidence.map(f => f.ref),
              requires: [{ relation: 'all_remaining_causal_hypotheses_allow_the_complete_command', holds: () => projected.every(p => p.safe) }] };
          }
        }.bind(this),
      });
    } catch (error) { if (error === exhausted) return null; throw error; }
  }
  experiment(alternatives: CausalAlternative[]) {
    const remaining = this.remaining(), wait = this.available().find(a => a.kind === 'wait' && a.duration === 1);
    const options = this.available().filter(a => a.kind !== 'cross');
    let best: { action: TemporalCommand; score: number; gain: number; delay: number; projections: string[] } | undefined;
    for (const action of options) {
      if (!this.charge()) break;
      const results = this.project(alternatives, action);
      if (results.some(p => !p.safe)) continue;
      let states = results.map(p => p.alternative);
      const histories = results.map(p => p.values.map(v => [v.gate, v.stage]));
      let elapsed = action.duration;
      for (let look = 0; look <= 8; look++) {
        const partitions = new Map<string, number>();
        for (const history of histories) { const k = JSON.stringify(history); partitions.set(k, (partitions.get(k) ?? 0) + 1); }
        const gain = entropy([...partitions.values()], alternatives.length);
        // Favour the first cheap discriminating return, without rewarding hidden IDs.
        const preparation = action.kind === 'prepare' ? 0.04 : 0;
        const reliable = action.kind === 'inspect' && this.belief.latest.channels[this.task.channels.gate] === null ? 0.2 : 0;
        const score = gain / (elapsed + 0.25) + preparation + reliable;
        if (!best || score > best.score + 1e-10) best = { action, score, gain, delay: elapsed, projections: [...partitions.keys()] };
        if (!wait || elapsed + wait.duration > remaining.ticks || look + 2 > remaining.actions) break;
        if (!this.charge()) break;
        const projected = this.project(states, wait);
        states = projected.map(p => p.alternative);
        projected.forEach((p, i) => histories[i]!.push(...p.values.map(v => [v.gate, v.stage])));
        elapsed += wait.duration;
      }
    }
    return best;
  }
  decide() {
    const remaining = this.remaining(), current = this.belief.latest;
    if (current.status !== 'RUNNING' || remaining.actions < 1 || remaining.ticks < 1) return null;
    const alternatives = this.belief.alternatives;
    if (!alternatives.length) return { stop: 'all_bounded_hypotheses_refuted', observed: structuredClone(current), remaining };
    const assumed = this.variant === 'optimistic-v0' ? alternatives.slice(0, 1) : alternatives;
    const cross = this.available().find(a => a.kind === 'cross');
    const universalCross = cross && current.prepared >= this.task.prepareSteps && this.project(alternatives, cross).every(p => p.safe);
    const suspended = cross && current.prepared >= this.task.prepareSteps && !universalCross
      ? [{ action: cross.id, reason: 'complete_crossing_not_supported_by_all_remaining_causes' }] : [];
    const models = this.belief.kinds();
    // Identification is a useful subgoal, not a prerequisite when all causes already agree on a safe finish.
    const preparation = this.available().find(a => a.kind === 'prepare');
    const leftToPrepare = this.task.prepareSteps - current.prepared;
    const finishCannotFit = leftToPrepare > 0 && (leftToPrepare + 1 > remaining.actions
      || leftToPrepare * (preparation?.duration ?? Infinity) + this.task.crossDuration > remaining.ticks);
    // When no finish can fit even with a permanently open gate, retain useful safe work.
    const route = finishCannotFit ? null : this.route(assumed);
    let chosen = finishCannotFit ? preparation : route?.effects[0]?.action;
    let reason = finishCannotFit ? 'preserve_preparation_when_the_finish_cannot_fit_the_remaining_budget'
      : 'compose_a_route_covered_by_temporal_proofs';
    let information;
    if (!chosen) {
      information = this.experiment(alternatives);
      chosen = information?.action;
      reason = information && information.gain > 0 ? 'separate_compatible_temporal_causes' : 'safe_preparation_or_new_dated_return';
    }
    if (!chosen) return { stop: remaining.states < 1 ? 'search_budget_exhausted' : 'no_safe_available_command', observed: structuredClone(current), remaining };
    // A zero-information reset would discard useful progress. Preserve work while waiting.
    if (!route && information?.gain === 0) chosen = this.available().find(a => a.kind === 'prepare')
      ?? this.available().find(a => a.kind === 'inspect') ?? this.available().find(a => a.kind === 'wait') ?? chosen;
    const prediction = this.belief.proof(chosen, assumed);
    if (prediction) prediction.purpose = route?.effects.some(e => e.action.kind === 'cross') ? 'temporal_route'
      : suspended.length ? 'crossing_suspension' : 'experimental_forecast';
    this.lastPrediction = prediction;
    const evidence = prediction?.evidence ?? this.belief.evidence.filter(f => Object.values(f.channels).some(v => v !== null)).map(f => f.ref);
    return { action: chosen.id, mode: chosen.kind === 'cross' ? 'cross' : chosen.kind === 'prepare' ? 'prepare'
      : information?.gain ? 'experiment' : suspended.length ? 'suspend' : chosen.kind,
      reason, predictions: prediction ? [prediction] : [], evidence: unique(evidence), suspended,
      models: alternatives.length, causalKinds: models, invalidations: structuredClone(this.invalidations),
      observed: structuredClone(current), remaining,
      missingMeasurement: models.length > 1 ? { compatibleCauses: models,
        experiment: information && information.gain > 0 ? { firstCommand: information.action.id, earliestDiscriminatingReturn: current.time + information.delay } : null,
        note: 'cause remains conditional until an executed discriminating return; a safe common route may already exist' } : null,
      composition: { primitive: 'P09', commands: route?.effects.map(e => e.action.id) ?? [], explored: route?.explored ?? 0,
        preserves: ['controllers_as_projected', 'observed_preparation', 'all_crossing_ticks_open'] },
    };
  }
}
