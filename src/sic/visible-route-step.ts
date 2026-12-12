import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, noun, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Boards = { before: NativeRows; after: NativeRows };
type Box = readonly [number,number,number,number];
type Tile = { point: NativePoint; box: Box; color: number };
const point = (v: unknown): v is NativePoint => Array.isArray(v) && v.length === 2 && v.every(n=>Number.isSafeInteger(n)&&n>=0);
const same = (a: NativePoint, b: unknown) => point(b) && a[0]===b[0] && a[1]===b[1];
const pixel = ([x,y]: NativePoint) => site(x+1,y+1,'pixel');
const cell = ([x,y]: NativePoint) => site(x+1,y+1);
const valid = (n: unknown): n is number => typeof n==='number' && Number.isSafeInteger(n) && n>=0;
const fingerprint = (rows: NativeRows) => sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);
const cursor = noun('cursor');
const moved = (from: NativePoint, to: NativePoint) => action('move',{subject:cursor,tense:'past',origin:cell(from),
  destination:{preposition:'to',term:cell(to)}});

// A line of reasoning can name a mark before arrival. Only the synchronous
// field check says whether the count changed, independently of that route.
function marker(f: CapturedChoiceRationale['facts'], reason: string, command: number, {before,after}: Boards): Clause | undefined {
  const {at,target,landing,filled,slots}=f;
  if(!point(at)||!point(target)||!valid(filled)||!valid(slots)||filled>=slots||f.phase!=='field'||f.targetKind!=='marker'
    || f.followsMobile || !valid(f.pitch) || f.pitch===0 || f.command!=='ACTION'+command) return;
  const mark=noun('mark',{location:cell(target)});
  if(command===5 && !landing && same(at,target)) {
    if(reason==='marker_field_acquired')return sentences(
      action('fill',{subject:noun('press',{location:cell(at)}),object:noun('slot',{article:'a'}),tense:'past'}),
      action('show',{subject:noun('counter'),object:count('slot',filled+1,slots,'filled')}));
    if(reason==='marker_field_prepared')return relate('while',
      action('change',{subject:noun('indicator',{modifier:'preparatory'}),tense:'past',destination:{preposition:'after',term:noun('press',{location:cell(at)})}}),
      action('remain',{subject:count('slot',filled,slots),tense:'past',state:'filled'}));
    return;
  }
  if(reason!=='marker_field_moved'||!point(landing)||!valid(f.movesCompleted))return;
  const route=f.markerChoice as {moves?:number}|undefined, vector=[[0,0],[0,-1],[0,1],[-1,0],[1,0]][command];
  if(!valid(route?.moves)||!vector||!same(landing,[at[0]+vector[0]!*f.pitch,at[1]+vector[1]!*f.pitch]))return;
  const left=route.moves-f.movesCompleted-1;
  if(left<0||(left===0)!==same(target,landing))return;
  const ink=before[at[1]]?.[at[0]];
  if(ink===undefined||after[landing[1]]?.[landing[0]]!==ink||before[landing[1]]?.[landing[0]]===ink||after[at[1]]?.[at[0]]===ink)return;
  return sentences(left===0?action('reach',{subject:cursor,object:mark,tense:'past'}):moved(at,landing),
    action('remain',{subject:count('slot',filled,slots),state:'filled'}),
    left===0?action('test',{subject:noun('press',{article:'a'}),object:noun('effect',{of:noun('mark')}),tense:'can'}):
      action('remain',{subject:count('move',left),destination:{preposition:'to',term:mark}}));
}

