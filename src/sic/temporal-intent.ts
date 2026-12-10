import { at, ensure, key, list, name, natural, point, project, prose, units,
  type Choice, type Command, type Intent, type Point } from './intent-language.ts';
import type { SeatedAccessFacts } from './choice-seated-contact-rationale.ts';
import type { SurvivalChoiceFacts } from './choice-progress-rationales.ts';

const eq=(a:Point,b:Point)=>a[0]===b[0]&&a[1]===b[1];
const dist=(a:Point,b:Point)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]);
const offset:Record<string,Point>={ACTION1:[0,-1],ACTION2:[0,1],ACTION3:[-1,0],ACTION4:[1,0]};
function step(k:string,from:Point,to:Point) {
  const d=offset[k], span=dist(point(from),point(to));
  ensure(d && span>0 && to[0]-from[0]===span*d[0] && to[1]-from[1]===span*d[1]);
  return span;
}
const ref=(choice:Choice,s?:string|null)=>!!s&&choice.evidence.includes(s);

function access(choice:Choice,k:string):Intent|undefined {
  const f=choice.facts as unknown as SeatedAccessFacts;
  ensure(f.command===k && f.origin && f.landing && f.frame && f.contactTarget && !f.entersFrame && !f.seated);
  const n=natural(f.routeLength), span=step(k,f.origin,f.landing);
  ensure(n>0 && Array.isArray(f.refusals) && !f.refusals.includes(k));
  const to=at(f.landing), from=at(f.origin), direction=name(k), target=at(point(f.target as Point));
  if(f.roomIntent===null) {
    if(f.probe)return {reason:prose('the piece at '+from+' matches the width and color of the frame at '+at(f.frame),
      'try '+direction+' to see if the piece can move one tile toward that frame and reach '+to)};
    ensure(dist(f.contactTarget,f.frame)===span);
    const refused=f.refusals.length?list(f.refusals.map(name)):undefined;
    return {reason:prose(refused&&'SIC ruled out '+refused+' here because the piece stayed at '+from+' on the earlier test',
      'the shortest route over visible floor takes '+units(n,'move')+' to the contact tile at '+at(f.contactTarget)+', beside the matching frame at '+at(f.frame),
      'take '+direction+' to '+to+' on that route')};
  }
  const reserve=f.reserve==null?undefined:natural(f.reserve);
  const budget='the approach takes '+units(n,'command')+(reserve===undefined?'':' with '+units(reserve,'move')+' left on the gauge');
  const free=f.freeCapacity==null?undefined:natural(f.freeCapacity);
  const route=(f.openings??[]).map(o=>{
    ensure(ref(choice,o.evidence)&&natural(o.moves)>0&&o.moves<=n);
    return o.moves===1?'this move should reach the opened passage at '+at(o.point):'the route reaches the opened passage at '+at(o.point)+' in '+units(o.moves,'move');
  });
  const floor=f.floorOrigin && (f.floorOrigin==='survey'?'the room survey mapped the next tile at '+to:'an earlier move confirmed the next tile at '+to);
  if(floor)ensure(ref(choice,f.floorEvidence));
  const kind=f.roomIntent;
  if(f.darkProbe){
    ensure(f.entry&&ref(choice,f.entryEvidence)&&f.probe&&!f.contact);
    const goal=kind==='survey'?'light':kind==='open'?'marked control':kind==='exit'?'exit':undefined;
    ensure(goal);
    return {reason:prose('the opening at '+at(f.entry)+' made it possible to search for the '+goal+' at '+target+
      (kind==='survey'?' to reveal another room':''),
      'try '+direction+' from '+from+' to test the dark tile at '+to,
      'among tied routes, SIC tests steps farther from the level start first',budget,...route)};
  }
  const noun=kind==='exit'?'exit frame':kind==='refill'?'refill':kind==='open'?'wall control':'light control';
  const aim='the '+noun+' at '+target;
  const arrival=f.contact;
  if(arrival)ensure(n===1&&target===to);
  const action=arrival?'use '+direction+' from '+from+' to test '+aim:
    target===to?'take '+direction+' from '+from+' to reach '+aim:'take '+direction+' to '+to+' on the way to '+aim;
  let purpose:string, expectation:string|undefined;
  if(kind==='open'){
    purpose='the route needs a passage between rooms, so test whether this control opens it without using a lighting slot';
    if(arrival)expectation=prose('after contact at '+to+', check whether the barrier opens',
      free===undefined?'compare the free lighting slots before and after contact to check that the count stays the same':
        'check that '+units(free,'lighting slot')+(free===1?' remains':' remain')+' free');
  } else if(kind==='release'){
    ensure(natural(f.knownRooms)>0);
    purpose=(free===0?'all lighting slots are in use, but ':'')+'SIC has already mapped this room’s floor and walls, so turning off its light could free a slot for another room';
    if(arrival)expectation=prose('check whether the control at '+to+' frees a lighting slot'+
      (free===undefined?'':' and raises the free count from '+free+' to '+(free+1)),
      'check that the plan can still use the recorded floor');
  } else if(kind==='survey'){
    purpose='the distant room is still unmapped, so try to reveal its floor and walls';
    if(arrival) {
      ensure(free!==0);
      expectation=prose('check whether the light control at '+to+' reveals the distant room',
        free===undefined?'look for one lighting slot to be used':'check whether the number of free lighting slots falls from '+free+' to '+(free-1));
    }
  } else if(kind==='refill'){
    purpose='the route draws on the move reserve, so use this reachable refill to continue';
  } else if(kind==='exit'){
    purpose=reserve!==undefined&&n<=reserve?'the gauge leaves enough moves to reach the frame and test the exit':'reach the frame to test the exit';
  } else return;
  const reason=prose(purpose,action,budget,...route,floor||undefined);
  return {reason,expectation};
}

