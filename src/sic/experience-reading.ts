import { linkedPacketDigest } from '../logos-engine/v6-linked-packet-numeric.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { SurfaceChoiceFacts } from './choice-route-rationales.ts';
import type { SurfaceView, SurfaceMemory } from './observed-surfaces.ts';
import { ink as colorWord } from './intent-language.ts';
import { observeSurface, surfaceCrop, paintSurface, advanceSurfacePose, makeSurfaceMasks,
  type SurfaceMeaning, type SurfaceMotion, type SurfaceState } from '../logos-engine/v6-surface-program.ts';
import type { SurfaceCopyChoiceFacts } from './choice-surface-copy-rationale.ts';
import { alternatingHistogram, type AlternatingActor, type AlternatingBox } from '../logos-engine/v6-alternating-graph-observation.ts';
import { movedPatrol, observePatrolGroup, patrolPositionBeforeAdvance, visiblePatrols, type PatrolGroupStep, type PatrolStep } from './material-route-patrol.ts';
import { observeCombinedEncounter, type EncounterStep } from './material-route-encounter.ts';
import type { GuardWatchStep } from './material-route-watch.ts';
import type { GuardDiversionStep } from './material-route-diversion.ts';
import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { NestedPassageChoiceFacts } from './choice-nested-passage-rationale.ts';
import type { LightRouteFacts } from './choice-spatial-rationales.ts';
import type { SeatedAccessFacts } from './choice-seated-contact-rationale.ts';
import { collectLightTiming, exposureMask, type LightTiming } from './lit-route-timing.ts';

type Board = {availableActionIds?:readonly number[];palette?:readonly string[];frame:Rows; level:number; levelsCompleted:number; state:string; frames:readonly Rows[]};
type Check = {reason:string; matched:boolean|null; observationRef:string; experimentVerdict?:string};
type Input = {
  choice:{criterion:string; facts:unknown; capturedAt:{sequence:number; level:number}; evidence:readonly string[]};
  command:{id:number; data?:{x:number;y:number}};
  publicBefore:Board; publicAfter:Board; officialCompletion:boolean;
  receipt:{nativeCheck:Check; fromLevel:number; toLevel:number; sequence:number; restart?:boolean; gameOver?:boolean;
    frameCount:number; command:number; clickPosition?:Point};
};
type Context = { first:Rows; last:Rows; frames:readonly Rows[]; check:Check; id:number; click?:Point };
type Reading = {result?:string; reason?:string; expectation?:string};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const nat=(n:unknown):n is number=>Number.isSafeInteger(n)&&Number(n)>=0;
const positive=(n:unknown):n is number=>nat(n)&&n>0;
const point=(rows:Rows,p:unknown):p is Point=>Array.isArray(p)&&p.length===2&&p.every(nat)&&rows[p[1]!]?.[p[0]!]!==undefined;
const at=([x,y]:Point)=>'row '+(y+1)+', column '+(x+1);
const ink=(rows:Rows,[x,y]:Point)=>rows[y]?.[x];
const tile=(rows:Rows,[x,y]:Point,size:number)=>rows.slice(y,y+size).flatMap(row=>row.slice(x,x+size));
const count=(n:number,s:string)=>n+' '+s+(n===1?'':'s');
const directions=[[0,-1],[0,1],[-1,0],[1,0]] as const;
const heading=['up','down','left','right'] as const;
function displaced(a:Point,b:Point,cmd:number,size:number){
  const d=directions[cmd-1];
  return d&&a[0]+size*d[0]===b[0]&&a[1]+size*d[1]===b[1];
}

