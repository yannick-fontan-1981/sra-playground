// Project captured controls and their public returns. The two stages have separate
// inputs: no animation or guard can justify a choice retroactively.
import {at,ensure,ink,key,list,name,natural,point,prose,units,type Command,type Point,type Intent} from './intent-language.ts';
import type {NativeRows as Rows, NativeBox as Box} from '../logos-engine/v6-native-types.ts';
import {observeCarriedStep,carriedTerrainChanges,type CarriedMeasurement,type CarriedStep,type CarriedSupport} from './carried-support-route.ts';
import {observePhaseStep,phaseFootprint,phaseTerrainChanges,type PhaseStep,type PhasedSupport} from './phased-support-route.ts';
import {visibleCommandPanel} from './visible-command-panel.ts';
import {projectRecordedEffects,type Recording} from './recorded-replay-access.ts';

type Board = {frame:Rows;frames:Rows[];level:number;state:string;levelsCompleted:number;availableActionIds?:number[]};
type Choice = {criterion:string;facts:unknown;evidence:string[];capturedAt:{stepIndex:number;level:number;sequence:number}};
type Example = {
  choice:Choice; command:Command; palette:string[]; publicBefore:Board; publicAfter:Board;
  machineChecks:{capturedBeforeCommand:boolean;evidenceAvailableBeforeCommand:boolean};
  sequence:number; officialCompletion:boolean;
  receipt:{nativeCheck:{observationRef:string;reason:string;matched:boolean|null;experimentVerdict?:string};
    clickPosition?:Point; command:number;sequence:number;gameOver?:boolean;restart?:boolean;fromLevel:number;toLevel:number};
};
type Prior = {cmd:Command;k:string;facts:unknown;index:number;first:Rows};
type Return = Prior & {guard:string;matched:boolean|null;ref:string;sameInputs:boolean;supported:boolean;last:Rows;frames:Rows[];palette:string[]};
const same=(a:unknown,b:unknown)=>JSON.stringify(a)===JSON.stringify(b);
const centre=([x,y,u,v]:Box):Point=>[Math.floor((x+u)/2),Math.floor((y+v)/2)];
const pixel=([x,y]:Box):Point=>[x,y];
const site=(p:Point|string)=>'pixel ('+(point(p)[0]+1)+', '+(point(p)[1]+1)+')';
const value=(r:Rows,p:Point)=>natural(r[point(p)[1]]![p[0]]!);
function region(rows:Rows,[x,y,u,v]:Box) {
  ensure(x<=u && y<=v && value(rows,[x,y])>=0 && value(rows,[u,v])>=0);
  return rows.slice(y,v+1).flatMap(row=>row.slice(x,u+1));
}
const click=(cmd:Command,p:Point)=>ensure(cmd.id===6 && same([cmd.data?.x,cmd.data?.y],point(p)));
function attempt<T>(read:()=>T) {
  try{return read()} catch(e){if(e instanceof RangeError||e instanceof TypeError)return;throw e}
}
type Change={at:Point;wasSupported:boolean;isSupported:boolean};
function changes(rows:Change[],check=false) {
  ensure(rows.length && new Set(rows.map(c=>site(c.at))).size===rows.length);
  const describe=(gain:boolean)=>{
    const cells=rows.filter(c=>c.wasSupported===!gain && c.isSupported===gain);
    if(!cells.length)return;
    const locations=cells.length<=2?list(cells.map(c=>site(c.at))):units(cells.length,'cell')+', including '+site(cells[0]!.at);
    return (check?(gain?'look for new support at ':'check for lost support at '):(gain?'support appeared at ':'support was lost at '))+locations;
  };
  const other=rows.filter(c=>c.wasSupported===c.isSupported);
  const terrain=other.length?'the terrain '+(check?'should change':'changed')+' at '+list(other.slice(0,2).map(c=>site(c.at)))+
    (other.length>2?' and '+units(other.length-2,'other cell'):'')+' without a change in support':undefined;
  return [describe(true),describe(false),terrain];
}

