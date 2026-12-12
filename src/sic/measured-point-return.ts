import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, sentences, site, type Clause } from './reasoning-english.ts';

const natural = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const pair = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(natural);
const at = (p: NativePoint) => site(p[0]+1, p[1]+1, 'pixel');

// Only an isolated translation with a measured, contiguous reserve can establish
// a new cost. A click or a matching net pixel count is not enough.
export function measuredPointReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  {before, after}: {before: NativeRows; after: NativeRows}): Clause | undefined {
  const { actor, to, reserve, contact, cost } = choice.facts;
  const layout = choice.facts.layout as Record<string, unknown> | undefined;
  if (!layout || contact !== false || !pair(actor) || !pair(to) || !pair(receipt.clickPosition)
    || actor.join() === to.join() || to.join() !== receipt.clickPosition.join() || !natural(reserve)
    || !['point.measure_range_and_cost','point.farthest_admissible_direct_step'].includes(choice.criterion)
    || receipt.nativeCheck?.family !== 'sic_verify_measured_point_access' || receipt.command !== 6
    || !receipt.nativeCheck.matched || receipt.nativeCheck.reason !== 'point_landing_observed'
    || receipt.fromLevel !== receipt.toLevel || !before.length || before.length !== after.length) return;
  const { color, side, reserveColor, reserve: bar } = layout;
  if (!natural(color) || !natural(side) || !natural(reserveColor) || !(side % 2)
    || !Array.isArray(bar) || bar.length !== 4 || !bar.every(natural)) return;
  const [left,y,right,bottom] = bar as [number,number,number,number];
  if (y !== bottom || right < left || right >= (before[y]?.length ?? 0) || reserve > right-left+1) return;
  const half = (side-1)/2;
  const inside = (x: number, row: number, p: NativePoint) => Math.abs(x-p[0]) <= half && Math.abs(row-p[1]) <= half;
  if ([actor,to].some(([x,r]) => x < half || r < half || r+half >= before.length || x+half >= before[0]!.length
      || Math.abs(r-y) <= half)) return;
  let remaining = 0;
  for (let row=0; row<before.length; row++) {
    const a=before[row]!, b=after[row];
    if (!b || b.length !== a.length || a.length !== before[0]!.length) return;
    for (let x=0; x<a.length; x++) {
      if (row===y && x>=left && x<=right) {
        if ((a[x]===reserveColor) !== (x-left<reserve)) return;
        if (b[x]===reserveColor) {
          if (x-left!==remaining++) return;
        } else if (x-left>=reserve && b[x]!==a[x]) return;
        continue;
      }
      const was=inside(x,row,actor), now=inside(x,row,to);
      if (was || now) {
        if ((a[x]===color)!==was || (b[x]===color)!==now) return;
      } else if (a[x]!==b[x]) return;
    }
  }
  const used = reserve-remaining;
  if (used<=0 || cost!==null && cost!==used) return;
  return sentences(action('move', {subject:noun('square',{ink:color}), origin:at(actor),
    destination:{preposition:'to',term:at(to)}, tense:'past'}),
    action('shorten', {subject:noun('bar',{ink:reserveColor,location:at([left,y])}), tense:'past',
      destination:{preposition:'by',term:count('pixel',used)}}),
    action('have', {subject:noun('reserve'),object:count('pixel',remaining)}));
}