// A move changes the walls of every carried room. A selection changes
// their highlight, without translating any of those walls.
type Position={rooms:Point[];selected:number};
type Layout={origin:Point;pitch:number;highlight:number;rooms:{color:number;walls:Point[];width:number;height:number}[]};
function roomReturn(f:NestedPassageChoiceFacts,{first,last,id,check,click}:Context){
  const {layout:l,position:b}=f.before as {layout:Layout;position:Position}, a=f.projected as Position;
  const s=l.pitch, i=f.room.index, r=l.rooms[i], selecting=f.kind==='select';
  if(!r||!positive(s)||!point(first,l.origin)||!positive(r.width)||!positive(r.height)
    ||!check.matched||f.command!=='ACTION'+id||i!==a.selected||r.width!==f.room.width||r.height!==f.room.height
    ||b.rooms.length!==l.rooms.length||a.rooms.length!==l.rooms.length||!nat(l.highlight)
    ||(selecting ? check.reason!=='room_selection_observed'||!click||b.selected===i||!same(a.rooms,b.rooms)
      : check.reason!=='room_walls_at_predicted_positions'||b.selected!==i||!displaced(b.rooms[i]!,a.rooms[i]!,id,1)))return;
  const anchor=([x,y]:Point):Point=>[l.origin[0]+x*s,l.origin[1]+y*s];
  const fit=(rows:Rows,pos:Position)=>l.rooms.every((room,k)=>{
    const o=pos.rooms[k]!;
    return room.walls.length&&room.walls.every(([u,v])=>{
      const p=anchor([o[0]+u,o[1]+v]);
      if(!point(rows,p))return false;
      const z=ink(rows,p);
      return k===pos.selected?z===l.highlight:room.color===l.highlight?z!==l.highlight:z===room.color;
    });
  });
  if(!fit(first,b)||!fit(last,a))return;
  const name=r.width+' × '+r.height+' room';
  if(selecting){
    if(!click||ink(first,click)===l.highlight||ink(last,click)!==l.highlight||!r.walls.some(([u,v])=>{
      const [x,y]=anchor([a.rooms[i]![0]+u,a.rooms[i]![1]+v]);
      return click[0]>=x&&click[1]>=y&&click[0]<x+s&&click[1]<y+s;
    }))return;
    return 'The wall at '+at(click)+' is now highlighted. The walls stayed in place, so SIC can move the newly selected '+name+' separately.';
  }
  if(!f.carriedRooms||f.carriedRooms.length!==f.carried||new Set(f.carriedRooms).size!==f.carried
    ||f.carriedRooms.some(j=>j===i||!b.rooms[j])
    ||!b.rooms.every((p,j)=>j===i||f.carriedRooms.includes(j)?displaced(p,a.rooms[j]!,id,1):same(p,a.rooms[j])))return;
  const wall='The walls of the selected '+name+(f.carried?' and '+count(f.carried,'enclosed room'):'')
    +' shifted one cell '+heading[id-1]+' as planned.';
  const wallColors=new Set([l.highlight,...l.rooms.map(item=>item.color)]);
  const gap=(rows:Rows,[x,y]:Point)=>{
    const e=Math.floor(s/2), pixels=tile(rows,[x-e,y-e],s);
    return pixels.length===s*s&&pixels.every(z=>!wallColors.has(z));
  };
  const sentences=[wall];
  if(f.kind==='opening'&&f.opening){
    const {before,after,projected}=f.opening;
    const end=(f.connection as {projection:{passage:{opening:Point}}}).projection.passage.opening;
    if(!point(first,before)||!point(last,after)||!point(last,projected)||!same(end,projected)
       ||!gap(first,before)||!gap(last,after)||!displaced(before,after,id,s))return;
    sentences.push('The opening moved from '+at(before)+' to '+at(after)+'.');
    sentences.push(same(after,projected)?'It now lines up with the planned crossing.'
      :'The route still needs the opening at '+at(projected)+'.');
  } else if(f.kind==='clear_wall'&&f.clearedRouteCell&&ink(first,f.clearedRouteCell)===l.highlight&&gap(last,f.clearedRouteCell)){
    sentences.push('The cell at '+at(f.clearedRouteCell)+' is now clear for the planned route.');
  } else if(f.kind==='prepare_wall'&&f.movedRouteWall&&ink(first,f.movedRouteWall.before)===l.highlight
     &&ink(last,f.movedRouteWall.after)===l.highlight&&displaced(f.movedRouteWall.before,f.movedRouteWall.after,id,s)){
    sentences.push('The wall section shifted from '+at(f.movedRouteWall.before)+' to '+at(f.movedRouteWall.after)+'. Further room moves are still needed.');
  } else return;
  const {before:p,after:q}=f.source;
  if(!same(p,q)){
    const cross=(rows:Rows,[x,y]:Point)=>{
      const arm=rows[y-1]?.[x];
      return arm!==undefined&&rows[y]?.[x]!==arm&&rows[y+1]?.[x]===arm&&rows[y]?.[x-1]===arm&&rows[y]?.[x+1]===arm;
    };
    if(!displaced(p,q,id,s)||!cross(first,p)||cross(first,q)||cross(last,p)||!cross(last,q)||ink(first,p)!==ink(last,q))return;
    sentences.push('The source marker moved with the room from '+at(p)+' to '+at(q)+'.');
  }
  return sentences.join(' ');
}

