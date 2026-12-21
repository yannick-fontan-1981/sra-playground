import { GsaPilot, type Lead } from './gsa-pilot.ts';
import type { ProjectionReview } from './gsa-projection.ts';
import { goalMemory, type GoalVote } from './gsa-goal.ts';
import { preserve, alternative as probeRule } from './gsa-principles.ts';
import { routedFeedback, suggest, type Routing } from './gsa-native-router.ts';
import { feedback, forecast as predictModels, prove, agreement } from './gsa-native-library.ts';
import type { NativeObservation, NativeCommand } from '../logos-engine/v6-native-types.ts';
import { observedCommandKey as key, observedCommandState as state } from './observed-command-frontier.ts';
import { fact, witnesses } from './algebra/inference.ts';
import { forecastAlternatives, reviewAlternatives, type ForecastSet } from './algebra/alternatives.ts';

export type LoopMode = 'active' | 'observe' | 'off';
type Effect = 'change' | 'still' | 'credit';
type Sample = { destination?: string; after: string; effect: Effect; matched: boolean | null };
type Context = { visits: number; last: Sample; earlier?: Sample; exception?: string };
type Options = {
  source: string;
  status: 'insufficient' | 'conflict' | 'budget' | 'no-peer' | 'contrast';
  deferred?: string;
  expected?: 'change' | 'probe';
  alternatives?: readonly string[];
  proof?: readonly string[];
  peer?: string;
  score?: number;
  fallback?: boolean;
  admission?: { principles: string[]; rejected: number };
  route?: ReturnType<typeof suggest>;
  analogy?: GoalVote['original'];
  lead?: Lead;
  screened?: Lead;
  projection?: ProjectionReview;
  goal?: GoalVote & { active: boolean; rejected: number };
};
type Pending = {
  forecast: ForecastSet;
  ticket: string;
  index: number;
  family: string;
  choice: Options;
  prior: string | null;
  score: number;
};

// A prediction concerns the next visible observation, never the whole hidden
// world. Neither stasis nor movement alone is evidence of goal attainment.
export class GsaActionLoop {
  readonly mode: Exclude<LoopMode, 'off'>;
  private pilot?: GsaPilot;
  private lead?: Lead;
  private generation = '';
  private contexts = new Map<string, Map<string, Context>>();
  private recent = new Map<string, Sample>();
  private choice?: Options;
  private pending?: Pending;

  private readonly composed: boolean;
  private readonly routing: Routing;
  private readonly goal: ReturnType<typeof goalMemory>;
  private readonly steer: boolean;
  constructor(
    mode: Exclude<LoopMode, 'off'>,
    composed = true,
    routing: Routing = 'active',
    steer = true,
    fold?: number,
    useAnalogy = true,
    priority?: { review?: ProjectionReview },
  ) {
    this.goal = goalMemory(fold, useAnalogy);
    this.priority = priority;
    this.fold = fold;
    this.steer = steer;
    this.routing = composed ? routing : 'off';
    this.composed = composed;
    this.mode = mode;
  }