type PhaseFacts={model:PhasedSupport;step:PhaseStep;current:PhasedSupport['position'];route:PhaseStep[];sampled?:number;changes:Change[]};
function phase({facts,cmd}:Prior) {
  const {model:m,current,step:s,route,sampled,changes:delta}=facts as PhaseFacts;
  ensure('control' in s && same(m.position,current) && current.cell===s.next.cell);
  const p=centre(m.controls[s.control]!);
  click(cmd,p);
  const place=(cell:number)=>site(pixel(phaseFootprint(m.terrain,cell)));
  const start=place(current.cell), control='the control at '+site(p);
  const cycle=m.cycles[s.control]!;
  if(s.probing){
    ensure(cycle.phases.length===sampled && !cycle.closed);
    return {reason:prose('SIC has seen '+units(sampled,'layout')+' for '+control,
      (sampled===1?'click it':'click it again')+' while the cursor has support at '+start+' to see whether the initial layout returns',
      'the order of these changes matters for choosing when to cross')};
  }
  ensure(same(route[0],s) && cycle.closed && same(phaseTerrainChanges(m,current,s.next),delta));
  const from=natural(current.phases[s.control]!),to=natural(s.next.phases[s.control]!);
  ensure((from+1)%cycle.phases.length===to);
  const repeated=(leg:PhaseStep)=>'control' in leg && leg.control===s.control;
  const stop=route.findIndex(leg=>!repeated(leg));
  ensure(stop>0);
  const end=route[stop-1]!.next;
  const gains=phaseTerrainChanges(m,current,end).filter(c=>!c.wasSupported && c.isSupported);
  let landing;
  for(const leg of route.slice(stop)){
    if(repeated(leg))break;
    if('direction' in leg && gains.some(c=>leg.next.cell===c.cell)){landing=place(leg.next.cell);break}
  }
  return {reason:prose('the route to '+place(m.target)+' calls for '+units(stop,'click')+' on '+control+' before the next move',
    'this click should advance layout '+(from+1)+' to layout '+(to+1)+' while the cursor keeps its footing at '+start,
    landing && 'the planned landing at '+landing+' would gain support in layout '+(end.phases[s.control]!+1)),
    expectation:prose('check for layout '+(to+1)+' with the cursor still at '+start,...changes(delta,true))};
}
function phaseReturn(x:Return){
  const {model:m,step:s,sampled,current,changes:delta}=x.facts as PhaseFacts;
  ensure('control' in s && same(current,m.position) && s.next.cell===current.cell && x.matched);
  click(x.cmd,centre(m.controls[s.control]!));
  const cursorRegion=phaseFootprint(m.terrain,current.cell);
  ensure(region(x.first,cursorRegion).every(v=>v===m.actorInk));
  const observed=observePhaseStep(m,s,x.last);
  ensure(observed);
  const atCell=(cell:number)=>site(pixel(phaseFootprint(m.terrain,cell)));
  const cursor='the cursor stayed at '+atCell(current.cell);
  if(s.probing){
    ensure(x.guard==='support_phase_measured' && sampled===m.cycles[s.control]!.phases.length);
    const next=observed.cycles[s.control]!;
    if(next.closed)return prose(cursor,'the passage returned to its initial layout after '+units(sampled,'click')+', completing the measured cycle');
    const edits=next.phases.at(-1)!;
    ensure(edits.length && next.phases.length===sampled+1);
    return prose(cursor,units(edits.length,'cell')+' differed from the initial layout, including '+atCell(edits[0]![0]),
      'the start of the cycle has yet to repeat');
  }
  ensure(x.guard==='cursor_support_preserved_after_phase_change' && observePhaseStep(m,{...s,next:current},x.first)
    && same(phaseTerrainChanges(m,current,s.next),delta));
  return prose('the passage matched layout '+(natural(s.next.phases[s.control]!)+1)+' and '+cursor,...changes(delta));
}

type Tile={at:Point;color:number;floor:number};
type Early={model:{actor:Tile;target:Tile;scene:{arena:Box;pitch:number;supports:number[];controls:{box:Box}[];circuit?:{pads:Tile[]}}};
  step:{control:number;command:{action_ref:string;data:{x:number;y:number}}};operation:string;
  current:Tile;effect?:[number,number,number,number][];changedPixels:number;laterLanding?:Point};
function initial(x:Prior,final?:Rows){
  const {model,step,current,effect,operation,changedPixels,laterLanding}=x.facts as Early;
  const {actor,target,scene}=model;
  ensure(same(current,actor) && operation==='control' && step.command.action_ref===key({id:x.cmd.id}) &&
    same(step.command.data,x.cmd.data) && Number.isInteger(step.control) && actor.color!==target.color);
  const p=centre(scene.controls[step.control]!.box);
  click(x.cmd,p);
  const [l,t,r,b]=scene.arena, pitch=natural(scene.pitch);
  ensure(pitch>0);
  const box=([u,v]:Point):Box=>[u,v,u+pitch-1,v+pitch-1];
  const pieces=(rows:Rows)=>[actor,target].every(tile=>region(rows,box(tile.at)).every(i=>i===tile.color));
  ensure(pieces(x.first));
  const cells=new Map<string,Point>();
  const paint=x.first.map(row=>[...row]);
  let count=0;
  if(effect){
    ensure(effect.length===changedPixels && changedPixels>0);
    const forward=effect.every(([u,v,a])=>value(x.first,[u,v])===a);
    for(const [u,v,a,b] of effect){
      ensure(a!==b && value(x.first,[u,v])===(forward?a:b));
      paint[v]![u]=forward?b:a;
    }
  }
  const next=final??paint;
  ensure(pieces(next));
  const [sx,sy]=actor.at;
  for(let y=t;y<=b;y++)for(let u=l;u<=r;u++){
    const after=value(next,[u,y]);
    if(effect)ensure(after===value(paint,[u,y]));
    if(after===value(x.first,[u,y]))continue;
    count++;
    const p:Point=[sx+pitch*Math.floor((u-sx)/pitch),sy+pitch*Math.floor((y-sy)/pitch)];
    if(scene.circuit?.pads.some(pad=>same(pad.at,p)))continue;
    ensure(p[0]>=l && p[1]>=t && box(p)[2]<=r && box(p)[3]<=b);
    cells.set(site(p),p);
  }
  const supported=(rows:Rows,p:Point)=>{
    const pixels=region(rows,box(p));
    return pixels.every(i=>i===pixels[0]) && scene.supports.includes(pixels[0]!);
  };
  const delta=[...cells.values()].map(at=>({at,wasSupported:supported(x.first,at),isSupported:supported(next,at)}))
    .filter(c=>c.wasSupported!==c.isSupported);
  ensure(count>0 && delta.length);
  if(final)return {result:prose(units(count,'passage pixel')+' changed while the two pieces stayed at '+site(actor.at)+' and '+site(target.at),
    ...changes(delta),!effect && 'SIC can use the measured change to search for a route')};
  ensure(effect && count===changedPixels && laterLanding && delta.some(c=>c.isSupported && same(c.at,laterLanding)));
  const origin:Point=[Math.min(...effect.map(e=>e[0])),Math.min(...effect.map(e=>e[1]))];
  return {reason:prose('an earlier click at '+site(p)+' changed '+units(count,'pixel')+' near '+site(origin),
    'repeat it while the piece can wait at '+site(actor.at)+' to prepare support for the next landing at '+site(laterLanding)),
    expectation:prose('compare the measured passage near '+site(origin),'check that both pieces stay at '+site(actor.at)+' and '+site(target.at),...changes(delta,true))};
}

