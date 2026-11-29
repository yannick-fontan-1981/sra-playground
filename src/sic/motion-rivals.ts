/** Candidate command permutations after an observed displacement contradicts the current map.
 * Indices name axes in the caller's public order. A stationary observation can eliminate a
 * mapping only when the predicted destination was known open. */
export interface MotionRivals {
  maps: number[][];
  evidence: string[];
  probes: number;
}
function permutations(prefix: number[], remaining: number[]): number[][] {
  if (!remaining.length) return [prefix];
  return remaining.flatMap(value => permutations([...prefix,value], remaining.filter(i => i !== value)));
}
const catalogue = permutations([], [0,1,2,3]);
export function reviseMotion(prior: MotionRivals | undefined, action: number, observed: number, open: readonly boolean[], evidence: string): MotionRivals {
  const candidates = prior?.maps ?? catalogue;
  if (prior?.evidence.includes(evidence)) return prior;
  const maps = candidates.filter(map => observed < 0 ? !open[map[action]!] : map[action] === observed);
  if (prior && maps.length === candidates.length) return {...prior};
  return { maps, evidence: [...(prior?.evidence ?? []), evidence], probes: prior?.probes ?? 0 };
}
export function nextMotionProbe(state: MotionRivals, open: readonly boolean[]) {
  if (state.maps.length < 2 || state.probes >= 3) return;
  let best = state.maps.length, choice: number | undefined;
  for (let i=0;i<4;i++) {
    const groups = new Map<number,number>();
    for (const map of state.maps) {
      const axis = map[i]!;
      const outcome = open[axis] ? axis : -1;
      groups.set(outcome,(groups.get(outcome) ?? 0)+1);
    }
    const worst = Math.max(...groups.values());
    if (worst < best) { best = worst; choice = i; }
  }
  return choice;
}
export function agreedMotion(state: MotionRivals, action: number) {
  const axis = state.maps[0]?.[action];
  return axis !== undefined && state.maps.every(map => map[action] === axis) ? axis : undefined;
}