function patch(rows: NativeRows, [l,t,r,b]: Box) {
  if(![l,t,r,b].every(valid)||r<l||b<t||b>=rows.length||r>=(rows[0]?.length??0))return [];
  return rows.slice(t,b+1).flatMap(row=>row.slice(l,r+1));
}
function landings(f: CapturedChoiceRationale['facts'], click: NativePoint, {before,after}: Boards) {
  const scene=(f.scene as {scene?:{actor:Tile;goal:Tile;tiles:Tile[]}})?.scene;
  const target=(f.route as Tile[]|undefined)?.[0];
  if(f.kind!=='plain'||!scene||!target||!same(click,target.point)||!point(scene.actor.point)
    ||!Array.isArray(scene.tiles)||!point(f.offset)||target.color===scene.actor.color)return;
  const origin=scene.actor;
  const initial=patch(before,origin.box),end=patch(after,target.box);
  if(!initial.length||new Set(initial).size<2||JSON.stringify(initial)!==JSON.stringify(end)
    ||!patch(before,target.box).every(c=>c===target.color)||!patch(after,origin.box).every(c=>c===origin.color||c===target.color))return;
  const reachable: NativePoint[]=[];
  for(const tile of scene.tiles){
    if(!point(tile.point))return;
    if(same(tile.point,target.point))continue;
    const delta=[Math.abs(tile.point[0]-click[0]),Math.abs(tile.point[1]-click[1])].sort((a,b)=>a-b);
    const open=same(f.offset,delta);
    const body=patch(after,tile.box);
    if(body.length!==initial.length)return;
    if(same(tile.point,scene.goal.point)) {
      if(open||body.includes(target.color))return; // special exit marker
      continue;
    }
    if(!body.every(c=>c===(open?target.color:origin.color)))return;
    if(open)reachable.push(tile.point);
  }
  if(!reachable.length || new Set(reachable.map(p=>p.join(','))).size!==reachable.length)return;
  return sentences(action('move',{subject:noun('piece'),origin:pixel(origin.point),tense:'past',destination:{preposition:'to',term:pixel(click)}}),
    action('show',{subject:noun('board'),object:count('landing',reachable.length,undefined,'highlighted'),
      destination:{preposition:'at',term:reachable.length===1?pixel(reachable[0]!):termList(...reachable.map(pixel))}}));
}

function outline(rows:NativeRows,[x,y]:NativePoint,r:number,ink:number){
  for(let i=-r;i<=r;i++)for(const side of [-r,r]){
    if(rows[y+i]?.[x+side]!==ink||rows[y+side]?.[x+i]!==ink)return false;
  }
  return true;
}
function indicated(f:CapturedChoiceRationale['facts'],click:NativePoint,{before,after}:Boards){
  if(!point(f.origin)||!same(click,f.target)||!valid(f.pitch)||f.pitch<6||f.pitch%2||f.terminal||same(click,f.origin))return;
  const r=f.pitch/2,ink=before[f.origin[1]-r]?.[f.origin[0]];
  if(ink===undefined||!outline(before,f.origin,r,ink)||outline(after,f.origin,r,ink)
    ||outline(before,click,r,ink)||!outline(after,click,r,ink))return;
  // The enclosed mark must retain its mask, including the transverse bar
  // one position back from the tip. A bare ring does not establish direction.
  const [x,y]=click;
  const mask=(rows:NativeRows)=>{
    const center=rows[y]?.[x];
    if(center===undefined)return [];
    const result:NativePoint[]=[[0,0]];
    for(const [u,v] of result)for(const [a,b] of [[u+1,v],[u-1,v],[u,v+1],[u,v-1]] as const){
      if(Math.abs(a)>=r||Math.abs(b)>=r||rows[y+b]?.[x+a]!==center||result.some(p=>p[0]===a&&p[1]===b))continue;
      result.push([a,b]);
    }
    return result;
  };
  const points=mask(after);
  if(JSON.stringify(points)!==JSON.stringify(mask(before)))return;
  const face=f.nextFace;
  if(!Array.isArray(face)||face.length!==2||!face.every(Number.isInteger)||Math.abs(face[0])+Math.abs(face[1])!==1)return;
  const [dx,dy]=face as number[];
  const axis=points.map(([u,v])=>u*dx!+v*dy!),side=points.map(([u,v])=>u*dy!-v*dx!);
  const length=Math.max(...axis),width=Math.max(...side);
  if(width<1||length<=width||Math.min(...axis)!==-length||Math.min(...side)!==-width||points.length!==2*(length+width)+1
    ||axis.some((a,i)=>a!==length-1 && side[i]!==0))return;
  const heading=dx===1?'rightward':dx===-1?'leftward':dy===1?'downward':'upward';
  return sentences(action('move',{subject:noun('outline'),origin:pixel(f.origin),tense:'past',destination:{preposition:'to',term:pixel(click)}}),
    action('indicate',{subject:noun('arrow',{location:pixel(click)}),object:noun('direction',{modifier:heading,of:noun('jump',{modifier:'next'})})}));
}

