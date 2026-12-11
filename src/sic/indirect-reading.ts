// A plan can identify the square to test without establishing the effect.
// Intent receives only data captured before the command. Returned images
// distinguish a visible landing from an official change of level.
import { at, ensure, ink, key, name, natural, point, prose, units, type Point } from './intent-language.ts';
import { linkedPacketDigest } from '../logos-engine/v6-linked-packet-numeric.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { Sample, Reading } from './return-evidence.ts';
import type { NativeRows as Rows } from '../logos-engine/v6-native-types.ts';
import type { SeatedAccessFacts } from './choice-seated-contact-rationale.ts';
type Observation = Sample & {
  officialCompletion:boolean;
  publicAfter:Sample['publicAfter'] & {level:number; state:string};
  receipt:Sample['receipt'] & {restart?:boolean;gameOver?:boolean;sequence:number};
};
type Prior = Pick<Observation,'choice'|'command'|'publicBefore'>;
type Memory = { peak:number; opened:boolean };
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const distance=([x,y]:Point,[u,v]:Point)=>Math.abs(x-u)+Math.abs(y-v);
const pixel=(p:string|Point)=>'pixel ('+point(p).map(i=>i+1).join(', ')+')';
function block(rows:Rows,p:Point,size:number){
  const [x,y]=point(p);
  ensure(natural(size)>0 && rows[y+size-1]?.[x+size-1]!==undefined);
  return rows.slice(y,y+size).flatMap(row=>row.slice(x,x+size));
}
function matches(rows:Rows,p:Point,size:number,accept:(ink:number[])=>boolean,step=size){
  const found:Point[]=[];
  for(let y=p[1]%step;y+size<=rows.length;y+=step)
    for(let x=p[0]%step;x+size<=rows[0]!.length;x+=step)
      if(accept(block(rows,[x,y],size)))found.push([x,y]);
  return found;
}
const direction=(a:Point,b:Point,n:number,id:number)=>same([b[0]-a[0],b[1]-a[1]],[[0,-n],[0,n],[-n,0],[n,0]][id-1]);
type Initial={
  kind:string;remaining:number;targetVisible:boolean;gate:boolean;contact:boolean;from:Point;expected:Point;target:Point;
  route:{at:Point;direction:[string,number,number]}[];
  model:{actor:{box:number[];color:number};peer:{color:number};gates:Point[];pitch:number;blocked:{input:string;at:Point;evidence:string}[]};
};
type Mapped={kind:string;from:{cell:Point;floor:string};target:{cell:Point;floor:string};
  route:{probe:{direction:number;focus:unknown;expected:null}};
  model:{floors:Record<string,{gates:Record<string,unknown>;goal:Point}>};expected:unknown};