type CarriedFacts={model:CarriedSupport;step:CarriedStep};
function grip(x:Prior){
  const {model:m,step:s}=x.facts as CarriedFacts;
  ensure(m.grip==='open' && (s.kind==='grip' || s.kind==='button'));
  click(x.cmd,s.point);
  const pos=site(s.point);
  if(s.kind==='grip'){
    ensure(x.k==='remote.test_aligned_grip' && same(s.point,centre(m.layout.latch)));
    return {reason:prose('the opening of the tool now lines up with the handle','click the control at '+pos+' to test whether it can grip the support'),
      expectation:prose('look for the tool changing shape around the handle','a later move must show whether the support follows the tool')};
  }
  ensure(x.k==='remote.closest_measured_grip_approach' && s.approachesGrip && same(s.point,centre(m.layout.buttons[s.index]!)));
  const [dx,dy]=m.vectors[s.index]!;
  ensure((dx===0)!==(dy===0));
  const delta=units(Math.abs(dx)+Math.abs(dy),'pixel')+' '+(dx?dx>0?'right':'left':dy>0?'down':'up');
  return {reason:prose('the control at '+pos+' previously moved the tool '+delta,
    'of the measured moves available here, that shift brings the opening closest to the handle')};
}
function carried(x:Return){
  const {model,step}=x.facts as CarriedFacts;
  ensure(x.guard==='carried_support_effect_observed' && x.matched && 'point'in step);
  click(x.cmd,step.point);
  const measured:CarriedMeasurement[]=[];
  const next=observeCarriedStep(model,step,x.first,x.last,x.ref,x.frames,v=>measured.push(v));
  ensure(next && measured.length===1);
  const {from,to,toolFrom,toolTo,buttonSites,changedCells}=measured[0]!;
  ensure(same(from,to));
  const stable='the cursor ended where it started at '+site(to);
  if(step.kind==='switch' && changedCells && same(toolFrom,toolTo)){
    ensure(same(step.point,centre(model.layout.switches[step.index]!.box)));
    const cycle=next.switchCycles?.find(c=>c.index===step.index);
    ensure(cycle);
    const count=units(changedCells,'passage cell')+' changed while the cursor stayed at '+site(to);
    if(step.measureCycle){
      const edits=Object.keys(cycle.phases.at(-1)??{});
      return prose(count,cycle.period?'the passage repeated its sequence every '+units(cycle.period,'click')+', giving SIC a period to test on the crossing':
        edits.length && 'the passage still differs from its initial layout at '+site(edits[0]!)+' and the cycle remains open'||undefined);
    }
    if(step.expectedPhase!==undefined){
      ensure(cycle.current===step.expectedPhase);
      const delta=carriedTerrainChanges(model,step.index,step.expectedPhase);
      ensure(delta.length===changedCells);
      return prose('the passage matched the predicted layout '+(step.expectedPhase+1),count,...changes(delta));
    }
  }
  if(step.kind==='grip' && next.grip==='pending'){
    ensure(same(step.point,centre(model.layout.latch)));
    return prose('the outline of the tool changed at '+site(toolFrom)+' while the support and the cursor at '+site(to)+' stayed in place',
      'a grip is still uncertain until the support follows the tool');
  }
  if(step.kind==='button' && buttonSites && (model.grip==='open'||same(toolFrom,toolTo))){
    ensure(same(step.point,centre(model.layout.buttons[step.index]!)) && same(...buttonSites.support));
    const support='the support stayed at '+site(pixel(buttonSites.support[0]));
    const vector=next.vectors[step.index];
    if(same(toolFrom,toolTo))return prose(x.frames.some(frame=>!same(frame,x.first)) && temporary(x),'the tool ended where it started at '+site(toolTo)+' and '+support,stable,
      'this test did not establish a displacement');
    ensure(vector && vector[0]===toolTo[0]-toolFrom[0] && vector[1]===toolTo[1]-toolFrom[1]);
    const axis=vector[0]!==0?(vector[0]>0?'right':'left'):(vector[1]>0?'down':'up');
    return prose('the tool moved '+units(Math.abs(vector[0])+Math.abs(vector[1]),'pixel')+' '+axis+' from '+site(toolFrom)+' to '+site(toolTo),
      support+' and '+stable,step.approachesGrip && 'this matches the shift chosen to approach the handle');
  }
}

type Route={kind:string;intention:string;input:string;route:{input?:string;position?:Point;to?:Point;entry?:Point}[];
  remaining:number;current:Point;expected:Point;destination:Point;start:Point;receiver:Point;replayTick:number;
  node?:{position:Point;wire_pixels:number;peer_support:Point[]};history:Recording;recordedCount:number;changed:number;
  projection?:ReturnType<typeof projectRecordedEffects>;legacyPeer?:Point;legacyOpening?:Point;
  support?:{ref:string;atStep:number;tick:number;timedShift:boolean;index:number;landing:Point;contact:Point};
  pendingPulse?:{tick:number;ref:string};pulse?:{tick:number;ref:string};linkedContact?:Point;linkedFrames?:Point[];
  crossing?:{input:string;entry:Point;position:Point};crossingDelay:number;crossingTick:number;lastTransfer?:Recording['lastTransfer'];
  shiftBlock?:Point;contactChoice?:Recording['contactChoice'];firstMove?:{tested:string[];first?:string;moves?:number};retained:boolean};
