import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { AuxiliaryRoute } from './auxiliary-coupled-route.ts';
import type { DescentClarityFacts } from './choice-gravity-clarity.ts';
import type { MarkerStopDisplay } from './choice-marker-placement-rationale.ts';
import type { CoupledClarityFacts } from './choice-coupled-clarity.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Boards = { readonly before: Rows; readonly after: Rows; readonly frames?: readonly Rows[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const valid = (n: number) => Number.isSafeInteger(n) && n >= 0;
const point = (p: Point) => Array.isArray(p) && p.length === 2 && p.every(valid);
const center = ([l,t,r,b]: Box): Point => [Math.floor((l+r)/2), Math.floor((t+b)/2)];
const pixel = ([x,y]: Point) => site(x+1,y+1,'pixel');
const moved = (subject: Term, from: Point, to: Point) =>
  action('move',{subject,origin:pixel(from),destination:{preposition:'to',term:pixel(to)},tense:'past'});
const inside = (rows: Rows, box: Box) => Array.isArray(box) && box.length === 4 && box.every(valid)
  && box[0] <= box[2] && box[1] <= box[3] && box[3] < rows.length && box[2] < (rows[0]?.length ?? 0);
const crop = (rows: Rows, [l,t,r,b]: Box) => rows.slice(t,b+1).map(row => row.slice(l,r+1));

// The pose guard compares all modelled shapes, but it permits occlusion by
// other pieces and marks. Read only a visible, intact, translating frame.
function outline(choice: CapturedChoiceRationale, command: string, {before,after}: Boards): Clause | undefined {
  const f = choice.facts, display = f.display as MarkerStopDisplay | undefined;
  if (!display || display.command !== command || f.selecting !== false || f.effect != null
    || !same(f.before,display.before) || !same(f.expected,display.expected)) return;
  const prior = display.before, next = display.expected;
  if (!prior?.pieces?.length || !valid(prior.active) || prior.active !== next?.active || prior.pieces.length !== next.pieces?.length
    || prior.pieces.length < 2 || !prior.pieces.every((p,i) => i === prior.active || same(p,next.pieces[i]))) return;
  for (const [i,piece] of prior.pieces.entries()) {
    if (i === prior.active) continue;
    const shape = piece?.shape;
    if (!shape || !valid(piece.color)) return;
    const unchanged = (x: number,y: number) => before[y]?.[x] === piece.color && after[y]?.[x] === piece.color;
    if (shape.kind === 'cross' && shape.horizontal && shape.vertical) {
      const [l,y,r] = shape.horizontal, [t,x,b] = shape.vertical;
      if (!inside(before,[l,t,r,b]) || x<l || x>r || y<t || y>b) return;
      for (let u=l;u<=r;u++) if (!unchanged(u,y)) return;
      for (let v=t;v<=b;v++) if (!unchanged(x,v)) return;
    } else if (shape.kind === 'frame' && inside(before,shape.box)) {
      const [l,t,r,b] = shape.box;
      for (let u=l;u<=r;u++) if (!unchanged(u,t) || !unchanged(u,b)) return;
      for (let v=t;v<=b;v++) if (!unchanged(l,v) || !unchanged(r,v)) return;
    } else return;
  }
  const a = prior.pieces[prior.active], b = next.pieces[next.active];
  if (a?.shape?.kind !== 'frame' || b?.shape?.kind !== 'frame' || !valid(a.color)
    || a.color !== b.color || a.color !== f.color || a.color !== f.nextColor || !same(a.markers,b.markers)) return;
  const p = a.shape.box, q = b.shape.box;
  if (!inside(before,p) || !inside(after,q) || (p[0] === q[0]) === (p[1] === q[1])
    || p[2]-p[0] !== q[2]-q[0] || p[3]-p[1] !== q[3]-q[1]
    || p[2]-p[0] < 2 || p[3]-p[1] < 2 || (p[2]-p[0])%2 || (p[3]-p[1])%2) return;
  const first = crop(before,p), last = crop(after,q);
  if (!same(first,last) || !first.every((row,y) => row.every((ink,x) =>
    (x !== 0 && y !== 0 && x !== row.length-1 && y !== first.length-1) || ink === a.color))) return;
  const [x,y] = center(p), [u,v] = center(q);
  const cursor = before[y]?.[x];
  if (cursor === undefined || cursor === a.color || cursor !== after[v]?.[u]
    || cursor === after[y]?.[x] || cursor === before[v]?.[u]) return;
  return relate('while',moved(noun('center',{of:noun('outline',{ink:a.color})}),[x,y],[u,v]),
    action('stay',{subject:noun('piece',{modifier:'other',plural:prior.pieces.length > 2 ? true : undefined}),manner:'in place',tense:'past'}));
}

// A lateral guard establishes the column only. Require an exact translation
// centered on the two tracked sites and a single unbroken animation track.
function lateral(choice: CapturedChoiceRationale, receipt: DirectionalReturn, {before,after,frames}: Boards): Clause | undefined {
  const f = choice.facts as unknown as DescentClarityFacts, t = receipt.translation;
  if (!t || f.input !== 'ACTION'+receipt.command || f.drop || !point(f.origin) || !point(f.target)
    || f.origin[1] !== f.target[1] || f.origin[0] === f.target[0] || !inside(before,t.from) || !inside(after,t.to)
    || !same(center(t.from),f.origin) || !same(center(t.to),f.target)
    || !same(crop(before,t.from),t.sprite) || !same(crop(after,t.to),t.sprite)
    || !same(crop(before,t.to),t.targetBefore) || same(t.targetBefore,t.sprite)
    || !frames?.length || receipt.frameCount !== frames.length || !same(frames.at(-1),after)) return;
  const {sprite} = t, width = sprite[0]!.length, direction = Math.sign(f.target[0]-f.origin[0]);
  if (!(width%2 && sprite.length%2) || new Set(sprite.flat()).size < 2) return;
  let last = t.from[0];
  for (const rows of [before,...frames]) {
    let found: number | undefined;
    for (let y=0;y<=rows.length-sprite.length;y++) for (let x=0;x<=rows[y]!.length-width;x++) {
      if (rows[y]![x] !== sprite[0]![0] || !sprite.every((row,j) => row.every((ink,i) => rows[y+j]?.[x+i] === ink))) continue;
      if (y !== t.from[1] || found !== undefined) return;
      found = x;
    }
    if (found === undefined || (found-last)*direction < 0) return;
    last = found;
  }
  if (last !== t.to[0]) return;
  const motion = moved(noun('piece'),f.origin,f.target);
  return frames.length > 1 ? {...motion,extent:count('frame',frames.length)} : motion;
}

