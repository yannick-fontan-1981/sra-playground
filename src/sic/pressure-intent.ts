import { at, ensure, key, list, name, natural, point, project, prose, units, type Choice, type Command, type Point, type Intent } from './intent-language.ts';

type Pose = { actor:string; pieces:string[]; threats?:string[] };
type Pressure = {
  before:Pose; step:{action:{action_ref:string};after:Pose}; swap:boolean; threatSwap:boolean;
  pressureTarget:string|null; pressureHeld:boolean; pressureHeldAfter:boolean; bridgeTarget:string|null;
  openBefore:string[]; doors:Record<string,{controls:string[]}>; opening:string[]; closing:string[];
  clearance:number; movesAfter?:number; exit:string;
};
function samePlaces(left:string[],right:string[]) {
  return new Set(left).size===left.length && left.length===right.length && left.every(x=>right.includes(x));
}
function pressure(f:Pressure,k:string,c:Command):Intent {
  const {step,before,pressureTarget:pad,opening,closing,doors}=f;
  const {after}=step, a=before.actor, b=after.actor;
  ensure(step.action.action_ref===key(c) && a!==b && !(f.swap && f.threatSwap));
  const cmd=name(key(c)), other=f.threatSwap?'hazard':'movable piece';
  const swaps=f.swap || f.threatSwap;
  for (const [start,end,swapped] of [[before.pieces,after.pieces,f.swap],[before.threats??[],after.threats??[],f.threatSwap]] as const) {
    ensure(!start.includes(a) && !end.includes(b) && start.includes(b)===swapped);
    ensure(samePlaces(start.map(x=>swapped && x===b?a:x),end));
  }
  const effects = (items:string[],verb:string) => items.map(x=>{
    ensure(doors[x] && f.openBefore.includes(x)===(verb==='closes') && !(opening.includes(x)&&closing.includes(x)));
    return 'check whether the passage at '+at(x)+' '+verb;
  });
  const held = pad && before.pieces.includes(pad) && after.pieces.includes(pad) && f.pressureHeld && f.pressureHeldAfter;
  const stays = held ? 'the weight should stay on the control at '+at(pad!) :
    before.pieces.length && !f.swap ? (before.pieces.length===1?'the movable piece':'all '+units(before.pieces.length,'movable piece'))+' should stay in place' : false;
  const expectation = prose('check whether '+cmd+' takes the controlled piece from '+at(a)+' to '+at(b),
    swaps && 'look for the '+other+' from '+at(b)+' on the vacated square at '+at(a),stays,
    ...effects(opening,'opens'),...effects(closing,'closes'));
  const move = cmd+(swaps?' would swap the controlled piece at '+at(a)+' with the '+other+' at ':' would take the controlled piece from '+at(a)+' to ')+at(b);
  const exit='the exit at '+at(f.exit);
  let reason:string|undefined;
  if (pad && (k==='prepare_linked_pressure'||k==='keep_pressure_while_crossing')) {
    const connected=Object.keys(doors).filter(x=>doors[x]?.controls.includes(pad));
    if(connected.length && (connected.length===1 || connected.every(x=>f.openBefore.includes(x)) || connected.every(x=>!f.openBefore.includes(x)))) {
      const gate=connected[0]!, passage=connected.length===1?'the passage at '+at(gate):
        'the '+units(connected.length,'linked passage')+' near '+at(gate), control='the control at '+at(pad);
      if (k==='prepare_linked_pressure' && !f.pressureHeld && !f.openBefore.includes(gate)) {
        reason=prose('the route to '+exit+' needs a weight on '+control+' to open '+passage,
          move+(b===pad?', putting it on the control':', the next step toward that placement'));
      } else if (held && f.openBefore.includes(gate) && !closing.includes(gate)) {
        reason=prose('the weight on '+control+' keeps '+passage+' open',move+' on the way to '+exit+' without disturbing the weight',
          f.movesAfter!=null && !swaps && 'the other pieces should stay in place with '+units(f.movesAfter,'move')+' left to the exit',
          f.clearance>0 && before.threats?.length ? 'an earlier landing beside a hazard ended the run, but this landing would be '+units(f.clearance,'square')+' from the nearest tracked hazard':false);
      }
    }
  } else if (k==='keep_hazard_clearance' && before.threats?.length && f.clearance>0) {
    reason=prose('an earlier landing beside a hazard ended the run',move+' on the way to '+exit,
      'the nearest tracked hazard would be '+units(f.clearance,'square')+' from that landing');
  } else if (k==='exchange_to_clear_landing' && f.swap) {
    reason=prose('the movable piece at '+at(b)+' blocks the next landing on the route to '+exit,
      'use the measured swap with '+cmd+' to take its place and leave it at '+at(a));
  } else if (k==='prepare_support_by_gate' && f.bridgeTarget) {
    reason=prose('earlier contact showed that a closing passage can turn a movable piece into a support',
      move+' to prepare the foothold needed at '+at(f.bridgeTarget)+' on the way to '+exit);
  } else if (k==='exchange_avoiding_threat' && f.threatSwap) {
    reason=prose(move,'the measured swap gives the hazard the vacated square at '+at(a)+' and leaves the route to '+exit+' clear at '+at(b));
  }
  return {reason,expectation};
}