function routePrior(x:Prior){
  const f=x.facts as Route;
  const {history:h,projection,route,remaining:n,current,expected,destination:dest,replayTick:tick,node}=f;
  ensure(f.input===key(x.cmd) && natural(tick)>0);
  const action=name(f.input),start=site(current),to=site(expected),target=site(dest);
  const recorded=f.kind==='recorded';
  if(recorded)ensure(h.path.length===tick && same(h.path.at(-1),current) && h.paths.length===f.recordedCount);
  if(f.intention==='commit' && recorded){
    ensure(h.phase===f.input && n===0 && same(current,dest) && same(h.scene.body.start,expected) && tick>1);
    const pulse=f.pendingPulse;
    let why:string;
    if(x.k==='replay.record_timed_signal' && pulse && same(pulse,h.pendingPulse) && pulse.ref && pulse.tick===tick-1){
      why='a brief signal appeared on step '+pulse.tick+' at contact with the mark at '+start;
    }else{
      ensure(x.k==='replay.record_sustained_contact' && h.pending.length===f.changed && f.changed>0 && same(h.node?.position,current));
      why=units(f.changed,'distant pixel')+' changed on contact at '+start+', including '+site(h.pending[0]!.pixel);
    }
    return {reason:prose(why,'use '+action+' to save the '+(tick-1)+'-move route so a recorded piece can '+
      (pulse?'repeat the test at the same time as the crossing':'hold this contact while the controlled piece moves on')),
      expectation:prose('look for the controlled piece back at '+to+' and the route display advancing from '+f.recordedCount+' to '+units(f.recordedCount+1,'recording'))};
  }
  ensure(f.intention==='move' && route.length===n && n>0 && same(route[0]?.position??route[0]?.to,expected)
    && (!recorded || route[0]?.input===f.input));
  const move=action+' would take the controlled piece from '+start+' to '+to;
  const check='check whether '+action+' takes the controlled piece from '+start+' to '+to;
  const count=units(n,'move')+' including this one';
  if(!recorded && x.k==='replay.continue_after_held_contact' && f.legacyOpening && f.legacyPeer){
    ensure(same(f.legacyPeer,node?.position) && same(dest,f.receiver));
    return {reason:prose('the recorded piece should hold the contact at '+site(f.legacyPeer)+' on step '+tick,
      'the floor previously exposed at '+site(f.legacyOpening)+' is on the route to the receiver at '+target,
      move+' along the route, with '+count),
      expectation:prose(check,'look for the recorded piece at '+site(f.legacyPeer)+' on step '+tick)};
  }
  const peers=projection?.peers??[];
  if(recorded)ensure(same(projectRecordedEffects(h,expected).peers,peers));
  const positions=new Map<string,number>();
  for(const p of peers){
    const key=(p.holding?'holding the contact at ':'at ')+site(p.at);
    positions.set(key,(positions.get(key)??0)+1);
  }
  const expectedPeers=peers.length?'on step '+tick+', look for '+list([...positions].map(([p,c])=>
    (c===1?'a recorded piece':units(c,'recorded piece'))+' '+p)):undefined;
  const overlap=peers.filter(p=>same(p.at,expected)).length;
  const together=overlap>0 && units(overlap,'recorded route')+(overlap===1?' also predicts a landing at ':' also predict a landing at ')+to+' on step '+tick+', so the pieces could overlap';
  const s=f.support;
  if(s)ensure(s.ref && s.atStep<=s.tick && s.tick===tick+s.index && same(route[s.index]?.position,s.landing));
  const floor=s && ('the landing at '+site(s.landing)+' on step '+s.tick+' needs floor exposed by '+
    (s.timedShift?'the shift recorded for step ':'a recorded piece pressing the contact at '+site(s.contact)+' on step ')+s.atStep);
  const trial=f.firstMove;
  let other;
  if(trial?.tested.length){
    ensure(!trial.tested.includes(f.input));
    if(!trial.first && trial.moves===undefined)other='the search found no route to '+target+' starting with '+list(trial.tested.map(name),'or');
    else {
      ensure(trial.moves && trial.moves>n && trial.first && trial.tested.includes(trial.first));
      other='the shortest alternative found starts with '+name(trial.first)+' and takes '+units(trial.moves,'move');
    }
  }
  if(x.k==='replay.enter_during_signal'){
    const a=f.crossing,b=f.pulse;
    ensure(a && b?.ref && same(route[0],a) && f.crossingTick===tick && f.crossingDelay===1 && b.tick===tick &&
      f.linkedContact && h.paths.some(p=>same(p.contact,f.linkedContact) && same(p.pulse,b)));
    return {reason:prose('the signal at '+site(f.linkedContact)+' flashed on step '+tick+' of the recorded route',
      'this is the matching step, so use '+action+' to enter at '+site(a.entry)+' and test whether the piece emerges at '+to),
      expectation:prose('look for a brief flash between '+site(a.entry)+' and '+to+' during entry','check whether the controlled piece settles at '+to)};
  }
  if(x.k==='replay.continue_from_observed_crossing'){
    const last=f.lastTransfer;
    ensure(last?.ref && same(last,h.lastTransfer) && same(dest,f.receiver));
    return {reason:prose('the earlier flash accompanied a crossing from '+site(last.entrance)+' to '+site(last.arrival),
      move+' toward the marked destination at '+target,'the route takes '+count,floor,!floor && expectedPeers,together)};
  }
  if(x.k==='replay.reach_destination_with_recorded_contacts'){
    ensure(recorded && same(dest,f.receiver) && peers.length);
    return {reason:prose(move+' toward the marked destination at '+target,'the route takes '+count,floor,other,
      !floor && expectedPeers,together)};
  }
  if(!['replay.only_reachable_contact','replay.approach_linked_contact','replay.test_linked_obstruction_shift','replay.test_visible_signal_connection'].includes(x.k))return;
  ensure(node && same(dest,node.position));
  const comparison=f.contactChoice;
  let selection;
  if(!f.retained && comparison){
    ensure(comparison.moves===n);
    if(comparison.reachable===1 && comparison.considered && comparison.considered>1)
      selection='only this contact is reachable among the '+units(comparison.considered,'candidate')+' considered';
    else if(comparison.reachable===1 && comparison.considered===1)selection='this was the only contact considered for this test';
    else if(comparison.alternative && comparison.alternative>n)
      selection='the next reachable contact would take '+units(comparison.alternative,'move');
  }
  let test:string|undefined,control:string|undefined;
  if(x.k==='replay.test_visible_signal_connection'){
    ensure(f.linkedFrames?.length===2 && same(f.linkedContact,dest));
    const link=list(f.linkedFrames.map(site));
    test='a line links this contact to the frames at '+link+', so test whether the connection carries a signal';
    control='watch the link between '+link+' for a brief signal';
  }else if(node.wire_pixels>0 && node.peer_support.length){
    const p=site(node.peer_support[0]!);
    if(f.shiftBlock){
      ensure(node.peer_support.some(pt=>same(pt,f.shiftBlock)));
      test='the contact and the solid segment near '+site(f.shiftBlock)+' belong to the same visible shape';
      control='watch for the segment near '+site(f.shiftBlock)+' shifting off its original footprint';
    }else test='a narrow line links this contact to the patch near '+p+', so test whether the patch changes on contact';
  }
  if(!test && !floor && !expectedPeers)return;
  let lead=move;
  if(!floor && (overlap || comparison && !f.retained || f.lastTransfer) && recorded){
    const v=h.vectors[f.input];
    ensure(v && current[0]+v[0]===expected[0] && current[1]+v[1]===expected[1]);
    lead='based on the measured '+(Math.abs(v[0])+Math.abs(v[1]))+'-pixel shift, '+move;
  }
  const previous=f.lastTransfer && same(f.lastTransfer,h.lastTransfer) && f.lastTransfer.ref &&
    'the earlier flash accompanied a crossing from '+site(f.lastTransfer.entrance)+' to '+site(f.lastTransfer.arrival);
  return {reason:prose(previous,lead+(same(expected,dest)?', the contact under test':' toward the contact at '+target),
    n>1?(recorded?'the route':'the route across the mapped floor')+' takes '+count:'this move reaches the contact if the projection holds',selection,
    (!floor || !f.retained) && test,f.shiftBlock && 'reaching the contact tests whether the segment can shift',floor,other,!floor && expectedPeers,together),
    expectation:prose(check,n>1 && units(n-1,'move')+' would remain before contact',
      n===1 && control,expectedPeers)};
}
function routeReturn(x:Return){
  const f=x.facts as Route;
  const {history:h,replayTick:tick,current,expected}=f;
  ensure(f.kind==='recorded' && f.input===key(x.cmd) && h.path.length===tick && same(h.path.at(-1),current) &&
    h.paths.length===f.recordedCount && (x.matched || x.supported && x.matched===null) && !same(current,expected));
  const {body,slots}=h.scene;
  const stamp=(rows:Rows,p:Point)=>{
    ensure(body.mask.length);
    const inks=new Set(body.mask.map(([dx,dy])=>value(rows,[p[0]+dx,p[1]+dy])));
    ensure(inks.size===1 && !inks.has(body.floor));
    return [...inks][0]!;
  };
  const actor=stamp(x.first,current);
  ensure(stamp(x.last,expected)===actor && body.mask.some(([dx,dy])=>value(x.first,[expected[0]+dx,expected[1]+dy])!==actor)
    && body.mask.some(([dx,dy])=>value(x.last,[current[0]+dx,current[1]+dy])!==actor));
  const move='the controlled piece moved from '+site(current)+' to '+site(expected);
  if(x.guard==='check_linked_activation_across_return_frames' && x.k==='replay.enter_during_signal'){
    const link=h.scene.transfer;
    ensure(link && f.pulse?.tick===tick && same(link.contact,f.linkedContact) && f.crossing &&
      link.frames.some(p=>same(p,f.crossing!.entry)) && link.frames.some(p=>same(p,expected)));
    const base=region(x.first,link.channel);
    ensure(same(base,region(x.last,link.channel)));
    const flashes=x.frames.flatMap((frame,i)=>region(frame,link.channel).filter((v,j)=>v!==base[j]).length>1?[i+1]:[]);
    ensure(flashes.length>1 && flashes.at(-1)!-flashes[0]!+1===flashes.length);
    return prose('the link flashed in frames '+flashes[0]+' through '+flashes.at(-1)+' on step '+tick+', then returned to its earlier appearance',
      'the controlled piece settled at '+site(expected)+' as predicted');
  }
  ensure(x.guard==='recorded_contribution_reconciled');
  if(f.intention==='commit'){
    const i=h.paths.length;
    ensure(h.phase===f.input && same(expected,body.start) && tick>1 && i+1<slots.length);
    const before=region(x.first,slots[i]!),after=region(x.last,slots[i+1]!);
    ensure(before.includes(actor) && same(before,after) && !same(before,region(x.last,slots[i]!)) &&
      !same(after,region(x.first,slots[i+1]!)) && slots.every((box,j)=>j===i||j===i+1||same(region(x.first,box),region(x.last,box))));
    return prose('the controlled piece returned to its starting position at '+site(expected),
      'the indicator moved from slot '+(i+1)+' to slot '+(i+2)+', marking '+units(i+1,'recorded route'),
      'the new route covers '+units(tick-1,'move'));
  }
  ensure(f.intention==='move' && same(f.route[0]?.position,expected) && f.route[0]?.input===f.input && !same(h.node?.position,expected));
  const projection=projectRecordedEffects(h,expected);
  ensure(same(projection.peers,f.projection?.peers) && projection.due.length===0);
  const observed=new Map<string,number>();
  for(const peer of projection.peers){
    if(!same(peer.at,expected))ensure(stamp(x.last,peer.at)!==actor);
    const p=site(peer.at);
    observed.set(p,(observed.get(p)??0)+1);
  }
  if(![...observed.values()].some(v=>v>1))return;
  const seen=[...observed].map(([p,n])=>n===1?'a replay footprint matched '+p:
    units(n,'recorded route')+' predict the same position at '+p+', where only one footprint can be distinguished');
  return prose(move,'on replay step '+tick+', '+list(seen));
}

