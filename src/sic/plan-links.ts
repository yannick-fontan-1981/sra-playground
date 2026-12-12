// Relate a walk to the first interaction in the issued prefix. A later control
// is conditional even when every tile in that prefix has already been seen.
import { at, ensure, key, list, name, natural, point, prose, units, type Point } from './intent-language.ts';
import type { Sample, Reading } from './return-evidence.ts';
import type { PullCircuitPlan } from './observed-pull-circuits.ts';

type Pose=PullCircuitPlan['start'];
type Step=PullCircuitPlan['steps'][number];
type Circuit={
  grid:{phase:Point;pitch:number};marks:string[];before:Pose;step:Step;next?:Step;
  nextBefore?:Pose;stance:string;futurePiece?:string;goal:string;routeEvidence:PullCircuitPlan['routeEvidence'];
  segmentRemaining:number;index:number;
  effect:{opened:{at:string}[];closed:{at:string}[];pressed:string[];released:string[]};
};
type Gate={at:string;marks:string[];delta:Point;closes:boolean};
type MapState={layout:string;gates:Gate[];after:Pose;frame:Sample['publicAfter']['frame']};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const samePose=(p:Pose,q:Pose)=>p.actor===q.actor&&same(p.bodies,q.bodies)&&same(p.closed,q.closed);
const held=(p:Pose,m:string)=>p.actor===m||p.bodies.includes(m);
const occupied=(p:Pose,marks:string[])=>marks.every(m=>held(p,m));
const directions:Record<string,Point>={Right:[1,0],Left:[-1,0],Up:[0,-1],Down:[0,1]};
const offset=(site:string,[dx,dy]:Point,n=1)=>{
  const [x,y]=point(site);
  return [x+n*dx,y+n*dy].join(',');
};

// Same cross and asymmetric rim grammar as the public pull-circuit reader.
// Acquire links from exposed crosses and verified overlays. If a control is hidden on
// the following turn, a continuous pose and frame can carry its link.
function readMap(f:Circuit,rows:Sample['publicBefore']['frame']){
  const {phase:[u,v],pitch}=f.grid;
  const corners=[0,2,6,8],arms=[1,3,5,7];
  ensure(pitch===3&&f.marks.length&&new Set(f.marks).size===f.marks.length);
  const tile=(x:number,y:number)=>rows.slice(y,y+pitch).flatMap(row=>row.slice(x,x+pitch));
  const marks=f.marks.map(at=>{
    ensure(f.before.actor!==at);
    const p=tile(...point(at));
    ensure(p.length===9);
    if(f.before.bodies.includes(at)){
      // A covered control retains its accent in just one corner. Require
      // the same centre and arms on a second, unmarked body.
      const rim=corners.find(i=>corners.filter(j=>p[i]===p[j]).length===3);
      ensure(rim!==undefined&&arms.every(i=>p[i]===p[1])&&p[rim]!==p[1]);
      ensure(f.before.bodies.some(k=>{
        if(f.marks.includes(k))return false;
        const other=tile(...point(k));
        return [...arms,4].every(i=>p[i]===other[i]);
      }));
      return {at,floor:undefined,rim:p[rim],accent:p[corners.find(i=>p[i]!==p[rim])!]};
    }
    ensure(p[0]!==p[1]&&corners.every(i=>p[i]===p[0])&&arms.every(i=>p[i]===p[1]));
    return {at,floor:p[0],rim:p[1],accent:p[4]};
  });
  const floor=marks.find(m=>m.floor!==undefined)?.floor;
  ensure(marks.every(m=>m.floor===undefined||m.floor===floor));
  const gates:Gate[]=[];
  for(let y=v;y+pitch<=rows.length;y+=pitch)for(let x=u;x+pitch<=rows[0]!.length;x+=pitch){
    const p=tile(x,y),rim=p[0],at=x+','+y;
    if(held(f.before,at)||rim===floor||p[4]===rim||!corners.every(i=>p[i]===rim))continue;
    const links=marks.filter(m=>m.rim===rim&&arms.filter(i=>p[i]===m.accent).length===3);
    if(!links.length)continue;
    const back=arms.find(i=>p[i]!==links[0]!.accent);
    const closed=p[back!]===rim;
    ensure(closed||p[back!]===p[4]);
    ensure(back!==undefined&&(floor===undefined||p[back]===(closed?rim:floor))&&closed===f.before.closed[gates.length]);
    const controls=links.map(m=>m.at);
    gates.push({at,marks:controls,delta:[(1-back%3)*pitch,(1-Math.floor(back/3))*pitch],
      closes:closed===occupied(f.before,controls)});
  }
  ensure(gates.length===f.before.closed.length&&f.marks.every(m=>gates.some(g=>g.marks.includes(m))));
  return gates;
}