// Re-run the same sampling rule as the native clock. Its boundary
// frames repeat a measurement and must not inflate the count.
type Scene={tiles:{point:Point}[];stripe:number[];actor:Point;goal:Point;light:number;walls:number;guards?:{ink:number}};
function lightReturn(f:LightRouteFacts,{first,last,frames,check,id,click}:Context){
  const scene=f.scene as Scene, clock=f.timing as LightTiming|null, {origin:p,target:q}=f;
  if(!point(first,p)||!point(last,q)||!same(scene.actor,p)||!same(scene.goal,f.goal)||!nat(f.samples)
    ||(clock?.samples.length??0)!==f.samples||scene.stripe.length!==2||scene.stripe[0]===scene.stripe[1])return;
  const spacing=(axis:number)=>[...new Set(scene.tiles.map(x=>x.point[axis]!))].sort((a,b)=>a-b)
    .map((x,i,a)=>i?x-a[i-1]!:Infinity);
  const side=Math.min(...spacing(0),...spacing(1));
  if(!positive(side)||side<2||side>first.length||!scene.tiles.some(t=>same(t.point,p)))return;
  const stripe=(rows:Rows,t:Point)=>{
    const values=tile(rows,t,side);
    return values.length===side*side&&values.every((v,j)=>v===scene.stripe[Math.floor(j/side)%2]);
  };
  const unique=(rows:Rows,t:Point)=>stripe(rows,t)&&scene.tiles.every(z=>same(z.point,t)||!stripe(rows,z.point));
  const stationary=same(p,q);
  if(!unique(first,p)||(stationary?id!==5:!click||click[0]<q[0]||click[0]>=q[0]+side||click[1]<q[1]||click[1]>=q[1]+side))return;
  const patrol=scene.guards?.ink;
  if(f.kind==='sample'&&stationary&&nat(patrol)&&!f.period&&!clock?.period){
    const view={...scene,guardInk:patrol};
    const next=unique(last,p)?collectLightTiming(clock,first,last,frames,view,side):null;
    if(!next&&!check.experimentVerdict){
      if(f.samples>0&&((check.reason==='path_refused_or_interrupted'&&check.matched===false&&!stripe(last,p))
        ||(check.reason==='stationary_observation_returned'&&check.matched&&unique(last,p))))
        return 'The wait at '+at(p)+' broke the sequence after '+count(f.samples,'patrol observation')+'. SIC needs a fresh sequence from a different stopping point to test for a repeat.';
      return;
    }
    if(!next||!check.matched||check.reason!=='stationary_observation_returned'||check.experimentVerdict!==(next.period?'supported':'undecided'))return;
    const held='The striped piece was still at '+at(p)+' at the end of the wait. ';
    if(next.period)return held+'The light and patrol positions repeated after '+count(next.period,'sampled frame')+'. SIC can now use that cycle to predict when the path will be clear.';
    const amount=next.samples.length;
    return held+(f.samples?'The wait extended the sequence from '+f.samples+' to '+amount
      :'SIC recorded '+amount+' consecutive')+' observations of the light and patrols. No repeat is confirmed yet, so SIC cannot time a crossing from this sequence.';
  }
  if(!check.matched||!unique(last,q))return;
  const move=stationary?'The striped piece stayed at '+at(p)+'.':'The striped piece reached '+at(q)+' from '+at(p)+' as planned.';
  if(check.reason==='patrol_phase_and_arrival_confirmed'&&clock?.period&&clock.period===f.period&&nat(patrol)
      &&(f.kind==='timed_wait'||f.kind==='timed_route')&&(f.kind==='timed_wait')===stationary){
    const tick=clock.elapsed+(stationary?clock.waitTicks:f.route.length*side);
    if(clock.samples[tick%clock.period]===exposureMask(last,{...scene,guardInk:patrol},side))
      return move+' The light and patrol positions matched the prediction for this point in the '+clock.period+'-frame cycle.';
  }
  if(check.reason==='safe_stopping_point_observed'&&!stationary&&same(f.route.at(-1),q))return move;
}