function surfacePlan(x:Prior):Reading{
  const {criterion:k,facts}=x.choice, cmd=name(key(x.command));
  if(k==='surfaces.test_paired_opening_on_goal_route'){
    const f=facts as Mapped, p=point(f.from.cell), q=point(f.target.cell), test=f.route.probe;
    ensure(f.kind==='probe' && f.expected===null && f.from.floor===f.target.floor && test.expected===null
      && same(test.focus,f.target) && test.direction+1===x.command.id && direction(p,q,1,x.command.id)
      && Object.hasOwn(f.model.floors[f.from.floor]!.gates,q.join(',')));
    return {expectation:prose('use '+cmd+' to enter the opening at '+at(q),
      'check for a change of surface even if the piece lands at those coordinates', 'look for paths from the landing square')};
  }
  const f=facts as Initial, {from:p,expected:q,model:m,target:t}=f;
  ensure(f.kind==='initial' && f.route[f.route.length-f.remaining]?.direction[0]===key(x.command) && same(f.route[f.route.length-f.remaining]!.at,q)
    && natural(m.pitch)>0 && direction(p,q,m.pitch,x.command.id));
  const end=f.route.at(-1)!.at, here=at(q), mark=at(t);
  if(f.contact && f.targetVisible && same(t,q) && k==='surfaces.test_adjacent_destination')
    return {reason:prose('the destination marker is visible at '+mark,cmd+' can reach it in one move and test whether contact completes the level'),
      expectation:prose('look for the piece in place of the marker at '+mark+' and check whether the completed level count increases')};
  ensure(m.gates.some(g=>same(g,end)) && distance(end,t)>0);
  if(f.gate && same(end,q)){
    const opening='the opening at '+here;
    const visible=f.targetVisible;
    ensure(visible?k==='surfaces.nearest_adjacent_opening':k==='surfaces.test_return_to_last_destination');
    if(visible)ensure(m.gates.filter(g=>distance(p,g)===m.pitch).every(g=>distance(q,t)<=distance(g,t)));
    return {reason:prose(visible?'of the openings one move away, '+opening+' is closest to the visible marker at '+mark:
      'the marker was last visible at '+mark+', near '+opening,
      cmd+(visible?' tests where that opening leads':' tests whether this crossing brings the marker back into view')),
      expectation:prose('after entering '+opening+', locate the piece and compare the two surfaces',
        'check whether the marker at '+mark+' is '+(visible?'still visible':'visible again'))};
  }
  ensure(!f.gate && !f.targetVisible && k==='surfaces.follow_visible_approach');
  const blocked=m.blocked.filter(b=>b.evidence && same(b.at,p) && b.input!==key(x.command));
  return {reason:prose(blocked.length===1?name(blocked[0]!.input)+' failed from here':false,
    cmd+' follows visible floor toward the opening at '+at(end)+', near the marker’s last known position at '+mark),
    expectation:prose('look for the piece at '+here+' after '+cmd,'if it stays at '+at(p)+', this step has failed')};
}
function initialReturn(x:Observation){
  const {model:m,from:p,expected:q,target:t}=x.choice.facts as Initial;
  const size=m.actor.box[2]!-m.actor.box[0]!+1;
  const has=(r:Rows,z:Point,color:number)=>block(r,z,size).every(v=>v===color);
  const first=x.publicBefore.frame,last=x.publicAfter.frame,check=x.receipt.nativeCheck;
  ensure(m.actor.color!==m.peer.color && has(first,p,m.actor.color) && !has(first,q,m.actor.color));
  if(x.officialCompletion){
    ensure(check.reason==='official_boundary' && same(t,q) && has(first,t,m.peer.color));
    const i=x.publicAfter.frames.findIndex(r=>has(r,t,m.actor.color)&&!has(r,p,m.actor.color));
    if(i>=0)return prose('in frame '+(i+1)+', the piece replaced the marker at '+at(q),'the game recorded another completed level');
    return;
  }
  if(check.reason==='surface_refused_predicted_step' && check.matched===false && has(last,p,m.actor.color) && !has(last,q,m.actor.color))
    return prose(name(key(x.command))+' left the piece at '+at(p)+' instead of '+at(q),'this step toward the opening failed from here');
  ensure(check.matched && has(last,q,m.actor.color)&& !has(last,p,m.actor.color));
  if(check.reason==='piece_at_predicted_tile')return prose('the piece moved from '+at(p)+' to '+at(q)+' as planned','the next opening on this route is at '+at((x.choice.facts as Initial).route.at(-1)!.at));
  ensure(check.reason==='piece_moved_and_surface_changed' && has(first,t,m.peer.color)!==has(last,t,m.peer.color));
  return prose('the surface changed and the piece landed at '+at(q),
    'the marker at '+at(t)+(has(last,t,m.peer.color)?' came back into view':' is no longer visible'));
}
function roomPlan(x:Prior,m:Memory){
  const f=x.choice.facts as unknown as SeatedAccessFacts, n=natural(f.routeLength),cmd=name(key(x.command));
  ensure(n>0 && f.command===key(x.command) && f.reserve!=null && natural(f.reserve)>=n && f.knownRooms>0 && f.target.length===2);
  const t=at(f.target as Point),cost=units(n,'move'),budget=units(f.reserve,'move')+' available';
  const source=f.floorEvidence && f.floorOrigin==='survey'?'the room survey showed the next tile':
    f.floorEvidence && f.floorOrigin==='move'?'an earlier move confirmed the next tile':undefined;
  if(f.roomIntent==='refill' && f.freeCapacity && f.freeCapacity>0){
    if(m.opened){
      const gain=m.peak-f.reserve;
      ensure(gain>=2*n+4 && n<=3);
      return prose('the gauge is at '+f.reserve+', '+gain+' below the earlier high of '+m.peak,
        cmd+' heads for the refill at '+t+', '+cost+' away',
        'the potential gain covers a round trip of '+units(2*n,'move')+' with at least four moves to spare',source);
    }
    if(f.knownRooms===1 && m.peak>0)return prose('with the first room mapped, SIC aims to build up its reserve before opening a passage',
      cmd+(n===1?' can reach':' continues toward')+' the nearest reachable refill at '+t+' ('+cost+' away, '+budget+')',source);
  }
  if(f.roomIntent==='open')return prose('one end of the control at '+t+' matches the color of a mapped room, so it may open a passage',
    cmd+(n===1?' tests it now':' leads toward it, '+cost+' away')+' with '+budget,source);
  if(f.roomIntent==='exit' && f.openings?.length===1 && source){
    const gate=f.openings[0]!;
    ensure(gate.evidence && natural(gate.moves)>0 && gate.moves<n && same(f.target,f.frame));
    return prose('the exit is mapped and the known gate controls are active',
      source+', so SIC can try '+cmd+' even on the partly dark route',
      'with '+budget+', the plan reaches the open passage at '+at(gate.point)+' in '+units(gate.moves,'move')+' and the exit at '+t+' in '+units(n,'move')+' overall');
  }
}
function contact(x:Observation){
  const f=x.choice.facts as unknown as SeatedAccessFacts,p=point(f.origin!),q=point(f.landing!),s=distance(p,q);
  const first=x.publicBefore.frame,last=x.publicAfter.frame,check=x.receipt.nativeCheck,why=check.reason;
  ensure(s>1 && f.command===key(x.command) && direction(p,q,s,x.command.id));
  const actor=block(first,p,s),fit=(b:number[])=>same(b,actor);
  ensure(new Set(actor).size>1 && same(matches(first,p,s,fit),[p]));
  const dest=matches(last,p,s,fit),cmd=name(key(x.command));
  if(x.officialCompletion){
    ensure(why==='official_boundary' && check.matched && f.seated && f.contactEvidence && f.entersFrame && same(q,f.frame));
    if(x.publicAfter.frames.length===1 && x.publicAfter.level!==x.publicBefore.level)
      return prose('the previous view showed the piece touching the frame at '+at(q)+' without completing the level',
        'after '+cmd+' into the frame, the only image shows the next level','completion is confirmed, but the landing itself is unseen');
    if(same(dest,[q])&&!fit(block(last,p,s)))return prose('the piece left '+at(p)+' and its pattern appeared inside the frame at '+at(q),
      'contact alone had left the level unfinished','the game recorded another completed level');
    return;
  }
  if(why==='piece_did_not_move' && check.matched===false && same(dest,[p]))
    return prose('the piece stayed at '+at(p)+' instead of reaching '+at(q),'SIC records '+cmd+' as refused from this tile');
  if(why==='piece_redirected_to_another_tile' && check.matched===false && dest.length===1 && !same(dest[0],p) && !same(dest[0],q))
    return prose(cmd+' took the piece to '+at(dest[0]!)+' instead of '+at(q),'the planned next step assumed a different starting tile');
  ensure(check.matched);
  if(why==='piece_joined_frame_without_completion'||why==='piece_joined_frame_in_remembered_room'){
    ensure(same(dest,[q]) && distance(q,point(f.frame!))===s);
    return prose('the piece reached '+at(q)+' and now touches the frame at '+at(f.frame!),'the level is still in progress, so contact alone did not finish it');
  }
  if(why==='confirmed_step_on_remembered_floor'&& f.roomIntent==='open' && f.floorEvidence && same(dest,[q]) && f.routeLength>1)
    return prose('the piece reached the mapped tile at '+at(q),units(f.routeLength-1,'move')+(f.routeLength===2?' remains':' remain')+' to the control at '+at(f.target as Point));
  ensure(same(dest,[p]) && f.contact && same(q,f.target) && !same(block(first,q,s),block(last,q,s)));
  const hit='the piece stayed at '+at(p)+' while the wall control at '+at(q)+' changed';
  if(why==='capacity_returned_and_home_map_retained'||why==='capacity_recovered_with_distant_floor_retained')
    return prose(hit,'a lighting slot became available again and SIC kept the map of the '+(why.includes('home')?'starting':'distant')+' room');
  if(why==='remote_room_map_acquired_from_wall_control' && f.knownRooms===0)
    return prose(hit,'the floor and walls of a distant room became visible, giving SIC a map of that room');
  if(why==='remote_barrier_removed_without_spending_capacity'){
    const gates=matches(first,p,s,t=>new Set(t).size>1 && [1,s].some(step=>{
      const colors=t.slice(0,s).map((_,j)=>t[step*j]);
      return colors.filter((v,j)=>!j||colors[j-1]!==v).length===3 && t.every((v,j)=>v===colors[step===1?j%s:Math.floor(j/s)]);
    })).filter(z=>!same(z,q)&&new Set(block(last,z,s)).size===1);
    if(gates.length===1)return prose(hit,'a passage opened at '+at(gates[0]!)+' without using another lighting slot');
  }
}

