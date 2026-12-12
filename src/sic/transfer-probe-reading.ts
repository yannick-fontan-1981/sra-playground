import { sha256Bytes } from '../logos-engine/v6-hash.ts';
import { measureExposedReception, measureRetainedExposedReception } from '../logos-engine/v6-exposed-reception-observation.ts';
import type { NativePoint as Point, NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { actorChoiceRationale, type ActorChoiceFacts } from './choice-actor-rationales.ts';
import { withActorRouteExpectation, type ActorRouteForecast } from './choice-actor-expectation.ts';
import { withImmediateActorObligations } from './choice-actor-obligations.ts';
import type { ReceptionChoiceFacts } from './choice-delivery-rationales.ts';
import { receptionClarityChoice, type ReceptionDisplayFacts } from './choice-reception-clarity.ts';
import { captureChoiceRationale, type CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import type { ExposureScene } from './coupled-exposure.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, input, noun, renderTerm, sentences, site, type Clause } from './reasoning-english.ts';

type Boards = {before: Rows; after: Rows; frames?: readonly Rows[]};
type Guard = NonNullable<DirectionalReturn['nativeCheck']>;
type Palette = readonly string[];
type Reading = {
  command: number; click?: Point;
  why: (palette:Palette)=>string|undefined;
  finding: Clause;
  report: (palette:Palette)=>string|undefined;
  matches: (guard:Guard, boards:Boards)=>boolean;
};
const eq=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const natural=(v:number)=>Number.isSafeInteger(v) && v>=0;
const cell=(v:unknown):v is Point=>Array.isArray(v) && v.length===2 && v.every(natural);
const at=([x,y]:Point)=>site(x+1,y+1);
const place=(p:Point)=>renderTerm(at(p));
const label=(ink:number,palette:Palette)=>renderTerm(color(ink),palette);
const step=(p:Point,dx:number,dy:number):Point=>[p[0]+dx,p[1]+dy];
const hash=(rows:Rows)=>sha256Bytes(new TextEncoder().encode(JSON.stringify(rows))).slice(0,16);
const ref=(s:string)=>/^(.+):epoch:(\d+):revision:(\d+):frame:([a-f0-9]{16})$/.exec(s);
const earlier=(c:Choice,v?:string)=>!!v && c.evidence.includes(v)
  && Number(ref(v)?.[3])<Number(ref(c.capturedAt.observationRef)?.[3]);
const valid=(c:Choice,source:unknown)=>{
  const copy=captureChoiceRationale(source,c.capturedAt,c.continuation);
  return copy && copy.criterion===c.criterion && eq(copy.clause,c.clause) && eq(copy.expected,c.expected)
    && eq(copy.goal,c.goal) && eq(copy.facts,c.facts);
};

// Derive one common lattice from the two crosses in both public frames.
// The roster in a continued plan alone is insufficient to locate a piece.
function tileReader({before,after}:Boards,actor:number,from:Point,to:Point,peer:number,held:Point) {
  let read:((rows:Rows,p:Point)=>number[])|undefined;
  for(let x=0;x<3;x++)for(let y=0;y<3;y++){
    const tile=(rows:Rows,[i,j]:Point)=>rows.slice(3*j+y,3*j+y+3).flatMap(r=>r.slice(3*i+x,3*i+x+3));
    const cross=(t:number[],ink:number)=>t.length===9 && t[4]===ink
      && [1,3,5,7].filter(i=>t[i]===ink).length>=3 && [0,2,6,8].every(i=>t[i]!==ink);
    if(!cross(tile(before,from),actor) || !cross(tile(after,to),actor)
      || !cross(tile(before,held),peer) || !cross(tile(after,held),peer))continue;
    if(read)return;
    read=tile;
  }
  return read;
}

function crossing(c:Choice):Reading|undefined {
  const f=c.facts as unknown as ActorChoiceFacts & {forecast?:ActorRouteForecast};
  const {from,to,actor,routeLeg:leg,relay,next,forecast}=f;
  if(!/^ACTION[1-4]$/.test(f.command) || !cell(from) || !cell(to) || !natural(actor)
    || !relay || relay.held || relay.passage || relay.swap || !leg || !cell(leg.end)
    || leg.actor!==actor || !eq(leg.from,from) || !eq(leg.gates,[]) || !next || !cell(next.to)
    || next.actor!==actor || !eq(next.from,to) || !/^ACTION[1-4]$/.test(next.command)
    || !Array.isArray(f.actors) || f.actors.length!==2 || !f.actors.every(t=>t && natural(t.ink) && cell(t.cell))
    || !Array.isArray(f.directions) || !f.directions.every(d=>d && Array.isArray(d.axis))
    || !Array.isArray(f.goals) || f.goals.length!==2 || !f.goals.every(cell) || !eq(f.goals,relay.goals)
    || !eq(f.goals,f.unoccupied) || f.index!==c.capturedAt.stepIndex || !natural(f.index) || !(f.index+1<f.planned)
    || !f.actors.some(t=>t.ink===actor && (f.index>0 || eq(t.cell,from)))
    || (f.index ? c.continuation?.matched!==true || c.continuation.reason!=='actor_outcome_observed'
      || c.continuation.action!==c.capturedAt.sequence || c.continuation.observationRef!==c.capturedAt.observationRef
      : !!c.continuation || !c.evidence.includes(c.capturedAt.observationRef)))return;
  const peer=f.actors.find(t=>t.ink!==actor);
  if(!peer || [from,to].some(p=>eq(p,peer.cell)))return;
  const dx=to[0]-from[0],dy=to[1]-from[1];
  const direction=(cmd:string,x:number,y:number)=>Math.abs(x)+Math.abs(y)===1
    && f.directions.some(d=>d.action===cmd && eq(d.axis,[x,y]) && earlier(c,d.evidence));
  if(!direction(f.command,dx,dy) || !direction(next.command,next.to[0]-to[0],next.to[1]-to[1]))return;
  const command=Number(f.command.slice(6)), key=renderTerm(input(command)).toLowerCase();
  const actorName=(palette:Palette)=>label(actor,palette)+' piece';
  const poses=[
    action('move',{subject:noun('piece',{ink:actor}),origin:at(from),destination:{preposition:'to',term:at(to)},tense:'past'}),
    action('stay',{subject:noun('piece',{ink:peer.ink}),manner:'in place',tense:'past'})
  ];
  const read=(boards:Boards)=>tileReader(boards,actor,from,to,peer.ink,peer.cell);
  const event=relay.future;
  if(forecast?.kind==='pose'){
    if(c.criterion!=='actors.follow_required_route' || forecast.guard!=='relay_pose' || forecast.selection
      || !Array.isArray(forecast.actors) || forecast.actors.length!==2
      || !forecast.actors.some(a=>a?.ink===actor && eq(a.from,from) && eq(a.to,to))
      || !forecast.actors.some(a=>a?.ink===peer.ink && eq(a.from,peer.cell) && eq(a.to,peer.cell))
      || !Array.isArray(forecast.groups) || !forecast.groups.every(g=>g && Array.isArray(g.before) && g.before.every(cell) && eq(g.before,g.after))
      || !forecast.groups.some(g=>g.kind==='support' && g.before.some((p:Point)=>eq(p,to)))
      || !Array.isArray(forecast.fields) || !forecast.fields.every(g=>g && cell(g.at) && g.before===g.after)
      || (leg.assigned ? !f.goals.some(p=>eq(p,leg.assigned)) : f.kind!=='prepare_access_to_test_linked_control'))return;
    if(!valid(c,withImmediateActorObligations(withActorRouteExpectation(actorChoiceRationale(f,c.evidence),forecast))))return;
    const nextKey=renderTerm(input(Number(next.command.slice(6))));
    const goal=leg.assigned?'the mark at '+place(leg.assigned):'the control';
    const purpose=event?.kind==='support' && event.remaining===1 && eq(event.target,next.to)
      ? 'to line up the next push at '+place(next.to) : 'to advance toward '+goal;
    return {command,
      why:p=>p[actor] ? `The route depends on a foothold at ${place(to)}. Move the ${actorName(p)} ${key} onto that square ${purpose}.` : undefined,
      finding:sentences(...poses,action('cover',{subject:noun('piece',{ink:actor}),object:noun('pattern',{location:at(to)})}),
        action('contradict',{subject:noun('return'),object:noun('prediction'),tense:'past'})),
      report:p=>p[actor] && p[peer.ink] ? `The ${actorName(p)} reached ${place(to)} and now covers the checkered square. The ${label(peer.ink,p)} piece stayed put. Both pieces are where expected, but the board as a whole differs from the prediction. Recheck the route before trying ${nextKey}.` : undefined,
      matches:(g,b)=>{
        if(g.matched!==false || g.reason!=='actor_outcome_contradicted' || g.observationFacts)return false;
        const grid=read(b);
        if(!grid)return false;
        const pad=grid(b.before,to);
        return pad.length===9 && pad[0]!==pad[1] && pad.every((v,i)=>v===pad[i%2]) && grid(b.after,from)[4]!==actor;
      }
    };
  }
  if(forecast || !leg.event || event?.kind!=='contact' || event.remaining!==0 || event.command!==f.command
    || !eq(event.at,from) || !eq(event.target,to) || !eq(next.to,step(to,dx,dy)))return;
  const pull=eq(event.objectTo,[from]), start=pull?step(from,-dx,-dy):to, end=pull?from:next.to;
  const control=f.control;
  if(!cell(start) || !eq(event.objectFrom,[start]) || !eq(event.objectTo,[end]) || !eq(relay.movedLoads,[end])
    || (control ? c.criterion!=='actors.test_control_link' || !control.matchingAppearance || !cell(control.at)
      || !Array.isArray(control.passages) || !control.passages.length || !control.passages.every(cell) || control.release
      : c.criterion!=='actors.prepare_object_placement')
    || (pull ? !earlier(c,f.role?.pull) || !leg.assigned || !f.goals.some(p=>eq(p,leg.assigned)) : !!f.role?.pull)
    || !valid(c,withImmediateActorObligations(actorChoiceRationale(f,c.evidence))))return;
  const purpose=control?'the control at '+place(control.at):'a test of the control';
  return {command,
    why:p=>!p[actor]?undefined:pull
      ? `The weight at ${place(start)} is just behind the ${actorName(p)}. Moving ${key} should pull it along the route toward the mark at ${place(leg.assigned!)}.`
      : `The weight at ${place(start)} blocks the ${actorName(p)}’s path toward ${purpose}. Push ${key} now to take its square.`,
    finding:sentences(...poses,action('appear',{subject:noun('pattern',{location:at(start)}),location:at(end),tense:'past'}),
      ...(control?control.passages.map(p=>action('stay',{subject:noun('passage',{location:at(p)}),state:'closed',tense:'past'})):[])),
    report:p=>!p[actor]?undefined:`The ${actorName(p)} reached ${place(to)}. The weight’s pattern `
      +(pull?`followed it into ${place(end)}. The plan calls for another step ${key} from here.`
        :`shifted to ${place(end)}. The next step ${key} would meet it again. `+(control?'The matching passages are still closed.':'Access to the control is still untested.')),
    matches:(g,b)=>{
      const m=g.observationFacts;
      if(g.matched!==true || g.reason!=='actor_outcome_observed' || m?.kind!=='relay_pair' || m.beforeRef!==c.capturedAt.observationRef
        || m.afterRef!==g.observationRef || !eq(m.shift,{from:start,to:end}) || !Array.isArray(m.gates))return false;
      const prior=m.prior, pieces=m.pieces, gates=m.gates;
      if(!Array.isArray(prior) || !Array.isArray(pieces))return false;
      const held=prior.find(t=>t?.ink===peer.ink)?.cell;
      if(!cell(held))return false;
      const grid=tileReader(b,actor,from,to,peer.ink,held);
      if(!grid || grid(b.before,start).length!==9 || !eq(grid(b.before,start),grid(b.after,end)) || eq(grid(b.before,start),grid(b.after,start)))return false;
      if(prior.length!==2 || pieces.length!==2
        || !prior.some(t=>t?.ink===actor && eq(t.cell,from)) || !pieces.some(t=>t?.ink===actor && eq(t.cell,to))
        || ![prior,pieces].every(list=>list.some(t=>t?.ink===peer.ink && eq(t.cell,held))))return false;
      return !control || control.passages.every(p=>gates.some(t=>t && eq(t.cell,p) && t.before===false && t.after===false)
        && grid(b.before,p).length===9 && eq(grid(b.before,p),grid(b.after,p)));
    }
  };
}

// Read the two-piece arrangement at the end of the move, including a
// completed arrangement that survives only within the animation.
const scene=(rows:Rows)=>(measureExposedReception(rows) ?? measureRetainedExposedReception(rows,4)) as ExposureScene|null;
const hits=(s:ExposureScene)=>s.slots.filter(t=>s.bodies.some(b=>eq(b.pos,t.pos) && b.color===t.color)).length;
const arrow=(s:ExposureScene,p:Point)=>s.dial.some(d=>d.active && eq(d.point,p));

function receivers(c:Choice):Reading|undefined {
  const f=c.facts as unknown as ReceptionChoiceFacts & {display:ReceptionDisplayFacts};
  const {actor,display,target,receiver,dial,exposure:e}=f;
  if(!cell(actor) || c.continuation || !display || !c.evidence.includes(c.capturedAt.observationRef)
    || !valid(c,receptionClarityChoice(f,c.evidence,display)))return;
  if(f.kind==='trial' || f.kind==='route'){
    const test=f.kind==='trial', to=step(actor,1,0);
    if(f.command!=='ACTION4' || f.measured===test || !eq(f.direction,[1,0]) || target || receiver || e || !eq(display,{}))return;
    const moved=action('reach',{subject:noun('cursor'),object:at(to),tense:'past'});
    return {command:4,
      why:()=>test ? `The route to the receivers starts one square right. Try Right from ${place(actor)} to see whether the pieces follow the cursor.`
        : `The cursor needs another step right from ${place(actor)}. Right worked once. Repeat it to see whether the pieces reach their receivers.`,
      finding:test ? sentences(moved,action('move',{subject:count('piece',2),manner:'right',tense:'past'}))
        : sentences(moved,action('match',{subject:count('piece',2),object:count('receiver',2),tense:'past'}),
          action('change',{subject:noun('layout'),tense:'past'})),
      report:()=>test ? `The cursor reached ${place(to)}. Both pieces moved one square right too. Each is now one square left of its receiver, so another Right is worth trying.`
        : `Watch the last frames. The cursor reached ${place(to)} and both pieces matched their receivers. The layout then changed. The new pair is already in place but needs different colors.`,
      matches:(g,b)=>{
        if(g.matched!==null || g.reason!=='remeasure_piece_receiver_and_orientation')return false;
        const old=scene(b.before), end=scene(b.after), hit=test?end:b.frames?.length ? scene(b.frames.at(-2)??b.after):null;
        return !!old && !!end && !!hit && eq(old.actor,actor) && eq(hit.actor,to)
          && old.layout===hit.layout && hits(old)===0 && old.bodies.length===2 && hit.bodies.length===2
          && hit.bodies.every((v,i)=>eq(v.pos,step(old.bodies[i]!.pos,1,0)) && v.color===old.bodies[i]!.color
            && hit.slots.some(t=>eq(t.pos,step(v.pos,test?1:0,0)) && t.color===v.color))
          && (test?hits(end)===0:end.layout!==old.layout && end.bodies.length===2 && !hits(end)
            && end.bodies.every(v=>end.slots.some(t=>eq(t.pos,v.pos))));
      }
    };
  }
  const click=display.controlPoint;
  if(f.command!=='ACTION6' || !cell(click))return;
  const cursor=action('stay',{subject:noun('cursor'),location:at(actor),tense:'past'});
  if(f.kind==='dial' && !f.measured && target && receiver && dial && cell(target.pos)
    && eq(target.pos,receiver.pos) && target.color!==receiver.color && target.pos[1]===actor[1]
    && target.pos[0]<actor[0] && eq(f.bearing,[target.pos[0]-actor[0],0])
    && eq(dial.point,click) && dial.vector[0]<0 && dial.vector[1]===0 && f.alternatives?.length
    && f.alternatives.every(t=>t.score<f.score!)){
    const pos=place(target.pos);
    return {command:6,click,
      why:p=>`The ${label(target.color,p)} piece at ${pos} already sits on its ${label(receiver.color,p)} receiver. Try the left dial button. It points straight at the piece, so the beam may change its color in place.`,
      finding:sentences(cursor,action('point',{subject:noun('beam'),manner:'left',tense:'past'}),
        action('match',{subject:noun('piece',{ink:receiver.color}),object:noun('receiver',{location:at(target.pos)})})),
      report:p=>`The beam turned left. The piece at ${pos} turned ${label(receiver.color,p)} without moving. One receiver now matches. The piece to the right of the cursor still needs a color change.`,
      matches:(g,b)=>{
        if(g.matched!==true || g.reason!=='receiver_color_match_observed')return false;
        const a=scene(b.before), z=scene(b.after);
        return !!a && !!z && eq(a.actor,actor) && eq(z.actor,actor) && a.layout===z.layout && !arrow(a,click)
          && arrow(z,click) && !hits(a) && hits(z)===1 && a.bodies.length===2 && z.bodies.length===2
          && a.bodies.some(v=>eq(v.pos,target.pos) && v.color===target.color)
          && z.bodies.some(v=>eq(v.pos,target.pos) && v.color===receiver.color)
          && z.bodies.some(v=>v.pos[0]>actor[0] && v.pos[1]===actor[1] && z.slots.some(t=>eq(t.pos,v.pos) && t.color!==v.color));
      }
    };
  }
  const comp=display.startComparison, changes=display.changes;
  if(f.kind!=='exposure' || !f.measured || !e || e.continuedFrom || !changes || changes.length!==3 || !comp
    || !eq(e.beforeActor,actor) || !eq(e.afterActor,actor) || e.afterFacing!==2 || e.beforeFacing===2
    || e.filledBefore!==0 || e.filledAfter!==0 || !e.next || e.next.after!==1 || !eq(e.next.matches,comp.targets)
    || !eq(e.newMatches,[]) || !eq(e.lostMatches,[]) || !comp.tested || comp.misses!==comp.tested
    || comp.commands!==2 || comp.targets.length!==1 || !cell(comp.targets[0]))return;
  const [a,b,d]=changes, goal=comp.targets[0];
  if(!a || !b || !d || !eq(a.after.pos,b.before.pos) || !eq(a.after.pos,step(a.before.pos,1,0))
    || !eq(b.after.pos,step(b.before.pos,1,0)) || !eq(d.before.pos,d.after.pos) || !eq(d.after.pos,step(goal,-1,0))
    || d.after.color!==b.after.color || d.requiredColor===undefined || d.requiredColor===d.after.color
    || actor[1]!==goal[1] || a.before.pos[1]!==actor[1] || !eq(b.after.pos,step(goal,-2,0)))return;
  return {command:6,click,
    why:()=>`Aim right to set up the receiver at ${place(goal)}. The plan needs one more command after this click. All ${comp.misses} other first moves tested missed that match with the same follow-up.`,
    finding:sentences(cursor,action('point',{subject:noun('beam'),manner:'right',tense:'past'}),
      ...changes.map(t=>action('occupy',{subject:noun('piece',{ink:t.after.color}),object:at(t.after.pos),tense:'past'})),
      action('hold',{subject:count('receiver',0,e.total),object:noun('piece',{modifier:'matching',plural:true})})),
    report:p=>`The beam turned right. On row ${goal[1]+1}, column ${a.after.pos[0]+1} now shows ${label(a.after.color,p)} and columns ${b.after.pos[0]+1} and ${d.after.pos[0]+1} show ${label(d.after.color,p)}. None of the ${e.total} receivers match yet. Watch column ${goal[0]+1} on the next move.`,
    matches:(g,boards)=>{
      if(g.matched!==true || g.reason!=='cursor_exposure_and_piece_positions_confirmed')return false;
      const old=scene(boards.before);
      if(!old || !eq(old.actor,actor) || old.slots.length!==e.total || hits(old) || arrow(old,click)
        || !old.slots.some(s=>eq(s.pos,goal) && s.color===d.after.color))return false;
      // At this pitch the beam can hide a receiver border. The native
      // exposure check covers the full pose. Recheck the visible cores.
      const side=old.pitch-2;
      return changes.every(t=>{
        const [x,y]=t.after.pos, u=old.origin[0]+x*old.pitch+1,v=old.origin[1]+y*old.pitch+1;
        const core=boards.after.slice(v,v+side).flatMap(row=>row.slice(u,u+side));
        return old.bodies.some(i=>eq(i.pos,t.before.pos) && i.color===t.before.color)
          && core.length===side*side && core.every(ink=>ink===t.after.color);
      });
    }
  };
}
function reading(c:Choice):Reading|undefined {
  if(!c?.capturedAt || !c.expected || c.invalid || !c.facts || !Array.isArray(c.evidence) || !c.evidence.length)return;
  try{
    if(c.criterion.startsWith('actors.'))return crossing(c);
    if(c.criterion.startsWith('reception_detail.reception.'))return receivers(c);
  } catch {
    // An incomplete nested forecast cannot establish the native rationale.
    return;
  }
}

export function transferReading(c:Choice,field:'reason'|'expectation',palette:Palette):string|undefined {
  return field==='reason'?reading(c)?.why(palette):undefined;
}

export function transferReturn(c:Choice,r:DirectionalReturn,b:Boards):Clause|undefined {
  const g=r.nativeCheck;
  if(!g?.observationRef || !c?.capturedAt || r.restart || r.gameOver || r.fromLevel!==r.toLevel
    || r.fromLevel!==c.capturedAt.level || r.sequence!==c.capturedAt.sequence+1
    || g.family!==(c.criterion.startsWith('actors.')?'sic_observed_actor_composition':'sic_directional_reception'))return;
  const p=reading(c);
  if(!p || r.command!==p.command || !eq(r.clickPosition,p.click) || !b.before?.length || !b.after?.length
    || !b.frames?.length || b.frames.length!==r.frameCount || !eq(b.frames.at(-1),b.after))return;
  const start=ref(c.capturedAt.observationRef),end=ref(g.observationRef);
  if(!start || !end || start[1]!==r.sessionId || end[1]!==r.sessionId || start[2]!==end[2]
    || Number(start[2])!==r.fromLevel || Number(end[3])!==Number(start[3])+1
    || start[4]!==hash(b.before) || end[4]!==hash(b.after) || start[4]===end[4])return;
  return p.matches(g,b)?p.finding:undefined;
}

export function transferResultText(c:Choice,clause:Clause,palette:Palette):string|undefined {
  if(clause?.kind!=='sentences')return;
  const p=reading(c);
  return p && eq(p.finding,clause)?p.report(palette):undefined;
}