// Read a unique horizontal run whose old length agrees with the stored
// reserve. Each row of the changed gauge must report the same new edge.
function gauge(first:Rows,last:Rows,depth:number,prior:number){
  if(!positive(prior))return;
  const edges=new Set<string>();
  for(let y=first.length-depth;y<first.length;y++){
    const row=first[y]!, next=last[y]!;
    for(let x=0;x<row.length;x++){
      if(row[x]===row[x-1]||row[x]!==next[x])continue;
      let u=x,v=x;
      while(u<row.length&&row[u]===row[x])u++;
      if(u-x!==prior)continue;
      while(v<next.length&&next[v]===row[x])v++;
      if(v!==u)edges.add([x,v-x].join('/'));
    }
  }
  if(edges.size===1)return Number([...edges][0]!.split('/')[1]);
}
function contactReturn(f:SeatedAccessFacts,{first,last,id,check}:Context){
  const {origin:p,landing:q,target:t,reserve,routeLength:k,roomIntent:goal,freeCapacity:free}=f;
  if(!check.matched||!point(first,p)||!point(last,q)||!point(first,t)||!positive(k)||f.command!=='ACTION'+id)return;
  const side=Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);
  if(side<2||!displaced(p,q,id,side))return;
  const actor=tile(first,p,side);
  if(actor.length!==side*side||new Set(actor).size<2)return;
  const match=(rows:Rows,site:Point)=>same(actor,tile(rows,site,side));
  const stayed=match(last,p);
  if(match(first,q)||stayed===match(last,q)||stayed!==f.contact)return;
  const why=check.reason;
  const aligned:Point[]=[];
  for(let y=p[1]%side;y+side<=first.length;y+=side)
    for(let x=p[0]%side;x+side<=first[0]!.length;x+=side)aligned.push([x,y]);
  if(aligned.some(z=>(!same(z,p)&&match(first,z))||(!same(z,stayed?p:q)&&match(last,z))))return;
  if(stayed){
    if(!same(q,t)||same(tile(first,t,side),tile(last,t,side)))return;
    const hit='The piece stayed at '+at(p)+' while the control at '+at(t)+' changed. ';
    if(goal==='open'&&why==='confirmed_remote_passage_opened_without_consuming_capacity'&&nat(free)){
      // Of the grid-aligned walls, only a single striped barrier can
      // become uniform. With two candidates the contact is ambiguous.
      const candidates=aligned.filter(site=>{
        const old=tile(first,site,side);
        if(new Set(tile(last,site,side)).size!==1||same(site,t))return false;
        return [1,side].some(stride=>{
          const values=Array.from({length:side},(_,j)=>old[stride*j]);
          const bands=values.filter((z,j)=>!j||z!==values[j-1]);
          return bands.length===3&&old.every((z,k)=>z===values[stride===1?k%side:Math.floor(k/side)]);
        });
      });
      if(candidates.length===1)return hit+'The passage opened at '+at(candidates[0]!)
        +', with '+count(free,'lighting slot')+' still free.';
      return;
    }
    if(goal==='release'&&why==='capacity_recovered_with_room_map_retained'&&nat(free))
      return hit+'SIC kept the room map and recovered a lighting slot, leaving '+count(free+1,'slot')+' free.';
    if(goal==='survey'&&why==='distant_room_exposed_and_capacity_used')
      return hit+'The distant room became visible, using one lighting slot.';
    if(goal==='survey'&&why==='remote_room_map_acquired_from_wall_control'&&positive(free)&&positive(f.knownRooms))
      return hit+'The distant floor and walls gave SIC another room map. '+(free===1?'The last free lighting slot is now in use.':count(free-1,'lighting slot')+(free===2?' remains':' remain')+' free.');
    return;
  }
  const now=nat(reserve)?gauge(first,last,side,reserve):undefined;
  if(why==='refill_consumed_and_action_reserve_increased'&&nat(reserve)&&positive(now)&&now>reserve)
    return 'The piece collected the refill at '+at(q)+'. The gauge rose from '+reserve+' to '+count(now,'move')+', a net gain of '+count(now-reserve,'move')+'.';
  if(why==='piece_at_predicted_tile'&&goal===null&&point(last,f.frame))
    return 'The piece moved one tile from '+at(p)+' to '+at(q)+' as predicted. The frame is at '+at(f.frame)+'.';
  if(why!=='confirmed_step_on_remembered_floor'||!goal||k<=1||same(q,t))return;
  const next=new Map([['open','gate control'],['exit','exit'],['refill','refill'],['survey','light control']]).get(goal);
  if(!next||(nat(reserve)&&now!==reserve-1))return;
  const touch=goal==='exit'&&same(f.frame,t)&&k===2&&directions.some((_,j)=>displaced(q,t,j+1,side));
  return 'The piece reached the mapped floor at '+at(q)+(touch?' and now touches the receiving frame':'')+'. The planned route to the '+next+' at '+at(t)
    +' has '+count(k-1,'command')+' left'+(now!==undefined?', with '+count(now,'move')+' on the gauge':'')+'.';
}