  private readonly priority?: { review?: ProjectionReview };
  private readonly fold?: number;
  first<T extends NativeCommand>(
    o: NativeObservation,
    inputs: readonly T[],
    recovery: number,
    remaining: number,
  ) {
    if (!this.priority) return inputs;
    this.scope(o, recovery);
    this.priority.review = undefined;
    this.lead = this.pilot?.choose(o, inputs, remaining);
    if (!this.lead?.vote) return inputs;
    return inputs.filter((x) => key(x) === this.lead!.command);
  }
  private scope(o: NativeObservation, recovery: number) {
    const generation = [o.level_epoch, o.levels_completed, recovery].join('/');
    if (generation !== this.generation) {
      if (this.priority) this.pilot = new GsaPilot(this.fold);
      this.contexts.clear();
      this.recent.clear();
      this.goal.reset();
      this.choice = undefined;
      this.generation = generation;
    }
  }
  private predict(o: NativeObservation, input: string) {
    const source = o.observation_ref,
      c = this.contexts.get(state(o))?.get(input),
      transfer = this.recent.get(input);
    const predictions = new Map<string, Effect>([
      ['inertia', 'still'],
      ['response', 'change'],
    ]);
    if (c) predictions.set('same-context', c.last.effect);
    if (transfer) predictions.set('same-control', transfer.effect);
    const args: Parameters<typeof forecastAlternatives> = [
      { source, subject: 'public-transition', input },
      [...predictions.keys()],
      (m) => predictions.get(m) ?? null,
    ];
    const forecast = this.composed ? predictModels.run(args) : forecastAlternatives(...args);
    if (!forecast) throw Error('Invalid GSA forecast');
    return forecast;
  }
  private score(c?: Context) {
    // Ordinal preference for a visible response, then an untried experiment.
    if (!c) return 1;
    if (c.last.effect === 'change') {
      if (!this.composed || !c.earlier) return 2;
      // A corroborated response outranks a single observation. A mixed
      // response no longer outranks a genuinely untried experiment.
      return agreement.run([c.earlier.effect, c.last.effect]) === 'supported' ? 3 : 1;
    }
    if (c.exception) return 0;
    return c.earlier ? -2 : -1;
  }
  propose<T extends NativeCommand>(
    o: NativeObservation,
    inputs: readonly T[],
    recovery: number,
    planned: readonly NativeCommand[],
    committed = false,
    experiment = false,
  ): readonly T[] {
    this.scope(o, recovery);
    const source = o.observation_ref,
      local = this.contexts.get(state(o));
    this.choice = { source, status: 'insufficient' };
    // Intervene only on the actual isolated command. A repeated but unused
    // input is not a reason to hide it from a longer native construction.
    if (!local || inputs.length < 2 || planned.length !== 1 || committed) return inputs;
    if (this.routing === 'active' && this.mode === 'active') {
      const lead = this.lead?.source === source ? this.lead : undefined;
      const incumbent = key(planned[0]!);
      const prior =
        lead?.vote?.original.command === incumbent && inputs.some((x) => key(x) === lead.command)
          ? lead.vote
          : undefined;
      const vote = prior ?? this.goal.vote(inputs, incumbent, local, this.recent, experiment);
      if (prior && lead) {
        this.choice.status = 'contrast';
        this.choice.lead = lead;
      }
      if (vote) {
        this.choice.goal = { ...vote, active: this.steer, rejected: 0 };
        if (this.steer) return inputs.filter((x) => key(x) === vote.proposed.command);
      }
    }
    for (const [action, c] of local) {
      if (
        key(planned[0]!) !== action ||
        !c.earlier ||
        c.last.effect !== 'still' ||
        c.earlier.effect !== 'still' ||
        !inputs.some((x) => key(x) === action)
      )
        continue;
      // Negation is closed only over recorded counterexamples in this session.
      const actionVar = { variable: 'action' };
      const query: Parameters<typeof witnesses> = [
        [
          fact('earlierStill', { action }, c.earlier.after),
          fact('latestStill', { action }, c.last.after),
          ...(c.exception ? [fact('counterexample', { action }, c.exception)] : []),
        ],
        [
          { predicate: 'earlierStill', pattern: { action: actionVar } },
          { predicate: 'latestStill', pattern: { action: actionVar } },
          { predicate: 'counterexample', pattern: { action: actionVar }, absent: true },
        ],
        32,
        { closed: ['counterexample'] },
      ];
      const proof = this.composed ? prove.run(query) : witnesses(...query);
      if (!proof || proof.status !== 'complete') {
        this.choice = { source, status: 'budget' };
        return inputs;
      }
      const witness = proof.value[0];
      if (!witness || witness.sources.length < 2) {
        this.choice = { source, status: 'conflict' };
        continue;
      }
      const peers = inputs.filter((x) => key(x) !== action);
      const ranked = peers
        .map((x) => ({ x, score: this.score(local.get(key(x))) }))
        .sort((a, b) => b.score - a.score);
      const best = ranked[0];
      if (!best || best.score < 1) {
        this.choice = { source, status: 'no-peer' };
        continue;
      }
      const peer = key(best.x);
      const alternative = this.predict(o, peer);
      if (!alternative.contrast) continue;
      this.choice = {
        ...(this.choice.goal ? { goal: this.choice.goal } : {}),
        source,
        status: 'contrast',
        expected: best.score >= 2 ? 'change' : 'probe',
        alternatives: alternative.partitions.map((p) => p.outcome),
        deferred: action,
        proof: witness.sources,
        peer: key(best.x),
        score: best.score,
      };
      const peersByRank = ranked.map((r) => r.x);
      if (this.routing !== 'off') {
        const route = suggest(peersByRank, local);
        if (route) {
          this.choice.route = route;
          if (this.mode === 'active' && this.routing === 'advisory')
            return peersByRank.filter((x) => !route.held.includes(key(x)));
          if (
            this.mode === 'active' &&
            this.routing === 'active' &&
            probeRule.test({
              witnessed: route.proof.length >= 3,
              repeated: route.held.length > 0,
              lessTried: route.counts.slice(1).every((n) => n > route.counts[0]!),
            }) === 'supported'
          ) {
            this.choice.admission = { principles: [preserve.text, probeRule.text], rejected: 0 };
            return peersByRank.filter((x) => key(x) === route.peer);
          }
        }
      }
      return this.mode === 'active' ? peersByRank : inputs;
    }
    return inputs;
  }
  // Only during the second admission pass. No command is constructed here.
  deferRestored(source: string, actions: readonly NativeCommand[], committed = false) {
    const c = this.choice;
    if (
      c?.goal?.active &&
      !c.fallback &&
      source === c.source &&
      actions.length === 1 &&
      !committed &&
      key(actions[0]!) !== c.goal.proposed.command
    ) {
      c.goal.rejected++;
      return true;
    }
    if (
      !c?.admission ||
      !c.route ||
      c.fallback ||
      preserve.test({
        current: c.source === source,
        isolated: actions.length === 1,
        notCommitted: !committed,
      }) !== 'supported' ||
      c.route.peer === key(actions[0]!)
    )
      return false;
    c.admission.rejected++;
    return true;
  }
  fallback() {
    if (this.choice) this.choice.fallback = true;
  }