// A single change at a selected center can describe a selection in either
// a layered arrangement or a rotation task. No identity is inferred from ink alone.
function centerSelection(f:CapturedChoiceRationale['facts'],click:NativePoint,{before,after}:Boards) {
  let center:NativePoint|undefined;
  if(f.stage==='select'&&Array.isArray(f.outline)&&f.outline.length&&f.outline.every(point)){
    const xy=f.outline as NativePoint[];
    if(!xy.some(p=>Math.abs(click[0]-p[0])+Math.abs(click[1]-p[1])<=1))return;
    const middle=(i:0|1)=>Math.floor((Math.min(...xy.map(p=>p[i]))+Math.max(...xy.map(p=>p[i])))/2);
    center=[middle(0),middle(1)];
    if(!xy.some(p=>same(p,center)) || before[center[1]]?.[center[0]]===after[center[1]]?.[center[0]]){
      const change=xy.filter(([x,y])=>before[y]?.[x]!==after[y]?.[x]);
      if(change.length!==1||!change[0])return;
      center=change[0];
    }
  } else {
    const bodies=(f.scene as {bodies?:{point:NativePoint;selected:boolean}[]})?.bodies;
    const predicted=(f.expected as {bodies?:{point:NativePoint;selected:boolean}[]})?.bodies;
    if(!bodies?.some(b=>!b.selected && same(click,b.point))||!predicted?.some(b=>b.selected&&same(click,b.point)))return;
    center=click;
  }
  const [x,y]=center;
  if(before[y]?.[x]===after[y]?.[x]||before.some((row,j)=>row.some((v,i)=>(j!==y||i!==x)&&v!==after[j]?.[i])))return;
  return sentences(action('appear',{subject:noun('mark',{article:'a',modifier:'selection'}),tense:'past',location:pixel(center)}),
    action('remain',{subject:noun('pixel',{modifier:'other',plural:true}),state:'unchanged',tense:'past'}));
}

export function observedRouteStep(choice: CapturedChoiceRationale, receipt: DirectionalReturn, boards: Boards): Clause|undefined {
  const {before,after}=boards, check=receipt.nativeCheck,at=choice.capturedAt;
  if(!check||check.matched===false||receipt.fromLevel!==receipt.toLevel||receipt.restart||receipt.gameOver||
    !at||at.sequence+1!==receipt.sequence||at.level!==receipt.fromLevel||before.length!==after.length||
    before.some((r,i)=>r.length!==after[i]?.length)||!at.observationRef.endsWith(':frame:'+fingerprint(before))
    ||!check.observationRef?.endsWith(':frame:'+fingerprint(after)))return;
  const {criterion,facts}=choice;
  if(criterion.startsWith('lattice.')&&check.matched)return marker(facts,check.reason??'',receipt.command,boards);
  if(receipt.command!==6||!point(receipt.clickPosition))return;
  if(criterion==='highlighted-route.jump-coverage-and-stateful-landings.v1'&&check.matched&&check.reason==='landing_and_next_highlights_confirmed')
    return landings(facts,receipt.clickPosition,boards);
  if(criterion==='indicated-jump.arrow-chain-and-observation.v1'&&check.reason==='compare_observed_indicator_position')
    return indicated(facts,receipt.clickPosition,boards);
  if(check.matched&&criterion==='slots.route'&&check.reason==='slot_permutation_confirmed'&&same(receipt.clickPosition,facts.control))
    return slotReading(facts,boards);
  if(check.matched&&criterion.startsWith('material-assembly.')&&check.reason==='observed_selected_core_turned_in_place')
    return coreReading(facts,receipt.clickPosition,boards);
  if(check.matched&&(criterion.startsWith('layered-fit.')&&check.reason==='selection_marker_confirmed'||criterion==='orientation.select_across_axis.v1'))
    return centerSelection(facts,receipt.clickPosition,boards);
}