function project(p:Pose,cmd:string,pitch:number,gates:Gate[]){
  const dir=directions[cmd]!;
  const start=p.actor,actor=offset(start,dir,pitch),rear=offset(start,dir,-pitch);
  ensure(!p.bodies.includes(actor)&&!gates.some((g,i)=>p.closed[i]&&g.at===actor));
  const pose={actor,bodies:p.bodies.map(b=>b===rear?start:b).sort(),closed:p.closed};
  const changes:string[]=[],pushed:string[]=[];
  for(let wave=0;wave<=gates.length;wave++){
    const next=gates.map(g=>occupied(pose,g.marks)===g.closes);
    if(same(next,pose.closed))return {pose,changes,pushed};
    const previous=pose.closed; pose.closed=next;
    gates.forEach((g,i)=>{
      if(previous[i]===next[i])return;
      ensure(!changes.includes(g.at));changes.push(g.at);
      if(!next[i]||!held(pose,g.at))return;
      ensure(g.delta.some(v=>v!==0));
      const shifted=new Set<string>();
      let site=g.at;
      while(held(pose,site)){
        shifted.add(site);site=offset(site,g.delta);
        ensure(!gates.some((gate,j)=>next[j]&&gate.at===site));
      }
      ensure(!shifted.has(pose.actor));
      pose.bodies=pose.bodies.map(b=>shifted.has(b)?offset(b,g.delta):b).sort();
      pushed.push(site);
    });
  }
  throw new RangeError('Unsettled gate');
}

