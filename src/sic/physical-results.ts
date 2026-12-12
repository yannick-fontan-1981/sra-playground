import { sortedPoints } from '../logos-engine/v6-support-measurements.ts';
import { decodeReflectedWorld, matchesReflectedWorld, measureReflectedLattice, reflectCoverPoints, reflectedFocus } from '../logos-engine/v6-reflected-cover.ts';
import type { MarkerPlacementDisplay } from './choice-marker-placement-rationale.ts';
import type { MarkerChoiceFacts } from './choice-structure-rationales.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale as Decision } from './choice-rationale.ts';
import type { DirectionalReturn as Receipt } from './directional-return.ts';
import type { RevealedGridChoiceFacts as Walk } from './choice-revealed-grid-rationale.ts';
import type { ReflectionDisplayFacts } from './choice-reflected-placement-rationale.ts';
import type { ReflectionChoiceFacts } from './choice-route-rationales.ts';
import type { MarkerStopDisplay } from './choice-marker-placement-rationale.ts';
import type { StopMarkerFacts } from './choice-structure-rationales.ts';
import { countProjectedOrthogonalCoverage, moveOrthogonalContributor, orthogonalFocusKey, reconcileOrthogonalReflection, selectOrthogonalContributor, type OrthogonalWorld } from './orthogonal-reflection.ts';
import { action, color, count, input, isReasoningClause, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

const same = (x: unknown,y: unknown) => JSON.stringify(x) === JSON.stringify(y);
const cell = ([x,y]: Point) => site(x+1,y+1);
const px = ([x,y]: Point) => site(x+1,y+1,'pixel');
const to = (term: Term) => ({ preposition: 'to' as const, term });
const past = (verb: Parameters<typeof action>[0],subject: Term,extra: Parameters<typeof action>[1]={}) =>
  action(verb,{subject,tense:'past',...extra});
const change = (subject: Term, origin: Term, end: Term) => past('change',subject,{origin,destination:to(end)});

// Geometry and role colors come from the measured grid, never from a particular game.
type PatrolPattern = [number, number, number][];
type Grid = { sentry?: PatrolPattern; sentryPatterns?: PatrolPattern[]; box: Box; pitch: number; size: number; columns: number; goal: number; actor: number; enemy: number;
  actorPixels?: Point[]; tint?: number; base?: number; charges: Point[]; mechanisms?: { doors: Record<number,number> } };
type State = { position: number; charges: number; obstacles: number[]; closedDoors?: number[];
  sentries?: number[]; memory?: Partial<Record<number,'wall'|'free'>> };
function readGrid(g: Grid, frame: Rows) {
  const [l,t,r,b] = g.box, k=g.pitch;
  if (![l,t,r,b,g.size,g.goal,g.actor,g.enemy].every(Number.isSafeInteger) || !Number.isSafeInteger(k) || k<3 || !Number.isSafeInteger(g.columns) || g.columns<1
    || g.columns*k!==r-l+1 || g.size*k!==g.columns*(b-t+1)
    || l<0 || t<0 || r>=frame[0]!.length || b>=frame.length || !g.actorPixels?.length
    || !g.actorPixels.every(([x,y])=>x>=0 && x<k && y>=0 && y<k)) return;
  const actors: number[]=[], obstacles: number[]=[], closedDoors:number[]=[];
  for(let i=0;i<g.size;i++){
    const x=l+(i%g.columns)*k,y=t+Math.floor(i/g.columns)*k;
    if (frame[y]?.[x]===g.enemy) obstacles.push(i);
    else if (i!==g.goal && g.actorPixels.every(([dx,dy])=>frame[y+dy]?.[x+dx]===g.actor)) actors.push(i);
    const door=g.mechanisms?.doors[i];
    if (door!==undefined && frame.slice(y+1,y+k-1).some(row=>row[x]!==door || row[x+k-1]!==door)) closedDoors.push(i);
  }
  if(actors.length!==1) return;
  return {position: actors[0]!,charges:g.charges.filter(([x,y])=>frame[y]?.[x]===g.enemy).length,obstacles,closedDoors};
}

export function gridRecord(grid: Grid, previous: State, current: State, target: number,
  beforeObservationRef: string, afterObservationRef: string) {
  const {box,pitch,size,columns,goal,actor,enemy,tint,base,charges}=grid;
  // Match the native reader. Single-obstacle grids without a sprite mask use the tile center.
  const middle=Math.floor(pitch/2), centerOnly=grid.actorPixels===undefined;
  if (centerOnly ? !Number.isInteger(tint)||!Number.isInteger(base)
    ||previous.obstacles.length>1||current.obstacles.length>1 : !grid.actorPixels?.length) return;
  const actorPixels:Point[]=grid.actorPixels??[[middle,middle]];
  const patterns=[...(grid.sentry?[grid.sentry]:[]),...(grid.sentryPatterns??[])];
  const patrol=patterns.length&&previous.position===current.position
    ? {patterns,from:previous.sentries,to:current.sentries} : undefined;
  const revealed=previous.memory&&current.memory&&current.charges<previous.charges
    &&tint!==undefined&&base!==undefined
    ? {tint,base,cells:Object.keys(current.memory).map(Number).filter(i=>previous.memory![i]===undefined)
      .map(i=>({index:i,terrain:current.memory![i]}))} : undefined;
  const take = ({position,charges,obstacles,closedDoors}: State)=>({position,charges,obstacles,closedDoors:closedDoors??[]});
  return { schema:'sic.grid-outcome.v1', beforeObservationRef, afterObservationRef, target,
    grid: {box,pitch,size,columns,goal,actor,enemy,actorPixels,charges,mechanisms:{doors:grid.mechanisms?.doors??{}}},
    previous:take(previous), current:take(current),
    ...(patrol?{patrol}:{}),...(centerOnly?{centerOnly:true}:{}),...(revealed?.cells.length?{revealed}:{}) };
}

function gridOutcome(r: Receipt, choice: Decision, before: Rows, after: Rows, extended: boolean) {
  const check=r.nativeCheck!, f=check.observationFacts as ReturnType<typeof gridRecord>;
  const q=choice.facts as unknown as Walk;
  if(f?.schema!=='sic.grid-outcome.v1'||!extended&&f.centerOnly||f.beforeObservationRef!==choice.capturedAt.observationRef
    ||f.afterObservationRef!==check.observationRef || choice.criterion!=='grid_detail.'+q.branch
    ||q.command!=='ACTION'+r.command || !same(q.target,q.entry) || !same(q.reserveSites,f.grid.charges)) return;
  const a=readGrid(f.grid,before), b=readGrid(f.grid,after), cols=f.grid.columns;
  const at=(i:number):Point=>[i%cols,Math.floor(i/cols)];
  if(!a||!b|| !same(a,f.previous)||!same(b,f.current)|| !same(at(a.position),q.from)
    || !same(at(f.target),q.target) || a.charges!==q.charges || !same(at(f.grid.goal),q.exit)
    || (Math.abs(q.from[0]-q.target[0])+Math.abs(q.from[1]-q.target[1])!==1
      && !(extended&&q.kind==='pulse'&&a.position===f.target))) return;
  const opened=a.closedDoors.filter(i=>!b.closedDoors.includes(i));
  const newClosures=b.closedDoors.filter(i=>!a.closedDoors.includes(i));
  // A scan may expose a closed passage. Do not infer that the pulse
  // closed it. Its state is measured only on the returned board.
  const scanClosure = extended && q.kind==='pulse' && r.command===5 && f.revealed && check.matched===true
    && check.reason==='check_revealed_cells' && !opened.length && b.position===a.position && b.charges===a.charges-1
    && newClosures.length===1;
  if ((newClosures.length && !scanClosure) || opened.length>1) return;
  const piece=noun('piece',{modifier:'controlled'}), start=cell(q.from), end=cell(q.target);
  if(q.kind==='move' && check.reason==='observed_grid_step' && check.matched===true
    && b.position===f.target && !opened.length && b.charges===a.charges && !q.uncertain)
    return past('move',piece,{origin:start,destination:to(end)});

  const stayed=past('stay',piece,{location:start}), obstacle=noun('obstacle',{article:'a'});
  let blocked=a.obstacles.includes(f.target), occupied=b.obstacles.includes(f.target);
  // A patrolling shape can occupy the same crossing as an obstacle identified
  // by its corner color. Check both signatures before reporting a vacancy.
  if(extended&&q.kind==='wait'){
    const patrol=f.patrol;
    if(!patrol&&q.patrols?.length)return;
    if(patrol){
      const {pitch,box,size}=f.grid;
      if(!patrol.patterns.length||patrol.patterns.some(p=>!p.length))return;
      const scan=(rows:Rows)=>Array.from({length:size},(_,i)=>i).filter(i=>{
        const [x,y]=at(i);
        return patrol.patterns.some(pattern=>pattern.every(([dx,dy,ink])=>
          rows[box[1]+pitch*y+dy]?.[box[0]+pitch*x+dx]===ink));
      });
      const from=scan(before),to=scan(after);
      if(!same(from,patrol.from)||!same(to,patrol.to)||!same(from.map(at),q.patrols))return;
      blocked ||= from.includes(f.target);
      occupied ||= to.includes(f.target);
    }
  }
  if(a.position!==b.position) {
    if(extended && q.kind==='move' && q.uncertain && !q.entryKnown && !q.markerDirection && !opened.length
      && b.charges===a.charges && check.reason==='observed_grid_step' && check.matched===true && b.position===f.target)
      return sentences(past('move',piece,{origin:start,destination:to(end)}),
        past('confirm',noun('step',{article:'this'}),{content:past('be',noun('cell'),{state:'open'})}));
    return;
  }
  if (q.kind==='move' && check.matched===false && check.reason==='grid_step_contradicted' && !opened.length
    && !blocked && occupied && a.charges===b.charges)
    return sentences(stayed,past('occupy',obstacle,{object:noun('cell',{modifier:'targeted',location:end})}),
      action('remain',{subject:noun('entry',{location:end}),state:'unconfirmed'}));
  if(extended && q.kind==='move' && !opened.length && b.charges===a.charges
    && !q.markerDirection && !q.entryKnown && q.uncertain){
    if(check.reason==='grid_step_contradicted' && check.matched===false && !blocked && !occupied)
      return sentences(stayed,past('enter',piece,{object:noun('cell',{modifier:'targeted',location:end}),negative:true}),
        action('remain',{subject:noun('entry'),state:'unconfirmed'}));
  }
  if(extended && q.kind==='pulse' && f.revealed && r.command===5 && check.matched===true
    && check.reason==='check_revealed_cells' && !opened.length && b.charges===a.charges-1) {
    // Compare the new entries in the producer's terrain memory against the
    // returned frame. Route uncertainty is not a count of newly visible cells.
    const {cells,tint,base}=f.revealed, {pitch,box,size,enemy}=f.grid;
    const terrain=(rows:Rows,i:number)=>{
      const [x,y]=at(i), l=box[0]+pitch*x, t=box[1]+pitch*y;
      const a=rows[t]?.[l], b=rows[t]?.[l+1], c=rows[t+1]?.[l+1];
      if(a===enemy||a===base||a!==b)return;
      if(a===tint&&a===c)return 'free';
      if(a!==tint&&a!==c)return 'wall';
    };
    if(!cells.length||new Set(cells.map(x=>x.index)).size!==cells.length
      ||!cells.every(({index:i,terrain:k})=>Number.isSafeInteger(i)&&i>=0&&i<size&&k!==undefined
        &&terrain(after,i)===k&&terrain(before,i)!==k))return;
    return sentences(past('reveal',input(r.command),{object:count('cell',cells.length,undefined,'new')}),
      stayed,change(noun('reserve'),count('pulse',a.charges),count('pulse',b.charges)),
      ...(scanClosure?[action('be',{subject:noun('passage',{location:cell(at(newClosures[0]!))}),state:'closed'})]:[]));
  }
  if(extended && q.kind==='pulse' && r.command===5 && check.matched===true && check.reason==='check_revealed_cells'
    && q.blocked && opened.length===1 && opened[0]===f.target && b.charges===a.charges-1){
    return sentences(stayed,past('open',noun('passage',{location:end}),{destination:{preposition:'after',term:input(r.command)}}),
      change(noun('reserve'),count('pulse',a.charges),count('pulse',b.charges)));
  }
  if(extended && q.kind==='wait' && !opened.length && (b.charges===a.charges || b.charges===a.charges-1)
    && blocked===[...q.obstacles,...(q.patrols??[])].some(p=>same(p,q.target)) && !same(before,after)
    && ((check.matched===null && check.reason==='observe_obstacle_phase')
      || (check.matched===true && check.reason==='verify_stationary_control_return'))) {
    const crossing=noun('crossing',{location:end});
    const state=blocked ? occupied ? past('remain',crossing,{state:'occupied'})
      : past('leave',noun('obstacle'),{object:crossing})
      : occupied ? past('occupy',obstacle,{object:crossing})
      : past('occupy',noun('obstacle',{article:'no'}),{object:crossing});
    if(b.charges!==a.charges) return sentences(stayed,state,
      change(noun('reserve'),count('pulse',a.charges),count('pulse',b.charges)));
    if(blocked && !occupied && r.command===5) return sentences(stayed,state,
      past('open',noun('passage',{article:'no',modifier:'new'})));
    return sentences(relate('but',past('change',noun('board')),stayed,'comma'),state,
      ...(a.charges ? [past('remain',noun('reserve'),{destination:{preposition:'at',term:count('pulse',a.charges)}})] : []));
  }
  if(q.kind!=='wait'||r.command!==5||check.matched!==null||check.reason!=='observe_obstacle_phase'
    ||!blocked || !q.obstacles.some(p=>same(p,q.target))) return;
  if(occupied && opened.length===1 && b.charges===a.charges-1)
    return sentences(stayed,past('remain',noun('crossing',{location:end}),{state:'occupied'}),
      past('open',noun('passage',{location:cell(at(opened[0]!))}),{destination:{preposition:'after',term:input(r.command)}}),
      change(noun('reserve'),count('pulse',a.charges),count('pulse',b.charges)));
  if(!occupied && !opened.length && b.charges===a.charges)
    return sentences(stayed,past('leave',noun('obstacle'),{object:noun('crossing',{location:end})}),
      past('open',noun('passage',{article:'no',modifier:'new'})));
}

function reflection(r: Receipt, choice: Decision, before: Rows, after: Rows) {
  const check=r.nativeCheck!;
  const q=choice.facts as unknown as ReflectionChoiceFacts & {display: ReflectionDisplayFacts};
  const a=q.before as OrthogonalWorld, d=q.display;
  if(!q.orthogonal || !a.pieces || !Number.isSafeInteger(a.pitch) || a.pitch<1 || !a.size.every(n=>Number.isSafeInteger(n)&&n>0&&n<=64) || !a.phase.every(n=>Number.isSafeInteger(n)&&n>=0) || !d.selected || q.input!=='ACTION'+r.command || check.matched!==true
    || check.reason!=='compare_orthogonal_contributors_and_newly_visible_cells'
    || !reconcileOrthogonalReflection(a,before)) return;
  const marked = (world:OrthogonalWorld,frame:Rows,p:Point) => {
    const [x,y]=p, i=world.pieces?.active;
    return world.focus==='piece' && i!=null && frame[y]?.[x]===world.marker
      && world.pieces?.masks[i]?.includes([Math.floor((x-world.phase[0])/world.pitch),Math.floor((y-world.phase[1])/world.pitch)].join(','));
  };
  if(choice.criterion==='reflection_detail.select_named_contributor' && !q.expected && d.requested?.kind==='piece') {
    const b=selectOrthogonalContributor(a,after), i=b?.pieces?.active;
    if(!b||i==null||!same(a.targets,b.targets)||!same(a.axes,b.axes)||!same(a.body,b.body)) return;
    const requested=d.requested.point;
    const actual=b.pieces!.masks[i]!.map(key=>key.split(',').map((v,k)=>Number(v)*b.pitch+b.phase[k]!+Math.floor(b.pitch/2)) as unknown as Point)
      .sort((l,r)=>l[1]-r[1]||l[0]-r[0])[0]!;
    if(!marked(b,after,actual)||same(actual,requested)||marked(b,after,requested)
      || !b.pieces!.masks.some((mask,index)=>index!==i && mask.includes([Math.floor((requested[0]-b.phase[0])/b.pitch),
        Math.floor((requested[1]-b.phase[1])/b.pitch)].join(',')))) return;
    return sentences(relate('but',past('select',input(r.command),{object:noun('piece',{location:px(actual)})}),
      past('select',such('it'),{negative:true,object:noun('piece',{modifier:'targeted',location:px(requested)})}),'comma'),
      past('stay',pair(noun('piece',{plural:true}),noun('line',{plural:true})),{manner:'in place'}));
  }
  if(!['reflection_detail.verify_named_transferred_control','reflection_detail.move_named_contributor'].includes(choice.criterion)
    || !d.projected || !q.expected || !marked(a,before,d.selected.point)) return;
  const projected=q.expected as OrthogonalWorld;
  if(!same(a.phase,projected.phase)||a.pitch!==projected.pitch||!same(a.size,projected.size)
    ||!same(a.axes,projected.axes)||!same(a.targets,projected.targets)) return;
  const b=reconcileOrthogonalReflection(projected,after,a);
  if(!b || !same(a.targets,b.targets) || !marked(b,after,d.projected.point)
    || q.total!==b.targets.length || countProjectedOrthogonalCoverage(b)!==q.coveredAfter) return;
  return sentences(past('move',noun('piece',{modifier:'selected'}),{origin:px(d.selected.point),destination:to(px(d.projected.point))}),
    past('cover',pair(noun('piece',{plural:true}),noun('reflection',{plural:true})),{object:count('cell',q.coveredAfter,q.total,'marked')}));
}

// The selection marker identifies the contributor. An anchor is a point on
// that contributor, not an assumed identity for the next command.
function contributor(world: OrthogonalWorld, owner: unknown) {
  const point = (x:number,y:number):Point=>[x*world.pitch+world.phase[0]+Math.floor(world.pitch/2),
    y*world.pitch+world.phase[1]+Math.floor(world.pitch/2)];
  if(owner===0 || owner===1) return {kind:owner===0?'vertical_axis':'horizontal_axis',color:world.axisInk,
    point:point(owner===0?world.axes[0]:0,owner===1?world.axes[1]:0)};
  const mask = owner==='piece' && !world.pieces ? world.body : typeof owner==='string' && /^piece:\d+$/.test(owner)
    ? world.pieces?.masks[Number(owner.slice(6))] : undefined;
  const first=mask?.map(key=>key.split(',').map(Number) as [number,number])
    .sort((u,v)=>u[0]-v[0] || u[1]-v[1])[0];
  if(!first) return;
  return {kind:'piece',color:world.direct,point:point(...first)};
}

// A single axis uses a different representation from orthogonal reflection.
// Re-read both lattices, including the selection and the complete target set.
function singleAxis(r:Receipt, choice:Decision, before:Rows, after:Rows) {
  const f=choice.facts as unknown as ReflectionChoiceFacts & {display:ReflectionDisplayFacts};
  const d=f.display, c=r.nativeCheck!;
  if (f.orthogonal || f.input!=='ACTION'+r.command || c.matched!==true ||
    c.reason!=='compare_reflected_placement_return' || !f.expected || !f.before ||
    !['reflection_detail.move_named_contributor','reflection_detail.verify_named_transferred_control'].includes(choice.criterion) ||
    !d.selected || !d.projected || !same(d.selected,d.requested) || f.desired!==f.focus) return;
  const a=decodeReflectedWorld(f.before as Record<string,unknown>), b=decodeReflectedWorld(f.expected as Record<string,unknown>);
  if(!Number.isInteger(a.pitch)||a.pitch<2||a.pitch>8||a.pitch!==b.pitch||!same(a.phase,b.phase)
    ||!same([...a.targets],[...b.targets])||a.targets.size!==f.total||!f.total
    ||a.focus!==f.focus||b.focus!==f.focus||a.dim!==b.dim||!same(a.direct,b.direct)||a.image!==b.image)return;
  const read=(w:typeof a,frame:Rows,part:NonNullable<ReflectionDisplayFacts['selected']>)=>{
    const scene=measureReflectedLattice(frame,w,true);
    if(!scene||!matchesReflectedWorld(w,scene)||reflectedFocus(w,scene,true)!==w.focus)return;
    const cell=w.focus==='axis' ? (w.dim===0?[w.axis,0]:[0,w.axis]) : sortedPoints(w.bodies[w.focus])[0];
    if(!cell||part.kind!==(w.focus==='axis'?(w.dim===0?'vertical_axis':'horizontal_axis'):'piece')
      ||part.color!==(w.focus==='axis'?w.axis_color:w.direct)
      ||!same(cell.map((n:number,i:number)=>w.phase[i]+n*w.pitch+Math.floor(w.pitch/2)),part.point))return;
    const direct=new Set<string>(w.bodies.flatMap((body:Set<string>)=>[...body]));
    const reflected=reflectCoverPoints(direct,w.axis,w.dim);
    return [...w.targets].filter(p=>direct.has(p)||reflected.has(p)).length;
  };
  const prior=read(a,before,d.selected), now=read(b,after,d.projected);
  if(prior!==f.coveredBefore||now!==f.coveredAfter||now===undefined)return;
  const from=d.selected.point,toPoint=d.projected.point;
  const dx=toPoint[0]-from[0],dy=toPoint[1]-from[1];
  if(Math.abs(dx)+Math.abs(dy)!==a.pitch||dx*dy!==0)return;
  const actor=d.selected.kind==='piece'?noun('piece',{modifier:'selected'})
    :noun('line',{modifier:d.selected.kind==='vertical_axis'?'vertical':'horizontal'});
  const n=(v:number)=>count('cell',v,f.total,'marked');
  return sentences(past('move',actor,{object:count('cell',1),manner:dx<0?'left':dx>0?'right':dy<0?'up':'down',origin:px(from),destination:to(px(toPoint))}),
    now===prior?past('cover',pair(noun('piece',{plural:a.bodies.length>1?true:undefined}),noun('reflection',{plural:a.bodies.length>1?true:undefined})),{object:n(now)})
      :change(noun('coverage'),n(prior),n(now)));
}

// The check compares the frozen joint placement. Independently locate the
// unique cursor and require a measured control and a translated color sample.
function trackedPlacement(r:Receipt, choice:Decision, before:Rows, after:Rows) {
  const f=choice.facts as unknown as MarkerChoiceFacts & {display:MarkerPlacementDisplay};
  const c=r.nativeCheck!, d=f.display, start=f.from, end=f.next;
  if(choice.criterion!=='marker_placement.follow_assigned_fit'||c.matched!==true
    ||c.reason!=='compare_frozen_joint_supports'||f.mode!=='move'||f.contact||!f.placement
    ||f.command!=='ACTION'+r.command||!start||!end||!same(start,f.cursor)||same(start,end)
    ||d.pieceInk===null||d.highlightInk===d.pieceInk||!Array.isArray(f.acquiredControls))return;
  const dx=end[0]-start[0],dy=end[1]-start[1];
  if(dx*dy!==0||!f.acquiredControls.some(row=>same(row,[f.command,[dx,dy]])))return;
  const cursor=(frame:Rows,[x,y]:Point)=>frame[y]?.[x]===d.highlightInk
    &&frame.reduce((n,row)=>n+row.filter(ink=>ink===d.highlightInk).length,0)===1;
  if(!cursor(before,start)||!cursor(after,end))return;
  let moved=0;
  before.forEach((row,y)=>row.forEach((ink,x)=>{
    if(ink===d.pieceInk&&after[y]?.[x]!==ink&&after[y+dy]?.[x+dx]===ink)moved++;
  }));
  if(!moved)return;
  const subject=noun('piece',{ink:d.pieceInk,modifier:'selected'});
  const placed:Clause[]=[];
  if(same(end,f.placement.pose)){
    const marks=(f.assignment as {sites:Point[]})?.sites;
    if(!marks||!marks.length||marks.length!==f.placement.markers||f.placement.ink!==d.pieceInk
      ||!marks.every(([x,y])=>after[y]?.[x]===d.pieceInk))return;
    placed.push(past('cover',subject,{object:count('marker',marks.length,marks.length,'assigned')}));
  }
  return sentences(past('move',subject,{origin:px(start),destination:to(px(end)),
    object:count('pixel',Math.abs(dx)+Math.abs(dy)),manner:dx<0?'left':dx>0?'right':dy<0?'up':'down'}),
    past('stay',noun('piece',{modifier:'other',plural:true}),{manner:'in place'}),...placed);
}

function reflectedOutcome(r: Receipt, choice: Decision, before: Rows, after: Rows) {
  const check=r.nativeCheck!, q=choice.facts as unknown as ReflectionChoiceFacts & {display:ReflectionDisplayFacts};
  if(q.orthogonal===false) return singleAxis(r,choice,before,after);
  const a=q.before as OrthogonalWorld,d=q.display;
  if(!q.orthogonal || !Number.isSafeInteger(a.pitch) || a.pitch<2 || a.pitch>8
    || !a.size.every(n=>Number.isSafeInteger(n)&&n>0&&n<=64) || !a.phase.every(n=>Number.isSafeInteger(n)&&n>=0)
    || !d.selected || !d.requested || q.input!=='ACTION'+r.command || check.matched!==true
    || check.reason!=='compare_orthogonal_contributors_and_newly_visible_cells'
    || q.focus!==orthogonalFocusKey(a) || q.total!==a.targets.length || q.coveredBefore!==countProjectedOrthogonalCoverage(a)
    || !same(reconcileOrthogonalReflection(a,before)?.targets,a.targets)) return;
  const agrees=(subject:NonNullable<ReflectionDisplayFacts['selected']>,world:OrthogonalWorld,owner:unknown)=>{
    const actual=contributor(world,owner);
    return !!actual && subject.kind===actual.kind && subject.color===actual.color && same(subject.point,actual.point);
  };
  if(!agrees(d.selected,a,q.focus)||!agrees(d.requested,a,q.desired))return;
  const label=(world:OrthogonalWorld,loc?:Point)=>world.focus==='piece'
    ? noun('piece',loc?{location:px(loc)}:{modifier:'selected'})
    : noun('line',{modifier:world.focus===0?'vertical':'horizontal',...(loc?{location:px(loc)}:{})});
  if(choice.criterion==='reflection_detail.select_named_contributor' && !q.expected && !d.projected) {
    const b=selectOrthogonalContributor(a,after);
    if(!b||!same(a.targets,b.targets)||!same(a.axes,b.axes)||!same(a.body,b.body)) return;
    const recipient=orthogonalFocusKey(b),actual=contributor(b,recipient);
    if(!actual || (b.focus==='piece' && after[actual.point[1]]?.[actual.point[0]]!==b.marker))return;
    const selected=past('select',input(r.command),{object:label(b,actual.point)});
    const fixed=past('stay',pair(noun('piece',{plural:true}),noun('line',{plural:true})),{manner:'in place'});
    if(recipient===q.desired) return sentences(selected,fixed);
    if(b.focus!=='piece'||d.requested.kind!=='piece'||same(actual.point,d.requested.point))return;
    return sentences(relate('but',selected,past('select',such('it'),{negative:true,
      object:noun('piece',{modifier:'targeted',location:px(d.requested.point)})}),'comma'),fixed);
  }
  if(!['reflection_detail.verify_named_transferred_control','reflection_detail.move_named_contributor'].includes(choice.criterion)
    || !q.expected || !d.projected || q.desired!==q.focus || q.coveredAfter==null)return;
  const from=d.selected.point,end=d.projected.point;
  const delta:Point=[(end[0]-from[0])/a.pitch,(end[1]-from[1])/a.pitch];
  if(!delta.every(Number.isSafeInteger)||Math.abs(delta[0])+Math.abs(delta[1])!==1)return;
  const projected=moveOrthogonalContributor(a,delta), intended=q.expected as OrthogonalWorld;
  if(!same(projected.axes,intended.axes)||!same(projected.body,intended.body)||!same(projected.targets,intended.targets)
    ||!same(projected.pieces,intended.pieces)||!agrees(d.projected,projected,q.focus)
    ||countProjectedOrthogonalCoverage(projected)!==q.coveredAfter) return;
  const b=reconcileOrthogonalReflection(projected,after,a);
  if(!b || (a.focus==='piece' && (before[from[1]]?.[from[0]]!==a.marker || after[end[1]]?.[end[0]]!==b.marker))) return;
  const moved=past('move',label(a),{origin:px(from),destination:to(px(end))});
  const covered=countProjectedOrthogonalCoverage(b);
  const total=(n:number,k:number)=>count('cell',n,k,'marked');
  const subjects=pair(noun('piece',a.pieces?{plural:true}:{}),noun('reflection',{plural:true}));
  const coverage=past('cover',subjects,{object:total(covered,b.targets.length)});
  if(b.targets.length>q.total) return sentences(moved,
    past('reveal',noun('movement'),{object:count('cell',b.targets.length-q.total,undefined,'marked')}),coverage);
  if(!same(a.targets,b.targets))return;
  return sentences(moved,covered===q.coveredBefore ? coverage :
    change(noun('coverage'),total(q.coveredBefore,q.total),total(covered,q.total)));
}

const center=([l,t,r,b]:Box):Point=>[Math.ceil((l+r)/2),Math.ceil((t+b)/2)];
function border([l,t,r,b]:Box) {
  const pixels:Point[]=[];
  if(![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r>=64||b>=64||r-l<2||b-t<2) return pixels;
  for(let x=l;x<=r;x++) pixels.push([x,t],[x,b]);
  for(let y=t+1;y<b;y++) pixels.push([l,y],[r,y]);
  return pixels;
}
function outline(r: Receipt, choice: Decision, before: Rows, after: Rows, extended: boolean) {
  const c=r.nativeCheck!,q=choice.facts as unknown as StopMarkerFacts & {display:MarkerStopDisplay},d=q.display;
  if(q.selecting || !same(q.before,d.before)||!same(q.expected,d.expected)||!same(q.final,d.final)
    ||d.command!=='ACTION'+r.command || d.before.pieces.length!==2 || d.expected.pieces.length!==2
    || d.expected.active!==d.before.active || ![0,1].includes(d.before.active)) return;
  const i=d.before.active,a=d.before.pieces[i]!,b=d.expected.pieces[i]!,other=d.before.pieces[1-i]!;
  if(!same(other,d.expected.pieces[1-i]) || a.shape.kind!=='frame'||b.shape.kind!=='frame'
    ||other.shape.kind!=='frame'||a.color!==q.color||b.color!==q.nextColor) return;
  const from=a.shape.box, end=b.shape.box, fixed=border(other.shape.box);
  const [cx,cy]=center(from),cursor=before[cy]?.[cx];
  function measure(rows:Rows,box:Box){
    const edge=border(box),[x,y]=center(box);
    if(!edge.length || !fixed.length || cursor===undefined || rows[y]?.[x]!==cursor
      || rows.reduce((n,line)=>n+line.filter(ink=>ink===cursor).length,0)!==1) return;
    const ink=rows[box[1]]?.[box[0]];
    const visible=fixed.filter(([u,v])=>!edge.some(([i,j])=>i===u&&j===v));
    if(!visible.length || !visible.every(([u,v])=>rows[v]?.[u]===other.color)
      || !edge.every(([u,v])=>rows[v]?.[u]===ink)) return;
    return ink;
  }
  const ink=measure(after,end);
  if(measure(before,from)!==a.color || ink===undefined || same(from,end)) return;
  const confirmed=c.reason==='observed_shape_and_marker_pose'&&c.matched===true;
  if(ink===b.color ? !confirmed : c.matched!==false || c.reason!=='shape_or_marker_pose_changed') return;
  const moved=past('move',noun('center',{of:noun('outline',{modifier:'selected'})}),{
    origin:px(center(from)),destination:to(px(center(end)))});
  const stationary=past('stay',noun('outline',{modifier:'other'}),{manner:'in place'});
  const w=(p:Box)=>p[2]-p[0]+1,h=(p:Box)=>p[3]-p[1]+1;
  if(q.effect==='material'&&choice.criterion==='marker_stop.contact_color_on_selected_route'
    && w(from)===w(end)&&h(from)===h(end)&&ink!==a.color) {
    // Keep a common edge sample for a repeated color test. On a fresh
    // contact use the leading edge, independently of the desired color.
    const revision=d.materialRevision;
    if (revision && (revision.ref!==choice.capturedAt.observationRef || revision.actual!==a.color)) return;
    const [l,t,u,v]=end;
    const sample: Point = l!==from[0] ? [l<from[0]?l:u, center(end)[1]]
      : [l+1, (t<from[1])!==!!revision?t:v];
    if (after[sample[1]]?.[sample[0]]!==ink || (revision && before[sample[1]]?.[sample[0]]!==a.color)) return;
    const recolored=past('change',noun('contact'),{object:noun('outline'),origin:color(a.color),destination:to(color(ink))});
    const sampleResult=past('show',noun('outline'),{object:color(ink),location:px(sample)});
    const size=past('keep',noun('outline'),{object:pair(
      noun('width',{article:'its',of:count('pixel',w(end))}),noun('height',{article:'its',of:count('pixel',h(end))}))});
    if(!confirmed) return sentences(moved,...(extended?[size]:[]),relate('but',past('predict',such('SIC'),{object:color(b.color)}),recolored,'comma'),
      sampleResult,past('stop',such('SIC'),{object:noun('route')}),stationary);
    return sentences(recolored,sampleResult,moved,stationary);
  }
  if(!confirmed || ink!==a.color) return;
  if(q.effect==='shape'&&choice.criterion==='marker_stop.contact_shape_on_selected_route'
    && w(from)!==w(end)&&h(from)!==h(end)&&d.final.shape.kind==='frame'&&!same(d.final.shape.box,end))
    return sentences(change(noun('width',{of:noun('outline',{ink})}),count('pixel',w(from)),count('pixel',w(end))),
      change(noun('height',{article:'its'}),count('pixel',h(from)),count('pixel',h(end))),moved,stationary,
      action('require',{subject:noun('outline'), object:noun('placement',{article:'a',modifier:'later'}),
        purpose:action('cover',{object:count('marker',q.markers,undefined,'assigned')})}));
  const fitting=extended && choice.criterion==='marker_stop.follow_route_to_assigned_fit';
  if(q.effect===null && (choice.criterion==='marker_stop.approach_next_contact' || fitting) && w(from)===w(end) && h(from)===h(end)) {
    const [u,v]=center(end),dx=u-cx,dy=v-cy;
    if ((!dx===!dy) || ![1,2,3,4].includes(r.command) || (dy<0?1:dy>0?2:dx<0?3:4)!==r.command) return;
    const marks:Clause[]=[];
    if(fitting && q.incomingCovered) {
      if(!same(b.markers,a.markers)||b.markers.length!==q.markers||!q.markers||ink!==(b.targetColor??b.color)
        ||!b.markers.every(p=>border(end).some(x=>same(p,x))))return;
      marks.push(past('cover',noun('outline',{ink}),{object:count('marker',q.markers,q.markers,'assigned')}));
    }
    return sentences(past('move',input(r.command),{object:noun('outline',{ink}),origin:px(center(from)),
      destination:to(px(center(end)))}),past('cover',noun('movement'),{object:count('pixel',Math.abs(dx)+Math.abs(dy))}),stationary,...marks);
  }
}

// Limit the public-board comparison to this receipt and its immediate predecessor.
const fingerprint=(rows:Rows)=>sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);
function readPhysicalResult(extended:boolean,r: Receipt, choice: Decision, won: boolean,
  boards:{ before: Rows; after: Rows }): Clause | undefined {
  const c=r.nativeCheck, at=choice.capturedAt;
  if(won||!c||!['sic_navigate_revealed_grid','sic_reflected_placement','sic_verify_marker_placement'].includes(c.family)
    ||!r.sessionId||r.fromLevel!==r.toLevel||r.gameOver||r.restart||r.clickPosition
    || (r.decision && r.decision.family!==c.family)
    ||at.sequence+1!==r.sequence||at.level!==r.fromLevel||!c.observationRef||!c.boardFingerprint)return;
  const {before,after}=boards;
  const revision=Number(/:revision:(\d+):frame:/.exec(at.observationRef)?.[1]);
  const ref=(index:number,grid:Rows)=>r.sessionId+':epoch:'+r.fromLevel+':revision:'+index+':frame:'+fingerprint(grid);
  if(!Number.isSafeInteger(revision)||!before.length||before.length!==after.length
    ||before.some((row,i)=>!row.length||row.length!==after[i]?.length)
    ||at.observationRef!==ref(revision,before)||c.observationRef!==ref(revision+1,after)
    ||!c.observationRef.endsWith(':frame:'+c.boardFingerprint))return;
  try {
    const report=c.family==='sic_navigate_revealed_grid' ? gridOutcome(r,choice,before,after,extended)
      :c.family==='sic_reflected_placement' ? (extended?reflectedOutcome:reflection)(r,choice,before,after)
      : extended && choice.criterion==='marker_placement.follow_assigned_fit' ? trackedPlacement(r,choice,before,after)
      : outline(r,choice,before,after,extended);
    return report && isReasoningClause(report) ? report : undefined;
  } catch (error) {
    if (!(error instanceof TypeError || error instanceof RangeError)) throw error;
    return;
  }
}

// Retain the original projection for reproducible archived comparisons.
export function physicalResult(r: Receipt, choice: Decision, won: boolean,
  boards:{before:Rows; after:Rows}) {
  return readPhysicalResult(false,r,choice,won,boards);
}

export function enhancedPhysicalResult(r: Receipt, choice: Decision, won: boolean,
  boards:{before:Rows; after:Rows}) {
  return readPhysicalResult(true,r,choice,won,boards);
}