type Pose={actor:string;pieces:string[];threats?:string[]};
type Exchange={
  before:Pose;after:Pose;route:{pose:Pose;command:string;certain:boolean}[];index:number;subjects:string[];goal:string;
  step?:{action:{action_ref:string};after:Pose};pressureTarget?:string;openBefore:string[];opening:string[];closing:string[];
  nextPassage?:string;openFloor:boolean;passageOpen:boolean;pressureHeld:boolean;pressureHeldAfter:boolean;
  movesAfter?:number;bridgeTarget?:string;clearance:number;preservedControl:boolean;exit:string;doors:Record<string,{controls:string[];open:string;shut:string}>;
};
function exchange({facts,cmd,k}:Prior){
  const f=facts as Exchange;
  const a=f.before,b=f.step?.after??f.after;
  const swap=a.pieces.includes(b.actor);
  ensure(a.actor!==b.actor && !a.pieces.includes(a.actor) && !b.pieces.includes(b.actor) && !a.threats?.includes(b.actor));
  const exact=same(a.pieces.map(p=>swap && p===b.actor?a.actor:p).sort(),[...b.pieces].sort());
  const from=site(a.actor),to=site(b.actor),button=name(key(cmd));
  const move=button+(swap?' would use the measured exchange to swap the controlled piece at '+from+' with the movable piece at '+to:
    ' would take the controlled piece from '+from+' to '+to);
  const keep=a.pieces.length===1?'the movable piece':a.pieces.length===2?'both movable pieces':'all '+units(a.pieces.length,'movable piece');
  if(!f.step){
    const step=f.route[natural(f.index)]!,last=f.route.at(-1)!.pose;
    ensure(step.command===key(cmd) && same(step.pose,b) && step.certain &&
      (exact || !a.pieces.length) && (!f.index || same(f.route[f.index-1]!.pose,a)));
    const exit=f.goal==='reach_exit' && k==='exchange.preserve_pieces_on_clear_route';
    const test=f.goal==='test_transport' && k==='exchange.prepare_unmeasured_gate_transport';
    ensure((test && last.actor===f.subjects[1] && last.pieces.includes(f.subjects[0]!)) || (exit && last.actor===f.subjects[0]));
    const why=test?'the plan tests whether the control at '+site(last.actor)+' affects a movable piece placed on the barrier at '+site(f.subjects[0]!):
      'the projected route to the exit at '+site(last.actor)+' takes '+units(f.route.length-f.index,'move')+' including this one';
    return {reason:prose(why,move+(exact && !swap?', leaving '+keep+' in place':'')),
      expectation:prose('check whether '+button+' takes the controlled piece from '+from+' to '+to,
        test && b.actor===last.actor?'look for a movable piece leaving the barrier at '+site(f.subjects[0]!)+' and a new foothold beyond it':
        swap?'look for the movable piece from '+to+' on the vacated square at '+from:
        exact?'check that '+keep+' '+(a.pieces.length===1?'stays':'stay')+' in place':undefined)};
  }
  ensure(f.step.action.action_ref===key(cmd) && exact && !swap && same(a.threats,b.threats));
  if(k==='exchange.cross_open_passage'){
    ensure(f.passageOpen && f.openBefore.includes(b.actor));
    const plan=f.bridgeTarget?'earlier contact showed that a closing passage can turn a piece into the foothold needed at '+site(f.bridgeTarget):
      f.pressureTarget && !f.pressureHeld?'the route still needs a weight on the control at '+site(f.pressureTarget):undefined;
    return {reason:prose(plan,'the passage at '+to+' is open now',move+' through it toward the exit at '+site(f.exit))};
  }
  if(k==='exchange.keep_pressure_while_crossing' && f.pressureTarget && f.pressureHeld && f.pressureHeldAfter && f.openFloor){
    const pad=f.pressureTarget;
    const held=a.pieces.includes(pad) && f.preservedControl;
    const risk=a.threats?.length && f.clearance>0;
    const gate=f.nextPassage;
    ensure(held || risk && a.threats?.includes(pad));
    const link=gate && f.doors[gate]?.controls.includes(pad) && f.openBefore.includes(gate) && !f.closing.includes(gate);
    return {reason:prose(held && 'the weight at '+site(pad)+' keeps the control pressed'+(link?' for the passage at '+site(gate):''),
      risk && !held ? 'an earlier landing beside a hazard ended the run' : undefined,
      move+' on the route to the exit at '+site(f.exit)+(f.movesAfter!=null?', leaving '+units(f.movesAfter,'move'):''),
      held && f.movesAfter!=null && 'the measured layout shows a free landing that leaves '+keep+' in place',
      risk ? 'the landing would be '+units(f.clearance,'square')+' from the nearest tracked hazard':undefined)};
  }
  if(k!=='exchange.use_unoccupied_route' ||
    !f.openFloor || f.movesAfter==null || !a.pieces.length || f.opening.length || f.closing.length || a.threats?.length)return;
  return {reason:prose('the measured layout shows the next square at '+to+' is free, so '+button+' can move the controlled piece there from '+from+' without disturbing '+keep,
    units(f.movesAfter,'move')+' would remain to the exit at '+site(f.exit))};
}