type Position = {actor:string;bodies:string[];closed:boolean[]};
type Circuit = {
  before:Position; step:{action:{action_ref:string};after:Position};
  effect:{bodies:string[];vacatedBodies:string[];pressed:string[];released:string[];opened:{at:string}[];closed:{at:string}[]};
  next?:{action:{action_ref:string};after:Position;gateMotion?:unknown}; nextBefore?:Position;
  goal:string;stance?:string;futurePiece?:string;segmentRemaining:number;grid:{pitch:number;phase:Point};
  marks:string[];routeEvidence?:{commands:number;reachesExit:boolean;retained:boolean};
};
function circuit(f:Circuit,k:string,c:Command):Intent {
  const {step,before,effect:e,grid,routeEvidence:route,stance,next,futurePiece:piece}=f;
  const a=before.actor, b=step.after.actor;
  const [px,py]=point(grid.phase);
  const cell=(s:string)=>{
    const [x,y]=point(s);
    return at([(x-px)/grid.pitch,(y-py)/grid.pitch]);
  };
  ensure(step.action.action_ref===key(c) && natural(grid.pitch)>0 && a!==b);
  const cmd=name(key(c)), exit='the exit at '+cell(f.goal);
  const move=cmd+' would take the controlled piece from '+cell(a)+' to '+cell(b);
  const held=f.marks.filter(x=>before.bodies.includes(x) && step.after.bodies.includes(x));
  const steady=samePlaces(before.bodies,step.after.bodies);
  const changed=e.opened.length+e.closed.length;
  const expectation=steady && !changed && !e.bodies.length && !e.vacatedBodies.length && before.bodies.length
    ? prose('check whether '+cmd+' takes the controlled piece from '+cell(a)+' to '+cell(b),
      (before.bodies.length===1?'the movable piece':'all '+units(before.bodies.length,'movable piece'))+' should stay in place'+(held.length?', keeping '+list(held.map(x=>'the control at '+cell(x)))+' covered':''))
    : undefined;
  const plan=route?.reachesExit && !route.retained && 'before starting this segment, SIC found a route of '+units(route.commands,'command')+' to '+exit;
  let reason:string|undefined;
  if(k==='use_gate_displacement') {
    const gate=(step as typeof step & {gateMotion?:{actor:string;bodies:string[];shifts:{gate:string;delta:Point;actor:boolean;bodies:string[]}[]}}).gateMotion;
    ensure(gate && gate.actor===b && gate.shifts.length>1 && gate.shifts.length===e.closed.length);
    let chain=gate.bodies;
    const changes=gate.shifts.map((shift,i)=>{
      const [dx,dy]=shift.delta;
      ensure(!shift.actor && e.closed.some(x=>x.at===shift.gate) && shift.bodies.length && shift.bodies.every(x=>chain.includes(x)));
      ensure(Math.abs(dx)+Math.abs(dy)===grid.pitch && !(dx && dy));
      const direction=dx ? dx>0?'right':'left':dy>0?'down':'up';
      const shifted=shift.bodies.map(pos=>{const [x,y]=point(pos);return [x+dx,y+dy].join(',');});
      const stayed=chain.filter(x=>!shift.bodies.includes(x));
      const gained=shifted.filter(x=>!chain.includes(x));
      chain=stayed.concat(shifted);
      ensure(new Set(chain).size===chain.length && gained.length===1);
      return (i?'then the':'the')+' closing barrier at '+cell(shift.gate)+' would push '+
        (shifted.length===1?'one piece':'a line of '+units(shifted.length,'piece'))+' '+direction+' into '+cell(gained[0]!);
    });
    ensure(samePlaces(chain,step.after.bodies));
    reason=prose(move,...changes,...e.opened.map(gate=>'this would open the passage at '+cell(gate.at)+' on the way to '+exit));
  } else if(k==='reach_gate_or_pull_stance' && steady && stance && piece && next && f.nextBefore?.actor===stance && !next.gateMotion
    && f.nextBefore.bodies.includes(piece) && !next.after.bodies.includes(piece) && next.after.bodies.includes(stance)) {
    reason=prose(move+(stance===b?', the square needed for the next pull':', on the way to the pulling position at '+cell(stance)),
      'from '+cell(stance)+', '+name(next.action.action_ref)+' would take the controlled piece to '+cell(next.after.actor)+' and pull the piece at '+cell(piece)+' into '+cell(stance),f.segmentRemaining>0 && 'this step leaves '+units(f.segmentRemaining,'move')+' in the current segment',plan);
  } else if(k==='pull_for_later_access' && e.vacatedBodies.length===1 && e.bodies.length===1 && e.bodies[0]===a && !changed) {
    const from=e.vacatedBodies[0]!;
    ensure(before.bodies.includes(from)&& !step.after.bodies.includes(from) && step.after.bodies.includes(a));
    reason=prose(move,'the measured pull would bring the piece at '+cell(from)+' into the vacated square at '+cell(a)+' to prepare the route to '+exit,plan);
  } else if(k==='walk_through_open_gates' && steady && !changed) {
    reason=prose(move+' along the planned route to '+exit,
      f.segmentRemaining ? 'this leaves '+units(f.segmentRemaining,'move')+' in the current segment' : 'this finishes the current segment',plan);
  } else if(k==='release_linked_gate' && e.released.length===1 && e.opened.length===1 && !e.closed.length && a===e.released[0]) {
    reason=prose(move+', releasing the control at '+cell(a),'that should open the passage at '+cell(e.opened[0]!.at)+' on the planned route to '+exit,plan);
  }
  return {reason,expectation};
}
export function pressureIntent(choice:Choice,c:Command) {
  return project(()=>{
    const [family,k]=choice.criterion.split('.');
    if(!k || !choice.evidence.length) return;
    if(family==='exchange' && choice.facts.step) return pressure(choice.facts as Pressure,k,c);
    if(family==='circuit') return circuit(choice.facts as Circuit,k,c);
  });
}