// The joint guard checks the selected obstacle and the members. With several
// obstacles it need not check the exposed floor. Measure both complete tiles.
function obstacle(choice: CapturedChoiceRationale, command: string, {before,after}: Boards): Clause | undefined {
  const f = choice.facts as unknown as CoupledClarityFacts;
  const field = f.field as AuxiliaryRoute['field'], a = f.previous as AuxiliaryRoute['position'],
    b = f.projected as AuxiliaryRoute['position'], selection = a?.selected;
  if (f.kind !== 'auxiliary' || f.input !== command || !f.selectedObstacle || !f.knownSelection
    || !field || ![field.width,field.height,field.left,field.top,field.pitch,field.floorColor].every(valid)
    || field.pitch < 3 || !field.width || !field.height || selection == null || !valid(selection)
    || selection !== b?.selected || !Array.isArray(a.members) || a.members.length !== 2 || !same(a.members,b.members)
    || !Array.isArray(a.auxiliaries) || a.auxiliaries.length !== b.auxiliaries?.length
    || !a.auxiliaries.every((n,i) => i === selection || n === b.auxiliaries[i])) return;
  const p = a.auxiliaries[selection]!, q = b.auxiliaries[selection]!, cells = [...a.members,...a.auxiliaries,q];
  const {width,height,pitch,left,top,floorColor} = field;
  if (!valid(p) || new Set(cells).size !== cells.length || !cells.every(n => valid(n) && n < width*height)) return;
  const grid = (n: number): Point => [n%width,Math.floor(n/width)];
  const box = (n: number): Box => {
    const [x,y] = grid(n), l = left+x*pitch, t = top+y*pitch;
    return [l,t,l+pitch-1,t+pitch-1];
  };
  const at = (n: number): Point => { const [x,y] = grid(n); return [left+x*pitch,top+y*pitch]; };
  const sites = f.sites;
  if (sites?.unit !== 'cell' || !same(sites.pieces,a.members.map(grid)) || !same(sites.projected,sites.pieces)
    || !same(sites.obstacle?.before,grid(p)) || !same(sites.obstacle?.after,grid(q))
    || Math.abs(grid(p)[0]-grid(q)[0])+Math.abs(grid(p)[1]-grid(q)[1]) !== 1
    || !cells.every(n => inside(before,box(n)) && inside(after,box(n)))) return;
  const paint = crop(before,box(p)), ink = paint[1]?.[1], member = crop(before,box(a.members[0]));
  if (ink === undefined || ink === floorColor || !same(paint,crop(after,box(q)))
    || !paint.every((row,y) => row.every((v,x) => v === (!x || !y || x === pitch-1 || y === pitch-1 ? floorColor : ink)))
    || ![...crop(before,box(q)),...crop(after,box(p))].every(row => row.every(v => v === floorColor))
    || new Set(member.flat()).size !== 1 || member[0]?.[0] === ink || member[0]?.[0] === floorColor
    || !a.members.every(n => same(member,crop(before,box(n))) && same(member,crop(after,box(n))))) return;
  return sentences(moved(noun('obstacle'),at(p),at(q)),
    action('show',{subject:noun('tile',{location:pixel(at(p))}),object:noun('floor')}),
    action('stay',{subject:count('piece',2,2),location:pair(pixel(at(a.members[0])),pixel(at(a.members[1]))),tense:'past'}));
}

export function observedMotion(choice: CapturedChoiceRationale, receipt: DirectionalReturn, boards: Boards): Clause | undefined {
  const g = receipt.nativeCheck, c = choice.capturedAt, command = 'ACTION'+receipt.command;
  const previous = choice.continuation;
  const continued = c?.stepIndex > 0 && previous?.action === c.sequence && previous.matched === true
    && !!previous.guard && previous.observationRef === c.observationRef;
  if (g?.matched !== true || !c || choice.invalid || receipt.gameOver || receipt.toLevel !== receipt.fromLevel
    || receipt.sequence !== c.sequence+1 || receipt.fromLevel !== c.level || (!continued && !choice.evidence?.includes(c.observationRef))
    || !c.observationRef?.startsWith(receipt.sessionId+':epoch:') || !g.observationRef?.startsWith(receipt.sessionId+':epoch:') || g.observationRef === c.observationRef) return;
  if (g.reason === 'observed_shape_and_marker_pose' && choice.criterion.startsWith('marker_stop.'))
    return outline(choice,command,boards);
  if (g.reason === 'lateral_displacement_observed' && choice.criterion.startsWith('descent_clarity.move.'))
    return lateral(choice,receipt,boards);
  if (g.reason === 'observed_auxiliary_displacement_while_pair_stationary' && choice.criterion === 'coupled_clarity.move_obstacle')
    return obstacle(choice,command,boards);
}
