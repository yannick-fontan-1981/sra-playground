import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import type { Coherence } from './coherence-library.ts';
import { review } from './inner-voice-common.ts';
import type { RelayModel, RelayState, RelayStep } from './observed-relay-plan.ts';
import {
  constructionOrders,
  enablingDeposit,
  type ConstructionEvidence,
} from './relay-construction-order.ts';
import { deliveryGuide, projectionSize } from './relay-placement-costs.ts';
import { relaySuffix } from './relay-requirements.ts';

type Receipt = { site: number; before: string; after: string; remaining: number };
type Alternatives = NonNullable<Awaited<ReturnType<typeof constructionOrders>>>;
type Forecast = {
  steps: Alternatives['proposals'][number]['steps'];
  route: RelayStep[];
  expanded: number;
  gestures: number;
};

// The relaxed order is only a proposal. Review *complete* physical paths,
// counting every change of actor, before choosing between competing orders.
export async function planConstruction(
  m: RelayModel,
  s: RelayState,
  proof: ConstructionEvidence,
  remaining: number,
  host?: NativeExecution,
) {
  if (
    !Number.isSafeInteger(remaining) ||
    remaining < 1 ||
    m.activeActor === undefined ||
    s.actors[m.activeActor] === undefined ||
    projectionSize(m.floor.size, 1) > 600000
  )
    return;
  const options = await constructionOrders(m, s, proof, host);
  if (!options?.proposals.length || host?.signal?.aborted) return;
  const candidates: Forecast[] = [];
  let projected = 0,
    tried = 0;
  for (const { steps } of options.proposals) {
    const order = steps.map((d) => d.site);
    const size = projectionSize(m.floor.size, order.length);
    if (projected + size > 600000 || tried >= 8) break;
    projected += size;
    const rank = await deliveryGuide(m, order, host);
    if (!rank || host?.signal?.aborted) return;
    tried++;
    const result = await relaySuffix(
      m,
      s,
      remaining,
      {
        rank,
        permits: ({ before, after }) =>
          after.supports.length === before.supports.length ||
          (after.supports.length === before.supports.length + 1 &&
            after.supports.includes(order[before.supports.length]!)),
        nodes: 24000,
        width: 128,
      },
      host,
    );
    if (host?.signal?.aborted) return;
    if (result?.status !== 'witness' || result.cost === undefined || !result.path.length) continue;
    const route = result.path.map((t) => t.command),
      last = route.at(-1)!.after;
    if (last.supports.length !== steps.length || !order.every((site) => last.supports.includes(site)))
      continue;
    candidates.push({ steps, route, expanded: result.expanded, gestures: result.cost });
  }
  if (!candidates.length) return;
  const claims = candidates.map(({ route, steps, gestures }, i) => ({
    id: 'delivery/' + i,
    needs: ['stock', 'placement', 'pull'],
    tested: true,
    witness:
      gestures <= remaining &&
      route.every(
        ({ after: z }) =>
          z.loads.length + z.supports.length === s.loads.length &&
          steps.slice(0, z.supports.length).every((step) => z.supports.includes(step.site)),
      ),
  }));
  const verification = review({
    premises: { stock: !!options.stock, placement: !!proof.push, pull: !!proof.pull },
    claims,
    goal: claims[0]!.id,
    boundary: true,
    handled: false,
  });
  const admissible = candidates.filter((_, i) => verification.propose.keep.includes(claims[i]!.id));
  const chosen = admissible.sort((a, b) => a.gestures - b.gestures)[0];
  if (!chosen) return;
  const { route, steps, expanded, gestures } = chosen;
  const questions = [
    options.stock,
    ...steps.flatMap((step) => enablingDeposit(proof.source, step.site) ?? []),
  ];
  if (questions.length !== 1 + 2 * steps.length) return;
  const rules = [...new Set(questions.map((q) => q.id as Coherence))];
  return {
    route,
    reason: {
      source: proof.source,
      rules,
      gestures,
      expanded,
      construction: {
        proof,
        stock: s.loads.length,
        steps,
        questions,
        receipts: [] as Receipt[],
        visited: options.visited,
        alternatives: options.proposals.length,
        tried,
        partial: options.truncated || tried < options.proposals.length,
        projected,
        reviewed: verification.verdicts,
        costs: candidates.map((c) => c.gestures),
      },
    },
  };
}
export type Construction = NonNullable<Awaited<ReturnType<typeof planConstruction>>>['reason'];

// Consume an actual receipt only after the actors and all moving objects
// have been compared with the prediction. Occlusion alone is not a receipt.
export function checkConstruction(
  reason: Construction,
  step: RelayStep,
  actual: RelayState | undefined,
  before: string,
  after: string,
) {
  const { stock, steps, receipts } = reason.construction;
  const k = receipts.length;
  if (
    !actual ||
    !before ||
    !after ||
    before === after ||
    after === reason.source ||
    receipts.some((r) => r.after === after || r.before === after) ||
    step.before.supports.length !== k ||
    !receipts.every((r) => step.before.supports.includes(r.site)) ||
    actual.loads.length + actual.supports.length !== stock ||
    !(['actors', 'loads', 'supports', 'reflectors'] as const).every(
      (key) => actual[key].join() === step.after[key].join(),
    ) ||
    !receipts.every((r) => actual.supports.includes(r.site))
  )
    return false;
  if (actual.supports.length === k) return true;
  const next = steps[k];
  if (
    !next ||
    actual.supports.length !== k + 1 ||
    !actual.supports.includes(next.site) ||
    step.before.supports.includes(next.site) ||
    step.before.loads.length !== actual.loads.length + 1
  )
    return false;
  receipts.push({ site: next.site, before, after, remaining: actual.loads.length });
  return true;
}
