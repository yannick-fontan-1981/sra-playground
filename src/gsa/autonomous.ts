import { VisualAxes } from './visual-axes.mjs';
import { rankClaims, reserveBudget, independent } from './forecast-arbiter.mjs';
import { DisplacementLab } from './displacement-lab.mjs';
import { SplitLab } from './split-lab.mjs';
import { JointLab } from './joint-lab.mjs';
import { PassageLab } from './passage-lab.mjs';
import { GraspLab } from './grasp-lab.mjs';
import { AssignmentLab } from './assignment-lab.mjs';
import { ScheduleLab } from './schedule-lab.mjs';
import { ResourceLab } from './resource-lab.mjs';
import { ContactLab } from './contact-lab.mjs';
import { Competition } from './role-competition.mjs';
import { Strategy } from './strategy.mjs';
import { Inquiry } from './causal-inquiry.mjs';
import { RelationSearch } from './causal-relations.mjs';
import { SemanticPolicy } from './semantic-policy.mjs';
import { TaughtInquiry } from './taught-inquiry.mjs';
import { Review, refutationKey } from './review.ts';
import { Experiments } from './experiments.ts';
import { Transfer } from './transfer.ts';
import type { Projection } from './structural.ts';
import { Grip } from './grip.ts';
import { Team } from './team.ts';
import { permutations } from './permutations.ts';
import { conditions } from './contingency.ts';
import { Roles } from './roles.ts';
import type {
  NativeObservation,
  NativeRows,
  NativeCommand,
  NativePoint,
} from '../logos-engine/v6-native-types.ts';
import { observedCommandKey as key } from '../sic/observed-command-frontier.ts';
import { GsaPilot } from '../sic/gsa-pilot.ts';
import { agreement } from '../sic/gsa-native-library.ts';
import { gridRules } from './grids.ts';
import { TwinModel } from './twins.ts';
import { LandingPolicy } from './landing-policy.mjs';
import { LocalInquiry } from './local-inquiry.mjs';
import { MobileControl } from './mobile-control.ts';

export type Board = {
  o: NativeObservation;
  rows: NativeRows;
  inputs: readonly NativeCommand[];
  left: number;
};
export type Prediction = {
  probe?: unknown;
  shareReturn?: boolean;
  condition?: string;
  induction?: unknown;
  analogy?: Projection & { effect: string; distance: number };
  rule: string;
  operations: string[];
  command: NativeCommand;
  cost: number;
  support: number;
  test?: (next: Board) => boolean | undefined | Promise<boolean | undefined>;
};
export const click = ([x, y]: NativePoint): NativeCommand => ({ action_ref: 'ACTION6', data: { x, y } });
export const center = (box: readonly number[]): NativePoint => [
  Math.floor((box[0]! + box[2]!) / 2),
  Math.floor((box[1]! + box[3]!) / 2),
];
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// Unweighted shortest path with a closed list. Only the first transition
// may be issued and must be revalidated against the next observation.
export function path<T>(
  start: T,
  goal: (v: T) => boolean,
  neighbors: (v: T) => T[],
  id: (v: T) => string,
  limit: number,
) {
  const queue = [{ v: start, steps: [] as T[] }],
    seen = new Set([id(start)]);
  for (const { v, steps } of queue) {
    if (steps.length >= limit) continue;
    for (const u of neighbors(v)) {
      if (seen.has(id(u))) continue;
      const route = [...steps, u];
      if (goal(u)) return route;
      if (seen.size >= 4096) return;
      seen.add(id(u));
      queue.push({ v: u, steps: route });
    }
  }
}

