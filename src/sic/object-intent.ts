// Public, pre-command evidence only. Each reader declines an inconsistent
// snapshot instead of reconstructing a plan from the action that followed.
import { at, ensure, ink, key, list, name, natural, point, project, prose, units,
  type Choice, type Command, type Intent, type Point } from './intent-language.ts';
import type { FacetGrowthFacts } from './choice-facet-growth-rationale.ts';
import type { InventoryAccessFacts } from './choice-inventory-access-rationale.ts';
import type { NestedPassageChoiceFacts, PassageRoom } from './choice-nested-passage-rationale.ts';
import type { LightRouteFacts } from './choice-spatial-rationales.ts';
import type { SlotTransferFacts } from './choice-slot-transfer-rationale.ts';

type Palette = readonly string[];
const same = (p: readonly number[], q: readonly number[]) => p.length===q.length && p.every((v,i)=>v===q[i]);
function center(box: readonly number[]): Point {
  const [l,t,r,b] = box.map(natural);
  ensure(box.length===4 && l!<=r! && t!<=b!);
  return [Math.floor((l!+r!)/2), Math.floor((t!+b!)/2)];
}
function inside(p: Point, box: readonly number[]) {
  center(box);
  return p[0]>=box[0]! && p[0]<=box[2]! && p[1]>=box[1]! && p[1]<=box[3]!;
}
function corner(box: readonly number[]) {
  center(box);
  return at([box[0]!,box[1]!]);
}
function click(c: Command): Point {
  ensure(c.id===6);
  return point([c.data!.x!,c.data!.y!]);
}

function faces(f: FacetGrowthFacts, k: string, c: Command, palette: Palette, evidence: readonly string[]): Intent {
  const here = click(c), example=corner(f.exampleBox!), reference=corner(f.referenceBox!);
  ensure(same(here,f.click!) && inside(here,f.faceBox!) && inside(here,f.worldBox!));
  const face=ink(f.faceColor!,palette)+(f.side?' side':' top')+' face at '+at(here);
  const previous=f.priorFaceRef && evidence.includes(f.priorFaceRef);
  const support=f.support as {bbox:readonly number[]; palette_value:number};
  ensure(same(support.bbox,f.faceBox!) && support.palette_value===f.faceColor);
  ensure(!f.knownSide || f.side && previous);
  if (f.compound) {
    ensure(Array.isArray(f.placements) && f.remainingUnits>0 && f.placements.length===natural(f.prefix)+f.remainingUnits);
    ensure(same(f.placements[f.prefix],f.destination!) && (f.prefix===0)===f.empty);
    const duplicate=f.placements.slice(0,f.prefix).findIndex(p=>same(p,f.destination!));
    ensure((duplicate>=0)===f.covered);
    const pixels=f.expectedColoredPixels!;
    ensure(pixels.length && pixels.every(([x,y])=>inside(point([x,y]),f.worldBox!)));
    const colors=list([...new Set(pixels.map(p=>ink(p[2],palette)))]);
    const upperLeft=at([Math.min(...pixels.map(p=>p[0])),Math.min(...pixels.map(p=>p[1]))]);
    const part='part '+(f.prefix+1)+' of '+f.placements.length;
    if (f.empty) {
      ensure(k==='facets.matching_seed_space' && !f.side && inside(here,f.seedBox!));
      const start=corner(f.seedBox!);
      return {reason:prose('the example at '+example+' fits the space starting at '+start,
        'click at '+at(here)+' to start there and leave room for the other '+units(f.remainingUnits-1,'part')+' of the reference at '+reference),
        expectation:prose('look for the first piece starting at '+start,'compare its outline and colors with the example at '+example)};
    }
    const expectation=prose('compare the new faces with the reference at '+reference,
      'look for '+colors+' in the planned outline starting at '+upperLeft);
    if (f.covered) {
      ensure(k==='facets.front_layer');
      return {reason:prose('in the reference at '+reference+', '+part+' goes in front of part '+(duplicate+1),
        'the '+face+' is still visible, so click it to add the front layer'),expectation};
    }
    if (f.side && !f.knownSide) {
      ensure(k==='facets.test_exposed_branch');
      return {reason:prose('the next part of the reference at '+reference+' branches sideways',
        'click the exposed '+face+' to test whether it adds that branch as '+part),expectation};
    }
    ensure(k===(f.side?'facets.reuse_side_effect':'facets.reuse_extension'));
    return {reason:prose('a similar face previously extended the shape'+(f.side?' sideways':' upward')+' when clicked',
      'the reference at '+reference+' still needs '+units(f.remainingUnits,'part')+', including this one',
      'click the '+face+' to add '+part),expectation};
  }
  ensure(!f.covered && !f.side && f.remainingUnits===0);
  if (f.empty) {
    ensure(k==='facets.matching_seed_space');
    return {reason:prose('the outline at '+example+' fits the empty area around '+at(here)+' with room for the sides',
      'click there to test whether the first face appears')};
  }
  const repeat=f.rise!==null;
  ensure(repeat ? k==='facets.reuse_extension' && f.rise!>0 : k==='facets.measure_unconfirmed_extension');
  const distance=repeat && units(f.rise!,'pixel');
  return {reason:prose(distance ? 'the previous click raised the top and lengthened the sides by '+distance : 'the first click produced a matching top face',
      'the sides are still shorter than in the reference at '+reference,
      'click the '+face+' to test whether it rises'+(distance?' another '+distance:'')+' and extends both sides'),
    expectation:prose(distance ? 'check for a rise of '+distance+' above '+at(here) : 'measure how far the top at '+at(here)+' rises',
      'check that both sides extend by the same amount without changing their widths or moving their bases')};
}

