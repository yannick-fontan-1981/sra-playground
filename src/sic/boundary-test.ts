import { rasterComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeCommand, NativeObservation, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ObservedCommandGraph } from './observed-command-frontier.ts';

type Part = ReturnType<typeof rasterComponents>[number];
type Witness = { ref: string; evidence: string; actionTested: string };
export type BoundaryMemory = Witness & { objection?: string };
const inside = (part: Part, width: number, key: string) => {
  const match = /^ACTION6:(\d+),(\d+)$/.exec(key);
  if (!match) return false;
  const x = Number(match[1]), y = Number(match[2]);
  return x < width && part.pixels.includes(y * width + x);
};

// A thin mark between disjoint fields. Require actual 4-neighbours along
// its whole length, not just intersecting bounding boxes.
function boundaries(rows: NativeRows) {
  const width = rows[0]!.length;
  const parts = rasterComponents(rows);
  const at: Part[] = [];
  for (const part of parts) for (const p of part.pixels) at[p] = part;
  return parts.flatMap(mark => {
    const [l,t,r,b] = mark.bbox;
    if ((l === r) === (t === b) || !l || !t || r+1 >= width || b+1 >= rows.length) return [];
    const delta = l === r ? 1 : width;
    const start = t * width + l;
    const a = at[start-delta]!, c = at[start+delta]!;
    if (a === c || a.color !== c.color || a.color === mark.color ||
        !mark.pixels.every(p => at[p-delta] === a && at[p+delta] === c)) return [];
    const [x,y,u,v] = a.bbox, [i,j,k,h] = c.bbox;
    if (u-x !== k-i || v-y !== h-j || (delta === 1 ? y !== j || u+2 !== i : x !== i || v+2 !== j)) return [];
    const size = (u-x+1)*(v-y+1);
    if (Math.min(a.pixels.length,c.pixels.length)*2 <= size ||
        mark.pixels.length >= (delta === 1 ? v-y+1 : u-x+1)) return [];
    return [{ mark, a, c, delta }];
  });
}

export function observeBoundary(prior: BoundaryMemory | undefined, command: NativeCommand,
  before: NativeObservation, after: NativeObservation, rows: NativeRows, next: NativeRows): BoundaryMemory | undefined {
  const ref = before.observation_ref, evidence = after.observation_ref;
  if (!ref || !evidence || ref === evidence || command.action_ref !== 'ACTION6' ||
      !before.available_action_refs.includes('ACTION6') ||
      before.available_action_refs.some(k => k !== 'ACTION6' && k !== 'ACTION7') ||
      [...before.available_action_refs].sort().join() !== [...after.available_action_refs].sort().join()) return;
  // Credit can replace the whole display. It cannot verify a local effect.
  if (after.levels_completed === before.levels_completed + 1) return prior;
  if (before.level_epoch !== after.level_epoch || before.state !== after.state ||
      before.levels_completed !== after.levels_completed) return;
  const {x,y} = command.data;
  if (x === undefined || y === undefined || !Number.isInteger(x) || !Number.isInteger(y) || (!prior && before.frame_hash === after.frame_hash)) return prior;
  const width = rows[0]!.length;
  const actionTested = 'ACTION6:' + x + ',' + y;
  // Only a line can be a separating mark. Avoid a full segmentation
  // for a click inside a solid region or on a single pixel.
  const ink = rows[y]?.[x];
  const horizontal = rows[y]?.[x-1] === ink || rows[y]?.[x+1] === ink;
  const vertical = rows[y-1]?.[x] === ink || rows[y+1]?.[x] === ink;
  if (ink === undefined || horizontal === vertical) return prior;
  const seam = boundaries(rows).find(s => inside(s.mark,width,actionTested));
  if (!seam) return prior;
  const { mark, a, delta } = seam;
  const same = (p: number) => next[Math.floor(p/width)]?.[p%width] === a.color;
  // Changed neighbours make this local prediction unreadable.
  if (!mark.pixels.every(p => same(p-delta) && same(p+delta))) return;
  if (mark.pixels.every(same)) return { ref, evidence, actionTested };
  return prior && { ...prior, objection: evidence };
}

export function testBoundary(memory: BoundaryMemory | undefined, tied: readonly string[], graph: ObservedCommandGraph,
  source: string, rows: NativeRows) {
  const original = tied[0];
  if (!original || !original.startsWith('ACTION6:') || memory?.objection) return;
  const edges = (graph[source] ?? []).filter(e => e.destination === source && e.evidence && e.action.startsWith('ACTION6:'));
  if (!memory && edges.length < 2) return;
  const width = rows[0]!.length;
  const seams = boundaries(rows);
  const possible = seams.flatMap(({mark,a,c}) => {
    const action = tied.find(k => inside(mark,width,k));
    if (!action) return [];
    const left = edges.find(e => inside(a,width,e.action));
    const right = edges.find(e => inside(c,width,e.action));
    if (!memory && (!left || !right || left.evidence === right.evidence)) return [];
    // Two quiet fields do not distinguish a single control (which can
    // operate elsewhere) from a partition. Require a repeated marking
    // along this same boundary before overriding other pending tests.
    // A confirmed join can transfer to an isolated mark.
    if (!memory && !seams.some(s => s.a === a && s.c === c && s.mark !== mark &&
        s.mark.color === mark.color && s.mark.pixels.length === mark.pixels.length)) return [];
    return [{ action, mark: mark.bbox, sides: [a.bbox,c.bbox], left, right }];
  });
  const first = possible[0];
  if (!first || first.action === original) return;
  const witness = memory ?? { ref: first.left!.evidence, evidence: first.right!.evidence, actionTested: first.left!.action };
  return { ...witness, action: first.action, original, boundary: {
    mode: memory ? 'reuse' as const : 'probe' as const, mark:first.mark, sides:first.sides, alternatives: possible.length,
    ...(memory ? {} : { otherTest:first.right!.action }),
  }};
}
export type BoundaryTest = NonNullable<ReturnType<typeof testBoundary>>;