function exposure(c:Choice,k:string):Intent|undefined {
  const f=c.facts as unknown as SurvivalChoiceFacts;
  ensure(k===f.input && step(k,f.actor,f.to)===1 && natural(f.turns)>0 && f.open.includes(f.to.join()));
  const direction=name(k), to=at(f.to);
  if (f.kind==='corridor') {
    ensure(f.rivalNext&&f.rivals.length===1&&f.open.includes(f.rivalNext.join())&&f.projectedGap!==undefined);
    const now=dist(f.to,f.rivalNext), remaining=f.turns-f.index-1;
    ensure(now===natural(f.projectedGap)&&now>1&&dist(f.rivals[0]!,f.rivalNext)===1&&remaining>=0&&f.turns===2);
    // Extend the same measured displacements only through the retained corridor prefix.
    const after=(a:Point,b:Point):Point=>[b[0]+remaining*(b[0]-a[0]),b[1]+remaining*(b[1]-a[1])];
    const end=after(f.actor,f.to),rivalEnd=after(f.rivals[0]!,f.rivalNext),gap=dist(end,rivalEnd);
    ensure(gap>1&&f.open.includes(end.join())&&f.open.includes(rivalEnd.join()));
    return {reason:prose(f.index?'the first move reached both predicted squares':'the last move brought both pieces one square closer to each other',
      'repeat '+direction+' because both next squares are open, '+to+' and '+at(f.rivalNext),
      'the projected gap is '+units(now,'cell step')+(f.index?'':' after this move and '+units(gap,'cell step')+' after the second'))};
  }
  const [best,alt]=f.ranked;
  ensure(best&&best.input===k&&eq(best.to,f.to)&&natural(f.horizon)>0&&f.horizon<=f.turns);
  const counter='the counter shows '+units(f.turns,'round')+' left';
  const choose=direction+' leads to '+to;
  if(!alt) {
    ensure(c.criterion==='survival.only_open_adjacent_cell'&&f.open.filter(v=>dist(point(v),f.actor)===1).length===1);
    return {reason:prose(counter,choose+', the only open square next to the piece at '+at(f.actor))};
  }
  ensure(best.cost<alt.cost&&step(alt.input,f.actor,alt.to)===1&&f.open.includes(alt.to.join())&&best.input!==alt.input);
  const other=name(alt.input), horizon='SIC compares up to '+units(f.horizon,'move')+' using the rivals’ current positions';
  const nearest=(p:Point)=>units(Math.min(...f.rivals.map(v=>dist(point(v),p))),'cell step');
  if(best.immediate<alt.immediate){
    ensure(c.criterion==='survival.lower_immediate_exposure');
    const a=nearest(best.to), b=nearest(alt.to);
    return {reason:prose(counter,choose+' and scores lower for immediate risk than '+other+' to '+at(alt.to),
      (a===b?'the nearest rival is '+a+' away in both cases, but the risk estimate counts all rivals':
        'the nearest rival is '+a+' away after '+direction+' versus '+b+' after '+other),horizon)};
  }
  ensure(c.criterion==='survival.lower_continuation_exposure'&&f.horizon>1);
  const onward=(p:Point)=>f.open.map(point).filter(v=>dist(v,p)===1&&!eq(v,f.actor));
  const exits=onward(best.to), otherExits=onward(alt.to);
  ensure(exits.length>0 && (otherExits.length>0 || Math.abs(alt.cost-(alt.immediate+f.discount*f.deadEndCost))<1e-8));
  const fork=otherExits.length?
    'the route through '+to+' has lower total risk across the next '+units(f.horizon,'move'):
    other+' leaves no open step without backtracking, whereas '+direction+' leaves '+units(exits.length,'way')+' forward';
  return {reason:prose(counter,choose+(best.immediate>alt.immediate?', initially riskier than ':', initially as risky as ')+other+' to '+at(alt.to),
    fork,!otherExits.length&&'the penalty for running out of moves makes '+direction+' safer overall',horizon)};
}