function circuit(x:Sample,f:Circuit,gates:Gate[]):Reading{
  const {grid:{phase:[u,v],pitch},step,before,next,nextBefore,routeEvidence:r}=f;
  const cell=(k:string)=>{const [x,y]=point(k);return at([natural((x-u)/pitch),natural((y-v)/pitch)])};
  const plan=x.receipt.decision.steps.map(step=>step.action),cmd=name(key(x.command));
  ensure(plan[0]===cmd&&step.action.action_ref===key(x.command)&&plan.length===f.segmentRemaining+1);
  ensure(gates.every((g,i)=>(occupied(before,g.marks)===g.closes)===before.closed[i]));
  let pose=before,interaction=false;
  const why:string[]=[];
  for(const [i,action] of plan.entries()){
    const prev=pose,move=project(prev,action,pitch,gates);
    pose=move.pose;
    const pull=prev.bodies.find(b=>!pose.bodies.includes(b));
    if(i===0){
      ensure(samePose(pose,step.after));
      const effects=[...f.effect.opened,...f.effect.closed];
      ensure(same(effects.map(g=>g.at).sort(),move.changes.slice().sort()));
      if(pull||pose.actor===f.goal)return {};
      why.push(cmd+' takes the controlled piece to '+cell(pose.actor)+
        (nextBefore&&i+1<plan.length&&pose.actor!==nextBefore.actor?' on the way to '+cell(nextBefore.actor):''));
    }else if(!interaction&&(pull||move.changes.length)){
      ensure(next&&nextBefore&&samePose(nextBefore,prev)&&name(next.action.action_ref)===action&&samePose(next.after,pose));
      interaction=true;
      if(pull&&!move.pushed.length){
        ensure(pull===f.futurePiece&&pose.bodies.includes(prev.actor));
        why.push((i===1?'from there, ':i===2?plan[1]+' sets up the pull from '+cell(prev.actor)+'. ':'from '+cell(prev.actor)+', ')+action+' should pull the piece at '+cell(pull)+' into the vacated square');
      }
    }
    if(move.changes.length){
      const press=f.marks.filter(m=>!held(prev,m)&&held(pose,m));
      const release=f.marks.filter(m=>held(prev,m)&&!held(pose,m));
      const cause=press.find(m=>pose.actor===m)??release.find(m=>prev.actor===m||m===pull);
      ensure(cause);
      const order=move.changes.map(k=>gates.findIndex(g=>g.at===k));
      const first=gates[order[0]!]!;
      ensure(first.marks.includes(cause));
      const state=(j:number)=>'the barrier at '+cell(gates[j]!.at)+' should '+(pose.closed[j]?'close':'open');
      const lead=(i===0?'If this move':i===1?'If '+action:'Later, if '+action)+(press.includes(cause)?' presses ':' releases ')+'the control at '+cell(cause)+', ';
      if(move.pushed.length){
        ensure(move.pushed.length===1&&pose.closed[order[0]!]&&held(prev,first.at));
        const end=move.pushed[0]!;
        const chain=prev.bodies.includes(offset(first.at,first.delta));
        why.push(lead+state(order[0]!)+' and push '+(chain?'the line of pieces':'the piece')+(chain?' so the front piece reaches ':' onto ')+(f.marks.includes(end)?'the control at ':'')+cell(end));
        if(f.marks.includes(end)&&!f.futurePiece)why.push('the piece can then hold that control without the controlled piece staying there');
        if(order.length>1){
          const second=gates[order[1]!]!;
          ensure(order.length===2&&second.marks.length===2&&second.marks.includes(end)&&held(pose,end)&&!held(prev,end));
          const other=second.marks.find(m=>m!==end)!;
          ensure(held(pose,other));
          why.push('with the control at '+cell(other)+' also held, '+state(order[1]!));
        }
      }else{
        ensure(order.every(j=>gates[j]!.marks.includes(cause)));
        const others=first.marks.filter(m=>m!==cause&&pose.bodies.includes(m));
        if(others.length)why.push((others.length===1?'a piece should keep the control':'pieces should keep the controls')+' at '+list(others.map(cell))+' pressed');
        why.push(lead+list(order.map(state)));
      }
      break;
    }
  }
  ensure(interaction||!next||f.effect.opened.length||f.effect.closed.length);
  if(!next&&f.goal!==step.after.actor&&f.segmentRemaining)why.push('the route heads for the exit at '+cell(f.goal)+' with '+units(f.segmentRemaining,'move')+' left in this segment');
  if(r?.retained)why.push('the previous result supported resuming the '+natural(r.commands)+'-command route');
  else if(r?.reachesExit&&!f.index)why.push('SIC found a '+natural(r.commands)+'-command route to the exit');
  return {reason:prose(...why)};
}

export function createPlanLinks(){
  let memory:MapState|undefined,witness:Latch|undefined;
  return (x:Sample):Reading=>{
    const previous=memory; memory=undefined;
    try{
      if(!x.choice?.evidence?.length)return {};
      if(x.choice.criterion.startsWith('replay.'))return replay(x,x.choice.facts as unknown as Replay);
      if(x.choice.criterion==='prepared.recheck_witnessed_preview')return preview(x);
      if(x.choice.criterion==='prepared.comparison_confirmControl')return temporary(x);
      if(x.choice.criterion.startsWith('coverage.'))witness=seenOpening(x)??witness;
      if(x.choice.criterion.startsWith('circuit.')){
        const f=x.choice.facts as unknown as Circuit;
        const layout=JSON.stringify([x.publicBefore.level,f.grid,f.marks,f.goal]);
        const gates=previous?.layout===layout&&samePose(previous.after,f.before)&&same(previous.frame,x.publicBefore.frame)&&
          (f.marks.some(m=>held(f.before,m))||previous.gates.some(g=>held(f.before,g.at)))
          ?previous.gates:witness&&x.choice.evidence.includes(witness.ref)?latches(x,f,witness):readMap(f,x.publicBefore.frame);
        memory={layout,gates,after:f.step.after,frame:x.publicAfter.frame};
        return circuit(x,f,gates);
      }
    }catch(e){if(!(e instanceof RangeError||e instanceof TypeError))throw e;}
    return {};
  };
}