type Separation={command:string;actor:string;target:string;departure:string;patternCount:number};
function separationPlan(x:Prior){
  const f=x.choice.facts as Separation, test=x.choice.criterion==='travel.test_separation';
  const p=point(f.actor), q=point(f.target), d=point(f.departure), cmd=name(key(x.command));
  ensure(distance(d,q)===3 && armsAt(x.publicBefore.frame,p,block(x.publicBefore.frame,p,3)[4]!));
  ensure(f.command===key(x.command) && f.patternCount>1 && same(p,d)===test && distance(q,d)>0);
  const object='the object at '+pixel(q),square=pixel(d);
  return test?{
    reason:prose(cmd+' would take the piece away from '+object+' and free the adjacent square at '+square,
      'this tests whether the object follows the piece'),
    expectation:prose('watch '+object,'check whether it takes the vacated square at '+square+' or stays where it was')
  }:{
    reason:prose('to test whether '+object+' follows, SIC first needs to stand beside it',
      cmd+' follows the measured route to '+square+', next to this copy of the repeated shape'),
    expectation:prose('locate the piece after '+cmd+' and check whether it has reached '+square,
      'look for the object still at '+pixel(q))
  };
}
function armsAt(rows:Rows,p:Point,core:number){
  const b=block(rows,p,3);
  return b[4]===core && [1,3,5,7].filter(i=>b[i]===core).length===3 && [0,2,6,8].every(i=>b[i]!==core);
}
function separationReturn(x:Observation){
  const f=x.choice.facts as Separation,p=point(f.actor),q=point(f.target),d=point(f.departure);
  const first=x.publicBefore.frame,last=x.publicAfter.frame,core=block(first,p,3)[4]!;
  ensure(distance(d,q)===3 && armsAt(first,p,core) && same(block(first,q,3),block(last,q,3)));
  const a=matches(last,p,3,b=>b[4]===core && [1,3,5,7].filter(i=>b[i]===core).length===3);
  ensure(a.length===1 && direction(p,a[0]!,3,x.command.id) && !armsAt(last,p,core));
  const note='the '+ink(core,x.palette)+' cross moved from '+pixel(p)+' to '+pixel(a[0]!);
  if(same(p,d)){
    ensure(x.receipt.nativeCheck.reason==='following_object_unconfirmed' && x.receipt.nativeCheck.matched===false);
    return prose(note,'the object stayed at '+pixel(q)+' instead of following into the vacated square','this departure did not demonstrate a pull');
  }
  return prose(note,'the object stayed at '+pixel(q),same(a[0],d)?'the cross is now beside it, though the movement alone does not establish direct control':'the approach is still in progress');
}
type Pose={actor:string;pieces:string[];bridges?:string[]};
type Exchange={openFloor:boolean;movesAfter?:number;before:Pose;after:Pose;index:number;subjects:string[];route:{pose:Pose;command:string;certain:boolean}[];
  step?:{action:{action_ref:string};after:Pose};exit:string;bridgeTarget:string;closing:string[];clearance:number;pressureTarget:string};