// Inventory positions are logical [row,column] pairs. Slot outlines are [x,y] pixel boxes.
function cell(p: readonly number[]) {
  ensure(p.length===2);
  return at([p[1]!,p[0]!]);
}
function inventory(f: InventoryAccessFacts,c:Command,palette:Palette): Intent {
  ensure(f.input===key(c) && c.id<=5);
  const move=name(f.input), from=cell(f.current!), to=f.expected && cell(f.expected), target=cell(f.target!);
  const object=(f.objectColor!==undefined?ink(f.objectColor,palette)+' ':'')+'object';
  const arrived=to===target;
  const command=move==='Space'?'press '+move:'use '+move;
  const checkStep=to && 'check that '+move+' takes the piece from '+from+' to '+to;
  if (!f.projectedRoute) {
    ensure(f.remainingIncludesCurrent && (!f.interaction || from===target));
    const steps=!f.interaction && f.remaining!==null && f.remaining>1 && 'the route to this test takes '+units(f.remaining,'move')+', including this one';
    let why:string, aim:string, check:string|undefined;
    const state=f.sourceState as {here:Point;target:Point;expected:Point|null};
    ensure(cell(state.here)===from && cell(state.target)===target && (state.expected && cell(state.expected))===to);
    if (f.kind==='source') {
      ensure(cell(f.objectAt!)===target);
      why='the '+object+' at '+target+' matches the marking on the passage at '+cell(f.crossing!);
      aim=f.interaction?'test whether the piece can carry it':'get close enough to test how to pick it up';
      if (arrived) check='look for the '+object+' on that tile';
    } else if (f.kind==='passage') {
      ensure(cell(f.crossing!)===target && (f.transferObserved || f.recalled));
      why=f.recalled && f.opaqueDisplay?'the inventory display is obscured, but the last confirmed object fits the mark at '+target:
        'the '+object+' in the slot matches the blocked passage at '+target;
      aim='test whether that match lets the piece through';
    } else if (f.kind==='reserve') {
      ensure(f.beforeEnergy!==null && cell(f.objectAt!)===target);
      why='the gauge has fallen to '+units(f.beforeEnergy,'unit')+' and the nearest reachable refill candidate is at '+target;
      aim='test whether reaching it refills the reserve';
    } else if (f.kind==='reuse') {
      ensure(f.transferObserved && cell(f.objectAt!)===target);
      why='an earlier command moved an object into a slot';
      aim='test the same transfer with the different object at '+target;
      if (arrived) check='look for contact with the object before testing the transfer';
    } else {
      ensure(f.kind==='goal' && target===cell(f.goal!) && f.knownDisplacement);
      why='the passage is open and the measured controls give a route to the marked exit at '+target;
      aim='follow that route';
      if (arrived) check='watch for the game to advance on arrival';
    }
    const action=command+(to?' from '+from+' to '+to:f.interaction?' here':' at '+from);
    return {reason:prose(why,action+' to '+aim, steps),
      expectation:!f.interaction && (checkStep || !f.knownDisplacement) ? prose(checkStep || 'watch the piece at '+from+' and the other shapes to see what '+move+' moves',
        !to && 'check whether the piece gets closer to '+target,check) : undefined};
  }
  const before=natural(f.beforeEnergy!), after=natural(f.afterEnergy!), remaining=natural(f.remaining!);
  ensure(to && checkStep && (f.kind==='charge'? after>before : after===before-1));
  const held=f.inventoryBefore!, next=f.inventoryAfter!;
  ensure(held.length===next.length && f.freeSlots===held.filter(i=>i===null).length);
  const source=held.indexOf(f.objectIndex!), receiving=next.indexOf(f.objectIndex!);
  const slot=(i:number)=>'slot '+(natural(i)+1)+' (pixel '+at(center(f.slotBoxes![i]!))+')';
  const route=command+' from '+from+' to '+to;
  ensure(c.id===5 ? to===from : to!==from);
  if (f.kind==='walk') {
    ensure(target===cell(f.milestoneAt!) && held.every((v,i)=>v===next[i]));
    const objectives: Record<string,string>={
      pick:'pick up the '+object+' needed at a later passage',
      charge:'refill the reserve before it runs out',
      deposit:'free a slot for the object needed first',
      unlock:'open the marked passage with the matching object in the inventory',
      finish:'reach the marked exit',
    };
    const purpose=objectives[f.milestone!];
    ensure(typeof purpose==='string' && (f.milestone!=='pick'||cell(f.objectAt!)===target));
    return {reason:prose('the next stop at '+target+' lets the piece '+purpose,
      command+' to cross open floor from '+from+' to '+to+(arrived?' and reach that stop':''),
      f.milestone==='charge' && 'the gauge has '+units(before,'unit')+' left')};
  }
  ensure(arrived);
  if (f.kind==='charge' && remaining>before) return {
    reason:prose('the route needs '+units(remaining,'command')+' after this refill, but the gauge shows only '+units(before,'unit'),
      route+' to raise the reserve to '+after),
    expectation:prose(checkStep,'check the gauge at '+at(f.meterAt!)+' for an increase from '+before+' to '+after+' units')};
  if (f.kind==='finish') {
    ensure(to===cell(f.goal!) && remaining===0);
    return {reason:prose('the required passages are open and the exit at '+to+' is one measured move away',
      command+' from '+from+' to reach it with '+units(after,'unit')+' to spare'),
      expectation:prose(checkStep,'check whether the game advances when the piece reaches that exit')};
  }
  if (f.kind==='pick') {
    ensure(from===target && receiving>=0 && held[receiving]===null && cell(f.objectAt!)===from && source===-1);
    const where=slot(receiving);
    return {reason:prose('the '+object+' here at '+from+' matches the passage at '+cell(f.crossing!),
      command+' to store it in '+where+', which is free for this transfer'),
      expectation:prose('check whether the '+object+' at '+from+' appears in '+where+' and fills that empty slot')};
  }
  ensure(source>=0);
  const where=slot(source);
  if (f.kind==='deposit') {
    ensure(from===target && next[source]===null);
    return {reason:prose('the route needs a different object first',
      command+' to free '+where+' and leave the '+object+' at '+from+' where it can be picked up again for a later passage'),
      expectation:prose('check that '+where+' empties and the '+object+' appears on the floor at '+from)};
  }
  ensure(f.kind==='unlock' && to===cell(f.crossing!) && (f.reusable ? receiving===source : next[source]===null));
  return {reason:prose('the '+object+' in '+where+' matches the marking on the passage at '+target,
      route+' to open the way forward',f.reusable && 'another passage may need that object, so check whether it stays in the slot'),
    expectation:prose(checkStep,'look for the passage to open and the '+object+' to '+(f.reusable?'stay in ':'leave ')+where)};
}