import { projectRecordedEffects, type Recording } from './recorded-replay-access.ts';
import { measureChangedRegions } from '../logos-engine/v6-public-return-visuals.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
type Replay={kind:string;input:string;intention:string;current:Point;expected:Point;remaining:number;
  destination:Point;node?:{position:Point;peer_support:Point[]};replayTick:number;controls:Record<string,Point>;
  history:Recording;projection?:ReturnType<typeof projectRecordedEffects>;legacyPeer?:Point;receiver:Point;
  recordedCount:number;route:{input:string;position:Point;to:Point}[];support?:unknown;retained?:boolean;
  firstMove?:unknown;lastTransfer?:unknown;linkedFrames?:Point[]};

function replay(x:Sample,f:Replay):Reading{
  const {input,replayTick:tick,expected:to,destination:goal,current:start,node,history:h,remaining:n}=f;
  ensure(f.intention==='move'&&input===key(x.command)&&natural(tick)>0&&natural(n)>0);
  const [dx,dy]=f.controls[input]!;
  ensure((dx===0)!==(dy===0)&&same([start[0]+dx,start[1]+dy],to));
  const cmd=name(input),move=cmd+' takes the controlled piece from '+at(start)+' to '+at(to);
  const check='look for the controlled piece at '+at(to);
  if(f.kind==='legacy'&&f.legacyPeer){
    const p=f.legacyPeer;
    ensure(same(f.receiver,goal));
    const held=same(p,node?.position);
    const expectation=prose('on replay step '+tick+', '+check,same(p,to)?
      'both routes lead there, so a single outline would not distinguish the two pieces':
      'check whether the other piece '+(held?'holds the contact':'appears')+' at '+at(p));
    if(x.choice.criterion==='replay.continue_after_held_contact'&&held&&same(f.receiver,goal)&&same(f.route[0]?.to,to))
      return {expectation,reason:prose('the recorded piece should keep the contact at '+at(p)+' pressed',
        move+(same(to,goal)?', the receiver at the end of the visible path':' along the visible footholds toward the receiver at '+at(goal)))};
    if(!f.route.length&&x.choice.criterion==='replay.approach_linked_contact'&&node)
      return {expectation,reason:prose(move+' on a previously open tile',
        'use this step to check whether the other piece follows the recording to '+at(p)+(same(p,to)?', where the two could overlap':''))};
    return {expectation};
  }
  ensure(f.kind==='recorded'&&h.path.length===tick&&same(h.path.at(-1),start)&&h.paths.length===f.recordedCount);
  ensure(f.route.length===n&&f.route[0]?.input===input&&same(f.route[0]?.position,to));
  const projected=projectRecordedEffects(h,to);
  ensure(same(projected,f.projection));
  const {peers,due,preparedLanding}=projected;
  const out:Reading={};
  if(f.retained&&node&&same(node.position,goal)&&!f.support&&!f.firstMove&&!f.lastTransfer&&
      ['replay.approach_linked_contact','replay.only_reachable_contact'].includes(x.choice.criterion)&&n>1&&!node.peer_support.length){
    const lead='the route to the contact at '+at(goal)+' has '+units(n,'move')+' left';
    if(preparedLanding){
      out.reason=prose(lead,cmd+' depends on an earlier recording restoring the floor at '+at(preparedLanding.pixel)+
        ' for this landing on step '+tick);
    }else if(!peers.length){
      const delta=natural(Math.abs(dx)+Math.abs(dy));
      out.reason=prose(lead,'the measured '+delta+'-pixel shift for '+cmd+' would take the controlled piece from '+at(start)+' to '+at(to));
    }
  }
  if(!due.length||!peers.length)return out;
  // Do not assign an exposed change to a particular piece. A simultaneous
  // arrival alone cannot tell us which recording supplied the effect.
  const {mask,floor}=h.scene.body;
  const read=(rows:Sample['publicBefore']['frame'],p:Point)=>rows[p[1]]?.[p[0]];
  const stamp=(rows:Sample['publicBefore']['frame'],p:Point)=>{
    const colors=new Set(mask.map(([x,y])=>read(rows,[x+p[0],y+p[1]])));
    ensure(colors.size===1&&!colors.has(undefined)&&!colors.has(floor));
    return [...colors][0]!;
  };
  const before=x.publicBefore.frame,after=x.publicAfter.frame;
  const actor=stamp(before,start);
  ensure(actor===stamp(after,to)&&x.receipt.nativeCheck.matched===true);
  ensure(mask.some(([x,y])=>read(before,[x+to[0],y+to[1]])!==actor)&&
    mask.some(([x,y])=>read(after,[x+start[0],y+start[1]])!==actor));
  const seen=new Set<string>([to.join(',')]);
  const places=peers.map(p=>{
    ensure(!seen.has(p.at.join(','))&&stamp(after,p.at)!==actor);
    seen.add(p.at.join(','));
    return (p.holding?'a piece on the contact at ':'a piece at ')+at(p.at);
  });
  ensure(due.every(d=>d.after===floor&&read(before,d.pixel)===d.before&&read(after,d.pixel)===floor&&d.before!==floor));
  out.result=prose('on step '+tick+', the controlled piece reached '+at(to),
    'the recorded positions also matched the board, with '+list(places),
    units(due.length,'exposed pixel')+' changed to floor, including '+at(due[0]!.pixel));
  return out;
}