type Cavity={command:string;strategy:string;candidates:{input:string;attempts:number}[];slots:number;openings:number[][];
  frontier?:{comparison:{probe:string;alternative?:string;witnessedReturns:number;alternativeReturns:number;criterion:string;otherInputs:number;nearestAlternatives:{action:string;returns:number}[]}}};
function cavity(f:Cavity,k:string):Intent|undefined {
  ensure(f.command===k);
  const a=name(k);
  if(f.strategy==='learn_slide_control') {
    const remaining=f.candidates.filter(x=>x.attempts===0).map(x=>name(x.input));
    ensure(remaining[0]===a);
    return {reason:prose(remaining.length===1?a+' is the only direction still untried':'the untried directions in test order are '+list(remaining),
      'try '+a+' to find which matching piece, if any, moves and where it stops'),
      expectation:prose('compare the matching pieces before and after '+a,
        'if one moves, identify it and mark its stopping point')};
  }
  if(f.strategy!=='compare_access_to_slot')return;
  const t=f.frontier?.comparison;
  ensure(t&&t.probe===k&&f.slots===f.openings.length&&f.slots>0);
  const spots=f.openings.slice(0,3).map(([l,u,r,b])=>{
    ensure(l!==undefined&&r!==undefined&&u!==undefined&&b!==undefined&&l<=r&&u<=b);
    return at([(l+r)/2,(u+b)/2]);
  });
  let basis:string;
  if(t.criterion==='only'){
    ensure(!t.alternative&&t.otherInputs===0);
    basis=a+' is the only test left at this distance';
  } else {
    const n=natural(t.witnessedReturns),m=natural(t.alternativeReturns);
    ensure(t.alternative&&t.alternative!==k&&t.nearestAlternatives.some(x=>x.action===t.alternative&&x.returns===m));
    const b=name(t.alternative);
    if(t.criterion==='encounter_order'&&n===m)basis=(n?a+' and '+b+' have '+units(n,'test')+' each':'neither '+a+' nor '+b+' has been tested here')+', so the test order puts '+a+' first';
    else {ensure(t.criterion==='fewer_returns'&&n<m);basis='try '+a+' before '+b+' because this comparison has '+units(n,'test')+' of '+a+' against '+m+' of '+b}
  }
  return {reason:prose('matching edges suggest '+units(f.slots,'opening')+', including '+list(spots),basis,
    'check which shape, if any, responds to '+a),
    expectation:prose('after '+a+', watch the gaps between matching edges, including '+list(spots),
      'check whether a piece passes through an opening, stops inside or stays outside')};
}

