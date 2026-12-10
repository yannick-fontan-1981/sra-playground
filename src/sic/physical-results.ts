import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { NativeBox as Box, NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale as Decision } from './choice-rationale.ts';
import type { DirectionalReturn as Receipt } from './directional-return.ts';
import type { RevealedGridChoiceFacts as Walk } from './choice-revealed-grid-rationale.ts';
import type { ReflectionDisplayFacts } from './choice-reflected-placement-rationale.ts';
import type { ReflectionChoiceFacts } from './choice-route-rationales.ts';
import type { MarkerStopDisplay } from './choice-marker-placement-rationale.ts';
import type { StopMarkerFacts } from './choice-structure-rationales.ts';
import { countProjectedOrthogonalCoverage, reconcileOrthogonalReflection, selectOrthogonalContributor, type OrthogonalWorld } from './orthogonal-reflection.ts';
import { action, color, count, input, isReasoningClause, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

const same = (x: unknown,y: unknown) => JSON.stringify(x) === JSON.stringify(y);
const cell = ([x,y]: Point) => site(x+1,y+1);
const px = ([x,y]: Point) => site(x+1,y+1,'pixel');
const to = (term: Term) => ({ preposition: 'to' as const, term });
const past = (verb: Parameters<typeof action>[0],subject: Term,extra: Parameters<typeof action>[1]={}) =>
  action(verb,{subject,tense:'past',...extra});
const change = (subject: Term, origin: Term, end: Term) => past('change',subject,{origin,destination:to(end)});

// Geometry and role colors come from the measured grid, never from a particular game.
type Grid = { box: Box; pitch: number; size: number; columns: number; goal: number; actor: number; enemy: number;
  actorPixels?: Point[]; charges: Point[]; mechanisms?: { doors: Record<number,number> } };
type State = { position: number; charges: number; obstacles: number[]; closedDoors?: number[] };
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
  if (!grid.actorPixels?.length) return;
  const {box,pitch,size,columns,goal,actor,enemy,actorPixels,charges}=grid;
  const take = ({position,charges,obstacles,closedDoors}: State)=>({position,charges,obstacles,closedDoors:closedDoors??[]});
  return { schema:'sic.grid-outcome.v1', beforeObservationRef, afterObservationRef, target,
    grid: {box,pitch,size,columns,goal,actor,enemy,actorPixels,charges,mechanisms:{doors:grid.mechanisms?.doors??{}}},
    previous:take(previous), current:take(current) };
}

function gridOutcome(r: Receipt, choice: Decision, before: Rows, after: Rows) {
  const check=r.nativeCheck!, f=check.observationFacts as ReturnType<typeof gridRecord>;
  const q=choice.facts as unknown as Walk;
  if(f?.schema!=='sic.grid-outcome.v1'||f.beforeObservationRef!==choice.capturedAt.observationRef
    ||f.afterObservationRef!==check.observationRef || choice.criterion!=='grid_detail.'+q.branch
    ||q.command!=='ACTION'+r.command || !same(q.target,q.entry) || !same(q.reserveSites,f.grid.charges)) return;
  const a=readGrid(f.grid,before), b=readGrid(f.grid,after), cols=f.grid.columns;
  const at=(i:number):Point=>[i%cols,Math.floor(i/cols)];
  if(!a||!b|| !same(a,f.previous)||!same(b,f.current)|| !same(at(a.position),q.from)
    || !same(at(f.target),q.target) || a.charges!==q.charges || !same(at(f.grid.goal),q.exit)
    || Math.abs(q.from[0]-q.target[0])+Math.abs(q.from[1]-q.target[1])!==1) return;
  const opened=a.closedDoors.filter(i=>!b.closedDoors.includes(i));
  if (b.closedDoors.some(i=>!a.closedDoors.includes(i)) || opened.length>1) return;
  const piece=noun('piece',{modifier:'controlled'}), start=cell(q.from), end=cell(q.target);
  if(q.kind==='move' && check.reason==='observed_grid_step' && check.matched===true
    && b.position===f.target && !opened.length && b.charges===a.charges && !q.uncertain)
    return past('move',piece,{origin:start,destination:to(end)});
  if(a.position!==b.position) return;
  const stayed=past('stay',piece,{location:start}), obstacle=noun('obstacle',{article:'a'});
  const blocked=a.obstacles.includes(f.target), occupied=b.obstacles.includes(f.target);
  if (q.kind==='move' && check.matched===false && check.reason==='grid_step_contradicted' && !opened.length
    && !blocked && occupied && a.charges===b.charges)
    return sentences(stayed,past('occupy',obstacle,{object:noun('cell',{modifier:'targeted',location:end})}),
      action('remain',{subject:noun('entry',{location:end}),state:'unconfirmed'}));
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

const center=([l,t,r,b]:Box):Point=>[Math.ceil((l+r)/2),Math.ceil((t+b)/2)];
function border([l,t,r,b]:Box) {
  const pixels:Point[]=[];
  if(![l,t,r,b].every(Number.isSafeInteger)||l<0||t<0||r>=64||b>=64||r-l<2||b-t<2) return pixels;
  for(let x=l;x<=r;x++) pixels.push([x,t],[x,b]);
  for(let y=t+1;y<b;y++) pixels.push([l,y],[r,y]);
  return pixels;
}
function outline(r: Receipt, choice: Decision, before: Rows, after: Rows) {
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
    if(!confirmed) return sentences(moved,relate('but',past('predict',such('SIC'),{object:color(b.color)}),recolored,'comma'),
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
  if(q.effect===null && choice.criterion==='marker_stop.approach_next_contact' && w(from)===w(end) && h(from)===h(end)) {
    const [u,v]=center(end),dx=u-cx,dy=v-cy;
    if ((!dx===!dy) || ![1,2,3,4].includes(r.command) || (dy<0?1:dy>0?2:dx<0?3:4)!==r.command) return;
    return sentences(past('move',input(r.command),{object:noun('outline',{ink}),origin:px(center(from)),
      destination:to(px(center(end)))}),past('cover',noun('movement'),{object:count('pixel',Math.abs(dx)+Math.abs(dy))}),stationary);
  }
}

// Limit the public-board comparison to this receipt and its immediate predecessor.
const fingerprint=(rows:Rows)=>sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);
export function physicalResult(r: Receipt, choice: Decision, won: boolean,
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
    const report=c.family==='sic_navigate_revealed_grid' ? gridOutcome(r,choice,before,after)
      :c.family==='sic_reflected_placement' ? reflection(r,choice,before,after) : outline(r,choice,before,after);
    return report && isReasoningClause(report) ? report : undefined;
  } catch (error) {
    if (!(error instanceof TypeError || error instanceof RangeError)) throw error;
    return;
  }
}