function exchangePlan(x:Prior){
  const f=x.choice.facts as Exchange, k=x.choice.criterion,cmd=name(key(x.command)),a=f.before,b=f.step?.after??f.after;
  const p=pixel(a.actor),q=pixel(b.actor);
  if(f.step){
    ensure(f.step.action.action_ref===key(x.command));
    if(k==='exchange.use_unoccupied_route' && !a.pieces.includes(b.actor) && same(a.pieces,b.pieces) && f.openFloor){
      const next=f.movesAfter==null?'the next interaction': 'the exit at '+pixel(f.exit);
      return {reason:prose('the measured layout leaves '+q+' free',cmd+' can advance toward '+next+' without moving the other pieces',
        f.movesAfter!=null && f.movesAfter>0 ? 'the exit would still be '+units(f.movesAfter,'move')+' away':undefined)};
    }
    if(f.closing.length===1 && f.step.after.bridges){
      const additions=f.step.after.bridges.filter(z=>!a.bridges?.includes(z));
      ensure(additions.length===1 && a.pieces.includes(f.closing[0]!));
      const gate=pixel(f.closing[0]!),foot=pixel(additions[0]!);
      const purpose=k==='exchange.prepare_support_by_gate'&&f.bridgeTarget===additions[0]?
        'earlier contact showed that closing the passage at '+gate+' can leave a foothold at '+foot:
        k==='exchange.keep_pressure_while_crossing'&&natural(f.clearance)>1?
        'an earlier landing beside a hazard ended the run. This step toward the exit at '+pixel(f.exit)+' leaves a gap of '+units(f.clearance,'square')+' to the nearest tracked hazard':undefined;
      return {reason:purpose?prose(purpose,cmd+' moves the piece to '+q+' while the plan calls for the passage to close'):undefined,
        expectation:prose('look for the controlled piece at '+q,'check whether the passage at '+gate+' closes and a foothold appears at '+foot)};
    }
    return {};
  }
  const step=f.route[natural(f.index)]!,final=f.route.at(-1)!.pose;
  ensure(step.command===key(x.command)&&same(step.pose,b)&&a.pieces.includes(b.actor)&&b.pieces.includes(a.actor));
  const trial=k==='exchange.prepare_unmeasured_gate_transport' && final.actor===f.subjects[1] && a.actor===f.subjects[0];
  ensure(trial||k==='exchange.test_uncertain_route_interaction'&&!step.certain&&final.actor===f.subjects[0]);
  return {reason:trial?prose('to test the control at '+pixel(final.actor)+', the plan first needs a piece on the barrier at '+p,
    cmd+' would swap the two pieces, leaving the movable one on the barrier'):
    prose('the '+(f.route.length-f.index)+'-move route to the exit at '+pixel(final.actor)+' depends on an unconfirmed exchange',
    cmd+' tests whether the controlled piece at '+p+' swaps places with the piece at '+q),
    expectation:prose('check both ends of the exchange','look for the controlled piece at '+q+' and the movable piece at '+p)};
}
function exchangeReturn(x:Observation){
  const f=x.choice.facts as Exchange,a=f.before,b=f.step?.after??f.after, p=point(a.actor),q=point(b.actor);
  const first=x.publicBefore.frame,last=x.publicAfter.frame,core=block(first,p,3)[4]!,check=x.receipt.nativeCheck;
  if(check.reason==='exchange_projection_contradicted' && check.matched===false){
    const color=block(last,p,3)[4]!;
    ensure(f.route[f.index]!.command===key(x.command) && same(b,f.route[f.index]!.pose)
      && !armsAt(first,p,color) && armsAt(last,p,color) && !armsAt(last,q,color)
      && b.pieces.length===1 && same(block(first,point(b.pieces[0]!),3),block(last,point(b.pieces[0]!),3)));
    return prose('the controlled cross ended at '+pixel(p)+' instead of '+pixel(q),
      'the movable piece stayed at '+pixel(b.pieces[0]!), 'the next step cannot assume the predicted landing');
  }
  ensure(armsAt(first,p,core) && !armsAt(first,q,core) && check.matched && p.join()!==q.join());
  const landed=(r:Rows)=>armsAt(r,q,core)&&!armsAt(r,p,core);
  if(x.officialCompletion){
    ensure(check.reason==='official_boundary' && f.step?.action.action_ref===key(x.command) && b.actor===f.exit);
    const frames=x.publicAfter.frames;
    const i=frames.findIndex(landed);
    if(i>=0)return prose('in frame '+(i+1)+', the controlled cross had left '+pixel(p)+' and reached the known exit at '+pixel(q),'the game recorded another completed level');
    return;
  }
  ensure(landed(last));
  const move='the controlled piece moved from '+pixel(p)+' to '+pixel(q);
  if(check.reason==='exchange_goal_observed'||check.reason==='exchange_step_confirmed'&&f.pressureTarget===b.actor&&x.choice.criterion==='exchange.approach_unmeasured_control'){
    const target=f.step?f.pressureTarget:f.subjects[1];
    ensure(target===b.actor && (f.step?.action.action_ref??f.route[f.index]!.command)===key(x.command));
    // A support replaces a flat tile with an alternating pattern. Attribute
    // it only to a unique adjacent site whose previous piece is no longer there.
    const sites=matches(last,p,3,t=>t[0]!==t[1] && t.every((v,i)=>v===t[i%2]))
      .filter(z=>new Set(block(first,z,3)).size===1);
    ensure(sites.length===1);
    const foot=sites[0]!;
    const origins=(f.step?a:b).pieces.map(point).filter(z=>distance(z,foot)===3 && !same(block(first,z,3),block(last,z,3)));
    ensure(origins.length===1 && (f.step || same(origins[0],point(f.subjects[0]!))));
    return prose('the controlled piece reached the control at '+pixel(q),
      'the piece on the barrier at '+pixel(origins[0]!)+' was no longer visible there and a foothold appeared next to it at '+pixel(foot),
      f.step?'SIC can now link this control to the changed passage':undefined);
  }
  if(f.step){
    ensure(f.step.action.action_ref===key(x.command) && check.reason==='exchange_step_confirmed' && f.closing.length===1);
    const gains=b.bridges!.filter(z=>!a.bridges?.includes(z));
    const gate=f.closing[0]!;
    ensure(gains.length===1 && a.pieces.includes(gate) && !b.pieces.includes(gate));
    const sign=(r:Rows,z:string)=>block(r,point(z),3);
    ensure(!same(sign(first,gate),sign(last,gate)) && !same(sign(first,gains[0]!),sign(last,gains[0]!)));
    return prose(move,'the passage at '+pixel(gate)+' closed where a movable piece had stood',
      'a foothold appeared at '+pixel(gains[0]!)+' in the same turn');
  }
  ensure(check.reason==='exchange_projection_confirmed' && f.route[f.index]!.command===key(x.command) && same(b,f.route[f.index]!.pose));
  if(a.pieces.includes(b.actor)){
    const initial=block(first,q,3),returned=block(last,p,3);
    ensure(b.pieces.includes(a.actor) && (same(initial,returned) ||
      [1,3,4,5,7].every(i=>initial[i]===returned[i]) && b.pieces.length===1 && a.pieces.length===1));
    return prose(move,'the movable piece took its place at '+pixel(p)+' as predicted',
      a.actor===f.subjects[0]&&x.choice.criterion==='exchange.prepare_unmeasured_gate_transport'?'the piece is now on the barrier for the control test':undefined);
  }
  ensure(b.pieces.length>0 && b.pieces.every(z=>same(block(first,point(z),3),block(last,point(z),3))));
  return prose(move,b.pieces.length===1?'the movable piece stayed at '+pixel(b.pieces[0]!):'all '+units(b.pieces.length,'movable piece')+' stayed in place');
}

