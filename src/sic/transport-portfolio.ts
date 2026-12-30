import { readTransport, pose, type Scene } from '../gsa/observed-transport.ts';
import { parallelTransport } from '../gsa/parallel-transport.ts';
import type { Report } from '../gsa/search-coordinator.ts';
import { planPushes } from '../gsa/push-portfolio.ts';
import {
  sicObservedTransportDeadlock,
  type NativeFamily,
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
type Candidate = { moves: number[]; strategy: string; workers?: Report };
export type TransportDecision = Candidate | { deadlock: string; expanded: number };

function forecast(scene: Scene, route: number[]) {
  let s = scene.start;
  const steps: Step[] = [];
  for (const id of route) {
    if (!Number.isInteger(id) || id < 1 || id > 4 || scene.solved(s)) return;
    const next = scene.step(s, id);
    if (next === s) return;
    steps.push({ from: pose(s), to: pose(next), push: next.boxes !== s.boxes });
    s = next;
  }
  if (scene.solved(s)) return steps;
}

function same(rows: NativeRows, p: Offer, position: string) {
  const b = readTransport(rows);
  return !!b && b.layout === p.layout && pose(b.start) === position;
}
export function createTransportPortfolio(
  engine?: 'experimental' | ((scene: Scene, remaining: number) => Promise<TransportDecision | undefined>),
  isolated = false,
): NativeFamily<Offer> {
  let m: Memory = {};
  return {
    id: transportPortfolioId,
    async propose(o, rows, inputs, remaining) {
      if (
        remaining < 1 ||
        o.available_action_refs.length !== 4 ||
        ![1, 2, 3, 4].every((i) => o.available_action_refs.includes('ACTION' + i))
      )
        return null;
      const scene = readTransport(rows);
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
      let candidate: Candidate | undefined = decision;
      let workers = candidate?.workers;
      let steps = candidate && forecast(scene, candidate.moves);
      if (!steps || !candidate || candidate.moves.length > remaining) {
        if (isolated) return null;
        const parallel =
          typeof engine !== 'function' && typeof Worker !== 'undefined'
            ? await parallelTransport(scene, scene.start, remaining, {
                experimentalOnly: engine === 'experimental',
              })
            : undefined;
        workers = parallel?.stats;
        // An isolated experiment must never borrow a compact or default solution.
        if (engine === 'experimental' && !parallel?.result) return null;
        const result = parallel?.result ?? planPushes(scene, scene.start);
        if (result.status === 'exhausted') {
          return blocked('exhaustive', result.expanded);
        }
        if (result.status !== 'solved' || result.moves.length > remaining) return null;
        candidate = { moves: result.moves, strategy: result.strategy };
        steps = forecast(scene, candidate.moves);
      }
      if (!steps?.length) return null;
      const actions = candidate.moves.slice(0, 16).map((id) => ({ action_ref: 'ACTION' + id, data: {} }));
      if (actions.some((a) => !inputs.some((c) => c.action_ref === a.action_ref))) return null;
      const id = 'transport/' + o.observation_ref,
        evidence = [o.observation_ref],
        purpose = 'Place each movable load on a distinct matching destination';
      return {
        status: 'proposed',
        kind: transportPortfolioId,
        actions,
        steps: steps
          .slice(0, actions.length)
          .map((s, i) => ({ ...s, expected_after: s.to, action: actions[i] })),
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