type PathList = readonly (readonly Point[])[];
type ChaseState={actor:Point;peer?:Point;peers?:Point[];held?:Point;obstacles?:Point[]};
type Chasing={
  kind:string;mechanism:string;routeLength:number;contact:boolean;verified:boolean;before:ChaseState;projected:ChaseState;
  rank:{route?:{input:string;expected:ChaseState}[];criterion?:string};forecast:{targetMotion?:{ref:string;from:Point;to:Point;followedContact?:boolean}};
  beforeDistance:number;afterDistance:number;beforePeers:number;afterPeers:number;routeGoal:string;milestone:string;
  held:boolean;projectedHeld:boolean;blocksRetreat:boolean;
};
// Reactive positions use the planner's board coordinates, not inventory cells.
const site=(p:Point)=>'('+point(p).join(', ')+')';
function relative(p:Point,q:Point){
  const [x,y]=point(p),[tx,ty]=point(q);
  ensure((x===tx)!==(y===ty));
  return x===tx ? ty>y?'down':'up' : tx>x?'right':'left';
}
export function gripPixels(x: {choice:{facts:Record<string,unknown>};command:Command}):Intent {
  const f=x.choice.facts as unknown as Chasing;
  ensure(f.kind==='grip'&&f.routeGoal==='contact'&&natural(f.routeLength)>0);
  const k=key(x.command);
  return grip(f,name(k),k,p=>'pixel ('+point(p).map(n=>n+1).join(', ')+')');
}
const boardPosition=site;
function grip(f:Chasing, move:string, input:string, site=boardPosition): Intent {
  const route=f.rank.route!, a=f.before, b=f.projected;
  const step=route[0]!, end=route.at(-1)!.expected;
  ensure(step.input===input && route.length===f.routeLength && same(step.expected.actor,b.actor) && !end.peers!.length
    && !!a.held===f.held && !!b.held===f.projectedHeld && a.peers!.length===f.beforePeers && b.peers!.length===f.afterPeers);
  if (f.projectedHeld) ensure(same(step.expected.held!,b.held!));
  const index=route.findIndex(({expected:t},i)=>i>0 && (!!t.held!==!!b.held || t.peers!.length<b.peers!.length));
  ensure(index>0);
  const next=route[index]!.expected;
  const milestone=next.peers!.length<b.peers!.length?'contact':next.held?'pickup':'release';
  ensure(milestone===f.milestone);
  const action=milestone==='pickup'?'pick up the obstacle at '+site(next.held!):
    milestone==='release'?'put the obstacle down at '+site(route[index-1]!.expected.held!):
    'reach '+site(next.actor)+' and make contact with '+(next.peers!.length?'a target':'the last target');
  const plan=index===1?'the next command should '+action:'the plan calls for '+units(index,'more command')+' to '+action;
  if (f.mechanism==='release') {
    ensure(a.held && !b.held && same(a.actor,b.actor) && b.obstacles!.some(p=>same(p,a.held!))
      && f.blocksRetreat && end.obstacles!.some(p=>same(p,a.held!)));
    return {reason:prose('use '+move+' to leave the obstacle at '+site(a.held),
      'it can block a retreat when the piece reaches '+site(end.actor),plan),
      expectation:prose('after '+move+', look for the obstacle at '+site(a.held)+' with its original appearance',
        'check that it is no longer attached to the piece at '+site(b.actor))};
  }
  ensure(f.mechanism==='move' && relative(a.actor,b.actor)===move.toLowerCase());
  const stepText=move+' should take the piece from '+site(a.actor)+' to '+site(b.actor);
  const distance=natural(f.beforeDistance)!==natural(f.afterDistance)
    ? (f.beforePeers===1?'if the target retreats as predicted, the gap ':'if the targets retreat as predicted, the gap to the nearest one ')+(f.beforeDistance>f.afterDistance?'falls':'rises')
      +' from '+f.beforeDistance+' to '+units(f.afterDistance,'square')
    : 'this is the shortest route found under the retreat model, with '+units(f.routeLength,'command')+' to reach all the targets';
  return {reason:prose(stepText+(b.held?' while carrying the obstacle to '+site(b.held):''),distance,plan)};
}
function pursuit(f:Chasing,c:Command,paths?:PathList): Intent {
  const input=key(c), move=name(input), a=f.before,b=f.projected;
  ensure(f.routeGoal==='contact' && natural(f.routeLength)>0);
  if (f.kind==='grip') return grip(f,move,input);
  ensure(relative(a.actor,b.actor)===move.toLowerCase());
  const tracked=f.kind==='tracked', arrival=site(b.actor);
  ensure(tracked ? f.rank.criterion==='contact_breadth_first':f.kind==='chase' && Array.isArray(f.rank)
    && f.rank.some(r=>r.input===input && r.status==='projected' && same(r.landing,b.actor)));
  const prior=f.forecast.targetMotion;
  if (prior) ensure(f.verified && prior.ref && !same(prior.from,prior.to));
  const history=prior && 'an earlier observation showed '+(prior.followedContact?'the surviving target':'a target')+
    ' moving from '+site(prior.from)+' to '+site(prior.to);
  if (f.contact) {
    ensure(f.routeLength===1 && (tracked ? same(a.peer!,b.actor) : a.peers!.some(p=>same(p,b.actor)) && f.afterPeers<f.beforePeers));
    return {reason:prose(history,'a target is now at '+arrival+', one move from the piece at '+site(a.actor),
      'use '+move+' now to test direct contact while that tile is within reach'),
      expectation:tracked?prose('check whether the target at '+arrival+' moves away, remains there or disappears from view',
        'if the shapes overlap, the target may simply be hidden'):undefined};
  }
  // The owner seals the projected path before execution (explainChase /
  // explainTrackedStep). Neither an executed route nor its caption is read.
  const path=paths?.[0];
  ensure(paths?.length===1 && path && path.length===f.routeLength+1 && same(path[0]!,a.actor) && same(path[1]!,b.actor));
  path.forEach(p=>point(p));
  for (let i=1;i<path.length;i++) relative(path[i-1]!,path[i]!);
  const end=site(path.at(-1)!);
  const target=tracked?'if the target responds as predicted':f.verified?'under the measured retreat pattern':'if the retreat hypothesis holds';
  const route=target+', the shortest route found reaches a target at '+end+' in '+units(f.routeLength,'move');
  const step=move+' should take the controlled piece from '+site(a.actor)+' to '+arrival;
  if (tracked) {
    const response=same(a.peer!,b.peer!)?'stay at '+site(a.peer!):'move '+relative(a.peer!,b.peer!)+' from '+site(a.peer!)+' to '+site(b.peer!);
    return {reason:prose(step+', where the target’s response can be tested',route),
      expectation:prose('after '+move+', look for the controlled piece at '+arrival,'the target should '+response,
        'check both positions before following the route')};
  }
  const push=f.mechanism==='push';
  ensure(push===a.obstacles!.some(p=>same(p,b.actor)));
  if (!push) return {reason:prose(history,step,route)};
  const destination=b.obstacles!.filter(o=>!a.obstacles!.some(p=>same(p,o)));
  ensure(destination.length===1 && !b.obstacles!.some(p=>same(p,b.actor))
    && relative(b.actor,destination[0]!)===move.toLowerCase());
  return {reason:prose(history,move+' should push the obstacle at '+arrival+' to '+site(destination[0]!)
    +', leaving its old tile free for the controlled piece',route)};
}