type PairTest={input:string;untested:string[];samples:{input:string;first:Point;second:Point}[];
  sites:{matchingAppearance:boolean;pieces:Point[];unit:string}};
function pairTrial(f:PairTest,k:string):Intent {
  const [a,b]=f.sites.pieces,prior=f.samples.at(-1);
  ensure(f.input===k&&f.untested[0]===k&&a&&b&&f.sites.pieces.length===2&&!eq(a,b)&&f.sites.matchingAppearance&&f.sites.unit==='pixel');
  const who='the matching pieces at '+at(a)+' and '+at(b);
  if(prior)ensure(prior.input!==k&&eq(prior.first,[0,0])&&eq(prior.second,[0,0]));
  const order=list(f.untested.map(name));
  return {reason:prose(prior?'after '+name(prior.input)+', both pieces stayed at '+at(a)+' and '+at(b):'compare '+who,
    f.untested.length===1?order+' is the last direction left to test':'the remaining test order is '+order,
    'try '+name(k)+' to see how the matching pieces respond'),
    expectation:prose('after '+name(k)+', compare '+who,
      'measure how far each moves, including any that stay still, and check whether they move in the same direction')};
}

type Patrol={position:Point;heading:Point};
type Formation={at:Point;patrols:Patrol[];pursuer:Point;fixed:{position:Point;front:Point}[]};
type Guard={position:Point;front:Point};
type TimedStep={mechanism:string;command?:string;current:{bbox:number[]};projected?:number[];ordinary:boolean;
  removals:{evidence:string[]}[];clearLanding:boolean;guardState?:{
    input?:string;to?:Point;guard?:Guard;capture?:Guard;passage?:Point;target?:Point;alternatives?:Point[];
    prefix?:{action_ref:string;from:Point;to:Point}[];positions?:Point[];obstacle?:Guard;next?:{position:Point}[][];
    current?:Formation;expected?:Point|Point[]|Formation;
  }};
