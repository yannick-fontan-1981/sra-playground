/** Minimum cost of assigning distinct positions to observed destinations. */
export function minimumAssignment(positions: readonly number[], targets: readonly ReadonlyMap<number, number>[],
  missingCost = Infinity): number {
  if (positions.length < targets.length) return Infinity;
  if (!targets.length) return 0;
  if (targets.length === 2 && positions.length === 2) {
    const cost = (target: number, position: number) => targets[target]!.get(positions[position]!) ?? missingCost;
    return Math.min(cost(0, 0) + cost(1, 1), cost(0, 1) + cost(1, 0));
  }
  const targetPotential = Array<number>(targets.length + 1).fill(0);
  const positionPotential = Array<number>(positions.length + 1).fill(0);
  const owner = Array<number>(positions.length + 1).fill(0);
  for (let target = 1; target <= targets.length; target++) {
    owner[0] = target;
    let position = 0;
    const used = Array<boolean>(positions.length + 1).fill(false);
    const slack = Array<number>(positions.length + 1).fill(Infinity);
    const previous = Array<number>(positions.length + 1).fill(0);
    do {
      used[position] = true;
      const reserved = owner[position]!;
      let step = Infinity, next = 0;
      for (let candidate = 1; candidate <= positions.length; candidate++) {
        if (used[candidate]) continue;
        const cost = targets[reserved - 1]!.get(positions[candidate - 1]!) ?? missingCost;
        const reduced = cost - targetPotential[reserved]! - positionPotential[candidate]!;
        if (reduced < slack[candidate]!) {
          slack[candidate] = reduced;
          previous[candidate] = position;
        }
        if (slack[candidate]! < step) {
          step = slack[candidate]!;
          next = candidate;
        }
      }
      if (!Number.isFinite(step)) return Infinity;
      for (let candidate = 0; candidate <= positions.length; candidate++) {
        if (used[candidate]) {
          const row = owner[candidate]!;
          targetPotential[row] = targetPotential[row]! + step;
          positionPotential[candidate] = positionPotential[candidate]! - step;
        } else slack[candidate] = slack[candidate]! - step;
      }
      position = next;
    } while (owner[position] !== 0);
    while (position !== 0) {
      const parent = previous[position]!;
      owner[position] = owner[parent]!;
      position = parent;
    }
  }
  return 0 - positionPotential[0]!;
}