function roomName(room: PassageRoom) {
  ensure(natural(room.width)>0 && natural(room.height)>0);
  return room.width+' × '+room.height+' room';
}
function passage(f:NestedPassageChoiceFacts,c:Command):Intent {
  const room=f.room, aperture=f.opening;
  ensure('ACTION'+c.id===f.command && natural(f.routeLength)>0 && f.carried===f.carriedRooms.length);
  const which='the '+roomName(room), first=corner(room.before);
  const destination=at(f.exit);
  const route=(f.shortest?'the shortest route found':'the planned route')+' uses '+units(f.routeLength,'command')
    +' to line up the openings from the source to the exit at '+destination;
  if (aperture) ensure(f.openingRoom?.index===room.index && inside(aperture.before,room.before) && inside(aperture.after,room.after));
  if (f.kind==='select') {
    const site=click(c);
    ensure(f.parent && inside(site,room.before) && same(room.before,room.after));
    const purpose=aperture && 'its opening at '+at(aperture.before)+' needs to reach '+at(aperture.projected);
    return {reason:prose('click at '+at(site)+' to select '+which+' so it can move independently of the surrounding '+roomName(f.parent),purpose,route)};
  }
  const move=name(key(c)), dir=move.toLowerCase();
  const dx=room.after[0]-room.before[0],dy=room.after[1]-room.before[1];
  const shifted=(a:Point,b:Point)=>a[0]+dx===b[0] && a[1]+dy===b[1];
  ensure(relative([room.before[0],room.before[1]],[room.after[0],room.after[1]])===dir
    && shifted([room.before[2],room.before[3]],[room.after[2],room.after[3]]));
  const action='move '+which+' one cell '+dir+(f.carried?', taking '+(f.carried===1?'the enclosed room':units(f.carried,'enclosed room'))+' with it':'');
  const firstCheck='check that '+which+' at '+first+' and its contents shift one cell '+dir+' together';
  const sourceCheck=!same(f.source.before,f.source.after) && 'look for the source at '+at(f.source.after);
  const unique=f.onlyShift && move+' is the only usable shift here';
  let why:string, check:string;
  if (f.kind==='opening' && aperture) {
    ensure(shifted(aperture.before,aperture.after));
    const next=at(aperture.after), end=at(aperture.projected);
    why='the opening at '+at(aperture.before)+(next===end?' should reach '+end+', where the passage crosses this wall':
      ' should reach '+next+' now and '+end+' later on the route');
    check='check that the opening reaches '+next;
  } else if (f.kind==='prepare_wall' && f.movedRouteWall) {
    const wall=f.movedRouteWall;
    ensure(shifted(wall.before,wall.after));
    why='the wall at '+at(wall.before)+' blocks the planned passage, so start moving that section aside to '+at(wall.after);
    check='look for the wall section at '+at(wall.after);
  } else if (f.kind==='clear_wall' && f.clearedRouteCell) {
    const place=at(f.clearedRouteCell);
    why='this should move the wall off '+place+' to clear the planned passage';
    check='check that the wall no longer covers '+place;
  } else {
    ensure(f.kind==='clear_room' && f.clearance && f.laterRoom?.index===f.clearance.room && f.laterRoom.opening);
    const place=corner(f.clearance.conflict);
    why='this frees '+place+' for the '+roomName(f.laterRoom)+' so its opening can line up at '+at(f.laterRoom.opening);
    check='check that the overlap at '+place+' is gone';
  }
  return {reason:prose(action,why,unique,route),expectation:prose(firstCheck,check,sourceCheck)};
}