// Alternating-graph observations are row/column pairs. Keep this conversion
// separate from the ordinary x/y pixel convention used by the board.
type MaterialFacts={command?:string;current:AlternatingActor;projected:AlternatingBox;
  controls:Record<string,Point>;guardState:PatrolGroupStep|PatrolStep|GuardWatchStep|GuardDiversionStep|EncounterStep|null};
const rc=([y,x]:Point)=>at([x,y]);
const positionList=new Intl.ListFormat('en',{style:'long',type:'conjunction'});
const names=(points:Point[])=>positionList.format(points.map(p=>'('+rc(p)+')'));
const box=([y,x]:Point,s:number):AlternatingBox=>[y,x,y+s-1,x+s-1];
function materialReturn(f:MaterialFacts,{first,last,frames,id,check}:Context){
  const actor=f.current,step=f.guardState, s=actor.size, [y,x]=f.projected, to:Point=[y,x], from:Point=[actor.bbox[0],actor.bbox[1]];
  const command='ACTION'+id, delta=f.controls[command], why=check.reason;
  if(!check.matched||!positive(s)||!delta||!same(delta,[y-from[0],x-from[1]])||same(to,from)
    ||(f.command??step?.input)!==command||!same(f.projected,box(to,s))||!same(actor.bbox,box(from,s))
    ||!same(actor.histogram,alternatingHistogram(first,actor.bbox))||!same(actor.histogram,alternatingHistogram(last,f.projected))
    ||same(actor.histogram,alternatingHistogram(last,actor.bbox)))return;
  const advance='The controlled piece reached '+rc(to)+' as planned.';
  if(why==='observed_tile_displacement'){
    const n=Math.abs(delta[0])+Math.abs(delta[1]);
    if(!displaced([from[1],from[0]],[x,y],id,n))return;
    const outside=(r:number,c:number,[top,left,bottom,right]:AlternatingBox)=>r<top||r>bottom||c<left||c>right;
    const top=Math.max(0,Math.min(y,from[0])-n), bottom=Math.max(y,from[0])+s+n;
    const left=Math.max(0,Math.min(x,from[1])-n), right=Math.max(x,from[1])+s+n;
    if(!first.every((row,r)=>r<top||r>=bottom||row.every((v,c)=>c<left||c>=right||v===last[r]?.[c]
      ||!outside(r,c,actor.bbox)||!outside(r,c,f.projected))))return;
    return 'The controlled piece moved '+count(n,'pixel')+' '+heading[id-1]+' from '+rc(from)+' to '+rc(to)+' as planned. The surrounding tiles stayed in place.';
  }
  if(!step||step.input!==command||!same(step.to,to))return;
  if(why==='patrol_group_observation_compatible'&&'positions'in step){
    const observed=observePatrolGroup(step,actor,last,frames,check.observationRef);
    if(!observed?.formations.length)return;
    const visible=visiblePatrols(last,actor,observed.histogram);
    if(!visible.length||visible.some(p=>same(to,p)))return;
    const positions=count(visible.length,'patrol marker')+(visible.length===1?' was':' were')+' visible at '+names(visible)+'.';
    const early=patrolPositionBeforeAdvance(step,actor,frames);
    const timing=step.learning&&early>=0&&early+1<frames.length;
    const alternative=step.next.length;
    const report=timing?'In frame '+(early+1)+', the controlled piece had reached '+rc(to)+' while the patrol markers were still on their earlier tiles. In frame '+frames.length+', '+positions
      :advance+' '+positions;
    if(observed.formations.length>1)return report+' These positions still fit '+count(observed.formations.length,'possible formation')+'.';
    if(alternative>1)return report+' Only one of the '+alternative+' projected formations still fits.';
    return report+' The visible positions fit the forecast and leave the landing clear.';
  }
  if(why==='patrol_and_player_positions_observed'&&'obstacle'in step){
    const p=movedPatrol(step,actor,last);
    if(!p||same(p,to)||same(p,step.obstacle.position)||step.expected&&!same(step.expected,p))return;
    return advance+' The patrol moved from '+rc(step.obstacle.position)+' to '+rc(p)
      +(step.expected?' as predicted.':', one of the positions SIC was testing.');
  }
  if(why==='guard_movement_observed'&&'guard'in step&&'alternatives'in step){
    const a=step.guard.position, b=step.guard.front;
    if(!step.alternatives.some(p=>same(p,b))||same(a,b)||same(b,to)
       ||!same(alternatingHistogram(first,box(a,s)),step.guard.histogram)
       ||!same(alternatingHistogram(last,box(b,s)),step.guard.histogram)
       ||same(alternatingHistogram(last,box(a,s)),step.guard.histogram))return;
    return advance+' The guard moved from '+rc(a)+' to '+rc(b)+', leaving the landing clear.';
  }
  if(why==='pursuit_diversion_confirmed'&&'guard'in step&&'passage'in step&&!step.awakening){
    const a=step.guard.position, b=step.expected;
    if(same(a,b)||same(b,to)||!same(alternatingHistogram(first,box(a,s)),step.guard.histogram)
      ||!same(alternatingHistogram(last,box(b,s)),step.guard.histogram)||same(alternatingHistogram(last,box(a,s)),step.guard.histogram))return;
    return 'The controlled piece moved from '+rc(from)+' to '+rc(to)+' as planned. The pursuing guard moved from '+rc(a)+' to '+rc(b)+(same(b,step.passage)
      ?', back in the passage.':' as predicted. The piece and the guard are still on separate tiles.');
  }
  if(why==='combined_encounter_forecast_confirmed'&&'measuringPatrols'in step&&!step.measuringPatrols){
    const result=observeCombinedEncounter(step,actor,last,frames,check.observationRef);
    if(!result||!same(result.at,to)||result.patrolBody===result.pursuerBody)return;
    const patrols=result.patrols.map(v=>v.position), p=result.pursuer;
    const has=(t:Point,z:number)=>alternatingHistogram(last,box(t,s)).some(([a,k])=>z===a&&k===s*s-1);
    if(!patrols.some(t=>same(t,p))||has(p,result.pursuerBody)||new Set(patrols.map(t=>t.join(','))).size!==patrols.length
       ||patrols.some(t=>same(t,to)||!has(t,result.patrolBody)||result.fixed.some(g=>same(g.position,t))))return;
    return advance+' The visible patrol markers were at '+names(patrols)+'. SIC also expected the pursuer at '+rc(p)+', but only a patrol marker is visible there. The pursuer’s position remains unconfirmed.';
  }
}