// Exchange actors are directional crosses. Recover the centre and arms from
// the incoming board; a second matching actor or a different exit is ambiguous.
function exchangeReturn(x:Return) {
  const f=x.facts as Exchange;
  ensure(x.guard==='exchange_step_confirmed' && x.matched && f.step?.action.action_ref===key(x.cmd));
  const a=f.before,b=f.step.after;
  const [px,py]=point(a.actor);
  const stamp=(rows:Rows,s:string)=>{
    const [u,v]=point(s);
    return region(rows,[u,v,u+2,v+2]);
  };
  const core=stamp(x.first,a.actor)[4];
  const arms=[1,3,5,7];
  const checkActor=(r:Rows,where:string)=>{
    const matches=[];
    for(let y=py%3;y+2<r.length;y+=3)for(let u=px%3;u+2<r[y]!.length;u+=3){
      if(r[y+1]![u+1]!==core)continue;
      const s=stamp(r,[u,y].join(','));
      if(arms.filter(i=>s[i]===core).length===3 && [0,2,6,8].every(i=>s[i]!==core))matches.push([u,y].join(','));
    }
    ensure(matches.length===1 && matches[0]===where);
  };
  ensure(a.actor!==b.actor);
  checkActor(x.first,a.actor);checkActor(x.last,b.actor);
  function moved(left:string[],right:string[]){
    const swap=left.includes(b.actor);
    ensure(!left.includes(a.actor) && same(left.map(p=>p===b.actor?a.actor:p).sort(),[...right].sort()));
    const sample=left[0] && stamp(x.first,left[0]);
    for(const p of left){
      const next=p===b.actor?a.actor:p;
      const was=stamp(x.first,p),now=stamp(x.last,next);
      ensure(sample && was[4]!==core && was[4]!==was[1] && [4,...arms].every(i=>was[i]===sample[i] && was[i]===now[i]));
    }
    return swap;
  }
  const piece=moved(a.pieces,b.pieces),hazard=moved(a.threats??[],b.threats??[]);
  ensure(!(piece&&hazard));
  if(!piece && !hazard && !f.opening.length && !f.closing.length)return;
  const doors=(locations:string[],open:boolean)=>{
    if(!locations.length)return;
    for(const at of locations){
      const door=f.doors[at]!;
      ensure(door.open!==door.shut && stamp(x.first,at).join(',')===(open?door.shut:door.open)
        && stamp(x.last,at).join(',')===(open?door.open:door.shut));
    }
    return (locations.length===1?'the passage at ':units(locations.length,'passage')+' at ')+list(locations.map(site))+(open?' opened':' closed');
  };
  const target=f.pressureTarget;
  const weight=piece && target===a.actor && b.pieces.includes(target) && f.pressureHeldAfter;
  return prose('the controlled piece moved from '+site(a.actor)+' to '+site(b.actor),
    (piece || hazard) && 'the '+(piece?'movable piece':'hazard')+' from '+site(b.actor)+' took its place at '+site(a.actor)+
      (weight?', leaving the control covered':''),
    !piece && a.pieces.length>0 && (a.pieces.length===1?'the movable piece stayed at '+site(a.pieces[0]!):
      'all '+units(a.pieces.length,'movable piece')+' kept their positions'),
    doors(f.opening,true),doors(f.closing,false));
}

