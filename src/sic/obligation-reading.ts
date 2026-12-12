// Keep the next move, later prerequisites and the trial itself distinct.
// The planning functions receive no receipt, return frame or future command.
import { at, ensure, ink, key, list, name, natural, point, prose, units, type Point } from './intent-language.ts';
import { geometricComponents } from "../logos-engine/v6-native-observer.ts";
import { firstRecordedRouteSupport, projectRecordedEffects, type Recording } from './recorded-replay-access.ts';
import type { ReplayChoiceFacts } from './choice-replay-rationale.ts';
import type { Reading, Sample } from './return-evidence.ts';

type Row = Sample & {sequence:number; publicAfter:{level:number}};
type Before = Pick<Row,'choice'|'command'|'publicBefore'|'palette'>;
const same = (p:unknown,q:unknown) => JSON.stringify(p)===JSON.stringify(q);
const pixel = (p:Point) => {
  const [x,y]=point(p);
  return 'pixel ('+(x+1)+', '+(y+1)+')';
};

// A comparison of first moves is distinct from the choice of contact.
// Recompute the replay dependencies even if the stored summaries look plausible.
function approach({choice,command}:Before):string {
  const f=choice.facts as unknown as ReplayChoiceFacts;
  const {node,expected:q,current:p,remaining:n,input,firstMove:alt,contactChoice:c,support:s}=f;
  const h=f.history as Recording;
  ensure(f.intention==='move'&&f.kind==='recorded'&&!f.retained&&!f.shiftBlock&&q&&node&&same(node.position,f.destination));
  ensure(input===key(command)&&n>1&&n===h.route.length&&h.route[0]?.input===input&&same(q,h.route[0].position));
  ensure(c?.reachable===1&&c.moves===n&&h.contactChoice?.reachable===1&&h.contactChoice.moves===n);
  ensure(same(p,h.path.at(-1))&&same(h.route.at(-1)?.position,f.destination)&&h.path.length===f.replayTick);
  ensure(alt?.first&&alt.first!==input&&alt.tested.includes(alt.first)&&alt.moves&&alt.moves>n&&h.paths.length===f.recordedCount);
  const [dx,dy]=h.vectors[input]!;
  ensure(same([p[0]+dx,p[1]+dy],q)&&!h.route[0].entry);
  const projection=projectRecordedEffects(h,q);
  ensure(same(projection,f.projection)&&same(firstRecordedRouteSupport(h),s));
  const peer=node.peer_support[0];
  ensure(peer&&!projection.preparedLanding);
  const common=projection.peers.filter(v=>same(v.at,q));
  let condition:string;
  if(s){
    ensure(!common.length&&!s.timedShift&&s.landing&&s.contact&&s.tick>s.atStep&&s.atStep>h.path.length);
    condition='landing at '+pixel(s.landing)+' on step '+natural(s.tick)+
      ' depends on the recording reaching '+pixel(s.contact)+' on step '+natural(s.atStep)+' to open the floor';
  }else{
    ensure(common.length===1);
    condition='the measured shift of '+units(Math.abs(dx)+Math.abs(dy),'pixel')+
      ' would bring the piece to '+pixel(q)+', where it may overlap a recorded piece on step '+natural(h.path.length);
  }
  return prose(name(input)+' starts the shortest route found to the only eligible contact at '+pixel(f.destination)+
    ' ('+units(n,'move')+' versus '+natural(alt.moves)+' via '+name(alt.first)+')',
    condition,'on contact, watch the far end near '+pixel(peer));
}