type Extension = {
  share?(world: unknown): void;
  perceive?(b: Board): unknown;
  boundary(): void;
  propose(b: Board, available: boolean, landmarks?: unknown): Promise<Prediction | undefined>;
  arbitrate(b: Board, p: Prediction): { p: Prediction; trace: unknown };
  feedback(b: Board, p: Prediction, next: Board, won: boolean): void;
};
export class Autonomous {
  private inquiryLab = new Inquiry();
  private axes = new VisualAxes();
  private combineForecasts = false;
  private resources = new ResourceLab();
  private schedule = new ScheduleLab();
  private assignments = new AssignmentLab();
  private grasp = new GraspLab();
  private passage = new PassageLab();
  private joint = new JointLab();
  private split = new SplitLab();
  private displacement = new DisplacementLab();
  private contact = new ContactLab();
  private transport?: { propose: (b: Board) => Prediction | undefined };
  private instrument?: { propose: (b: Board) => Prediction | undefined };
  private production?: { propose: (b: Board) => Prediction | undefined };
  private translation?: { propose: (b: Board) => Prediction | undefined };
  private coupledField?: { propose: (b: Board) => Prediction | undefined };
  private meetings?: { propose: (b: Board) => Prediction | undefined };
  private conduits?: { propose: (b: Board) => Prediction | undefined };
  private competition = new Competition();
  private strategy = new Strategy();
  private relations = new RelationSearch(this.strategy.detours);
  private semantic = new SemanticPolicy();
  private taught = new TaughtInquiry();
  private landings = new LandingPolicy();
  private inquiry = new LocalInquiry();
  private control = new MobileControl();
  private extension?: Extension;
  private fallback: GsaPilot;
  private cycles = permutations();
  private conditional = conditions();
  private grip = new Grip();
  private budgetAware = false;
  private shareReturns = false;
  private secondary: { author: string; command: string; verified: boolean | null }[] = [];
  parallelEvidence() {
    return this.secondary;
  }
  private team = new Team();
  private roles = new Roles();
  private twin = new TwinModel();
  private last?: { board: Board; p: Prediction; landing?: boolean; peers?: Prediction[] };
  private rejected = new Set<string>();
  private attempts = new Map<string, number>();
  private local = new Map<string, string[]>();
  private winners = new Map<string, number>();
  private rules = gridRules();
  private fold?: number;
  private actors: boolean;
  private transfer?: Transfer;
  private review?: Review;
  private night = 0;
  private experiments?: Experiments;
  private donor?: number;
  constructor(
    fold?: number,
    actors = true,
    mode: 'off' | 'local' | 'analogy' = 'off',
    night = 0,
    donor = false,
    secondary = false,
    extension?: Extension,
    axisOptions?: { populated?: boolean; agreement?: boolean },
  ) {
    if (axisOptions) this.axes = new VisualAxes({ populated: axisOptions.populated });
    this.combineForecasts = !!axisOptions?.agreement;
    this.extension = extension;
    this.night = night;
    this.donor = donor ? fold : undefined;
    this.roles = new Roles(night, this.donor);
    this.twin = new TwinModel(this.donor, this.night >= 40);
    if (this.night >= 51) this.experiments = new Experiments(this.donor, secondary);
    if (mode !== 'off' && fold !== undefined)
      this.transfer = new Transfer(fold, mode === 'analogy', night >= 56 ? (secondary ? 2 : 1) : 0);
    this.actors = actors;
    this.fold = fold;
    this.fallback = new GsaPilot(fold);
  }
  boundary() {
    this.landings.boundary();
    this.semantic.boundary();
    this.axes.boundary();
    this.resources.boundary();
    this.schedule.boundary();
    this.assignments.boundary();
    this.grasp.boundary();
    this.passage.boundary();
    this.joint.boundary();
    this.split.boundary();
    this.displacement.boundary();
    this.contact.boundary();
    this.competition.boundary();
    this.strategy.boundary();
    this.relations.boundary();
    this.inquiryLab.boundary();
    this.taught = new TaughtInquiry();
    this.inquiry.boundary();
    this.control = new MobileControl();
    this.extension?.boundary();
    if (this.night >= 56) this.review = new Review();
    this.transfer?.boundary();
    this.cycles = permutations();
    this.conditional = conditions();
    this.grip.boundary();
    this.team.boundary();
    this.roles.reset();
    this.last = undefined;
    this.fallback = new GsaPilot(this.fold);
    this.rules = gridRules();
    this.twin = new TwinModel(this.donor, this.night >= 40);
    this.experiments?.boundary();
    this.rejected.clear();
    this.attempts.clear();
    this.local.clear();
  }
  private id(b: Board, p: Prediction) {
    return [b.o.frame_hash, p.rule, key(p.command)].join('/');
  }
  async decide(b: Board) {
    if (this.last) throw Error('Missing public return');
    // A complete path with a checked public first step takes precedence
    // over exploratory probes. A refuted scene releases control.
    const plan = this.landings.propose(b);
    if (plan) {
      const p: Prediction = {
        command: click(plan.click), cost: plan.cost, rule: 'composed-landing',
        operations: [], support: 1,
      };
      this.last = { board: b, p, landing: true };
      return {
        source: b.o.observation_ref, command: key(p.command), strategy: p.rule,
        action: p.command, cost: p.cost, operations: p.operations, prediction: true,
        explanation: this.inquiryLab.before(b,p.command),
        landing: plan.trace,
      };
    }
    const choices: Prediction[] = [];
    const offer = (p: Prediction | undefined) => {
      if (
        !p ||
        !b.o.available_action_refs.includes(p.command.action_ref) ||
        p.cost < 1 ||
        p.cost > b.left ||
        this.rejected.has(this.id(b, p))
      )
        return;
      if (!Number.isSafeInteger(p.cost) || !Number.isFinite(p.support)) throw Error('Invalid forecast');
      choices.push(p);
    };
    const oriented = this.axes.proposer(b);
    offer(this.semantic.propose(b));
    offer(this.conduits?.propose(b));
    offer(this.meetings?.propose(b));
    offer(this.coupledField?.propose(b));
    offer(this.translation?.propose(b));
    offer(this.production?.propose(b));
    offer(this.transport?.propose(b));
    offer(this.instrument?.propose(b));
    offer(oriented(this.strategy));
    offer(this.competition.propose(b));
    offer(this.contact.propose(b, choices.length > 0));
    offer(oriented(this.resources));
    offer(oriented(this.schedule));
    offer(oriented(this.assignments));
    offer(oriented(this.grasp));
    offer(oriented(this.passage));
    offer(oriented(this.joint));
    offer(oriented(this.split, true));
    offer(this.displacement.propose(b));
    const relation = this.relations.propose(b);
    offer(relation);
    if (b.o.available_action_refs.includes('ACTION6')) {
      offer(this.conditional(b));
      offer(this.cycles(b));
      await this.rules(b, offer);
    }
    if (this.actors) {
      offer(this.team.predict(b));
      offer(await this.grip.predict(b));
    }
    offer(this.roles.predict(b));
    offer(this.twin.predict(b));
    if (!choices.length) offer(this.transfer?.predict(b));
    if (!choices.length) offer(this.experiments?.predict(b));
    if (this.extension)
      offer(await this.extension.propose(b, !choices.length, this.relations.landmarks(relation)));
    const score = (p: Prediction) => {
      const history = this.local.get(p.rule) ?? [];
      const corroborated = history.length >= 2 && agreement.run(history.slice(-2)) === 'supported';
      const remembered = Math.min(2, this.winners.get(p.rule) ?? 0);
      return (
        p.support +
        (this.review?.priority(p) ?? 0) +
        Number(corroborated) * 2 +
        remembered -
        2 * (this.attempts.get(refutationKey(p)) ?? 0) -
        p.cost / (b.left + 1)
      );
    };
    choices.sort((x, y) => score(y) - score(x));
    const prior = choices[0];
    const claims = this.combineForecasts ? choices.map(c => ({
      author: c.rule, command: key(c.command), score: score(c), cost: c.cost, predicts: !!c.test,
    })) : undefined;
    const forecasts = claims && rankClaims(this.budgetAware ? reserveBudget(claims, choices, b.left) : claims);
    // Preserve the opportunity to experiment when actionable merits tie.
    const merit = new Map(forecasts?.map(x => [choices[x.index]!, x.merit]));
    const value = (x: Prediction) => merit.get(x) ?? score(x);
    if (forecasts) choices.sort((a,b) => value(b) - value(a));
    let p = choices[0];
    const tied =
      p && choices.some((other) => p && key(other.command) !== key(p.command) && value(p) === value(other));
    if (!p || tied || value(p) <= 0) {
      const probe = this.control.propose(b) ?? this.taught.propose(b) ?? this.inquiry.propose(b);
      const exploratory = probe ? undefined : this.fallback.choose(b.o, b.inputs, b.left, true);
      const command = b.inputs.find((x) => key(x) === exploratory?.command);
      if (probe) p = probe;
      else if (!command || !exploratory) return;
      else p = {
        rule: exploratory.strategy,
        command,
        cost: exploratory.depth + 1,
        support: 0,
        operations: exploratory.strategy === 'frontier' ? ['R02'] : ['L08'],
      };
    }
    p = this.review?.probe(b, p) ?? p;
    const decision = this.extension?.arbitrate(b, p);
    if (decision) p = decision.p;
    if (!decision) p = this.inquiryLab.choose(b,p);
    const peers = this.shareReturns ? independent(p,choices) : [];
    this.last = { board: b, p, peers };
    return {
      source: b.o.observation_ref,
      command: key(p.command),
      strategy: p.rule,
      explanation: this.inquiryLab.before(b,p.command),
      control: this.control.forecast(b, p.command),
      ...(decision ? { library: decision.trace } : {}),
      operations: p.operations,
      ...(p.induction ? { induction: p.induction } : {}),
      ...(p.probe ? { probe: p.probe } : {}),
      ...(peers.length ? { peers: peers.map(x=>({ author:x.rule, command:key(x.command), cost:x.cost,
        intent:(x.induction as { intent?: unknown } | undefined)?.intent })) } : {}),
      ...(p.analogy ? { analogy: p.analogy } : {}),
      cost: p.cost,
      alternatives: choices.length,
      ...(forecasts ? { forecasts, forecastChanged: !!prior && !!choices[0] &&
        key(prior.command) !== key(choices[0].command) && key(choices[0].command) === key(p.command) } : {}),
      tied: !!tied,
      prior: this.winners.get(p.rule) ?? 0,
      score: score(p),
      prediction: !!p.test,
      action: p.command,
    };
  }
  share(world: unknown) {
    this.extension?.share?.(world);
    this.contact.share(world);
    this.transport = (world as { transport?: Autonomous['transport'] } | undefined)?.transport;
    this.instrument = (world as { instrument?: Autonomous['instrument'] } | undefined)?.instrument;
    this.production = (world as { production?: Autonomous['production'] } | undefined)?.production;
    this.translation = (world as { translation?: Autonomous['translation'] } | undefined)?.translation;
    this.coupledField = (world as { coupledField?: Autonomous['coupledField'] } | undefined)?.coupledField;
    this.meetings = (world as { meetings?: Autonomous['meetings'] } | undefined)?.meetings;
    this.conduits = (world as { conduits?: Autonomous['conduits'] } | undefined)?.conduits;
    this.team.share(world);
    this.transfer?.share(world);
    this.joint.share(world);
    this.roles.share(world);
    const options = (world as { options?: { reserve?: boolean; shareReturns?: boolean; edgeContinuity?: boolean } } | undefined)?.options;
    this.budgetAware = !!options?.reserve;
    this.shareReturns = !!options?.shareReturns;
    this.semantic.continuous = !!options?.edgeContinuity;
  }
  perceive(b: Board) {
    return this.extension?.perceive?.(b);
  }

