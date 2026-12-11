// Before the move, distinguish a recorded route's next displacement from a
// contact it will hold later. After the move, test each position independently.
import { at, ensure, key, list, name, natural, prose, units, type Point } from './intent-language.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { firstRecordedRouteSupport, projectRecordedEffects, recordingPulseEvidence, type Recording } from './recorded-replay-access.ts';
import type { ReplayChoiceFacts } from './choice-replay-rationale.ts';
import type { Sample, Reading } from './return-evidence.ts';

type Legacy = { samples:Point[]; entered:{pixel:Point;before:number;after:number}[] };
type Rows=Sample['publicBefore']['frame'];
type Example=Sample & {officialCompletion?:boolean; publicAfter:{level:number}};
const same=(p:unknown,q:unknown)=>JSON.stringify(p)===JSON.stringify(q);
const value=(b:Rows,[x,y]:Point)=>{const v=b[y]?.[x];ensure(v!==undefined);return v;};
const offset=([a,b]:Point,[c,d]:Point):Point=>[a+c,b+d];
const pixel=(p:Point)=>'pixel ('+(p[0]+1)+', '+(p[1]+1)+')';
const distance=(a:Point,b:Point)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const equivalent=(a:unknown,b:unknown):boolean=>{
  if(a===b)return true;
  if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
  const l=a as Record<string,unknown>,r=b as Record<string,unknown>;
  return [...new Set([...Object.keys(l),...Object.keys(r)])].every(k=>equivalent(l[k],r[k]));
};
function legacyPlan(f:ReplayChoiceFacts,criterion:string):Reading{
  const {input,current:p,expected:q,node,legacyPeer:peer,proposed,untested,controls}=f;
  const h=f.history as Legacy,cmd=name(input);
  ensure(node&&h.samples.length&&same(h.samples[0],f.start));
  const contact=node.position,patch=node.peer_support[0];
  const touch=same(p,contact);
  if(f.intention==='probe'){
    ensure(proposed&&untested?.[0]===input&&!controls?.[input]);
    return {
      reason:prose('to '+(touch?'test what happens off the contact':'continue toward the contact')+
        ', the next position needed is '+at(proposed),
        cmd+' comes first among the unmeasured controls still untried at '+at(p)),
      expectation:prose('compare the outline at '+at(p)+' before and after '+cmd,
        'check whether it stays there, reaches '+at(proposed)+' or moves elsewhere',
        touch&&patch&&'if it leaves the contact, check whether the patch at '+at(patch)+' returns to its earlier state')
    };
  }
  if(f.intention==='replay'&&f.restored&&f.reversible&&touch&&patch&&f.start&&h.entered.length){
    return {
      reason:prose('the patch at '+at(patch)+' changed on contact, reverted on departure and changed again on return',
        'try '+cmd+' while it is open to see whether the route can be replayed'),
      expectation:prose('look for the piece back at '+at(f.start)+' and compare the distant patch with its state before contact',
        'a return to the start alone would leave the replay unconfirmed')
    };
  }
  ensure(q&&controls?.[input]&&same(offset(p,controls[input]),q));
  if(!peer&&same(q,contact)&&patch&&criterion==='replay.approach_linked_contact')
    return {reason:prose(cmd+' now reaches the contact at '+at(q)+' if the measured shift repeats',
      'the thin line to the larger patch at '+at(patch)+' makes this a test of whether the two change together')};
  if(peer&&same(peer,contact)&&same(f.receiver,f.destination)&&criterion==='replay.continue_after_held_contact'){
    return {reason:prose('with the recording expected to hold the contact at '+at(peer)+', use '+cmd+
      ' to follow the visible path to '+at(q),same(q,f.destination)?'this is the receiver':
      'the receiver at '+at(f.destination)+' would then be '+units(natural(f.remaining)-1,'move')+' away')};
  }
  return {};
}
function recordedPlan(f:ReplayChoiceFacts,h:Recording,criterion:string):Reading{
  const {expected:q,current:p,input,node,remaining:n,destination:goal,crossing,linkedContact,firstMove:alt}=f;
  const tick=h.path.length,cmd=name(input),first=h.route[0];
  ensure(q&&same(h.path.at(-1),p)&&tick===f.replayTick&&h.paths.length===f.recordedCount);
  if(f.intention==='commit'){ensure(input===h.phase&&same(q,h.scene.body.start));return {};}
  ensure(first&&first.input===input&&same(first.position,q)&&n===h.route.length&&n>0);
  ensure(same(offset(p,h.vectors[input]!),first.entry??q));
  const projection=projectRecordedEffects(h,q);
  ensure(equivalent(projection,f.projection));
  const support=firstRecordedRouteSupport(h);
  ensure(equivalent(support,f.support));
  const step=cmd+' would take the controlled piece to '+pixel(q);
  const alternative=alt?.first&&alt.moves&&alt.moves>=n&&alt.first!==input?
    (alt.moves===n?name(alt.first)+' ties on length, but the search considered '+cmd+' first':
      'starting with '+name(alt.first)+' would take '+units(alt.moves,'move')+' on the best alternative found'):undefined;
  if(crossing?.entry&&crossing.position&&linkedContact&&f.crossingDelay){
    const delay=natural(f.crossingDelay);
    ensure(same(h.route[delay-1]?.entry,crossing.entry)&&same(h.route[delay-1]?.position,crossing.position));
    const from='the entrance at '+pixel(crossing.entry);
    const timed='the signal from '+pixel(linkedContact)+' is expected '+(delay===1?'now':'in '+units(delay,'move')+', counting this one');
    return delay===1?{
      reason:prose(timed,'use '+cmd+' to enter at '+pixel(crossing.entry)+' while the link may be active'),
      expectation:prose('look for a brief change between the two frames',
        'check whether the piece moves through '+from+' to '+pixel(q)+' or stops short')
    }:{reason:prose(timed,cmd+' aims for '+pixel(q)+' to reach '+from+' on that move',alternative)};
  }
  if(f.shiftBlock&&node&&same(goal,node.position)&&criterion==='replay.test_linked_obstruction_shift'){
    const c=h.contactChoice;
    return {reason:prose('the contact at '+pixel(goal)+' shares an outline with the block near '+pixel(f.shiftBlock),
      (c?.reachable&&c.reachable>1?'of '+c.reachable+' reachable contacts, this one is ':'this contact is ')+units(n,'move')+' away'+(c?.alternative&&c.alternative>n?', compared with '+c.alternative+' for the alternative':''),
      (n===1?cmd+' tests whether the block moves':step+' on the way to test that link'),alternative)};
  }
  const overlap=projection.peers.filter(t=>same(q,t.at)).length;
  if(projection.preparedLanding)return {};
  const together=overlap?units(overlap,'recording')+(overlap===1?' also leads':' also lead')+' there, so the outlines may overlap':undefined;
  if(f.retained)return overlap&&node&&same(node.position,goal)?{reason:prose(
    cmd+' follows the measured path to '+pixel(q)+' toward the contact at '+pixel(goal),
    together,'the route includes '+units(n,'move')+' counting this one')}:{};
  const target=node?'contact':'destination';
  const c=h.contactChoice;
  const lead=c?.reachable===1&&node&&same(goal,node.position)?
    (c.considered&&c.considered>1?'only one of '+c.considered+' contacts is reachable, at ':'the only contact considered is at ')+pixel(goal):
    'the '+target+' is at '+pixel(goal);
  const route=cmd+' should move the controlled piece '+units(distance(p,q),'pixel')+' to '+pixel(q)+
    ' on a route of '+units(n,'move');
  let current=together;
  if(!current&&projection.peers.length===1){
    const path=h.paths[0]!.path,from=path[tick-1],to=path[tick];
    if(from&&to){
      const keys=Object.keys(h.vectors).filter(k=>same(offset(from,h.vectors[k]!),to));
      if(keys.length===1)current='on this step the recording should move '+name(keys[0]!)+' to '+pixel(to);
    }
  }
  const patch=node?.peer_support[0];
  const watch=patch?'on contact, watch for a change near '+pixel(patch)+' at the other end of the line':undefined;
  if(support?.landing&&support.contact){
    const link='step '+support.tick+' needs floor at '+pixel(support.landing);
    const source=support.timedShift?'a recorded shift on step '+support.atStep:
      'the recording reaching '+pixel(support.contact)+' on step '+support.atStep;
    return {reason:prose(lead+' ('+units(n,'move')+')',step,current,link+', which depends on '+source,alternative)};
  }
  return {reason:prose(lead,route,current,watch,alternative)};
}