type Material={command:string;mechanism:string;current:{bbox:number[];size:number;histogram:[number,number][]};projected?:number[];controls:Record<string,Point>};
function materialReturn(x:Observation){
  const f=x.choice.facts as Material, first=x.publicBefore.frame,last=x.publicAfter.frame,check=x.receipt.nativeCheck;
  const s=f.current.size, p:Point=[f.current.bbox[1]!,f.current.bbox[0]!];
  const fit=(b:number[])=>f.current.histogram.every(([c,n])=>b.filter(v=>v===c).length===n);
  ensure(f.command===key(x.command) && s>1 && f.current.histogram.length>1 && f.current.histogram.reduce((n,[,k])=>n+k,0)===s*s
    && fit(block(first,p,s)) && same(matches(first,p,s,fit),[p]));
  if(['probe','repeat','route'].includes(f.mechanism) && check.reason==='compare_piece_displacement_and_contact'){
    const dest=matches(last,p,s,fit);
    ensure(dest.length===1);
    const q=dest[0]!,cmd=name(key(x.command));
    if(same(p,q)){
      const changes=first.flatMap((row,y)=>row.flatMap((z,u)=>last[y]?.[u]===z?[]:[[u,y] as Point]));
      ensure(changes.length>0 && changes.length<=s && changes.every(([u,y],j)=>u===changes[0]![0]+j && y===changes[0]![1]));
      return prose('after '+cmd+', the piece was still at '+at(p),'only '+(changes.length===1?'the pixel at '+at(changes[0]!):'the pixels from '+at(changes[0]!)+' to '+at(changes.at(-1)!))+' changed',
        'this test showed no movement from that tile');
    }
    const n=distance(p,q);
    ensure(direction(p,q,n,x.command.id) && (f.mechanism!=='repeat'||same(f.controls[f.command],[q[1]-p[1],q[0]-p[0]])));
    return prose('the piece moved '+units(n,'pixel')+' '+cmd.toLowerCase()+' from '+at(p)+' to '+at(q),f.mechanism==='repeat'?'the same command worked again from this tile':'SIC now has a measured step from this tile');
  }
  const q:Point=[f.projected![1]!,f.projected![0]!];
  ensure(check.matched && !same(p,q) && same(f.controls[f.command],[q[1]-p[1],q[0]-p[0]]) && !fit(block(first,q,s)));
  const index=x.publicAfter.frames.findIndex(r=>fit(block(r,q,s))&&!fit(block(r,p,s)));
  ensure(index>=0);
  const move='in frame '+(index+1)+', the piece had left '+at(p)+' and reached '+at(q);
  if(x.officialCompletion && check.reason==='official_boundary'){
    const frame=x.publicAfter.frames[index]!;
    ensure(same(matches(frame,p,s,fit),[q]));
    return prose(move+' as planned','the game recorded another completed level');
  }
  ensure(fit(block(last,q,s)) && !fit(block(last,p,s)));
  if(check.reason==='pursuit_diversion_confirmed' && f.mechanism==='diversion_prepare'){
    const guard=x.choice.facts.guardState as {expected:Point;guard:{position:Point;histogram:[number,number][]}};
    const [y,z]=point(guard.guard.position), site:Point=[z,y], marker=block(first,site,s);
    ensure(same(guard.expected,guard.guard.position) && same(marker,block(last,site,s)) &&
      guard.guard.histogram.every(([c,n])=>marker.filter(v=>v===c).length===n));
    const diffs=first.flatMap((row,y)=>row.flatMap((v,u)=>{
      const inTile=([a,b]:Point)=>a<=u&&u<a+s&&b<=y&&y<b+s;
      return inTile(p)||inTile(q)||last[y]?.[u]===v?[]:[[u,y] as Point];
    }));
    const extra=diffs.length===1?'one other pixel changed at '+at(diffs[0]!):
      diffs.length===2?'two other pixels changed at '+at(diffs[0]!)+' and '+at(diffs[1]!):undefined;
    ensure(diffs.length<=2);
    return prose(move,'the pursuer’s marker stayed at '+at(site)+' as expected',extra);
  }
  if(check.reason==='contact_observed_waiting_to_reveal_tile')return prose(move,'the piece now covers the contact tile','its surface can be checked once the piece moves away');
  if(check.reason==='ordinary_tile_revealed_after_guard_contact'){
    ensure(new Set(block(last,p,s)).size===1);
    return prose(move,'the earlier contact tile at '+at(p)+' is visible again and matches the open floor');
  }
}


