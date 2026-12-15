import type { NativeExecution } from '../logos-engine/v6-native-types.ts';
import { expectationFor } from './expected-coherences.ts';
import { missingFloorForPair } from './inner-voice-passage.ts';
import { accessibleCells, conservedStock, distance } from './relay-requirements.ts';
import type { RelayModel, RelayState } from './observed-relay-plan.ts';

export type ConstructionEvidence = { source: string; deposit: string; push: string; pull: string };
type Milestone = { site: number; stance: number; need: number; options: number[] };
type Order = { steps: Milestone[]; remaining: number };
const axes = [1, -1, 64, -64];

// Project one freely chosen load. The builder must reach the correct side
// without walking through it. A pull requires both the stance and the exit.
// The other loads and the exact approach by the puller are deliberately
// relaxed. Repeated use of one load is ruled out by the full search.
export function reachableDeposits(
  m: RelayModel,
  loads: readonly number[],
  floor: Set<number>,
  origin: number,
) {
  const attempts = loads.map((l) => [origin, l] as const);
  const result = new Map<number, Set<number>>(),
    seen = new Set<number>();
  const key = (p: number, l: number) => p * 4096 + l;
  for (const [p, l] of attempts) {
    if (p === l || seen.has(key(p, l))) continue;
    const zone = accessibleCells(p, floor, new Set([l]), []).reached;
    for (const a of zone) seen.add(key(a, l));
    for (const axis of axes) {
      const cell = l + axis;
      if (distance(cell, l) !== 1) continue;
      if (zone.has(l - axis) && distance(l - axis, l) === 1) {
        if (floor.has(cell)) attempts.push([l, cell]);
        else if (m.water.has(cell)) {
          const placements = result.get(cell) ?? new Set();
          placements.add(l);
          result.set(cell, placements);
        }
      }
      if (!floor.has(cell) || !floor.has(cell + axis) || distance(cell, cell + axis) !== 1) continue;
      for (const a of zone)
        if (a !== cell && a !== cell + axis && !seen.has(key(a, cell))) attempts.push([a, cell]);
    }
  }
  return result;
}
export function enablingDeposit(source: string, site: number) {
  const condition = 'stand/' + site,
    use = 'occupy/' + site,
    make = 'deposit/' + site;
  const product = ['produit', make, condition],
    need = ['requiert', use, condition];
  const continuation = expectationFor('C21', source, product, need);
  const missing = continuation && expectationFor('C28', source, product, need, ['manque', condition]);
  if (continuation && missing) return [continuation, missing] as const;
}

// Search construction orders, including new stances that initially do not
// reduce the number of missing cells. Two paths with the same purchased
// floor and reachable component merge only here, never in physical search.
export async function constructionOrders(
  m: RelayModel,
  s: RelayState,
  proof: ConstructionEvidence,
  host?: NativeExecution,
  limit = 8192,
) {
  const builder = m.capacity.findIndex((n) => n > 0);
  if (
    !proof.source ||
    !proof.deposit ||
    !proof.push ||
    !proof.pull ||
    !s.loads.length ||
    m.goals.length !== 2 ||
    s.actors.length !== 2 ||
    new Set([...s.actors, ...s.loads]).size !== 2 + s.loads.length ||
    new Set(m.goals).size !== 2 ||
    builder < 0 ||
    !m.pull?.[1 - builder] ||
    m.pull[builder] ||
    m.capacity[1 - builder] ||
    m.gates.length ||
    m.arms.length ||
    s.subjects?.length ||
    s.supports.length ||
    s.reflectors.length ||
    !m.water.size ||
    !m.floor.size ||
    ![...s.actors, ...s.loads, ...m.goals].every((p) => m.floor.has(p)) ||
    [...m.water].some((p) => m.floor.has(p))
  )
    return;
  const root = s.actors[builder]!;
  const stock = conservedStock(s, proof);
  if (!stock) return;
  const start = accessibleCells(root, m.floor, new Set(), []).reached;
  if (![...s.actors, ...s.loads].every((c) => start.has(c)) || m.goals.every((g) => start.has(g))) return;
  const seen = new Set<string>(),
    questions = new Map<number, ReturnType<typeof enablingDeposit>>();
  const proposals: Order[] = [];
  let pruned = 0,
    expanded = 0,
    truncated = false;
  const agenda: { stance: number; steps: Milestone[] }[] = [{ stance: root, steps: [] }];
  while (agenda.length) {
    if (host?.signal?.aborted) return;
    const { stance, steps } = agenda.pop()!;
    const paid = steps.map((x) => x.site).sort((a, b) => a - b);
    const floor = new Set([...m.floor, ...paid]);
    const room = accessibleCells(stance, floor, new Set(), []).reached;
    const id = paid.join(',') + '@' + Math.min(...room);
    if (seen.has(id)) continue;
    if (seen.size >= limit) {
      truncated = true;
      break;
    }
    if (seen.size % 64 === 0 && host) await host.yieldControl();
    if (host?.signal?.aborted) return;
    seen.add(id);
    const remaining = s.loads.length - steps.length;
    const need = missingFloorForPair(floor, m.water, stance, m.goals);
    if (need > remaining) {
      pruned++;
      continue;
    }
    if (!need) {
      proposals.push({ steps, remaining });
      continue;
    }
    expanded++;
    const moves = reachableDeposits(m, s.loads, floor, stance);
    const options = [...moves.keys()];
    for (const [site, positions] of [...moves].reverse()) {
      if (!questions.has(site)) questions.set(site, enablingDeposit(proof.source, site));
      if (!questions.get(site)) continue;
      for (const position of [...positions].reverse())
        agenda.push({ stance: position, steps: [...steps, { site, stance: position, need, options }] });
    }
  }
  return {
    proposals: proposals.sort((a, b) => b.remaining - a.remaining),
    expanded,
    pruned,
    truncated,
    visited: seen.size,
    stock,
  };
}