// Measure the largest connected patch of a transient frame; omit the
// interpretation if the board, the command set or the transient frame is ambiguous.
function temporary(x:Return) {
  ensure(x.sameInputs && same(x.first,x.last));
  const changed=x.frames.flatMap((frame,i)=>same(frame,x.first)?[]:[i]);
  ensure(changed.length===1);
  const index=changed[0]!,frame=x.frames[index]!,width=frame[0]!.length;
  const pixels=new Set<number>();
  frame.forEach((row,y)=>row.forEach((color,u)=>{if(color!==x.first[y]![u])pixels.add(u+y*width)}));
  const groups:number[][]=[];
  for(const id of pixels){
    const group=[id];
    pixels.delete(id);
    for(const p of group){
      const u=p%width;
      for(const q of [p-width,p+width,...(u?[p-1]:[]),...(u+1<width?[p+1]:[])])
        if(pixels.delete(q))group.push(q);
    }
    groups.push(group);
  }
  groups.sort((a,b)=>b.length-a.length);
  const first=groups[0]!;
  ensure(first.length);
  const xs=first.map(p=>p%width),ys=first.map(p=>Math.floor(p/width));
  return 'only frame '+(index+1)+' differed, with '+units(groups.length,'changed region')+
    ' including '+units(first.length,'connected pixel')+' between '+site([Math.min(...xs),Math.min(...ys)])+' and '+site([Math.max(...xs),Math.max(...ys)]);
}