function mappedArrival(x:Observation){
  const f=x.choice.facts as Mapped,p=point(f.from.cell),q=point(f.target.cell),first=x.publicBefore.frame;
  ensure(x.receipt.nativeCheck.reason==='official_boundary' && x.receipt.nativeCheck.matched && f.kind==='move'
    && direction(p,q,1,x.command.id) && f.from.floor===f.target.floor && same(f.expected,f.target)
    && same(f.model.floors[f.from.floor]!.goal,q));
  const markers=geometricComponents(first).filter(c=>c.rectangular&&c.bbox[2]-c.bbox[0]===1&&c.bbox[3]-c.bbox[1]===1);
  const witnesses:number[]=[];
  for(const a of markers)for(const b of markers){
    if(a.color===b.color)continue;
    const origin:Point=[a.bbox[0],a.bbox[1]],goal:Point=[b.bbox[0],b.bbox[1]],s=distance(origin,goal);
    if(s<4||!direction(origin,goal,s,x.command.id))continue;
    const left=origin[0]-1-p[0]*s,top=origin[1]-1-p[1]*s;
    if(left<1||top<1)continue;
    const right=left+Math.floor((first[0]!.length-left)/s)*s,bottom=top+Math.floor((first.length-top)/s)*s;
    const rail=(r:Rows)=>linkedPacketDigest(r.slice(0,bottom).map(z=>z.slice(right)));
    if(right>=first[0]!.length||rail(first)!==f.from.floor)continue;
    const i=x.publicAfter.frames.findIndex(r=>block(r,goal,2).every(v=>v===a.color)&&block(r,origin,2).every(v=>v!==a.color)&&rail(r)===f.from.floor);
    if(i>=0)witnesses.push(i);
  }
  if(witnesses.length===1)return prose('in frame '+(witnesses[0]!+1)+', the piece replaced the marker at '+at(q)+' on the same surface','the game recorded another completed level');
}
function guarded<T>(read:()=>T){
  try{return read();}catch(error){if(error instanceof RangeError || error instanceof TypeError)return;throw error;}
}
const room='seated-contact.contact-return-and-access-prerequisites.v1';
const material='material-route.connected-floor-and-timed-clearance.v1';
const separation=(k:string)=>k==='travel.test_separation'||k==='travel.approach_separation';
function plan(x:Prior,m:Memory):Reading{
  const {criterion:k}=x.choice;
  if(k.startsWith('surfaces.'))return surfacePlan(x);
  if(k===room)return {reason:roomPlan(x,m)};
  if(separation(k))return separationPlan(x);
  if(k.startsWith('exchange.'))return exchangePlan(x);
  return {};
}
function observed(x:Observation){
  const {criterion:k}=x.choice;
  ensure(x.publicAfter.frames.length>0 && same(x.publicAfter.frames.at(-1),x.publicAfter.frame));
  if(!x.officialCompletion)ensure(x.publicBefore.level===x.publicAfter.level);
  if(k.startsWith('surfaces.') && x.choice.facts.kind==='initial'){surfacePlan(x);return initialReturn(x);}
  if(k==='surfaces.shortest_mapped_goal_route' && x.officialCompletion)return mappedArrival(x);
  if(k===room)return contact(x);
  if(separation(k)){separationPlan(x);return separationReturn(x);}
  if(k.startsWith('exchange.'))return exchangeReturn(x);
  if(k===material)return materialReturn(x);
}
export function createIndirectReading(){
  let previous:{level:number;index:number;frame:Rows;memory:Memory}|undefined;
  return (x:Observation):Reading=>{
    const {choice:c,receipt:r,publicBefore:b}=x;
    const m:Memory=previous && previous.level===b.level && previous.index+1===r.sequence && same(previous.frame,b.frame)?
      previous.memory:{peak:0,opened:false};
    previous=undefined;
    if(!c.evidence?.length || r.restart || r.gameOver || !r.nativeCheck)return {};
    const intent=guarded(()=>plan({choice:c,command:x.command,publicBefore:b},m));
    const result=guarded(()=>observed(x));
    if(c.criterion===room && !x.officialCompletion && b.level===x.publicAfter.level){
      const f=c.facts as unknown as SeatedAccessFacts, check=r.nativeCheck;
      if(f.command===key(x.command) && Number.isSafeInteger(f.reserve) && f.reserve!=null && f.reserve>0){
        const opened=check.matched===true && f.roomIntent==='open' && f.contact===true &&
          ['confirmed_remote_passage_opened_without_consuming_capacity','remote_barrier_removed_without_spending_capacity'].includes(check.reason);
        previous={frame:x.publicAfter.frame,index:r.sequence,level:b.level,memory:{peak:Math.max(m.peak,f.reserve!),opened:m.opened||opened}};
      }
    }
    return {...intent,...(result?{result}:{})};
  };
}