/** Distinguish a selected landing from the disappearance it is expected to cause. */
export function routePurpose(choice: CapturedChoiceRationale): Clause|undefined {
  const f=choice.facts;
  if(choice.criterion==='invited-capture.bound-preserve_complete_reduction.v1'&&f.selection===false&&f.planned&&f.routeMethod==='capture_depth'&&!f.goal&&choice.continuation?.matched===true
    &&point(f.focus)&&point(f.target)&&point(f.victim)&&!f.arrival&&valid(f.population)&&f.population>1){
    const board=f.board as {origin:NativePoint;pitch:number}|undefined;
    if(!board||!point(board.origin)||!valid(board.pitch)||board.pitch<3||!(board.pitch%2)
      || (f.focus[0]+f.target[0])!==2*f.victim[0]||(f.focus[1]+f.target[1])!==2*f.victim[1])return;
    const at=([x,y]:NativePoint)=>pixel([board.origin[0]+x*board.pitch+(board.pitch>>1),board.origin[1]+y*board.pitch+(board.pitch>>1)]);
    return sentences(action('move',{subject:noun('piece',{modifier:'selected',location:at(f.focus)}),tense:'can',
      destination:{preposition:'to',term:noun('landing',{location:at(f.target)})}}),
      relate('and',action('remove',{subject:noun('jump'),object:noun('piece',{location:at(f.victim)}),tense:'should'}),
      action('keep',{object:noun('route',{article:'a'}),destination:{preposition:'to',term:count('piece',1,undefined,'remaining')}})));
  }
  if(choice.criterion==='highlighted-route.jump-coverage-and-stateful-landings.v1'&&f.kind==='plain'&&!f.mark&&!f.changesPhase
    &&!f.requiredMarks&&!f.atExit&&valid(f.routeLength)&&f.routeLength>1&&Array.isArray(f.candidateDistances)
    && f.candidateDistances.length&&f.candidateDistances.every(v=>valid(v)&&v>=Number(f.routeLength)-1)
    && f.candidateDistances.includes(f.routeLength-1)){
    const chosen=(f.route as Tile[]|undefined)?.[0];
    if(!point(chosen?.point))return;
    const move=noun('landing',{location:pixel(chosen.point),modifier:'highlighted'});
    return sentences(action('keep',{subject:move,object:noun('route',{article:'a',modifier:'shortest'}),destination:{preposition:'to',term:noun('exit')}}),
      action('remain',{subject:count('jump',f.routeLength-1),tense:'would',destination:{preposition:'after',term:noun('jump',{article:'this'})}}));
  }
}

// A local color comparison is weaker than a permutation. Report only the
// measured slot and the count checked against *every* retained target.
function slotReading(f: CapturedChoiceRationale['facts'],{before,after}:Boards){
  type Sample={point:NativePoint;before:number;predicted:number;wanted:number};
  const p=f.projection as {focus:Sample;marks:Sample[]}|undefined;
  if(!p?.focus||!f.projected||!Array.isArray(p.marks)||!p.marks.length||p.marks.length!==f.targetCount)return;
  const measured=(s:Sample)=>point(s.point)&&valid(s.before)&&valid(s.predicted)&&
    before[s.point[1]]?.[s.point[0]]===s.before&&after[s.point[1]]?.[s.point[0]]===s.predicted;
  if(!measured(p.focus)||p.focus.before===p.focus.predicted||!p.marks.every(s=>valid(s.wanted)&&measured(s))||
    new Set(p.marks.map(s=>s.point.join(','))).size!==p.marks.length)return;
  const n=p.marks.filter(s=>s.wanted===s.predicted).length;
  if(n!==f.matchesAfter||p.marks.filter(s=>s.wanted===s.before).length!==f.matchesBefore)return;
  return sentences(action('change',{subject:noun('slot',{location:pixel(p.focus.point)}),tense:'past',
    origin:color(p.focus.before),destination:{preposition:'to',term:color(p.focus.predicted)}}),
    action('match',{subject:count('slot',n,p.marks.length,'marked'),object:noun('color',{modifier:'required',plural:true})}));
}

function coreReading(f: CapturedChoiceRationale['facts'],click:NativePoint,{before,after}:Boards){
  const p=f.inspection as {child:NativePoint;click:NativePoint;frame:NativePoint}|undefined;
  if(f.strategy!=='orient_produced_core'||!p||!same(click,p.click)||!point(p.child)||!point(p.frame)||!Array.isArray(f.marks)
    ||f.marks.length<2||!valid(f.targetColor))return;
  const [x,y]=p.child;
  if(before[y]?.[x]!==f.targetColor||after[y]?.[x]!==f.targetColor)return;
  const rotations=[0,1,2,3].filter(n=>f.marks instanceof Array&&f.marks.every((m:unknown)=>{
    if(!Array.isArray(m)||m.length!==3||!m.every(Number.isSafeInteger)||!valid(m[0]))return false;
    const [ink,dx,dy]=m;
    if(before[y+dy]?.[x+dx]!==ink)return false;
    let a=dx,b=dy;
    for(let i=0;i<n;i++)[a,b]=[-b,a];
    return after[y+b]?.[x+a]===ink;
  }));
  if(rotations.length!==1||!(rotations[0]===1||rotations[0]===3))return;
  const turn=rotations[0]===1?'clockwise':'counterclockwise';
  return sentences(action('rotate',{subject:noun('mark',{modifier:'internal',plural:true,of:noun('piece',{location:pixel(p.child)})}),
      tense:'past',manner:turn,destination:{preposition:'by',term:noun('turn',{article:'a',modifier:'quarter'})}}),
    action('compare',{object:noun('orientation',{modifier:'new'}),destination:{preposition:'with',term:noun('frame',{location:pixel(p.frame)})}}));
}