function panel(x:Return){
  if(x.k==='panel.move_attached_support' && x.guard==='observed_public_input_return'){
    const f=x.facts as {command:{action_ref:string;data:{x:number;y:number}}};
    ensure(f.command.action_ref==='ACTION'+x.cmd.id && same(f.command.data,x.cmd.data));
    const p:Point=[f.command.data.x,f.command.data.y];
    click(x.cmd,p);
    return prose(temporary(x),'after the click at '+site(p)+', the final board and available inputs matched the starting state',
      'this test did not show a lasting shift of the tool and support');
  }
  const f=x.facts as {source:{walk?:{route:{command:{action_ref:string};from:Box;to:Box}[]}}};
  const s=f.source.walk?.route[x.index];
  ensure(s && s.command.action_ref===key(x.cmd) && !same(s.from,s.to));
  const anchor=([u,v,r,b]:Box)=>site([Math.round((u+r)/2),Math.round((v+b)/2)]);
  const before=region(x.first,s.from),start=anchor(s.from),end=anchor(s.to);
  const color=before[0]!;
  ensure(before.every(v=>v===color) && !same(before,region(x.first,s.to)));
  const p=visibleCommandPanel(x.first);
  ensure(p);
  const changed=!same(region(x.first,p.panel),region(x.last,p.panel));
  if(x.guard==='panel_boundary_contact_blocked' && x.matched===false && same(before,region(x.last,s.from)) &&
    !same(before,region(x.last,s.to)) && !changed)return prose('the piece remained visible at '+start+' instead of reaching the predicted contact at '+end,
      'SIC stopped the approach because the last step was unconfirmed');
  ensure(x.matched && same(before,region(x.last,s.to)) && !same(before,region(x.last,s.from)));
  const dx=s.to[0]-s.from[0],dy=s.to[1]-s.from[1];
  ensure((dx===0)!==(dy===0));
  const shift=units(Math.abs(dx)+Math.abs(dy),'pixel')+' '+(dx?(dx>0?'right':'left'):(dy>0?'down':'up'));
  const move='the '+ink(color,x.palette)+' shape from '+start+' matched the shape '+shift+' at '+end;
  if(x.guard==='panel_command_context_changed_during_walk' && changed)
    return prose(move,'the panel changed during the approach, so SIC needs to check the controls again',
      'the position match alone does not establish direct control');
  if(x.guard==='panel_boundary_contact_reached' && !changed){
    return prose(move+', the predicted contact',
      'the panel was unchanged','the match alone does not establish direct control');
  }
}
function prior(x:Prior):Intent|undefined{
  if(x.k.startsWith('replay.'))return routePrior(x);
  if(x.k.startsWith('exchange.'))return exchange(x);
  if(x.k.startsWith('remote.')){
    const {kind}=x.facts as {kind:string};
    if(kind==='phased')return phase(x);
    if(kind==='initial')return initial(x);
    if(kind==='carried')return grip(x);
  }
}
function observed(x:Return){
  if(x.k.startsWith('remote.')){
    const {kind}=x.facts as {kind:string};
    if(kind==='phased')return phaseReturn(x);
    if(kind==='initial' && x.matched && x.guard==='support_route_effect_observed')return initial(x,x.last)?.result;
    if(kind==='carried')return carried(x);
  }
  if(x.k.startsWith('replay.'))return routeReturn(x);
  if(x.k.startsWith('exchange.'))return exchangeReturn(x);
  if(x.k.startsWith('panel.'))return panel(x);
}
export function controlReading(x:Example):Intent & {result?:string}{
  const {choice,command:cmd,publicBefore:b,publicAfter:a,receipt:r,machineChecks:checks}=x;
  if(!cmd || !b || !choice?.capturedAt || !choice.evidence?.length || !checks?.capturedBeforeCommand || !checks.evidenceAvailableBeforeCommand ||
      choice.capturedAt?.level!==b?.level || choice.capturedAt.sequence+1!==x.sequence || b.state!=='NOT_FINISHED')return {};
  const p={cmd,k:choice.criterion,facts:choice.facts,index:choice.capturedAt.stepIndex,first:b.frame};
  const intent=attempt(()=>prior(p))??{};
  const g=r?.nativeCheck;
  if(!g?.observationRef || g.experimentVerdict==='refuted' || r.command!==cmd.id || r.sequence!==x.sequence ||
    r.gameOver || r.restart || x.officialCompletion!==false || b.level!==a?.level || r.fromLevel!==b.level || r.toLevel!==a.level ||
    b.levelsCompleted!==a.levelsCompleted || a.state!=='NOT_FINISHED' || !a.frames?.length || !same(a.frames.at(-1),a.frame) ||
    !b.frame[0]?.length || !a.frames.every(rows=>rows.length===b.frame.length &&
      rows.every((row,i)=>row.length===b.frame[i]?.length && row.length===b.frame[0]!.length)) ||
    (cmd.id===6 || r.clickPosition) && !same([cmd.data?.x,cmd.data?.y],r.clickPosition))return intent;
  const result=attempt(()=>observed({...p,guard:g.reason,matched:g.matched,ref:g.observationRef,
    sameInputs:!!b.availableActionIds && same(b.availableActionIds,a.availableActionIds),supported:g.experimentVerdict==='supported',last:a.frame,frames:a.frames,palette:x.palette}));
  return result?{...intent,result}:intent;
}