// Material observations are (row, column), unlike room and survival points.
const rc=(p:Point)=>at([p[1],p[0]]);
function material(c:Choice,k:string):Intent|undefined {
  const f=c.facts as unknown as TimedStep, z=f.guardState, mode=f.mechanism;
  ensure((f.command??z?.input)===k&&(!z?.input||z.input===k));
  const p=point(f.current.bbox.slice(0,2) as unknown as Point), start=rc(p), a=name(k);
  if(mode==='probe')return {reason:prose('try '+a+' from '+start+' to find out whether this tile connects to the next one in that direction or blocks the move')};
  ensure(f.projected);
  const q=point(f.projected.slice(0,2) as unknown as Point), end=rc(q);
  const span=step(k,[p[1],p[0]],[q[1],q[0]]);
  if(z?.to)ensure(eq(z.to,q));
  const travel=a+' should take the piece from '+start+' to '+end;
  const landing='check that the piece moves '+units(span,'pixel')+' '+a.toLowerCase()+' from '+start+' to '+end;
  const expectation=prose(landing+(f.ordinary?' while the surrounding tiles stay in place':''));
  if(mode==='route')return {expectation};
  if(mode==='guarded'){
    if(!z?.guard)return {expectation};
    const g=z.guard;
    ensure(f.clearLanding&&!eq(q,g.front)&&!eq(q,g.position)&&z.prefix?.some(l=>l.action_ref===k&&eq(l.from,p)&&eq(l.to,q)));
    return {reason:prose('the guard at '+rc(g.position)+' faces '+rc(g.front),
      travel+', following the measured route around that facing tile'),expectation};
  }
  if(!z)return;
  if(mode==='contact'){
    const g=z.capture??z.guard;
    ensure(g&&eq(g.position,q)&&!eq(p,g.front)&&f.removals.some(v=>v.evidence.length>1&&v.evidence.every(e=>ref(c,e))));
    return {reason:prose('leaving a tile after an earlier side contact revealed open floor',
      'approach the guard at '+end+' with '+a+' from '+start+', avoiding the tile it faces at '+rc(g.front),
      'the piece may cover the contact point, so check for a new way through when it leaves')};
  }
  if(mode==='watch'){
    const guard=z.guard;
    ensure(guard&&z.alternatives&&z.alternatives.length>=2&&z.alternatives.some(v=>eq(v,guard.position))&&z.alternatives.every(v=>!eq(v,q)));
    const others=z.alternatives.filter(v=>!eq(v,guard.position));
    ensure(others.length);
    return {reason:prose('the guard could stay at '+rc(guard.position)+' or move to '+list(others.map(rc),'or'),
      'choose '+a+' from '+start+' because '+end+' is clear in every case')};
  }
  if(mode==='patrol_measure'&&z.obstacle){
    ensure(f.clearLanding&&!eq(q,z.obstacle.position)&&z.alternatives?.every(v=>!eq(v,q)));
    return {reason:prose(travel+', clear of the patrol at '+rc(z.obstacle.position)+' and its possible next tiles',
      'watch for a change in its position or marking to learn when it moves')};
  }
  if(mode==='patrol_route'||mode==='patrol_measure'){
    const future=z.next;
    ensure(f.clearLanding&&z.positions?.length&&future?.length&&future.every(set=>set.length&&set.every(v=>!eq(v.position,q)))&&z.positions.every(v=>!eq(v,q)));
    const overlap=future.some(set=>new Set(set.map(v=>v.position.join())).size<set.length);
    const why=mode==='patrol_measure'?'the landing at '+end+' is clear in all '+units(future.length,'projected formation')+', so test '+a+' to distinguish them':
      'use '+a+' because '+end+' stays clear of the patrols both now and after their predicted moves';
    return {reason:prose(why,'compare the patrol markings as the piece leaves '+start+' for '+end,
      overlap&&'some patrols may share a tile, so fewer visible marks need not mean that a patrol disappeared'),
      expectation:prose(landing,'compare the positions and markings of the patrols at the end of their turn',
        future.length>1&&'compare the whole pattern before choosing among the '+future.length+' predictions')};
  }
  if(mode.startsWith('diversion_')){
    ensure(z.guard&&z.passage&&z.expected&&Array.isArray(z.expected));
    const old=z.guard.position, next=point(z.expected as unknown as Point), passage=z.passage;
    ensure(!eq(next,q));
    const place=rc(passage), here=rc(old), later=rc(next);
    const still=eq(old,next), enters=eq(q,passage), leaves=eq(p,passage), returns=eq(next,passage);
    let link:string;
    if(mode==='diversion_prepare'){
      ensure(eq(old,passage)&&still);
      link='prepare a way back before drawing the pursuer away from the passage at '+place;
    } else if(mode==='diversion_awake'){
      ensure(eq(old,passage)&&still);
      link='with a return route ready, test whether '+a+' draws the pursuer out of the passage at '+place+' on a later move';
    } else {
      ensure(mode==='diversion_follow'&&!still);
      link=z.target&&eq(z.target,q)?'reach the target at '+end+' while the pursuer follows behind at the passage at '+place:
        returns?'the pursuer should return to the passage at '+place+', so keep moving beyond it':
        enters?'cross the passage at '+place+' now, before the pursuer catches up':
        leaves?'leave the passage at '+place+' while the pursuer is still behind':
        eq(old,passage)?'draw the pursuer away from the passage at '+place:'keep the pursuer behind the piece and away from the passage at '+place;
    }
    const forecast='the pursuer should '+(still?'stay at '+here:'move from '+here+' to '+later);
    return {reason:prose(link,travel,forecast),expectation:prose(landing,forecast,
      'compare its marking separately from its position')};
  }
  if(!mode.startsWith('encounter_'))return;
  const old=z.current, next=z.expected as Formation;
  ensure(old&&next&&eq(old.at,p)&&eq(next.at,q)&&next.patrols.length>0);
  const now=old.patrols.map(v=>v.position), patrols=next.patrols.map(v=>v.position);
  ensure(!patrols.some(v=>eq(v,q))&&!eq(q,next.pursuer));
  const overlap=patrols.some(v=>eq(v,next.pursuer)), hidden=now.some(v=>eq(v,old.pursuer));
  const compare=prose(landing,'look for the patrols at '+list(patrols.map(rc)),
    'check whether the pursuer '+(eq(old.pursuer,next.pursuer)?'stays at ':'moves to ')+rc(next.pursuer),
    overlap&&'a patrol is expected on that same tile, so a single mark cannot rule out the pursuer',
    hidden&&'the previous positions overlapped, so check the new mark without assuming the pursuer was visible before');
  if(mode==='encounter_contact'){
    const contact=old.patrols.find(v=>eq(v.position,q));
    ensure(contact);
    const front:Point=[q[0]+contact.heading[0],q[1]+contact.heading[1]];
    ensure(!eq(front,p));
    return {reason:prose('use '+a+' from '+start+' to approach the patrol at '+end+' from the side, away from its facing tile at '+rc(front),
      'the other patrols and the pursuer are projected clear of that contact',
      'check whether the patrol remains visible, then inspect the tile as the piece leaves'),expectation:compare};
  }
  if(mode==='encounter_measure'){
    ensure(old.fixed.every(g=>!eq(g.front,q)&&!eq(g.position,q))&&now.every(v=>dist(v,q)>span)&&!eq(old.pursuer,q));
    return {reason:prose('the landing at '+end+' avoids the fixed guards and the tiles they face',
      'each moving patrol is more than one step away',
      'try '+a+' from '+start+' to learn whether the piece arrives before the patrols move'),expectation:compare};
  }
  const fixed=old.fixed.find(g=>eq(g.position,q));
  const reason=fixed&& !eq(p,fixed.front)?prose('use '+a+' from '+start+' to contact the fixed guard at '+end+' without entering the tile it faces at '+rc(fixed.front),
    'the patrols and pursuer are expected to finish elsewhere',
    'inspect the floor on departure because the piece may cover the guard') : undefined;
  return {reason,expectation:compare};
}

export function temporalIntent(choice:Choice,c:Command,_palette:readonly string[]):Intent|undefined {
  return project(()=>{
    const k=key(c),criterion=choice.criterion;
    ensure(choice.evidence.length&&offset[k]);
    if(criterion==='seated-contact.contact-return-and-access-prerequisites.v1')return access(choice,k);
    if(criterion.startsWith('survival.'))return exposure(choice,k);
    if(criterion==='cavity-access.measured-stop-or-contrasting-control.v1')return cavity(choice.facts as Cavity,k);
    if(criterion==='coupled_clarity.measure_direction')return pairTrial(choice.facts as PairTest,k);
    if(criterion==='material-route.connected-floor-and-timed-clearance.v1')return material(choice,k);
  });
}