// A rail is the public fingerprint of a floor. Infer the lattice from
// the actor mark and verify the departure rail against the captured map.
// Reject several compatible lattices instead of taking the first one.
function crossing(f:SurfaceChoiceFacts,{first,last,id,check}:Context){
  if(!check.matched||check.reason!=='passage_and_arrival_surface_observed'||!['linked','probe'].includes(f.kind))return;
  const model=f.model as SurfaceMemory, start=f.from as SurfaceView['address'], target=f.target as SurfaceView['address'];
  const expected=f.expected as SurfaceView['address']|null;
  const p=start.cell,q=target.cell, floor=model.floors[start.floor];
  if(f.kind==='linked'&&!same(p,q))return;
  if(!floor||!point(first,p)||!point(last,q)||!Object.hasOwn(floor.gates,q.join(','))||
    (f.kind==='linked'?!expected||!same(expected.cell,q):expected||!displaced(p,q,id,1)))return;
  const markers=(rows:Rows)=>geometricComponents(rows).filter(v=>v.rectangular&&v.bbox[2]-v.bbox[0]===1&&v.bbox[3]-v.bbox[1]===1);
  const prior=markers(first), next=markers(last), matches:string[]=[];
  for(const a of prior){
    if(prior.filter(c=>c.color===a.color).length!==1)continue;
    const candidates=next.filter(c=>c.color===a.color);
    if(candidates.length!==1)continue;
    const b=candidates[0]!;
    for(let pitch=4;pitch<Math.min(first.length,first[0]!.length);pitch++){
      const left=a.bbox[0]-1-p[0]*pitch,top=a.bbox[1]-1-p[1]*pitch;
      if(left<1||top<1)break;
      if(left+1+q[0]*pitch!==b.bbox[0]||top+1+q[1]*pitch!==b.bbox[1])continue;
      const right=left+Math.floor((first[0]!.length-left)/pitch)*pitch, bottom=top+Math.floor((first.length-top)/pitch)*pitch;
      if(right>=first[0]!.length||right<=b.bbox[2]||bottom<=b.bbox[3])continue;
      const rail=(rows:Rows)=>linkedPacketDigest(rows.slice(0,bottom).map(r=>r.slice(right)));
      if(rail(first)!==start.floor)continue;
      const arrival=rail(last);
      if(arrival===start.floor||expected&&arrival!==expected.floor)continue;
      const goal=model.floors[arrival]?.goal;
      let marker='';
      if(goal){
        const g=next.filter(z=>z.color!==a.color&&z.bbox[0]===left+1+goal[0]*pitch&&z.bbox[1]===top+1+goal[1]*pitch);
        if(g.length!==1)continue;
        marker=' The destination marker is visible at '+at(goal)+'.';
      }
      const message=f.kind==='linked'?'The piece reached the expected surface at '+at(q)+'. The coordinates stayed the same, but the surface changed. That confirms the earlier link.'
        :'The piece entered the opening from '+at(p)+' and appeared at '+at(q)+' on a different surface. SIC can now use this link to plan a route.';
      matches.push(message+marker);
    }
  }
  if(matches.length===1)return matches[0];
}

