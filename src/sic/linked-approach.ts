import type { NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import { ensure, key, list, name, natural, point, prose, units } from './intent-language.ts';
import type { Reading, Sample } from './return-evidence.ts';

type Pose={actor:string;bodies:string[];closed:boolean[]};
type Leg={after:Pose;action:{action_ref:string};actuated?:boolean};
type Circuit={before:Pose;step:Leg;next?:Leg;nextBefore?:Pose;futurePiece?:string;stance:string;
  grid:{phase:[number,number];pitch:number};goal:string;marks:string[];segmentRemaining:number;
  routeEvidence?:{commands:number;reachesExit:boolean;retained:boolean}};
type Gate={at:string;closed:boolean;marks:string[]};
const eq=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const occupied=(p:Pose,m:string)=>p.actor===m||p.bodies.includes(m);
const on=(p:Pose,g:Gate)=>g.marks.some(m=>occupied(p,m));
const motion:Record<string,[number,number]>={Up:[0,-1],Down:[0,1],Left:[-1,0],Right:[1,0]};
function project(p:Pose,cmd:string,pitch:number){
  const [dx,dy]=motion[cmd]!,[x,y]=point(p.actor);
  const actor=[x+dx*pitch,y+dy*pitch].join(','),rear=[x-dx*pitch,y-dy*pitch].join(',');
  ensure(!p.bodies.includes(actor));
  return {actor,bodies:p.bodies.map(b=>b===rear?p.actor:b).sort(),closed:p.closed};
}

// Read only unobscured cross marks and shutters using the same corner/arm
// relations as observed-pull-circuits. A hidden link cannot be extrapolated.
function shutters(f:Circuit,r:Rows):Gate[]{
  const {phase:[u,v],pitch}=f.grid;
  ensure(pitch===3);
  const tile=(x:number,y:number)=>r.slice(y,y+pitch).flatMap(row=>row.slice(x,x+pitch));
  const corners=[0,2,6,8],arms=[1,3,5,7];
  const marks=f.marks.map(at=>({at,p:tile(...point(at))})).filter(({p,at})=>
    !occupied(f.before,at)&&p.length===pitch*pitch&&corners.every(i=>p[i]===p[0])&&
      arms.every(i=>p[i]===p[1])&&p[0]!==p[1]);
  if(!marks.length)return [];
  const floor=marks[0]!.p[0];
  ensure(marks.every(m=>m.p[0]===floor));
  const gates:Gate[]=[];
  for(let y=v;y+pitch<=r.length;y+=pitch)for(let x=u;x+pitch<=r[0]!.length;x+=pitch){
    const p=tile(x,y),rim=p[0],at=x+','+y;
    if(occupied(f.before,at)||rim===floor||p[4]===rim||!corners.every(i=>p[i]===rim))continue;
    const links=marks.filter(m=>m.p[1]===rim&&arms.filter(i=>p[i]===m.p[4]).length===3);
    if(!links.length)continue;
    const other=arms.find(i=>p[i]!==links[0]!.p[4]);
    if(other===undefined||p[other]!== (p[4]===floor?floor:rim))continue;
    gates.push({at,closed:p[4]!==floor,marks:links.map(m=>m.at)});
  }
  return gates;
}

function circuit(x:Sample,f:Circuit,cmd:string){
  const {before,step,next,nextBefore,routeEvidence:route,grid:{pitch,phase:[u,v]}}=f;
  const cell=(site:string)=>{
    const [x,y]=point(site);
    return 'row '+(1+natural((y-v)/pitch))+', column '+(1+natural((x-u)/pitch));
  };
  const plan=x.receipt.decision.steps;
  ensure(step.action.action_ref===key(x.command)&&plan[0]?.action===cmd&&plan.length===f.segmentRemaining+1);
  ensure(!step.actuated&&eq(before.bodies,step.after.bodies)&&eq(before.closed,step.after.closed));
  const landing=step.after.actor;
  ensure(eq(project(before,cmd,pitch),{actor:landing,bodies:step.after.bodies,closed:step.after.closed}));
  const path=route?.retained?'the last result supports continuing the route with '+units(route.commands,'command')+' left':
    route?.reachesExit&&route.commands>0?'SIC found a '+natural(route.commands)+'-command route to the exit':undefined;
  if(!next||!nextBefore||!f.stance||!f.futurePiece){
    if(!next&&route?.reachesExit&&landing!==f.goal)return {reason:prose(
      cmd+' takes the controlled piece through '+cell(landing)+' toward the exit at '+cell(f.goal),
      f.segmentRemaining>0&&units(f.segmentRemaining,'move')+' left in this segment',path)};
    return;
  }
  const start=nextBefore.actor,body=f.futurePiece;
  ensure(f.stance===start&&!next.actuated&&nextBefore.bodies.includes(body)&&!next.after.bodies.includes(body)&&next.after.bodies.includes(start));
  const pull=name(next.action.action_ref);
  const why=[cmd+' takes the controlled piece to '+cell(landing)+(start===landing?' for the next pull':' on the way to '+cell(start)),
    'from there, '+pull+' should pull the piece at '+cell(body)+' into '+cell(start)];
  if(f.marks.includes(start))why.push('the piece can then hold that control as the controlled piece moves away');
  let pose=step.after,found=false;
  const gates=shutters(f,x.publicBefore.frame);
  for(const entry of plan.slice(1)){
    const prev=pose;
    pose=project(prev,entry.action,pitch);
    if(!found&&prev.actor===start&&entry.action===pull&&eq(prev.bodies,nextBefore.bodies)){
      ensure(eq(pose.bodies,next.after.bodies)&&pose.actor===next.after.actor);
      found=true;
    }
    const changed=gates.filter(g=>on(prev,g)!==on(pose,g));
    if(!changed.length)continue;
    ensure(found&&gates.length===before.closed.length&&eq(gates.map(g=>g.closed),before.closed));
    const changedMarks=f.marks.filter(m=>occupied(prev,m)!==occupied(pose,m));
    const links=changedMarks.filter(m=>changed.some(g=>g.marks.includes(m)));
    ensure(links.length);
    const consequences=changed.map(g=>'the barrier at '+cell(g.at)+' should '+(g.closed?'open':'close'));
    const condition=links.map(m=>'the control at '+cell(m)+(occupied(pose,m)?' is pressed':' is released'));
    why.push((pose.actor===next.after.actor&&prev.actor===start?'when ':'later, when ')+list(condition)+', '+list(consequences));
    break;
  }
  if(!found)return;
  return {reason:prose(...why,path)};
}

type Place={actor:string;arrangement:string};
type Coverage={motion:string;marks:string[];covered:number;step:{command:{action_ref:string};before:Place;after:Place;substrate:string};
  moved?:string;nextBody?:string;next?:{before:Place;after:Place;input:string}};
function placement(x:Sample,f:Coverage,cmd:string){
  const {step:s,marks}=f,pitch=Math.sqrt(s.substrate.split(',').length);
  ensure(f.motion==='pull'&&natural(pitch)>0&&s.command.action_ref===key(x.command)&&marks.length>0);
  const cell=(k:string)=>{const [x,y]=point(k);return 'row '+(Math.floor(y/pitch)+1)+', column '+(Math.floor(x/pitch)+1)};
  const after=s.after.arrangement.split(';'),before=s.before.arrangement.split(';');
  const held=marks.filter(k=>after.includes(k));
  ensure(held.length===f.covered&&after.length===before.length);
  const count=held.length===0?'no marked control should hold a piece':
    held.length===marks.length?'all '+units(marks.length,'marked control')+' should hold a piece':held.length+' of the '+marks.length+' marked controls should hold a piece';
  const expectation=prose('check that '+cmd+' takes the controlled piece to '+cell(s.after.actor),count);
  if(f.moved&&before.includes(f.moved)&&!after.includes(f.moved)&&after.includes(s.before.actor)&&!marks.includes(s.before.actor))
    return {reason:prose('use '+cmd+' to pull the piece from '+cell(f.moved)+' to '+cell(s.before.actor)+
      ' so it can be positioned on a mark later'),expectation};
  if(!f.moved&&f.nextBody&&f.next&&eq(before,after)&&f.next.before.arrangement.split(';').includes(f.nextBody)&&
    f.next.after.arrangement.split(';').includes(f.next.before.actor))
    return {reason:prose(cmd+' moves the controlled piece to '+cell(s.after.actor)+' while the other pieces stay in place',
      'from '+cell(f.next.before.actor)+', '+name(f.next.input)+' should pull the piece at '+cell(f.nextBody)+' into that square'),expectation};
  return {expectation};
}
export function linkedApproach(x:Sample):Reading|undefined{
  const k=x.choice.criterion;
  try{
    const cmd=name(key(x.command));
    if(k==='circuit.reach_gate_or_pull_stance')return circuit(x,x.choice.facts as unknown as Circuit,cmd);
    if(k.startsWith('coverage.'))return placement(x,x.choice.facts as unknown as Coverage,cmd);
  }catch(e){if(e instanceof RangeError||e instanceof TypeError)return;throw e;}
}