function light(f:LightRouteFacts, c:Command): Intent {
  const origin=at(point(f.origin as Point)), target=at(point(f.target as Point)), goal=at(point(f.goal as Point));
  const scene=f.scene as {guards?:{boxes:number[][]}; goal:Point; actor:Point};
  const timing=f.timing as {samples:string[];period:number;waitTicks:number}|null;
  ensure(goal===at(scene.goal) && f.routeLength===f.route.length && !f.lit);
  if (f.kind==='sample') {
    ensure(c.id===5 && target===origin && at(scene.actor)===origin && !f.period && !f.routeLength);
    const count=natural(f.samples), countGuards=natural(scene.guards!.boxes.length);
    ensure(countGuards && (count ? timing?.samples.length===count && !timing.period && f.pauseFrames===timing.waitTicks : !timing));
    const why=count ? 'the last '+units(count,'observation')+' of the light and patrols '+(count===1?'has':'have')+' not yet confirmed a repeating pattern'
      : f.interrupted?'after the interruption, the piece has reached an unlit tile':'the piece is outside the visible light and clear of the patrols';
    const duration=count && units(f.pauseFrames!,'frame');
    const wait='press '+name(key(c))+' to wait at '+origin+(duration?' for another '+duration:'');
    const purpose=count?'extend the sequence':'start a fresh sequence of observations';
    return {reason:prose(why,wait+', allowing SIC to '+purpose+' and look for a gap in the patrols'),
      expectation:prose('check that the piece stays at '+origin,'follow the light and '+units(countGuards,'patrol')
        +' to see whether the same arrangement returns')};
  }
  const destination=point(f.target as Point);
  ensure(same(f.route.at(-1)!,destination));
  const here=click(c);
  // The route stores tile origins. The command addresses the interior pixel used by lit-route.
  ensure(here[0]===destination[0]+1 && here[1]===destination[1]+1);
  const finish=target===goal;
  const crossing='check whether the piece travels from '+origin+' to the striped exit at '+goal+' as the light changes';
  if (f.kind==='timed_route') {
    ensure(finish && timing && timing.period===f.period && natural(f.period!)>0 && natural(f.transitFrames!)>0);
    return {expectation:prose(crossing,'compare the arrival time with the predicted '+units(f.transitFrames!,'frame'))};
  }
  if (f.kind==='direct' || f.kind==='finish') {
    ensure(finish && f.routeLength>0);
    const length=units(f.routeLength,'tile');
    const unlit=f.routeLength===1?'the only tile on the shortest route is unlit':'all '+length+' on the shortest route are unlit';
    const why=f.kind==='direct'?unlit+' in the current view':'first check the new view to confirm that the last '+length+' of the route are unlit';
    return {reason:prose(why,(f.kind==='finish'?'if so, ':'')+'click the striped exit at '+goal+' to try to reach it from '+origin+' while the route is clear'),
      expectation:prose(crossing,f.kind==='finish' && 'watch for the game to advance on arrival')};
  }
  if (f.kind==='refuge') {
    ensure(!finish && f.failedSites.length && !f.failedSites.some(p=>same(p,destination)) && !f.exposedSites.includes(destination.join(',')));
    return {reason:prose('the route from '+origin+' to '+target+' is unlit now, and earlier observations showed no exposure at that stop',
      'click that tile to resume watching the patrols after '+units(f.failedSites.length,'failed attempt')+' elsewhere')};
  }
  ensure(f.kind==='ranked' && !finish && f.compared.length && f.compared.every(p=>p.lit>f.lit || p.lit===f.lit && p.toward>=f.toward));
  return {reason:prose('of the routes found that approach the exit, this one has the least visible exposure',
    'click the stopping tile at '+target+', leaving '+units(f.toward,'tile')+' to the striped exit at '+goal)};
}