type Preview={from:Point;indicated:Point;peers:Point[];command:string};
function preview(x:Sample):Reading{
  const p=x.choice.facts.preview as Preview;
  ensure(p.command===key(x.command)&&!same(p.from,p.indicated)&&x.choice.facts.rule==='subject_reaches_visible_indicator');
  const centre=(position:Point)=>{
    const [u,v]=point(position);
    const axis=(k:number,label:string)=>k%2?label+'s '+(1+Math.floor(k/2))+' and '+(2+Math.floor(k/2)):label+' '+(1+k/2);
    return v%2&&!(u%2)?axis(u,'column')+', between '+axis(v,'row'):axis(v,'row')+(u%2?', between ':', ')+axis(u,'column');
  };
  const peers=p.peers.length?'check that the matching pieces stay in place':'watch for any other matching piece moving at the same time';
  const expectation=prose('after '+name(p.command)+', check whether the piece at '+centre(p.from)+' covers the marker at '+centre(p.indicated),peers);
  const guard=x.receipt.nativeCheck as unknown as {observationRef:string;observationFacts?:{status:string;actual:unknown;from:Point;indicated:Point;afterRef:string}};
  const o=guard.observationFacts;
  if(o?.status!=='unobserved'||o.actual!==null||o.afterRef!==guard.observationRef||!same(p.from,o.from)||!same(p.indicated,o.indicated))return {expectation};
  const first=x.publicBefore.frame,parts=geometricComponents(first);
  const matches=(at:Point)=>parts.filter(({bbox:[l,t,r,b]})=>same([l+r,t+b],at));
  const subject=matches(p.from),marker=matches(p.indicated);
  if(subject.length!==1||marker.length!==1)return {expectation};
  const intact=(c:typeof parts[number])=>c.mask.every(([a,b])=>x.publicAfter.frame[c.bbox[1]+b]?.[c.bbox[0]+a]===c.color);
  if(!intact(subject[0]!)||!intact(marker[0]!))return {expectation};
  const s=subject[0]!;
  if(s.area<2)return {expectation};
  let neighbors;
  if(p.peers.length){
    const others=p.peers.map(matches);
    if(!others.every(group=>group.length===1))return {expectation};
    const retained=others.filter(group=>intact(group[0]!)).length;
    neighbors=retained+' of the '+units(p.peers.length,'matching outline')+' kept all their original colors in place';
  }
  return {expectation,result:prose('all '+units(s.area,'pixel')+' of the original outline at '+centre(p.from)+' kept their colors in the final view',
    'the marker at '+centre(p.indicated)+' also retained its colors',neighbors,
    'SIC lost track of the piece, so arrival at the marker remains unconfirmed')};
}

