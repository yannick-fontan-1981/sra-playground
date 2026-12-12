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
// In a continued corridor the choice retains the route origin. Bind the
// current step to its own pair of adjacent tile centres, then measure them.
function lateral(choice: CapturedChoiceRationale, receipt: DirectionalReturn, {before,after,frames}: Boards): Clause | undefined {
  const f = choice.facts as unknown as DescentClarityFacts;
  if (f.input !== 'ACTION'+receipt.command || f.drop || !point(f.origin) || !point(f.target)
    || f.origin[1] !== f.target[1] || f.origin[0] === f.target[0]
    || !frames?.length || receipt.frameCount !== frames.length || !same(frames.at(-1),after)) return;
  const direction = Math.sign(f.target[0]-f.origin[0]);
  let origin = f.origin, t = receipt.translation;
  if (choice.capturedAt.stepIndex > 0) {
    const previous = choice.continuation;
    const pitch = Math.abs(f.target[0]-f.origin[0])/(f.index+1);
    if (!previous?.matched || previous.observationRef !== choice.capturedAt.observationRef
      || previous.action !== choice.capturedAt.sequence || previous.reason !== 'lateral_displacement_observed'
      || previous.guard !== 'descent_corridor_and_target_retained' || !f.movementKnown || !f.tiles
      || f.index !== choice.capturedAt.stepIndex || !valid(f.index) || !valid(f.commands) || f.index >= f.commands
      || !valid(pitch) || pitch < 3 || direction !== (receipt.command===3 ? -1 : receipt.command===4 ? 1 : 0)) return;
    origin = [f.target[0]-direction*pitch, f.target[1]];
    if (f.tiles[origin.join(',')] !== 'air' || f.tiles[f.target.join(',')] !== 'air'
      || Object.keys(f.tiles).some(k=>{
        const [x,y] = k.split(',').map(Number);
        return y===origin[1] && Math.abs(x!-origin[0])>0 && Math.abs(x!-origin[0])<pitch;
      })) return;
    // A scrolling background may suppress native translation. Use only a
    // complete, uniquely tracked patch inside the measured tile interval.
    if (!t) {
      const radius = Math.floor((pitch-1)/2);
      const box = ([x,y]: Point): Box => [x-radius,y-radius,x+radius,y+radius];
      const from = box(origin), to = box(f.target);
      if (!same(f.target,f.endpoint) || f.index+1!==f.commands || !inside(before,from) || !inside(before,to)) return;
      t = {from,to,sprite:crop(before,from),targetBefore:crop(before,to)};
    }
  }
  if (!t || !inside(before,t.from) || !inside(after,t.to)
    || !same(center(t.from),origin) || !same(center(t.to),f.target)
    || !same(crop(before,t.from),t.sprite) || !same(crop(after,t.to),t.sprite)
    || !same(crop(before,t.to),t.targetBefore) || same(t.targetBefore,t.sprite)) return;
  const {sprite} = t, width = sprite[0]!.length;
  if (!(width%2 && sprite.length%2) || new Set(sprite.flat()).size < 2) return;
  let last = t.from[0], lastY = t.from[1], extreme = t.to[1], returning = false;
  for (const rows of [before,...frames]) {
    let found: Point | undefined;
    for (let y=0;y<=rows.length-sprite.length;y++) for (let x=0;x<=rows[y]!.length-width;x++) {
      if (rows[y]![x] !== sprite[0]![0] || !sprite.every((row,j) => row.every((ink,i) => rows[y+j]?.[x+i] === ink))) continue;
      if (found !== undefined) return;
      found = [x,y];
    }
    if (!found || (found[0]-last)*direction < 0) return;
    const [x,y] = found;
    if (y !== t.from[1] || extreme !== t.from[1]) {
      if (receipt.translation || last !== t.to[0] || x !== last) return;
      const offset = y-t.from[1], prior = lastY-t.from[1];
      if (offset*prior < 0) return;
      if (Math.abs(offset)>Math.abs(prior)) {
        if (returning) return;
        extreme = y;
      } else if (Math.abs(offset)<Math.abs(prior)) returning = true;
    }
    last = x; lastY = y;
  }
  if (last !== t.to[0] || lastY !== t.to[1]) return;
  const motion = moved(noun('piece'),origin,f.target);
  if (extreme !== t.from[1]) {
    const turn: Point = [f.target[0],extreme+Math.floor(sprite.length/2)];
    return sentences(motion,relate('and',
      action('reach',{subject:noun('pattern',{article:'its'}),object:pixel(turn),tense:'past'}),
      action('return',{destination:{preposition:'to',term:pixel(f.target)},tense:'past'})));
  }
  return frames.length > 1 ? {...motion,extent:count('frame',frames.length)} : motion;
}