type Pose={actor:string;bodies:string[];closed:boolean[]};
type Step={after:Pose;actuated?:boolean;action:{action_ref:string};gateMotion?:{
  shifts:{gate:string;actor:boolean;bodies:string[];delta:Point}[]
}};
type Circuit={
  before:Pose;step:Step;next:Step;nextBefore:Pose;marks:string[];stance:string;
  grid:{phase:Point;pitch:number};segmentRemaining:number;goal:string;
  routeEvidence:{commands:number;reachesExit:boolean};
  effect:{bodies:string[];pressed:string[];released:string[];opened:{at:string}[];closed:{at:string}[]};
};
const cellOf=({grid:{phase:[u,v],pitch}}:Circuit)=>(k:string)=>{
  const [x,y]=point(k);
  return at([natural((x-u)/pitch),natural((y-v)/pitch)]);
};
function walk({choice,command,publicBefore}:Before){
  const f=choice.facts as unknown as Circuit;
  const {before,step,next,nextBefore:b,marks,grid:{phase:[u,v],pitch},routeEvidence:r}=f;
  const cell=cellOf(f),target=next.after.actor,held=marks.filter(m=>before.bodies.includes(m));
  ensure(step.action.action_ref===key(command)&&!step.actuated&&!next.actuated&&r.reachesExit);
  ensure([step.after,b,next.after].every(p=>same(before.bodies,p.bodies)));
  ensure(same(before.closed,step.after.closed)&&same(before.closed,b.closed)&&before.closed.length>1&&
    before.closed.every(Boolean)&&next.after.closed.length===before.closed.length&&next.after.closed.every(c=>c===false));
  ensure(f.stance===b.actor&&marks.includes(target)&&!held.includes(target)&&held.length===1&&marks.length===2);
  const move=(start:string,input:string,landing:string)=>{
    const [x,y]=point(start),[dx,dy]=({Up:[0,-1],Down:[0,1],Left:[-1,0],Right:[1,0]} as Record<string,Point>)[name(input)]!;
    ensure([x+dx*pitch,y+dy*pitch].join(',')===landing&&!before.bodies.includes(landing));
  };
  move(before.actor,key(command),step.after.actor);
  move(b.actor,next.action.action_ref,target);
  const rows=publicBefore.frame;
  const tile=(x:number,y:number)=>rows.slice(y,y+pitch).flatMap(r=>r.slice(x,x+pitch));
  const mark=tile(...point(target));
  ensure(pitch===3&&mark.length===pitch*pitch&&mark[0]!==mark[4]&&mark.every((c,i)=>c===(i%2||i===4?mark[4]:mark[0])));
  const sites:string[]=[];
  for(let y=v;y+pitch<=rows.length;y+=pitch)for(let x=u;x+pitch<=rows[0]!.length;x+=pitch){
    const t=tile(x,y);
    if(t[4]!==mark[4]&&t.every((c,i)=>i===4||c===mark[4]))sites.push(cell([x,y].join(',')));
  }
  ensure(sites.length===before.closed.length&&sites.length===2);
  const now=step.after.actor===b.actor;
  const lead=name(key(command))+' aims for '+cell(step.after.actor);
  if(!now)return prose(lead,'keep the control at '+cell(held[0]!)+' pressed while approaching the other at '+cell(target)+
    ' so both barriers can open');
  return prose(lead+' to set up '+name(next.action.action_ref)+' onto the control at '+cell(target),
    'if the control at '+cell(held[0]!)+' stays pressed, both barriers should open at '+list(sites));
}

function openedPair(x:Row){
  const f=x.choice.facts as unknown as Circuit;
  const {step,effect:e,grid:{pitch}}=f;
  const check=x.receipt.nativeCheck;
  ensure(check.matched===true&&check.reason==='pull_circuit_step_confirmed'&&step.action.action_ref===key(x.command));
  const landing=step.after.actor,held=f.marks.filter(m=>f.before.bodies.includes(m)),cell=cellOf(f);
  ensure(!step.actuated&&same(e.pressed,[landing])&&!e.released.length&&!e.closed.length&&e.opened.length===2&&held.length===1);
  ensure(same(f.before.bodies,step.after.bodies)&&f.before.closed.every(Boolean)&&step.after.closed.every(c=>c===false));
  const tile=(k:string,frame:Sample['publicBefore']['frame'])=>{
    const [u,v]=point(k);
    return frame.slice(v,v+pitch).flatMap(row=>row.slice(u,u+pitch)).join(',');
  };
  for(const gate of e.opened as Array<{at:string;marks:string[];pattern:{open:string;closed:string}}>){
    ensure(gate.marks.includes(landing)&&gate.marks.includes(held[0]!)&&gate.pattern.open!==gate.pattern.closed);
    ensure(tile(gate.at,x.publicBefore.frame)===gate.pattern.closed&&tile(gate.at,x.publicAfter.frame)===gate.pattern.open);
  }
  ensure(tile(landing,x.publicBefore.frame)!==tile(landing,x.publicAfter.frame)&&tile(held[0]!,x.publicBefore.frame)===tile(held[0]!,x.publicAfter.frame));
  return prose('the controlled piece pressed the control at '+cell(landing)+' while the other at '+cell(held[0]!)+' stayed covered',
    'the movable pieces stayed in place and both barriers opened at '+list(e.opened.map(g=>cell(g.at))));
}

