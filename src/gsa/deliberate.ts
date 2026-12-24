import type { Board } from '../sic/context-board.ts';
import { move as advance } from './contact-motion.mjs';
import { contactLibrary } from '../sic/contact-library.ts';
import { expectedCoherences } from '../sic/expected-coherences.ts';
import { contributions, jointObjective } from '../sic/algebra/causal-contribution.ts';
import { deliveryPlan, projectRear } from './delivery.ts';
import { rendezvous } from './dependencies.ts';
const transit = (b: Board, d: number) =>
  d ? advance(b, { actor: b.active, axis: d }) : { ...b, active: (b.active + 1) % b.positions.length };
export function simulate(b: Board, steps: number[]) {
  let end = b;
  for (const d of steps) {
    const next = transit(end, d);
    if (!next) break;
    end = next;
  }
  return end;
}
function values(b: Board) {
  const out: Record<string, boolean> = {};
  b.grid.roles.forEach((r, i) => {
    if (!b.delivery || b.delivery.arrivals.includes(i)) out['arrival/' + i] = b.positions[i] === r.goal;
    for (const n of b.delivery?.targets[i] ?? []) out['delivery/' + i + '/' + n] = b.cells[n] === r.load;
  });
  return out;
}
// The suffix remains fixed. An interrupted counterfactual ends at the
// last legal pose. This is a model prediction, not an experimental credit.
export function relevance(b: Board, steps: number[], source: string, limit: number) {
  const start = values(b),
    criteria = Object.keys(start);
  const goal = jointObjective(source, criteria);
  if (!goal || !steps.length) return;
  const move = String(steps[0]),
    end = simulate(b, steps),
    withheld = simulate(b, steps.slice(1));
  const outcome = (s: Board, cost: number) => ({ source, values: values(s), cost });
  const scores = contributions(
    goal,
    outcome(b, 0),
    [{ input: move, applied: outcome(end, steps.length), withheld: outcome(withheld, steps.length - 1) }],
    limit,
  );
  const result = scores?.[0];
  if (result?.score == null) return;
  const facts = criteria.flatMap((c) => [
    ['critère', 'goal', c],
    ['requiert', 'goal', c],
    [start[c] ? 'satisfaite' : 'insatisfaite', 'goal', c],
    [start[c] ? 'acquis' : 'reste', 'goal', c],
    ...(!start[c] ? [['manque', c]] : []),
  ]);
  for (const c of result.gained) facts.push(['produit', move, c]);
  const active = new Set(
    Array.from(
      expectedCoherences(
        source,
        facts.map((terms) => ({ source, terms })),
      ),
      (q) => q.id,
    ),
  );
  const completed = Object.values(values(end)).every(Boolean);
  return {
    score: result.score,
    criteria,
    gained: result.gained,
    lost: result.lost,
    completed,
    coherences: [...active],
  };
}
export function alternatives(b: Board, budget: number, source: string, fold?: number) {
  const candidates: {
    board: Board;
    steps: number[];
    proof: ReturnType<typeof projectRear>;
    actor?: number;
    score: ReturnType<typeof relevance>;
    rank: number;
  }[] = [];
  const generate = (board: Board, actor?: number) => {
    const steps = board.delivery
      ? deliveryPlan(board, budget, actor === undefined ? 16500 : 12500)
      : rendezvous(board, budget);
    if (!steps?.length) return;
    const score = relevance(board, steps, source, budget);
    if (score && !score.completed) return;
    const proof =
      fold !== undefined && actor !== undefined ? projectRear(board, steps, fold, actor) : undefined;
    candidates.push({
      board,
      steps,
      proof,
      actor,
      score,
      rank: (score?.score ?? 0) - steps.length + (proof ? 1 : 0),
    });
  };
  generate(b);
  if (!candidates.length && b.delivery?.support)
    for (const [actor, t] of b.delivery.targets.entries()) {
      if (!t.length || b.delivery.pulls?.includes(actor)) continue;
      generate(contactLibrary.revise.run(b, { actor, mode: 'pull' }), actor);
    }
  candidates.sort((a, b) => b.rank - a.rank);
  const chosen = candidates[0];
  return chosen && { ...chosen, choices: candidates.length };
}