// A change of facing or a moving view need not yield a native translation.
// Track only a unique, complete crop centred on the chosen tile. In a moving
// view, the two neighbouring blocks supply an independent vertical reference.
function firstDescent(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  {before,after,frames}: Boards): Clause | undefined {
  const f = choice.facts as unknown as DescentClarityFacts;
  if (choice.capturedAt.stepIndex!==0 || f.index!==0 || !f.movementKnown || !f.tiles
    || receipt.nativeCheck?.family!=='sic_verify_removable_support' || receipt.translation || receipt.restart
    || !frames?.length || receipt.frameCount!==frames.length || !same(frames.at(-1),after)
    || !point(f.origin) || !point(f.target) || !point(f.endpoint) || f.input!=='ACTION'+receipt.command
    || f.endpointTile!=='block' || f.tiles[f.origin.join(',')]!=='air'
    || f.tiles[f.endpoint.join(',')]!=='block' || !valid(f.commands)) return;
  const [x,y]=f.origin, [u,v]=f.target, dx=u-x, dy=v-y, pitch=Math.abs(dx)+Math.abs(dy);
  const radius=Math.floor((pitch-1)/2);
  const box=(i:number,j:number): Box=>[i-radius,j-radius,i+radius,j+radius];
  if (pitch<3 || (dx===0)===(dy===0) || !inside(before,box(x,y)) || !inside(before,box(u,v))) return;
  const sprite=crop(before,box(x,y));
  if (new Set(sprite.flat()).size<2) return;
  const fits=(m:Rows,i:number,j:number,p:Rows)=>p.every((row,l)=>row.every((ink,k)=>
    m[j-radius+l]?.[i-radius+k]===ink));
  const mirror=sprite.map(row=>[...row].reverse()), distinct=!same(sprite,mirror);
  const locate=(m:Rows,flip=false):Point|undefined=>{
    let found:Point|undefined;
    for(let j=radius;j<m.length-radius;j++) for(let i=radius;i<m[j]!.length-radius;i++){
      if (m[j]![i]!==sprite[radius]![radius]) continue;
      const direct=fits(m,i,j,sprite), reversed=distinct && fits(m,i,j,mirror);
      if (!direct && !reversed) continue;
      if (found || (flip ? !reversed : !direct)) return;
      found=[i,j];
    }
    return found;
  };
  if (!same(locate(before),f.origin)) return;
  if (!f.drop) {
    if (receipt.nativeCheck.reason!=='lateral_displacement_observed') return;
    const sign=receipt.command===3?-1:receipt.command===4?1:0;
    if (!dx || Math.sign(dx)!==sign || receipt.clickPosition || f.commands<2 || f.commands>Object.keys(f.tiles).length
      || !same(f.endpoint,[x+f.commands*dx,y]) || Object.keys(f.tiles).some(key=>{
        const [i,j]=key.split(',').map(Number);
        const index=(i!-x)/dx;
        return j===y && index>0 && index<f.commands && !Number.isInteger(index);
      })) return;
    for (let i=0;i<f.commands;i++) if(f.tiles[[x+i*dx,y].join(',')]!=='air') return;
    const flip=distinct && fits(after,u,v,mirror);
    let last=x;
    for(const m of frames){
      const p=locate(m,flip);
      if(!p || p[1]!==y || (p[0]-last)*sign<0) return;
      last=p[0];
    }
    if(last!==u) return;
    const motion={...moved(noun('piece'),f.origin,f.target),extent:count('frame',frames.length)};
    return flip ? sentences(motion,action('match',{subject:noun('pattern',{article:'its'}),tense:'past',
      object:noun('reflection',{article:'a',of:noun('pattern',{modifier:'earlier'})})})) : motion;
  }
  if (receipt.nativeCheck.reason!=='support_opened_and_view_shifted' || dx || receipt.command!==6 || f.commands!==1 || !same(receipt.clickPosition,f.target)
    || !same(f.endpoint,f.target) || f.scoreBasis?.kind!=='opening') return;
  const tile=crop(before,box(u,v)), left=u-pitch, right=u+pitch;
  if(new Set(tile.flat()).size<2 || same(tile,sprite) || ![left,right].every(i=>f.tiles[[i,v].join(',')]==='block'
    && f.tiles[[i,y].join(',')]==='air' && inside(before,box(i,y)) && inside(before,box(i,v))))return;
  const air=crop(before,box(left,y));
  if (new Set(air.flat()).size!==1 || !fits(before,right,y,air))return;
  // Require a visible gap before contact, an exact crossing while the
  // neighbouring blocks are still, then a shared shift in screen space.
  let opened=false, crossed=false, movedBy=0, turn=y, last=y;
  for(const m of [before,...frames]){
    const p=locate(m);
    if(!p || p[0]!==x || Math.abs(p[1]-last)>radius) return;
    last=p[1];
    let row:number|undefined;
    for(let j=radius;j<m.length-radius;j++) if(fits(m,left,j,tile)&&fits(m,right,j,tile)){
      if(row!==undefined)return;
      row=j;
    }
    if(row===undefined || (m===before && row!==v))return;
    const shift=row-v, direction=Math.sign(dy);
    if(shift===0){
      if(movedBy || (last-turn)*direction<0)return;
      if(last===y)opened=fits(m,u,v,air);
      else if(!opened)return;
      if(last===v && opened)crossed=true;
      turn=last;
    }else if(!crossed || (turn-v)*direction<=0 || (shift-movedBy)*direction>0 || last!==turn+shift)return;
    movedBy=shift;
  }
  if(!movedBy || last!==y || !fits(after,u,v+movedBy,air))return;
  return sentences(action('open',{subject:noun('tile',{location:pixel(f.target)}),tense:'past'}),
    relate('and',action('cross',{subject:noun('piece'),object:noun('opening'),tense:'past'}),
      action('reach',{object:pixel([x,turn]),tense:'past'})),
    relate('while',action('shift',{subject:noun('pattern',{of:noun('block',{modifier:'adjacent',plural:true})}),
      origin:pair(pixel([left,v]),pixel([right,v])),destination:{preposition:'to',
        term:pair(pixel([left,v+movedBy]),pixel([right,v+movedBy]))},tense:'past'}),
      action('return',{subject:noun('center',{of:noun('piece')}),destination:{preposition:'to',term:pixel(f.origin)},tense:'past'}),'comma'));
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
    return lateral(choice,receipt,boards) ?? firstDescent(choice,receipt,boards);
  if (g.reason === 'support_opened_and_view_shifted' && choice.criterion === 'descent_clarity.remove.opening')
    return firstDescent(choice,receipt,boards);
  if (g.reason === 'observed_auxiliary_displacement_while_pair_stationary' && choice.criterion === 'coupled_clarity.move_obstacle')
    return obstacle(choice,command,boards);
}