// Distinct predictions in a ticket do not encode how many models
// predict each state. Reconstruct the same hypotheses chronologically,
// filtering them only against the measured state of the current return.
type Hypothesis={labels:SurfaceMeaning[];motion:SurfaceMotion;inclusive:boolean};
function assignments(values:SurfaceMeaning[]):SurfaceMeaning[][]{
  return values.length?values.flatMap((v,i)=>assignments(values.filter((_,j)=>i!==j)).map(t=>[v,...t])):[[]];
}
const hypotheses=()=>assignments([0,2,4,6,'write']).flatMap(labels=>
  (['bounded_axis','angular_attraction'] as const).flatMap(motion=>[false,true].map(inclusive=>({labels,motion,inclusive}))));
const sectors=['right','lower right','bottom','lower left','left','upper left','top','upper right'];
type CopyHistory={sequence:number;level:number;models:Hypothesis[];after:SurfaceState};
function testTool(f:SurfaceCopyChoiceFacts,ctx:Context,x:Input,previous:CopyHistory|undefined){
  const {id,first,last,check,click}=ctx;
  const {current,goal,workBox,referenceBox,swatchBox}=f,level=x.publicBefore.level,sequence=x.receipt.sequence;
  const delta=(a:readonly number[],b:readonly number[])=>a.length===b.length?a.filter((v,i)=>v!==b[i]).length:NaN;
  if(!positive(goal.length)||goal.length>256||!positive(f.models)||!same(x.publicBefore.availableActionIds?.filter(n=>n>=1&&n<=5).sort(),[1,2,3,4,5])||f.command.action_ref!=='ACTION'+id||
     f.command.data?.x!==click?.[0]||f.command.data?.y!==click?.[1]||!same(goal,surfaceCrop(first,referenceBox).flat())||
     !same(goal,surfaceCrop(last,referenceBox).flat())||f.beforeMismatch!==delta(current[2],goal))return;
  const scene={ref:referenceBox,work:workBox,swatches:swatchBox?{[f.color]:swatchBox}:{},
    palette:[...new Set([...goal,...current[2],f.active,f.color])]};
  const start=observeSurface(first,scene), end=observeSurface(last,scene);
  if(!start||!end||!same(start,current)||!sectors[start[0]]||!sectors[end[0]])return;
  const prior=f.initialObservation?hypotheses():previous?.sequence===sequence-1&&level===previous.level&&same(start,previous.after)?previous.models:undefined;
  if(!prior||prior.length!==f.models)return;
  const mismatch=delta(end[2],goal),changed=delta(start[2],end[2]);
  if(!nat(mismatch)||!nat(changed))return;
  const gap=mismatch+' of '+goal.length+' pixels '+(mismatch===1?'still differs':'still differ')+' from the reference.';
  // A click on a measured stamp can alter the grid while carrying all
  // hypotheses about directional commands through unchanged.
  if(f.phase==='stamp'){
    const a=f.attachmentBox;
    if(!a||!click||click[0]<a[0]||click[1]<a[1]||click[0]>a[2]||click[1]>a[3]
      ||check.reason!=='surface_effect_confirmed'||!check.matched||!same(f.expected,end)||!same([end],f.predictions))return;
    return {state:{sequence,level,models:prior,after:end}};
  }
  if(f.phase==='swatch'){
    if(!swatchBox||!click||check.reason!=='surface_effect_confirmed'||!check.matched||changed||
      !same(f.expected,end)||end[1]!==f.color||start[1]===end[1]||start[0]!==end[0]||!same([end],f.predictions))return;
    const palette=x.publicBefore.palette;
    if(!palette||!same(palette,x.publicAfter.palette))return;
    const result='The tool changed from '+colorWord(start[1],palette)+' to '+colorWord(end[1],palette)
      +' at the '+sectors[end[0]]+'. The copy stayed unchanged, so '+gap;
    return {state:{sequence,level,models:prior,after:end},result};
  }
  const width=workBox[2]-workBox[0]+1, height=workBox[3]-workBox[1]+1;
  if(!positive(width)||!positive(height)||width*height!==goal.length||id>5)return;
  const masks=[false,true].map(v=>makeSurfaceMasks(width,height,v));
  const [pose,hue,grid]=start;
  const predict=({labels,motion,inclusive}:Hypothesis):SurfaceState=>{
    const input=labels[id-1]!;
    return input==='write'?[pose,hue,paintSurface(grid,masks[Number(inclusive)]![pose]!,hue)]
      :[advanceSurfacePose(pose,input,motion),hue,grid];
  };
  const outcomes=prior.map(predict), possible=new Set(outcomes.map(key=>JSON.stringify(key)));
  if(possible.size!==f.predictions.length||possible.size!==f.variants||
    !f.predictions.every(v=>possible.delete(JSON.stringify(v)))||possible.size!==0)return;
  const models=prior.filter((_,i)=>same(outcomes[i],end));
  if(!models.length)return;
  const state={sequence,level,models,after:end};
  if(check.reason==='surface_effect_confirmed'&&check.matched&&same(f.expected,end))return {state};
  if(check.reason!=='observe_surface_effect'||check.matched!==null||f.expected||models.length>=prior.length)return;
  const poseChange='The tool moved from the '+sectors[pose]+' to the '+sectors[end[0]]+'. The copy stayed unchanged.';
  const motion=changed?count(changed,'pixel')+' changed on the copy. '+gap
    :pose===end[0]?'The tool and the copy both stayed unchanged.':poseChange;
  const rejected=prior.length-models.length;
  const remain=models.length===1?'Only one of the '+prior.length+' earlier tool models predicted this result.'
    :models.length+' of the '+prior.length+' earlier tool models predicted this result.';
  return {state,result:motion+' '+remain+(rejected>1?' SIC can rule out the other '+rejected+'.':' SIC can rule out the other model.')};
}

