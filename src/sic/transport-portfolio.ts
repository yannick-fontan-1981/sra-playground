import { readTransport, pose, type Scene } from '../gsa/observed-transport.ts';
import { parallelTransport } from '../gsa/parallel-transport.ts';
import { ObservedInputDomain, type LocusWitness } from '../logos-engine/v6-native-observer.ts';
import type { State } from '../gsa/push-step.ts';
import type { TransportDecision } from '../gsa/transport/observed.ts';
export type { TransportDecision } from '../gsa/transport/observed.ts';
import { planPushes } from '../gsa/push-portfolio.ts';
import {
  sicObservedTransportDeadlock,
  type NativeFamily,
  type NativeCommand,
  type NativeObservation,
  type NativeProposal,
  type NativeRows,
} from '../logos-engine/v6-native-types.ts';

export const transportPortfolioId = 'sic_observed_push_portfolio';
type Step = { from: string; to: string; push: boolean };
type Offer = NativeProposal & { layout: string; steps: Step[]; route: number[]; strategy: string };
type Memory = {
  layout?: string;
  expected?: string;
  route?: number[];
  strategy?: string;
  blocked?: string;
  recovered?: string;
  rejected?: string;
};
export interface TransferView {
  layout: string;
  start: State;
  goals: readonly number[];
  commands: readonly NativeCommand[];
  step(state: State, id: number): State;
  solved(state: State): boolean;
}

type Engine<V> = (scene: V, remaining: number) => Promise<TransportDecision | undefined>;
const keys = [1, 2, 3, 4].map((i) => ({ action_ref: 'ACTION' + i, data: {} }));
function matches(a: NativeCommand, b: NativeCommand) {
  return (
    a.action_ref === b.action_ref &&
    Object.keys(a.data).length === Object.keys(b.data).length &&
    Object.entries(a.data).every(([key, v]) => v === b.data[key])
  );
}
function forecast(scene: TransferView, route: number[]) {
  let s = scene.start;
  const steps: Step[] = [];
  for (const id of route) {
    if (!Number.isInteger(id) || id < 1 || id > scene.commands.length || scene.solved(s)) return;
    const next = scene.step(s, id);
    if (next === s) return;
    steps.push({ from: pose(s), to: pose(next), push: next.boxes !== s.boxes });
    s = next;
  }
  if (scene.solved(s)) return steps;
}

export function createTransportPortfolio(
  engine?: 'experimental' | Engine<Scene>,
  isolated = false,
): NativeFamily<Offer> {
  const read = (rows: NativeRows) => {
    const scene = readTransport(rows);
    return scene && { ...scene, commands: keys };
  };
  const fallback: Engine<Scene> = async (scene, remaining) => {
    const parallel =
      typeof engine !== 'function' && typeof Worker !== 'undefined'
        ? await parallelTransport(scene, scene.start, remaining, {
            experimentalOnly: engine === 'experimental',
          })
        : undefined;
    if (engine === 'experimental' && !parallel?.result) return;
    const result = parallel?.result ?? planPushes(scene, scene.start);
    if (result.status === 'exhausted') return { deadlock: 'exhaustive', expanded: result.expanded };
    if (result.status !== 'solved') return;
    return { moves: result.moves, strategy: result.strategy, workers: parallel?.stats };
  };
  return createTransferFamily<Scene & TransferView>(
    read,
    typeof engine === 'function' ? engine : undefined,
    (o) =>
      o.available_action_refs.length === 4 &&
      keys.every((c) => o.available_action_refs.includes(c.action_ref)),
    isolated ? undefined : fallback,
  );
}

/** Bind a solver to public controls. A verified suffix can be resumed only
 * while the model, command mapping and observed position remain identical. */