function displacement(x:Row){
  const f=x.choice.facts as unknown as Circuit;
  const {before,step,effect:e,grid:{pitch}}=f;
  const check=x.receipt.nativeCheck;
  ensure(check.matched===true&&check.reason==='pull_circuit_step_confirmed'&&step.actuated&&step.action.action_ref===key(x.command));
  const shifts=step.gateMotion!.shifts;
  ensure(shifts.length===e.closed.length&&shifts.length>1&&!e.released.length&&e.opened.length===1);
  ensure(same(shifts.map(s=>s.gate).sort(),e.closed.map(c=>c.at).sort()));
  const cell=cellOf(f),bodyControl=e.pressed.filter(m=>step.after.bodies.includes(m));
  ensure(bodyControl.length===1&&e.pressed.includes(step.after.actor)&&e.pressed.length===2&&e.bodies.includes(bodyControl[0]!));
  const other=e.bodies.filter(m=>!bodyControl.includes(m));
  ensure(other.length===1&&step.after.bodies.includes(other[0]!));
  const tiles=(site:string,a:Sample['publicBefore']['frame'])=>{
    const [x,y]=point(site);
    return a.slice(y,y+pitch).flatMap(r=>r.slice(x,x+pitch));
  };
  for(const k of [step.after.actor,...e.bodies,...e.opened.map(g=>g.at),...e.closed.map(g=>g.at)])
    ensure(!same(tiles(k,x.publicBefore.frame),tiles(k,x.publicAfter.frame)));
  let bodies=before.bodies;
  for(const shift of shifts){
    const [dx,dy]=shift.delta;
    ensure(!shift.actor&&Math.abs(dx)+Math.abs(dy)===pitch&&shift.bodies.every(k=>bodies.includes(k)));
    bodies=bodies.map(k=>{const [a,b]=point(k);return shift.bodies.includes(k)?[a+dx,b+dy].join(','):k;});
  }
  ensure(same(bodies.sort(),step.after.bodies.slice().sort()));
  return prose('the controlled piece reached the control at '+cell(step.after.actor)+' and a movable piece covered the one at '+cell(bodyControl[0]!),
    'the barrier at '+cell(e.opened[0]!.at)+' opened and '+units(e.closed.length,'barrier')+' closed',
    'the new position at '+cell(other[0]!)+' fits the predicted extra shift during closure');
}

type Slot = [number,number,number,number];
function openings({choice,command,publicBefore}:Before){
  const f=choice.facts as {strategy:string;command:string;slots:number;openings:Slot[];openingEvidence:string;
    tracked:unknown;frontier:{depth:number;comparison:{probe:string;alternative:string;criterion:string;witnessedReturns:number;alternativeReturns:number;
      nearestAlternatives:{action:string;returns:number;deferred:boolean}[]}}};
  const c=f.frontier.comparison,a=c.nearestAlternatives[0]!;
  ensure(!f.tracked&&f.strategy==='compare_access_to_slot'&&f.frontier.depth===0&&choice.evidence.includes(f.openingEvidence));
  ensure(f.command===key(command)&&f.command===c.probe&&c.alternative!==c.probe&&c.alternative===a.action&&!a.deferred&&c.alternativeReturns===a.returns);
  ensure(c.witnessedReturns===0&&f.slots===f.openings.length&&f.slots>2);
  const [l,t,r,b]=f.openings[0]!,gap=f.openings[1]![1]-t;
  ensure(gap>b-t&&r>l&&r-l===b-t);
  ensure(f.openings.every(([left,top,right,bottom],i)=>left===l&&right===r&&top===t+i*gap&&bottom===b+i*gap&&
    publicBefore.frame[bottom]?.[right]!==undefined));
  const cmd=name(c.probe),alt=name(c.alternative);
  ensure(a.returns===0?c.criterion==='encounter_order':c.criterion==='fewer_returns');
  return prose('matching edges suggest '+natural(f.slots)+' openings down column '+natural(l+1)+
    ', from row '+natural(t+1)+' to row '+natural(f.openings.at(-1)![1]+1)+' (top left corners)',
    a.returns===0?cmd+' and '+alt+' are untested here, so test order puts '+cmd+' first':
    cmd+' comes first because this comparison counts '+units(a.returns,'test')+' for '+alt+' and none for '+cmd,
    'look for movement toward a gap');
}