/** Read only measurements made by this command. The captured facts and
 * the corresponding public return are both necessary. No future input,
 * inherited explanation or subsequent decision is consulted. */
function read(x:Input,history:{last?:CopyHistory}):Reading{
  const previous=history.last;
  history.last=undefined;
  try{
    const {choice:c,receipt:r,publicBefore:b,publicAfter:d,command,officialCompletion}=x;
    const {frame:first}=b,{frame:last,frames}=d,{nativeCheck:check,clickPosition:click}=r;
    if(!c?.evidence?.length||!check?.observationRef||check.experimentVerdict==='refuted'||officialCompletion!==false
      ||r.restart||r.gameOver||command.id!==r.command||!positive(command.id)||command.id>7
      ||r.fromLevel!==b.level||r.toLevel!==d.level||b.level!==d.level||b.levelsCompleted!==d.levelsCompleted
      ||b.state!=='NOT_FINISHED'||d.state!=='NOT_FINISHED'||c.capturedAt.level!==b.level||c.capturedAt.sequence+1!==r.sequence
      ||!first[0]?.length||first.length!==last.length||!first.every((row,y)=>row.length===first[0]!.length&&last[y]?.length===row.length)
      ||!frames.length||r.frameCount!==frames.length||!same(frames.at(-1),last)
      ||(click||command.data?.x!==undefined||command.data?.y!==undefined)&&!same(click,[command.data?.x,command.data?.y]))return {};
    const ctx={first,last,frames,check,id:command.id,click};
    const key=c.criterion;
    if(key==='surface-copy.stroke-fit-and-control-information.v1'){
      const outcome=testTool(c.facts as SurfaceCopyChoiceFacts,ctx,x,previous);
      history.last=outcome?.state;
      return outcome?.result?{result:outcome.result}:{};
    }
    const result=key==='nested-passage.opening-connection-and-room-clearance.v1'?roomReturn(c.facts as NestedPassageChoiceFacts,ctx)
      :key==='lit-route.exposure-ranking-and-measured-phase.v1'?lightReturn(c.facts as LightRouteFacts,ctx)
      :key==='seated-contact.contact-return-and-access-prerequisites.v1'?contactReturn(c.facts as SeatedAccessFacts,ctx)
      :key==='material-route.connected-floor-and-timed-clearance.v1'?materialReturn(c.facts as MaterialFacts,ctx)
      :key.startsWith('surfaces.')?crossing(c.facts as SurfaceChoiceFacts,ctx)
      :undefined;
    return result?{result}:{};
  }catch{
    // Partial historical observations cannot establish a new result.
    return {};
  }
}

export function createExperienceReader(){
  const history:{last?:CopyHistory}={};
  return (x:Input)=>read(x,history);
}
export function experienceReading(x:Input):Reading{return read(x,{});}