function temporary(x:Sample):Reading{
  const f=x.choice.facts,first=x.publicBefore.frame;
  ensure(f.phase==='confirmControl'&&f.expected==='still'&&f.b===key(x.command)&&Array.isArray(f.refs)&&f.refs.length);
  ensure(same(first,x.publicAfter.frame)&&same(x.publicBefore.availableActionIds,x.publicAfter.availableActionIds));
  const {regions}=measureChangedRegions(first,x.publicAfter.frames[0]!);
  ensure(regions.length>1);
  const {pixels,box:[l,t,r,b]}=regions[0]!;
  const colors=new Set<string>();
  for(let y=t;y<=b;y++)for(let a=l;a<=r;a++){
    const old=first[y]![a],next=x.publicAfter.frames[0]![y]![a];
    if(old!==next)colors.add(old+'>'+next);
  }
  return {result:prose('in frame 1, '+units(pixels,'connected pixel')+' between '+at([l,t])+' and '+at([r,b])+
    (colors.size===1?' switched to another color':' changed')+', alongside '+units(regions.length-1,'other region'),
    'these changes were temporary','after '+name(key(x.command))+' alone, the board and inputs returned to their starting state, as in the earlier test')};
}

type Latch={ref:string;mark:number[];shut:number[];open:number[]};
// Record only a witnessed opening away from the moving actor when the last
// unheld cross becomes occupied. Its return ref must recur in the new proof.
function seenOpening(x:Sample):Latch|undefined{
  const f=x.choice.facts as unknown as {motion:string;marks:string[];step:{before:{actor:string;arrangement:string};
    after:{actor:string;arrangement:string};command:{action_ref:string};substrate:string}};
  const {before,after,command,substrate}=f.step;
  ensure(f.motion==='pull'&&command.action_ref===key(x.command)&&before.arrangement===after.arrangement);
  const mark=substrate.split(',').map(Number),pitch=Math.sqrt(mark.length);
  const [a,b]=point(after.actor),u=a%pitch,v=b%pitch;
  const bodies=before.arrangement.split(';');
  ensure(pitch===3&&!held({actor:before.actor,bodies,closed:[]},after.actor)&&f.marks.includes(after.actor)&&
    f.marks.every(m=>m===after.actor||bodies.includes(m)));
  const floor=mark[0],rim=mark[4];
  ensure(floor!==rim&&mark.every((z,i)=>z===(i===4||i%2?rim:floor)));
  const tile=(r:Sample['publicBefore']['frame'],x:number,y:number)=>r.slice(y,y+pitch).flatMap(row=>row.slice(x,x+pitch));
  ensure(same(tile(x.publicBefore.frame,a,b),mark));
  const found:Latch[]=[];
  for(let y=v;y+pitch<=x.publicBefore.frame.length;y+=pitch)for(let u0=u;u0+pitch<=x.publicBefore.frame[0]!.length;u0+=pitch){
    const shut=tile(x.publicBefore.frame,u0,y),open=tile(x.publicAfter.frame,u0,y);
    if(shut.every((ink,i)=>i===4?ink!==rim:ink===rim)&&!same(shut,open)&&open.every(z=>z===floor||z===rim))
      found.push({mark,shut,open,ref:(x.receipt.nativeCheck as unknown as {observationRef:string}).observationRef});
  }
  return found.length===1?found[0]:undefined;
}

function latches(x:Sample,f:Circuit,w:Latch){
  const rows=x.publicBefore.frame;
  const {phase:[u,v],pitch}=f.grid;
  ensure(x.choice.evidence.includes(w.ref)&&pitch*pitch===w.mark.length);
  const tile=(x:number,y:number)=>rows.slice(y,y+pitch).flatMap(row=>row.slice(x,x+pitch));
  const visible=f.marks.filter(m=>!held(f.before,m));
  ensure(visible.length&&visible.every(m=>same(tile(...point(m)),w.mark)));
  const gates:Gate[]=[];
  for(let y=v;y+pitch<=rows.length;y+=pitch)for(let x=u;x+pitch<=rows[0]!.length;x+=pitch){
    const at=x+','+y,stamp=tile(x,y);
    if(held(f.before,at)||!same(stamp,w.shut))continue;
    gates.push({at,marks:f.marks,closes:false,delta:[0,0]});
  }
  ensure(gates.length===f.before.closed.length&&f.before.closed.every(Boolean));
  return gates;
}