  peerForecast(b: Board, command: NativeCommand) {
    return this.control.forecast(b, command);
  }

  // Learn control and input response from a colleague's issued command.
  // No pending decision, strategy credit or episode winner is fabricated.
  learnFromPeer(b: Board, command: NativeCommand, next: Board, credit: boolean) {
    if (credit) return;
    const p: Prediction = { command, rule: 'observed', cost: 1, support: 0, operations: [] };
    this.control.observe(b, p, next);
    this.taught.observe(b, p, next);
  }

  async feedback(next: Board) {
    const pending = this.last;
    if (!pending) throw Error('No action');
    const { board, p } = pending;
    this.last = undefined;
    const win = next.o.levels_completed > board.o.levels_completed;
    this.secondary = [];
    for (const other of pending.peers ?? []) {
      // Only the speaker updates strategy credit. The peer checks its
      // own expectation and keeps or revises its model and continuation.
      const result = win ? null : await other.test?.(next);
      if (win) this.team.credit(board,other,next);
      this.secondary.push({author:other.rule,command:key(other.command),verified:result ?? null});
    }
    this.inquiryLab.after(board,p.command,next,win);
    if (pending.landing) return this.landings.feedback(next.rows, win);
    this.extension?.feedback(board, p, next, win);
    if (win) {
      this.team.credit(board, p, next);
      if (p.rule === 'contact-revision' || p.rule === 'compete-transport') this.contact.credit();
      if (p.rule.startsWith('compete-')) this.competition.credit();
      this.winners.set(p.rule, 1 + (this.winners.get(p.rule) ?? 0));
      return 'credit';
    }
    this.control.observe(board, p, next);
    this.taught.observe(board, p, next);
    const changed = next.o.frame_hash !== board.o.frame_hash;
    const match = await p.test?.(next);
    this.contact.witness(board, p, next, match);
    this.fallback.record(board.o, next.o, p.command, match ?? null);
    this.twin.observe(board, next, p.command);
    this.review?.observe(board, next, p, match);
    if (match === false || (!changed && match !== true)) {
      this.rejected.add(this.id(board, p));
      const scope = refutationKey(p);
      this.attempts.set(scope, (this.attempts.get(scope) ?? 0) + 1);
    }
    if (match !== undefined) {
      const row = this.local.get(p.rule) ?? [];
      row.push(match ? 'change' : 'still');
      this.local.set(p.rule, row);
    }
    return match === false ? 'refuted' : match ? 'confirmed' : changed ? 'change' : 'still';
  }
}
