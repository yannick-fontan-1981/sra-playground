import type { PushSpace } from './push-portfolio.ts';
import type { State } from './push-step.ts';

// A diagonal of isolated, empty squares is bounded by pairs of obstacles.
// Only an inward push can change it first. Forget everything on the side
// that opened up, and prove the still-closed interval impossible. An
// unproved interval (including an overlong one) must remain searchable.
export function diagonalChain({ floor, directions, goals }: PushSpace) {
  const targets = new Set(goals);
  const [x, y] = directions.filter((d) => d > 0);
  if (!x || !y || x === y || directions.length !== 4 || !directions.includes(-x) || !directions.includes(-y))
    return (_s: State) => false;
  return ({ boxes, player }: State) => {
    const loads = new Set(boxes);
    const occupied = (p: number) => !floor.has(p) || loads.has(p);
    const inner = (p: number) => p !== player && !occupied(p) && directions.every((d) => occupied(p + d));
    const candidates = new Set<number>();
    // Nontrivial chains have at least one box as a cap or in a pair.
    for (const b of boxes) {
      if (targets.has(b)) continue;
      for (const d of directions) candidates.add(b + d);
      for (const d of [x + y, x - y, y - x, -x - y]) candidates.add(b + d);
    }
    for (const p of candidates)
      if (inner(p)) {
        for (const v of [y, -y]) {
          const step = x + v;
          let first = p;
          while (inner(first - step) && (floor.has(first - x) || floor.has(first - v))) first -= step;
          const movable: boolean[] = [],
            bad: number[] = [0];
          let q = first;
          for (;;) {
            const a = q - x,
              b = q - v;
            movable.push(loads.has(a) || loads.has(b));
            bad.push(
              bad.at(-1)! + Number((loads.has(a) && !targets.has(a)) || (loads.has(b) && !targets.has(b))),
            );
            if (!inner(q) || (!floor.has(a) && !floor.has(b) && q !== first) || movable.length > 24) break;
            q += step;
          }
          const n = movable.length - 1;
          if (!n || n > 24 || (inner(q) && (floor.has(q - x) || floor.has(q - v)))) continue;
          const left = first - step,
            right = q;
          if (
            (!occupied(left) && (floor.has(first - x) || floor.has(first - v))) ||
            (!occupied(right) && (floor.has(q - x) || floor.has(q - v)))
          )
            continue;
          // [i,j] includes pairs i..j, with empty squares i..j-1.
          // i=j is a frozen 2x2. Interior caps contain the last pushed load.
          const dead = Array.from({ length: n + 1 }, () => new Uint8Array(n + 1));
          for (let width = 0; width <= n; width++)
            for (let i = 0; i + width <= n; i++) {
              const j = i + width;
              const obligation =
                bad[j + 1] !== bad[i] ||
                ((i > 0 || loads.has(left)) && !targets.has(first + (i - 1) * step)) ||
                ((j < n || loads.has(right)) && !targets.has(first + j * step));
              if (!obligation) continue;
              dead[i]![j] = 1;
              for (let k = i; k < j; k++) {
                if ((movable[k] && !dead[k + 1]![j]) || (movable[k + 1] && !dead[i]![k])) {
                  dead[i]![j] = 0;
                  break;
                }
              }
            }
          if (dead[0]![n]) return true;
        }
      }
    return false;
  };
}
