import type { NativePoint, NativeRows, NativeBox } from '../logos-engine/v6-native-types.ts';
import { measureCoupledPairs, type CoupledPairBox } from '../logos-engine/v6-coupled-pair-observation.ts';
import { supportParts } from '../logos-engine/v6-support-measurements.ts';
import { action, noun, reference, sentences, site, termList } from './reasoning-english.ts';
import { measureSlideBoundarySample } from './slide-boundary.ts';

const point = ([y, x]: CoupledPairBox): NativePoint => [x, y];
const xy = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const directions: NativePoint[] = [[0,-1],[0,1],[-1,0],[1,0]];

// The game can highlight a different side of the border on each command.
// Require four straight runs around the interior, allowing their inks to differ.
function enclosed(rows: NativeRows, [l,t,r,b]: NativeBox) {
  const stripe = (v: number[]) => v.length > 0 && v.every(a => a === v[0]);
  return l > 0 && t > 0 && r + 1 < rows[0]!.length && b + 1 < rows.length
    && [t-1,b+1].every(y => stripe(rows[y]!.slice(l,r+1)))
    && [l-1,r+1].every(x => stripe(rows.slice(t,b+1).map(row => row[x]!)));
}

// Both single and paired tracks must visit one measured edge, then the
// opposite edge on the following frame, without a gap or a change of lane.
export function measuredTrackEdge(before:NativeRows, rows:readonly NativeRows[], path:NativePoint[],
  size:number, direction:NativePoint, anchor:NativePoint) {
  const axis = direction[0] ? 0 : 1, lane = 1-axis;
  if (!path.length || path.some(at => at[lane] !== path[0]![lane])) return;
  const possible = supportParts(before).flatMap(({bbox: {left,top,right,bottom}}) => {
    const bounds: NativeBox = [left,top,right,bottom];
    const [x,y] = anchor;
    if (x < left || y < top || x+size-1 > right || y+size-1 > bottom
      || (x-left)%size || (y-top)%size || !enclosed(before,bounds)) return [];
    const sample = measureSlideBoundarySample(path,bounds,size,size,direction);
    if (!sample || !sample.beforeIndex || !rows.every(r => enclosed(r,bounds))) return [];
    // Reject skipped frames, second crossings and displacements against the input.
    if (path.some((at, i) => i > 0 && i !== sample.afterIndex && !same(path[i-1]!,at)
      && at[axis] - path[i-1]![axis] !== size * direction[axis])) return [];
    return [sample];
  });
  if (possible.length !== 1) return;
  return possible[0];
}

export function pairedCrossing(previous: unknown, command: number, before: NativeRows, after: NativeRows, frames: readonly NativeRows[]) {
  const initial = measureCoupledPairs(before).find(p => JSON.stringify(p.boxes) === JSON.stringify(previous));
  const direction = directions[command-1];
  if (!initial || !direction || frames.length < 3) return;
  const {size, value, boxes} = initial;
  const axis = direction[0] ? 0 : 1, perpendicular = 1-axis;
  const start = boxes.map(point);
  if (start[0]![perpendicular] === start[1]![perpendicular]) return;
  const rows = [...frames,after], tracks = start.map(at => [at]);
  for (const frame of rows) {
    const p = measureCoupledPairs(frame).find(p => p.size === size && p.value === value);
    if (!p) return;
    for (const track of tracks) {
      const hits = p.boxes.map(point).filter(at => at[perpendicular] === track[0]![perpendicular]);
      if (hits.length !== 1) return;
      track.push(hits[0]!);
    }
  }
  const fixed = tracks.find(t => t.every(at => same(at,t[0]!)));
  const path = tracks.find(t => t !== fixed);
  if (!fixed || !path || !same(path.at(-2)!,path.at(-1)!)) return;
  path.pop(); // The settled board is not an extra animation frame.
  const edge = measuredTrackEdge(before,rows,path,size,direction,fixed[0]!);
  if (!edge) return;
  return sentences(
    action('stay', { subject: noun('piece',{location:xy(fixed[0]!)}), manner:'in place', tense:'past' }),
    action('show', { subject: reference('frame',edge.beforeIndex), object: noun('piece',{modifier:'other'}), location:xy(edge.departure) }),
    action('show', { subject: reference('frame',edge.afterIndex), object: noun('piece',{modifier:'same'}),
      location:noun('edge',{modifier:'opposite',location:xy(edge.arrival)}) }),
    action('stop', { subject:noun('piece',{modifier:'moving'}), destination:{preposition:'at',term:xy(path.at(-1)!)}, tense:'past' }));
}

// A projected stop can already be occupied. Compare both complete squares in
// every frame, even when the planner is following just one of them.
export function stationaryPair(before: NativeRows, after: NativeRows, frames: readonly NativeRows[], size:number, ink:number, target: NativePoint) {
  const initial = measureCoupledPairs(before).find(p => p.size===size && p.value===ink);
  if (!initial || !initial.boxes.some(box => same(point(box),target)) || !frames.length) return;
  if (![...frames,after].every(r => measureCoupledPairs(r).some(p => p.size===size && p.value===ink
    && p.boxes.every((box,i) => same(point(box),point(initial.boxes[i]!)))))) return;
  return action('remain',{subject:noun('square',{plural:true,ink,contrast:true,location:termList(...initial.boxes.map(box=>xy(point(box))))}),
    state:'unchanged',tense:'past',destination:{preposition:'during',term:noun('animation')}});
}