export function createTransferFamily<V extends TransferView>(
  read: (rows: NativeRows) => V | undefined,
  engine?: Engine<V>,
  applicable?: (o: NativeObservation) => boolean,
  fallback?: Engine<V>,
): NativeFamily<Offer> {
  let m: Memory = {};
  function same(rows: NativeRows, p: Offer, position: string) {
    const b = read(rows);
    return !!b && b.layout === p.layout && pose(b.start) === position;
  }
  return {
    id: transportPortfolioId,
    async propose(o, rows, inputs, remaining) {
      if (remaining < 1 || (applicable && !applicable(o))) return null;
      const scene = read(rows);
      if (!scene || scene.solved(scene.start) || m.rejected === scene.layout) return null;
      const position = pose(scene.start);
      const blocked = (strategy: string, expanded: number): Offer => {
        const repeated = m.recovered !== undefined && m.recovered === o.frame_hash;
        m.blocked = o.observation_ref;
        return {
          status: 'blocked',
          kind: transportPortfolioId,
          actions: [],
          steps: [],
          layout: scene.layout,
          route: [],
          strategy,
          reason: repeated ? 'transport_deadlock_after_reset' : sicObservedTransportDeadlock,
          release_authority: false,
          block_unrelated_probe: true,
          recovery_evidence: { expanded, position },
        };
      };
      const decision: TransportDecision | undefined =
        m.layout === scene.layout && m.expected === position && m.route?.length
          ? { moves: m.route, strategy: m.strategy! }
          : typeof engine === 'function'
            ? await engine(scene, remaining)
            : undefined;
      if (decision && 'deadlock' in decision) return blocked(decision.deadlock, decision.expanded);
      let candidate = decision;
      let steps = candidate && forecast(scene, candidate.moves);
      if (!steps || !candidate || candidate.moves.length > remaining) {
        const retry = await fallback?.(scene, remaining);
        if (!retry) return null;
        if ('deadlock' in retry) return blocked(retry.deadlock, retry.expanded);
        if (retry.moves.length > remaining) return null;
        candidate = retry;
        steps = forecast(scene, candidate.moves);
      }
      if (!steps?.length) return null;
      const workers = candidate.workers;
      const actions = candidate.moves.slice(0, 16).map((id) => scene.commands[id - 1]!);
      if (
        actions.some(
          (a) => !o.available_action_refs.includes(a.action_ref) || !inputs.some((c) => matches(a, c)),
        )
      )
        return null;
      // Addressed controls need a visible owner and a stable pixel. Bind
      // the sampled locus once per distinct button within this prefix.
      const witnesses = new Map<NativeCommand, LocusWitness>();
      for (const action of actions) {
        if (action.action_ref !== 'ACTION6' || witnesses.has(action)) continue;
        const { x, y } = action.data;
        if (x === undefined || y === undefined || !o.entities) return null;
        try {
          witnesses.set(
            action,
            await ObservedInputDomain.makeLocusWitness(o, rows, [x, y], {
              reason: 'Observed control for the selected transfer port',
              evidence: [o.observation_ref],
            }),
          );
        } catch (error) {
          if (error instanceof TypeError) return null;
          throw error;
        }
      }
      const id = 'transport/' + o.observation_ref,
        evidence = [o.observation_ref],
        purpose = 'Place each movable load on a distinct matching destination';
      return {
        status: 'proposed',
        kind: transportPortfolioId,
        actions,
        steps: steps.slice(0, actions.length).map((s, i) => {
          const point = witnesses.get(actions[i]!);
          return {
            ...s,
            expected_after: s.to,
            action: actions[i],
            ...(point ? { point_binding: point } : {}),
          };
        }),
        binding: { observation_ref: o.observation_ref, level_epoch: o.level_epoch },
        compositions: [
          {
            id,
            observed: false,
            open_question: purpose,
            relations: ['contributes_to:G_official_completion'],
          },
        ],
        bundle_template: {
          operation_key: 'OP18',
          composition_ref: id,
          objective_ref: 'G_official_completion',
          purpose,
          preconditions: {},
          preserve_refs: [],
          evidence,
          actions,
          outcome_guard: { path: ['value'], contains: id },
        },
        layout: scene.layout,
        route: candidate.moves,
        strategy: candidate.strategy,
        facts: {
          source: o.observation_ref,
          ...(workers ? { workers } : {}),
          loads: scene.start.boxes.length,
          targets: scene.goals.length,
          strategy: candidate.strategy,
          remaining: candidate.moves.length,
        },
      };
    },
    before(p, index, packet) {
      const admitted = same(packet.frame_rows, p, p.steps[index]!.from);
      return { admitted, reason: admitted ? 'transport_support_verified' : 'transport_position_changed' };
    },
    after(p, i, b, a, _, rows) {
      const credit = a.levels_completed > b.levels_completed || a.state === 'WIN';
      const matched = credit || same(rows, p, p.steps[i]!.to);
      return {
        matched,
        seal_prefix: credit || !matched || i + 1 === p.actions.length,
        reason: credit
          ? 'transport_credit'
          : matched
            ? 'transport_transition_verified'
            : 'transport_transition_refuted',
      };
    },
    record(b, a, _, first, rows, p, i) {
      const step = p.steps[i]!;
      const credit = a.levels_completed > b.levels_completed || a.state === 'WIN';
      const matched = credit || same(rows, p, step.to);
      m = credit
        ? {}
        : matched
          ? { layout: p.layout, expected: step.to, route: p.route.slice(i + 1), strategy: p.strategy }
          : { rejected: p.layout };
      return {
        events: [
          {
            kind: 'observed_transport',
            source: b.observation_ref,
            returned: a.observation_ref,
            strategy: p.strategy,
            command: p.actions[i],
            push: step.push,
            matched,
            credit,
          },
        ],
      };
    },
    requestedStopReason(o) {
      return m.blocked === o.observation_ref ? sicObservedTransportDeadlock : null;
    },
    stateAfterLevelReset(o) {
      return { recovered: o.frame_hash };
    },
    state() {
      return structuredClone(m);
    },
    restore(value) {
      m = structuredClone(value) as Memory;
    },
  };
}