  release(o: NativeObservation, cmd: NativeCommand, ticket: string, index: number, family: string) {
    const input = key(cmd),
      source = o.observation_ref;
    const c = this.contexts.get(state(o))?.get(input);
    const transfer = this.recent.get(input);
    const forecast = this.predict(o, input);
    const choice = this.choice?.source === source ? this.choice : { source, status: 'insufficient' as const };
    if (this.routing === 'active' && index === 0 && !input.includes(':')) {
      const prediction = this.goal.estimate(input, this.contexts.get(state(o)) ?? new Map(), this.recent);
      if (prediction?.conflict) choice.analogy = prediction;
    }
    if (index === 0 && this.lead?.source === source && !choice.lead) choice.screened = this.lead;
    if (index === 0 && this.priority?.review?.source === source) choice.projection = this.priority.review;
    this.pending = {
      forecast,
      ticket,
      index,
      family,
      choice,
      prior: c?.last.after ?? transfer?.after ?? null,
      score: this.score(c),
    };
    this.choice = undefined;
    return this.pending;
  }

  returned(
    before: NativeObservation,
    after: NativeObservation,
    cmd: NativeCommand,
    ticket: string,
    index: number,
    matched: boolean | null,
  ) {
    const p = this.pending,
      input = key(cmd);
    if (
      !p ||
      p.ticket !== ticket ||
      p.index !== index ||
      p.forecast.source !== before.observation_ref ||
      p.forecast.input !== input ||
      after.observation_ref === before.observation_ref
    )
      return;
    this.pending = undefined;
    const source = state(before);
    const effect: Effect =
      after.levels_completed > before.levels_completed
        ? 'credit'
        : state(after) === source
          ? 'still'
          : 'change';
    const receipt = {
      source: before.observation_ref,
      input,
      subject: p.forecast.subject,
      after: after.observation_ref,
      value: effect,
    };
    const routed = this.routing !== 'off' ? routedFeedback([p.forecast, receipt]) : undefined;
    const review =
      this.routing !== 'off'
        ? routed?.review
        : this.composed
          ? feedback.run([p.forecast, receipt])
          : reviewAlternatives(p.forecast, receipt);
    if (!review) return;
    const sample = { after: after.observation_ref, destination: state(after), effect, matched };
    const local = this.contexts.get(source) ?? new Map<string, Context>(),
      c = local.get(input);
    // A successful waiting step or any visible effect defeats the stall rule.
    const exception = review.refuted.includes('inertia') || matched === true ? sample.after : c?.exception;
    if (before.level_epoch === after.level_epoch && effect !== 'credit') {
      local.set(input, { visits: (c?.visits ?? 0) + 1, last: sample, earlier: c?.last, exception });
      this.contexts.set(source, local);
      this.recent.set(input, sample);
      this.goal.observe(input, sample);
      this.pilot?.record(before, after, cmd, matched);
    }
    return {
      mode: this.mode,
      ...(routed ? { route: routed.steps } : {}),
      source: before.observation_ref,
      after: sample.after,
      ticket,
      index,
      family: p.family,
      input,
      choice: p.choice,
      prior: p.prior,
      score: p.score,
      predictions: p.forecast.predictions,
      contrast: p.forecast.contrast,
      effect,
      review,
      matched,
      revision:
        effect === 'credit' || before.level_epoch !== after.level_epoch
          ? 'boundary'
          : review.refuted.includes('same-context')
            ? 'revise'
            : c
              ? 'repeat'
              : 'acquire',
    };
  }
}