function untraced(x:Row){
  const c=x.receipt.nativeCheck as Sample['receipt']['nativeCheck']&{observationRef:string;observationFacts:{
    schema:string;beforeRef:string;afterRef:string;from:Point;indicated:Point;actual:Point|null;status:string;peers:number
  }};
  const f=x.choice.facts as {phase:string;preview:{command:string;from:Point;indicated:Point;peers:Point[]}};
  const p=f.preview,h=c.observationFacts;
  ensure(f.phase==='witnessedPreview'&&p.command===key(x.command)&&c.reason==='measure_prepared_return'&&c.experimentVerdict==='undecided');
  ensure(h.schema==='sic.preview-return.v1'&&h.status==='unobserved'&&h.actual===null&&x.choice.evidence.includes(h.beforeRef)&&h.afterRef===c.observationRef);
  ensure(same(h.from,p.from)&&same(h.indicated,p.indicated)&&h.peers===p.peers.length&&!same(p.from,p.indicated));
  const components=geometricComponents(x.publicBefore.frame);
  const unique=(p:Point)=>{
    const matches=components.filter(({bbox:[l,t,r,b]})=>same([l+r,t+b],p));
    ensure(matches.length===1);
    return matches[0]!;
  };
  const body=unique(p.from),marker=unique(p.indicated),peers=p.peers.map(unique);
  ensure(new Set([body,marker,...peers]).size===2+peers.length);
  const returned=(item:typeof body)=>item.mask.map(([dx,dy])=>x.publicAfter.frame[item.bbox[1]+dy]![item.bbox[0]+dx]);
  const kept=(item:typeof body)=>returned(item).every(c=>c===item.color);
  ensure(body.area>1&&kept(body)&&peers.every(m=>m.color===body.color&&m.area===body.area));
  const colors=returned(marker);
  ensure(colors.length>0&&colors[0]!==marker.color&&colors.every(q=>q===colors[0]));
  const count=peers.filter(kept).length;
  return prose('all '+units(body.area,'pixel')+' of the outline remain at '+at(p.from,2),
    'the marker at '+at(p.indicated,2)+' turned '+ink(colors[0]!,x.palette)+' ('+units(colors.length,'pixel')+')',
    peers.length>0&&count+' of '+peers.length+' other matching '+(peers.length===1?'shape retains':'shapes retain')+' the original pattern',
    'SIC lost track of the piece, so the color change alone cannot confirm arrival');
}

function panel(x:Row){
  const f=x.choice.facts as {phase:string;target:Slot;command:{action_ref:string;data:{x:number;y:number}}};
  ensure(f.phase==='test_panel_control'&&x.receipt.nativeCheck.reason==='input_changed_playing_surface'&&
    f.command.action_ref==='ACTION'+x.command.id&&same(f.command.data,x.command.data));
  const [l,t,r,b]=f.target;
  ensure(f.command.data.x>=l&&f.command.data.x<=r&&f.command.data.y>=t&&f.command.data.y<=b);
  const xs:number[]=[],ys:number[]=[];
  const after=x.publicAfter.frame;
  ensure(after.length===x.publicBefore.frame.length);
  x.publicBefore.frame.forEach((row,y)=>{
    ensure(row.length===after[y]?.length);
    row.forEach((v,u)=>{if(v!==after[y]![u]){xs.push(u);ys.push(y);}});
  });
  ensure(xs.length>1&&xs.every((u,i)=>u<l||u>r||ys[i]!<t||ys[i]!>b));
  const first=at([Math.min(...xs),Math.min(...ys)]),last=at([Math.max(...xs),Math.max(...ys)]);
  return prose(units(xs.length,'pixel')+' changed in the area from '+first+' to '+last,
    'the clicked control looked unchanged afterwards, and the test leaves its role open');
}

export function createObligationReading(){
  return (x:Row):Reading=>{
    const {choice,command,publicBefore,palette}=x;
    if(!choice?.evidence?.length)return {};
    const before={choice,command,publicBefore,palette};
    try {
      switch(choice.criterion){
        case 'replay.only_reachable_contact':return {reason:approach(before)};
        case 'circuit.reach_gate_or_pull_stance':return {reason:walk(before)};
        case 'cavity-access.measured-stop-or-contrasting-control.v1':return {reason:openings(before)};
      }
      ensure(publicBefore.level===x.publicAfter.level&&same(x.publicAfter.frames.at(-1),x.publicAfter.frame));
      switch(choice.criterion){
        case 'circuit.press_linked_gate':return {result:openedPair(x)};
        case 'circuit.use_gate_displacement':return {result:displacement(x)};
        case 'prepared.recheck_witnessed_preview':return {result:untraced(x)};
        case 'panel.test_panel_control':return {result:panel(x)};
      }
    }catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
    return {};
  };
}