function observe(x:Example,f:ReplayChoiceFacts):string{
  const {current:p,expected:q,node,legacyPeer:peer,intention}=f;
  const b=x.publicBefore.frame,d=x.publicAfter.frame,r=x.receipt;
  ensure(r.nativeCheck.matched!==false);
  if(x.publicBefore.level!==x.publicAfter.level||x.officialCompletion){
    ensure(x.officialCompletion||x.publicAfter.level===x.publicBefore.level+1);
    ensure(q&&same(q,f.destination)&&f.remaining===1);
    return prose('the level ended on '+name(f.input)+' as the route reached its last step',
      'the final board cannot verify the separate positions of the pieces');
  }
  const before=geometricComponents(b),after=geometricComponents(d);
  const body=before.find(t=>same(t.bbox.slice(0,2),p));
  ensure(body&&before.filter(t=>t.color===body.color&&same(t.mask,body.mask)).length===1);
  const seen=after.filter(t=>t.color===body.color&&same(t.mask,body.mask));
  ensure(seen.length===1);
  const end=seen[0]!.bbox.slice(0,2) as unknown as Point;
  if(q)ensure(same(end,q));
  if(!same(p,end))ensure(body.mask.some(z=>value(d,offset(p,z))!==body.color));
  const legacy=f.kind==='legacy',where=legacy?at:pixel;
  const patch=node?.peer_support??[];
  const changed=patch.filter(z=>value(b,z)!==value(d,z));
  const change=changed.length?units(changed.length,'pixel')+' changed in the linked patch near '+where(changed[0]!):undefined;
  const move=same(p,end)?'the piece was still at '+where(p)+' after '+name(f.input):
    'the piece moved from '+where(p)+' to '+where(end);
  const footprint=(z:Point)=>after.find(t=>same(t.bbox.slice(0,2),z)&&same(t.mask,body.mask));
  if(legacy){
    const h=f.history as Legacy;
    if(intention==='probe'){
      const measured=r.translation;
      if(!same(p,end))ensure(measured&&same(measured.from.slice(0,2),p)&&same(measured.to.slice(0,2),end));
      return prose(move,same(p,end)?'this test gives no movement distance for '+name(f.input):
        'the measured shift was '+units(distance(p,end),'pixel')+(same(end,f.proposed)?', reaching the position needed':''),
        change);
    }
    if(intention==='replay'){
      ensure(same(f.start,end)&&h.entered.length&&h.entered.every(z=>value(b,z.pixel)===z.after&&value(d,z.pixel)===z.before));
      return prose('the piece returned to its start at '+at(end)+' and the distant patch reverted',
        'the next check is whether another outline follows the earlier route');
    }
    if(peer){
      ensure(f.replayTick&&same(h.samples[Math.min(f.replayTick,h.samples.length-1)],peer));
      return prose('the controlled piece reached '+at(end),same(end,peer)?
        'both paths predict this spot, so the one outline cannot confirm a second piece':
        footprint(peer)?'a second outline matched the recording at '+at(peer)+(same(peer,node?.position)?', on the contact':''):
        'the predicted second outline at '+at(peer)+' could not be distinguished',change);
    }
    return prose(move,change??(patch.length?'the linked patch at '+at(patch[0]!)+' stayed unchanged':undefined));
  }
  const h=f.history as Recording;
  ensure(same(body.mask,h.scene.body.mask));
  if(intention==='commit'){
    ensure(same(end,h.scene.body.start)&&r.nativeCheck.matched===true);
    const restored=h.paths.flatMap(t=>t.changed).concat(h.pending).filter(t=>value(b,t.pixel)===t.after&&value(d,t.pixel)===t.before&&t.before!==t.after);
    return prose('the piece returned to '+pixel(end)+' after '+units(h.path.length-1,'move')+' on the saved route',
      restored.length?'the earlier pattern returned near '+pixel(restored[0]!.pixel):
      'check the next steps to see whether the timing is reproduced');
  }
  ensure(q);
  const {peers,due}=projectRecordedEffects(h,q);
  const positions=peers.map(t=>t.at);
  const unverified=positions.filter(z=>same(z,end)||!footprint(z)||positions.filter(y=>same(y,z)).length>1);
  const visible=peers.filter(t=>!unverified.includes(t.at));
  const traces=visible.length?(visible.length===1?'a matching outline appeared at ':'matching outlines appeared at ')+list(visible.map(t=>pixel(t.at)+(t.holding?' on a contact':''))):undefined;
  const uncertain=unverified.length?(unverified.length===1?'the predicted outline at '+pixel(unverified[0]!):
    'the '+unverified.length+' remaining projected outlines')+' could not be checked separately':undefined;
  const matched=due.filter(z=>value(b,z.pixel)===z.before&&value(d,z.pixel)===z.after&&z.before!==z.after);
  const exposed=matched.length&&matched.length===due.length?units(matched.length,'exposed pixel')+' changed as projected near '+pixel(matched[0]!.pixel):undefined;
  ensure(!due.length||exposed);
  const pulse=recordingPulseEvidence({recording:h,expected:q,intent:'move',entry:h.route[0]?.entry,
    command:{action_ref:f.input,data:{}},destination:f.destination},b,d,x.publicAfter.frames);
  const lane=h.lane,runner=lane?.points[lane.index+lane.direction];
  const laneSeen=runner&&footprint(runner)&&!same(end,runner)?'another outline appeared at '+pixel(runner)+' on the separate track':undefined;
  const signal=pulse?'the strip between the two frames changed briefly during the move':undefined;
  const persistence=r.nativeCheck.reason==='remote_shift_persists_after_departure'?'the distant shift persisted after departure':undefined;
  const progress=h.route.length>1?units(h.route.length-1,'move')+' remained on this route':undefined;
  const effect=change&&f.shiftBlock&&r.nativeCheck.reason==='remote_block_shift_observed'?
    'the block near '+pixel(f.shiftBlock)+' shifted as the piece reached the contact':change;
  return prose(move,traces,uncertain,effect??exposed,signal,laneSeen,persistence,
    !traces&&!change&&!exposed&&!signal&&!laneSeen&&!persistence&&progress);
}

export function recordingReading(x:Example):Reading{
  if(!x.choice.criterion.startsWith('replay.'))return {};
  const f=x.choice.facts as unknown as ReplayChoiceFacts;
  let plan:Reading;
  try{
    ensure(f.input===key(x.command)&&x.choice.evidence.length);
    plan=f.kind==='legacy'?legacyPlan(f,x.choice.criterion):recordedPlan(f,f.history as Recording,x.choice.criterion);
  }catch{return {};}
  try{return {...plan,result:observe(x,f)};}catch{return plan;}
}