function slots(f:SlotTransferFacts,k:string,c:Command,palette:Palette):Intent {
  const {targets,contents,available,stage}=f;
  ensure(k==='slots.'+stage && targets.length && targets.length===contents.length
    && contents.every((v,i)=>v===null || v===targets[i]));
  const missing=contents.filter(v=>v===null).length;
  if (stage==='submit_completed_sequence') {
    ensure(!missing && f.active===null && f.submit===key(c));
    const submit=name(f.submit), linked=targets.filter(v=>typeof v==='string').length;
    ensure(targets.length>1);
    return {reason:prose('all '+units(targets.length,'slot')+' match the reference'+(linked?', including '+units(linked,'linked sequence'):''),
      'use '+submit+' to submit the completed arrangement'),
      expectation:prose('after '+submit+', check whether the game accepts all '+units(targets.length,'slot')+' and advances beyond this level')};
  }
  const i=natural(f.slot!), j=natural(f.source!), value=targets[i];
  const select=stage==='select_matching_token';
  ensure((select || stage==='place_selected_token') && contents[i]===null && available?.[j]
    && f.expectedContents?.length===contents.length && f.expectedAvailable?.length===available.length);
  ensure(contents.every((v,index)=>f.expectedContents![index]===(!select && index===i?value:v))
    && available.every((v,index)=>f.expectedAvailable![index]===(!select && index===j?false:v)));
  const source=at(center(f.sourceBox!)), destination=at(center(f.slotBox!));
  const empty='slot '+(i+1)+' at '+destination;
  const linked=typeof value==='string';
  const token=linked?'token with the matching sequence':ink(value!,palette)+' token';
  const need=linked?'the linked sequence matches the reference for '+empty:
    'the reference calls for '+ink(value as number,palette)+' in '+empty;
  ensure(inside(click(c),select?f.sourceBox!:f.slotBox!));
  if (select) {
    const matches=f.matchingSources!;
    ensure(f.active===null && f.expectedActive===j && i===contents.indexOf(null)
      && matches[0]===j && new Set(matches).size===matches.length && matches.every((index,t)=>available[index] && (!t || index>matches[t-1]!)));
    const choice=matches.length===1?'the only available match':'the first of '+units(matches.length,'available match','available matches')+' in inventory order';
    return {reason:prose(need,'select the '+(linked?'linked token':token)+' at '+source+', '+choice+' for the first empty slot')};
  }
  ensure(f.active===j && f.expectedActive===null && contents.findIndex((v,t)=>v===null && targets[t]===value)===i);
  return {reason:prose(need,'the '+(linked?'linked token':token)+' at '+source+' is already selected, so click the empty slot to place it'),
    expectation:prose('check that the '+token+' leaves the inventory at '+source+' and appears in '+empty)};
}

export function objectIntent(choice:Choice, c:Command, palette:Palette, paths?:PathList): Intent | undefined {
  return project(()=>{
    const {criterion:k,facts:f,evidence}=choice;
    ensure(evidence.length);
    if (k==='reactive-target.response-hypotheses-and-contact-prerequisites.v1') return pursuit(f as unknown as Chasing,c,paths);
    if (k==='nested-passage.opening-connection-and-room-clearance.v1') return passage(f as unknown as NestedPassageChoiceFacts,c);
    if (k==='lit-route.exposure-ranking-and-measured-phase.v1') return light(f as unknown as LightRouteFacts,c);
    if (k.startsWith('slots.')) return slots(f as unknown as SlotTransferFacts,k,c,palette);
    if (k.startsWith('facets.')) return faces(f as unknown as FacetGrowthFacts,k,c,palette,evidence);
    if (k==='inventory-access.object-match-slot-and-reserve.v1') return inventory(f as unknown as InventoryAccessFacts,c,palette);
  });
}

