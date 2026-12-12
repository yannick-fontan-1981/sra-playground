import type { ActorChoiceFacts, ActorCell as Cell } from './choice-actor-rationales.ts';
import type { ActorRouteForecast } from './choice-actor-expectation.ts';
import type { ChoiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

// Read the pre-command contract only. Never substitute a later route step for the action about to run.
type Facts = ActorChoiceFacts & {forecast?: ActorRouteForecast};
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const valid = (cell: Cell) => Array.isArray(cell) && cell.length === 2 && cell.every(v=>Number.isSafeInteger(v) && v>=0);
const at = ([x,y]: Cell) => site(x+1,y+1);
const to = (term: Term) => ({preposition:'to' as const,term});
const piece = (ink: number, cell?: Cell) => noun('piece',{ink,...(cell?{location:at(cell)}:{})});
const move = (subject: Term, from: Cell, end: Cell) => check(same(from,end)
  ? action('stay',{subject,location:at(from)})
  : action('move',{subject,origin:at(from),destination:to(at(end))}));
const distinct = (cells: readonly Cell[]) => new Set(cells.map(p=>p.join(','))).size===cells.length;

/** Only a current pose can refine the initial count of unoccupied destinations.
 * For the starting action, the visible actors are current. For later steps the
 * forecast must name every actor. An absent pose is not an empty destination. */
export function currentUnoccupied(f: Facts): Cell[] | undefined {
  const poses = f.forecast?.kind === 'pose' ? f.forecast.actors.map(a=>({ink:a.ink,cell:a.from}))
    : f.index === 0 ? f.actors : undefined;
  if (!poses?.length || poses.length !== f.actors.length || !f.goals.length || !f.goals.every(valid)
    || !distinct(f.goals) || !poses.every(p=>valid(p.cell)) || !distinct(poses.map(p=>p.cell))
    || new Set(f.actors.map(p=>p.ink)).size!==poses.length
    || !f.actors.every(a=>poses.filter(p=>p.ink===a.ink).length===1)
    || !poses.some(p=>p.ink===f.actor && same(p.cell,f.from))) return;
  return f.goals.filter(goal=>!poses.some(p=>same(p.cell,goal)));
}

export function immediateActorCheck(f: Facts, evidence: readonly string[]): Clause | undefined {
  if (!evidence.length || !Array.isArray(f.actors) || !Array.isArray(f.directions) || !valid(f.from) || f.to && !valid(f.to) || !Number.isSafeInteger(f.actor)
    || f.actor < 0 || !Number.isSafeInteger(f.index) || !Number.isSafeInteger(f.planned)
    || !/^ACTION[1-9]$/.test(f.command) || f.actors.filter(p=>p.ink===f.actor).length!==1
    || (f.index===0 && !f.actors.some(p=>p.ink===f.actor && same(p.cell,f.from))) || f.index < 0 || f.index >= f.planned || f.forecast?.kind === 'pose') return;
  const actor = piece(f.actor);
  // The selection is the entire effect of this click, even when the retained suffix
  // begins with a contact or a release whose own distance is zero.
  if (f.select !== undefined) {
    const source = f.actors.find(p=>p.ink===f.actor), target = f.actors.find(p=>p.ink===f.select);
    if (f.command !== 'ACTION6' || f.index !== 0 || f.to || f.select === f.actor || !Number.isSafeInteger(f.select) || f.select<0 || !source || !target
      || !same(source.cell,f.from) || f.actors.length !== 2 || !f.actors.every(a=>valid(a.cell))
      || same(source.cell,target.cell) || f.forecast && (f.forecast.selection.from !== f.actor || f.forecast.selection.to !== f.select)) return;
    return sentences(check(action('move',{subject:noun('mark',{modifier:'selection'}),
      origin:piece(f.actor,f.from),destination:to(piece(target.ink,target.cell))})),
      check(action('stay',{subject:pair(piece(f.actor),piece(target.ink)),manner:'in place'})));
  }
  if (f.forecast || f.command === 'ACTION6') return;
  const axis = (command:string) => {
    const directions=f.directions.filter(d=>d.action===command);
    return directions.length===1 && evidence.includes(directions[0]!.evidence) ? directions[0]!.axis : undefined;
  };
  const measured = axis(f.command);
  const rightStep = (from:Cell,end:Cell) => measured && same([end[0]-from[0],end[1]-from[1]],measured);
  const question = f.contact;
  if (question && valid(question.at) && same(question.at,f.target) && question.rowLength===1
    && (question.withdrawal || f.kind==='test_unmeasured_command_near_object')) {
    const object = noun('object',{location:at(question.at)});
    if (f.index+1 < f.planned && f.to && f.next && f.next.actor===f.actor
      && same(f.next.from,f.to) && rightStep(f.from,f.to)) {
      const following=axis(f.next.command);
      const testNext = f.index+2===f.planned && same(f.to,question.stance) && same(f.next.contact,question.at)
        && (question.withdrawal ? same(following,[f.to[0]-question.at[0],f.to[1]-question.at[1]])
          : question.unknownCommand && !f.directions.some(d=>d.action===f.next!.command));
      const approachNext = f.index+3===f.planned && same(f.next.to,question.stance)
        && same(following,[question.stance[0]-f.to[0],question.stance[1]-f.to[1]]);
      if (testNext || approachNext) {
        return sentences(move(actor,f.from,f.to),check(action('stay',{subject:object,manner:'in place'})));
      }
    } else if (f.index+1===f.planned && !f.to && same(f.from,question.stance)) {
      if (question.withdrawal && measured && same(measured,[f.from[0]-question.at[0],f.from[1]-question.at[1]]))
        return sentences(check(action('move',{subject:piece(f.actor,f.from),manner:'away',origin:object})),
          check(action('reach',{subject:noun('object'),object:at(f.from)})));
      if (question.unknownCommand && !f.directions.some(d=>d.action===f.command))
        return action('compare',{object:pair(noun('position',{plural:true}),noun('appearance',{plural:true,
          of:pair(piece(f.actor,f.from),object)})),destination:{preposition:'after',term:input(Number(f.command.slice(6)))}});
    }
    return;
  }
  if (!f.to) return;
  const movement=move(actor,f.from,f.to), relay=f.relay, future=relay?.future, control=f.control;
  const passageCheck=(c: NonNullable<Facts['control']>, subject:Term) => relate('when',
    check(action('change',{subject:pair(noun('passage',{plural:true}),noun('support',{modifier:'temporary',plural:true}))})),
    action(c.release?'release':'occupy',{subject,object:noun('control',{location:at(c.at)})}));
  if (control && !f.reflection && !future && f.index+1===f.planned && rightStep(f.from,f.to)
      && same(control.release ? f.from : f.to,control.at) && !same(f.from,f.to)) {
    return sentences(movement,passageCheck(control,actor));
  }
  const loading=loadingStep(f,evidence);
  // On the initial step a passage may also change. A retained prefix only
  // checks the pose, the holder and (at contact) the displaced load.
  if(loading && !f.index && loading.remaining>0 && f.routeLeg?.gates.length===1 && f.routeLeg.gates[0]?.open)
    return sentences(movement,check(action('hold',{subject:loading.holder,object:loading.control})),
      check(action('open',{subject:noun('passage',{location:at(f.routeLeg.gates[0].cell)})})));
  if (loading && f.index>0 && loading.remaining>0)
    return sentences(movement,check(action('hold',{subject:loading.holder,object:loading.control})));
  if (!relay || !future || future.remaining!==0 || future.command!==f.command || !same(f.to,future.target)) return;
  const starts=future.objectFrom, ends=future.objectTo;
  if (future.kind==='support' && relay.held?.before && !relay.held.after && same(f.from,relay.held.control)
    && !same(f.from,f.to) && rightStep(f.from,f.to) && starts?.length && ends?.length===0
    && starts.some(p=>same(p,future.at)) && same(starts,relay.addedSupports) && starts.every(valid) && distinct(starts)) {
    const tiles=termList(...starts.map(at));
    const release=noun('release',{of:noun('control',{location:at(f.from)})});
    return sentences(movement,check(action('become',{subject:noun('load',{location:tiles,plural:starts.length>1?true:undefined}),
      object:noun('foothold',{plural:starts.length>1?true:undefined,article:starts.length>1?undefined:'a'}),
      destination:{preposition:'after',term:release}})),
      check(action('remain',{subject:noun('foothold',{plural:starts.length>1?true:undefined}),state:'active'})));
  }
  if (!same(future.at,f.from) || starts?.length!==1 || ends?.length!==1 || !valid(starts[0]!) || !valid(ends[0]!)
    || same(starts,ends) || !same(ends,relay.movedLoads)) return;
  const object=move(noun(future.kind==='contact'?'load':'object'),starts[0]!,ends[0]!);
  if (future.kind==='contact' && !f.reflection && rightStep(f.from,f.to)
    && rightStep(starts[0]!,ends[0]!) && (same(f.to,starts[0]) || same(f.from,ends[0])))
    return relay.held?.before && relay.held.after && valid(relay.held.control)
      ? sentences(movement,object,loading ? check(action('hold',{subject:loading.holder,object:loading.control})) : check(action('remain',{subject:noun('control',{location:at(relay.held.control)}),state:'held'})))
      : sentences(movement,object);
  if (future.kind!=='transfer' || !f.reflection?.evidence || !evidence.includes(f.reflection.evidence)
    || f.reflection.evidence!==future.evidence || f.reflection.knownCommand!==f.command) return;
  const landings=f.reflection.landings;
  if (relay.swap==='object' && !control && same(f.from,ends[0]) && same(f.to,starts[0])
    && landings.length===2 && distinct(landings) && landings.every(p=>same(p,f.from)||same(p,f.to))) return sentences(movement,object);
  if (same(f.from,f.to) && control && !control.release && same(control.at,ends[0]) && same(landings,ends))
    return sentences(movement,object,passageCheck(control,noun('object')));
}

const command=(name:string)=>input(Number(name.slice(6)));
const marked=(p:Cell)=>noun('destination',{modifier:'marked',location:at(p)});
const atControl=(p:Cell)=>noun('control',{location:at(p)});
const displacement=(f:Facts,evidence:readonly string[],name:string,from:Cell,end:Cell)=>{
  const known=f.directions.filter(d=>d.action===name);
  return /^ACTION[1-5]$/.test(name) && known.length===1 && evidence.includes(known[0]!.evidence)
    && valid(from) && valid(end) && Math.abs(end[0]-from[0])+Math.abs(end[1]-from[1])===1
    && same(known[0]!.axis,[end[0]-from[0],end[1]-from[1]]);
};

// This offer retains one active piece throughout the loading run. The
// stationary partner must be present on the same control at the start,
// through this step and at the endpoint. A future push is not a current one.
function loadingStep(f:Facts,evidence:readonly string[]) {
  const relay=f.relay, held=relay?.held, future=relay?.future;
  if(f.kind!=='load_the_platforms_for_permanent_crossing' || f.select!==undefined || f.reflection || f.forecast
    || !relay || !held?.before || !held.after || !valid(held.control) || !f.to || f.actors.length!==2
    || !displacement(f,evidence,f.command,f.from,f.to) || [f.from,f.to].some(p=>same(p,held.control))
    || !relay.finalActors.some(p=>same(p,held.control)) || relay.remaining!==f.planned-f.index
    || future?.kind!=='contact' || !future.command || !future.target || !Number.isInteger(future.remaining)
    || future.remaining<0 || future.remaining>=relay.remaining || future.objectFrom?.length!==1
    || future.objectTo?.length!==1 || !same(future.target,future.objectFrom[0])
    || !displacement(f,evidence,future.command,future.at,future.target)
    || !displacement(f,evidence,future.command,future.target,future.objectTo[0]!)
    || relay.addedSupports.length) return;
  const partner=f.actors.find(a=>a.ink!==f.actor && same(a.cell,held.control));
  if(!partner || !Number.isInteger(partner.ink) || partner.ink<0) return;
  if(future.remaining===0 ? future.command!==f.command || !same(future.at,f.from)
      || !same(future.target,f.to) || !same(relay.movedLoads,future.objectTo)
    : relay.movedLoads.length || !f.next || f.next.actor!==f.actor || !same(f.next.from,f.to)
      || future.remaining===1 && (!same(f.to,future.at) || f.next.command!==future.command || !same(f.next.to,future.target))) return;
  return {holder:piece(partner.ink),control:atControl(held.control),remaining:future.remaining,
    stance:future.at,load:future.target,arrival:future.objectTo[0]!};
}

function loadingReason(f:Facts,evidence:readonly string[]):Clause|undefined {
  const plan=loadingStep(f,evidence);
  if(!plan)return;
  const hold=action('hold',{subject:plan.holder,object:plan.control,tense:'must',
    purpose:action('keep',{object:noun('crossing',{modifier:'temporary'}),state:'open'})});
  const load=noun('load',{location:at(plan.load)});
  const push=plan.remaining
    ? action('reach',{subject:piece(f.actor),object:at(plan.stance),tense:'must',purpose:action('push',{object:load})})
    : action('push',{subject:piece(f.actor),object:load,tense:'can',destination:to(at(plan.arrival))});
  const prepare=action('move',{object:noun('load',{plural:true}),destination:{preposition:'before',term:noun('release',{of:noun('control')})},
    purpose:action('prepare',{object:noun('crossing',{modifier:'permanent',article:'a'})})});
  return f.index===0 ? sentences(hold,push,prepare) : sentences(hold,push);
}

// ActorRouteForecast and relay.finalActors use the same planner order.
// The screenshot's actor list need not have that order. A command from a
// later handoff is deliberately not bound to this piece.
function destinationReason(f:Facts,evidence:readonly string[]):Clause|undefined {
  const relay=f.relay, pose=f.forecast;
  if(!relay || pose?.kind!=='pose' || pose.guard!=='relay_pose' || pose.selection || f.select!==undefined
    || f.revision || f.reflection || f.control || relay.held || relay.passage || !f.to
    || !displacement(f,evidence,f.command,f.from,f.to) || relay.goals.length!==2 || f.actors.length!==2
    || !same(relay.goals,f.goals) || relay.finalActors.length!==2 || !distinct(relay.finalActors)
    || !relay.goals.every(p=>relay.finalActors.some(q=>same(p,q))) || !currentUnoccupied(f)?.length
    || pose.groups.some(g=>!same(g.before,g.after)) || pose.fields.some(g=>g.before!==g.after)) return;
  const index=pose.actors.findIndex(p=>p.ink===f.actor);
  const other=pose.actors[1-index], goal=relay.finalActors[index], second=relay.finalActors[1-index];
  if(!goal || !second || !other || !same(pose.actors[index]?.to,f.to) || !same(other.from,other.to)
    || same(other.from,goal) || same(other.from,f.to) || same(goal,f.from))return;
  const direct=same(goal,f.to), next=f.next;
  if(!direct && (!next || f.planned-f.index<2 || next.actor!==f.actor || !same(next.from,f.to)
    || !same(next.to,goal) || !displacement(f,evidence,next.command,f.to,goal)))return;
  const move=action('move',{subject:command(f.command),tense:'would',object:piece(f.actor),
    destination:to(direct?marked(goal):at(f.to))});
  const steps:Clause[]=[move];
  if(!direct && next)steps.push(action('reach',{subject:piece(f.actor),object:marked(goal),tense:'can',
    instrument:command(next.command),destination:{preposition:'in',term:count('move',1,undefined,'additional')}}));
  const partner=piece(other.ink);
  const target=marked(second);
  if(same(other.from,second))steps.push(action('stay',{subject:partner,tense:'must',
    destination:{preposition:'on',term:target}}));
  else if(same(f.from,second))steps.splice(1,0,action('free',{subject:noun('move',{article:'this'}),tense:'would',
    object:target,destination:{preposition:'for',term:partner}}));
  else steps.push(action('require',{subject:noun('plan'),object:partner,destination:{preposition:'on',term:target}}));
  return sentences(...steps);
}

function contactReason(f:Facts,evidence:readonly string[]):Clause|undefined {
  const q=f.contact, next=f.next;
  if(!q || !valid(q.stance) || !same(q.at,f.target) || !valid(q.at) || q.rowLength!==1
    || Math.abs(q.at[0]-q.stance[0])+Math.abs(q.at[1]-q.stance[1])!==1)return;
  const actor=piece(f.select??f.actor), object=noun('object',{location:at(q.at)});
  if(q.withdrawal) {
    const test=relate('when',check(action('move',{subject:object,destination:{preposition:'to',term:at(q.stance)}})),action('move',{subject:actor,manner:'away'}));
    const position=action('reach',{subject:actor,object:at(q.stance),tense:'must',purpose:action('test',{object:noun('pull',{article:'a'})})});
    if(f.select!==undefined){
      if(!next || next.actor!==f.select || !same(next.from,q.stance) || !same(next.contact,q.at)
        || !same(f.actors.find(a=>a.ink===f.select)?.cell,q.stance)
        || !displacement(f,evidence,next.command,q.at,q.stance))return;
      return sentences(action('select',{object:actor,purpose:action('move',{manner:'away',origin:object,instrument:command(next.command)})}),test);
    }
    if(f.to)return sentences(position,action('require',{subject:noun('route',{modifier:'remaining'}),
      object:count('command',f.planned-f.index),destination:{preposition:'for',term:pair(noun('approach'),noun('withdrawal'))}}),test);
    const away=action('move',{subject:command(f.command),tense:'would',object:actor,manner:'away',origin:object});
    return f.continuesSelection && f.knownSelection && evidence.includes(f.knownSelection)
      ? sentences(action('select',{subject:noun('click',{modifier:'earlier'}),object:actor,tense:'past'}),away,test)
      : sentences(away,test);
  }
  if(f.kind==='test_unmeasured_command_near_object' && q.unknownCommand && f.select===undefined) {
    const unknown=f.to?next?.command:f.command;
    if(!unknown || !/^ACTION[1-5]$/.test(unknown) || f.directions.some(d=>d.action===unknown))return;
    const test=action('test',{object:noun('effect',{of:command(unknown)}),destination:{preposition:'beside',term:object}});
    return f.to?sentences(action('require',{subject:noun('test'),object:actor,location:at(q.stance)}),
      action('require',{subject:pair(noun('approach'),noun('test')),object:count('command',f.planned-f.index)}),test)
      : sentences(action('be',{subject:noun('effect',{of:command(unknown)}),state:'unknown'}),
        action('be',{subject:piece(f.actor,f.from),destination:{preposition:'beside',term:object}}));
  }
}

function relayReason(f:Facts,evidence:readonly string[]):Clause|undefined {
  const relay=f.relay, future=relay?.future;
  if(!relay || !future || future.remaining!==0 || !future.command || !future.target || !valid(future.target))return;
  const start=future.objectFrom, end=future.objectTo;
  if(!start?.length || !start.every(valid) || !distinct(start) || !end || !end.every(valid))return;
  if(f.select===undefined && future.kind==='transfer' && f.control?.matchingAppearance && f.control.passages.length
    && !f.control.release && same(f.from,f.to) && same([f.control.at],end) && start.length===1) {
    const control=atControl(f.control.at), passages=count('passage',f.control.passages.length);
    return sentences(action('share',{subject:pair(control,passages),object:noun('color',{modifier:'same'})}),
      action('move',{subject:command(f.command),object:noun('load',{location:at(start[0]!)}),tense:'may',
        destination:{preposition:'onto',term:control}}),
      check(action('change',{subject:noun('passage',{plural:true})})));
  }
  const ink=f.select??f.actor, origin=f.actors.find(a=>a.ink===ink)?.cell;
  if(f.index!==0 || !origin || !displacement(f,evidence,future.command,origin,future.target))return;
  if(f.select!==undefined && (!f.next || f.next.actor!==ink || !same(f.next.from,origin)
    || !same(f.next.to,future.target) || f.next.command!==future.command))return;
  const select=action('select',{object:piece(ink,origin)});
  const motion=action('move',{subject:command(future.command),object:piece(ink),tense:'would',
    origin:at(origin),destination:to(at(future.target))});
  if(future.kind==='support' && relay.held?.before && !relay.held.after && same(origin,relay.held.control)
    && !end.length && same(start,relay.addedSupports) && start.some(p=>same(p,future.at)) && start.length>1) {
    const release=action('release',{subject:command(future.command),object:atControl(origin),tense:'would'});
    const trial=check(action('become',{subject:noun('load',{plural:true,location:termList(...start.map(at))}),
      object:noun('foothold',{article:undefined,modifier:'permanent',plural:true})}));
    return f.select!==undefined ? sentences(select,motion,release,trial)
      : sentences(action('hold',{subject:noun('crossing',{modifier:'temporary'}),object:count('load',start.length)}),release,trial);
  }
  if(f.select!==undefined && future.kind==='contact' && same(future.at,origin) && start.length===1 && same(end,[origin])
    && same(end,relay.movedLoads) && displacement(f,evidence,future.command,start[0]!,origin)
    && f.role.pull && evidence.includes(f.role.pull))
    return sentences(select,motion,action('pull',{subject:piece(ink),object:noun('load',{location:at(start[0]!)}),
      tense:'can',destination:{preposition:'into',term:noun('square',{modifier:'vacated',location:at(origin)})}}));
}

// Only use contiguous steps assigned to this mover. A later effect in a
// partner's turn cannot justify an approach or supply its distance.
export function routeLegReason(f:Facts,evidence:readonly string[]):Clause|undefined {
  const leg=f.routeLeg, relay=f.relay, future=relay?.future;
  if(!leg || !relay || !evidence.length || leg.actor!==(f.select??f.actor) || !valid(leg.from)
    || !valid(leg.end) || !Number.isInteger(leg.moves) || leg.moves<1 || leg.moves>relay.remaining
    || f.revision || f.control || f.unsupported || f.contact || relay.held || f.actors.length!==2)return;
  const ink=leg.actor, actor=piece(ink), goal=leg.assigned;
  const assigned=goal && valid(goal) && relay.goals.some(g=>same(g,goal)) && relay.finalActors.some(p=>same(p,goal));
  if(f.select!==undefined){
    const next=f.next, member=f.actors.find(a=>a.ink===ink);
    if(f.index || !member || !same(member.cell,leg.from) || !next?.to || next.actor!==ink || !same(next.from,leg.from)
      || !displacement(f,evidence,next.command,next.from,next.to) || f.command!=='ACTION6' || f.actor===ink)return;
    const select=action('select',{object:piece(ink,leg.from)});
    const move=action('move',{subject:command(next.command),object:actor,tense:'would',destination:to(at(next.to))});
    return assigned && f.goals.some(g=>same(g,f.from)) && !same(f.from,goal)
      ? sentences(action('stay',{subject:piece(f.actor),tense:'must',destination:{preposition:'on',term:marked(f.from)}}),select,move)
      : sentences(select,move);
  }
  if(!f.to || !same(leg.from,f.from))return;
  const mirror=leg.mirror;
  if(f.reflection && leg.event && future?.kind==='transfer' && future.remaining===0 && future.command===f.command
    && same(future.at,f.from) && same(future.target,f.to) && f.reflection.landings.some(p=>same(p,f.to))
    && mirror && valid(mirror) && !same(f.from,f.to)){
    const [x,y]=mirror, dx=Math.abs(f.from[0]-x), dy=Math.abs(f.from[1]-y);
    if((dx===0)===(dy===0) || dx!==Math.abs(f.to[1]-y) || dy!==Math.abs(f.to[0]-x))return;
    const transfer=action('redirect',{subject:noun('reflector',{location:at(mirror)}),object:actor,
      origin:at(f.from),destination:to(at(f.to)),instrument:command(f.command),tense:'would'});
    if(relay.swap==='object' && same(future.objectFrom,[f.to]) && same(future.objectTo,[f.from])
      && future.evidence && evidence.includes(future.evidence))return sentences(transfer,
        action('move',{subject:noun('object',{location:at(f.to)}),tense:'would',destination:to(at(f.from))}));
    if(!future.objectFrom?.length && !future.objectTo?.length && f.reflection.landings.length===1)
      return assigned ? sentences(transfer,action('reach',{subject:actor,object:marked(goal),tense:'must'})) : transfer;
    return;
  }
  const pose=f.forecast;
  if(pose?.kind!=='pose' || pose.guard!=='relay_pose' || pose.selection || !assigned
    || !displacement(f,evidence,f.command,f.from,f.to) || pose.actors.length!==2
    || !pose.actors.some(a=>a.ink===ink && same(a.from,f.from) && same(a.to,f.to))
    || !pose.actors.some(a=>a.ink!==ink && same(a.from,a.to))
    || pose.groups.some(g=>!same(g.before,g.after)) || relay.movedLoads.length || relay.addedSupports.length)return;
  const move=action('move',{subject:command(f.command),object:actor,tense:'would',destination:to(at(f.to))});
  if(leg.event && future && future.remaining>0 && future.remaining<leg.moves && valid(future.at)
    && future.command && /^ACTION[1-5]$/.test(future.command) && future.target && valid(future.target)){
    if(future.remaining===1 && !same(f.to,future.at))return;
    if(future.kind==='transfer' && mirror && valid(mirror) && !same(future.at,future.target)){
      const alignment=action('reach',{subject:actor,object:at(future.at),tense:'must',
        purpose:action('align',{destination:{preposition:'with',term:noun('reflector',{location:at(mirror)})}})});
      return same(f.to,future.at)?sentences(move,action('redirect',{subject:noun('reflector',{location:at(mirror)}),
        object:actor,instrument:command(future.command),destination:to(at(future.target)),tense:'may'})):sentences(alignment,move);
    }
    if(future.kind==='contact' && future.objectFrom?.length===1 && future.objectTo?.length===1 && same(leg.end,goal)){
      const origin=future.objectFrom[0]!, end=future.objectTo[0]!;
      if(!valid(origin)||!valid(end)||!displacement(f,evidence,future.command,origin,end)
        || !displacement(f,evidence,future.command,future.at,future.target))return;
      const contact=action('move',{subject:command(future.command),object:noun('load',{location:at(origin)}),
        tense:'would',destination:to(at(end))});
      if(future.remaining===1)return sentences(move,action('reach',{subject:actor,object:marked(goal),tense:'must',
        destination:{preposition:'in',term:count('move',leg.moves-1,undefined,'additional')}}),contact);
    }
  }
  if(same(leg.end,goal) && leg.moves>2 && !same(goal,f.to)){
    const arrival=action('reach',{subject:actor,object:marked(goal),tense:'can',
      destination:{preposition:'in',term:count('move',leg.moves-1,undefined,'additional')}});
    const next=f.next;
    const nextStep=next?.to && next.actor===ink && same(next.from,f.to) && displacement(f,evidence,next.command,next.from,next.to)
      ? action('move',{subject:command(next.command),tense:'would',object:actor,destination:to(at(next.to))}) : undefined;
    if(future?.kind==='transfer' && leg.event)return;
    const partner=pose.actors.find(a=>a.ink!==ink);
    if(partner && f.goals.some(g=>same(g,partner.from)) && !same(partner.from,goal))
      return sentences(move,arrival,action('stay',{subject:piece(partner.ink),tense:'must',destination:{preposition:'on',term:marked(partner.from)}}));
    return nextStep ? sentences(move,arrival,nextStep) : sentences(move,arrival);
  }
}

function transferCheck(f:Facts):Clause|undefined {
  const leg=f.routeLeg;
  if(!leg || !f.to || !f.reflection || leg.gates.length>1 || f.select!==undefined)return;
  const steps=[move(piece(f.actor),f.from,f.to)];
  if(f.relay?.swap==='object')steps.push(move(noun('object'),f.to,f.from));
  for(const gate of leg.gates)steps.push(check(action(gate.open?'open':'close',{subject:noun('passage',{location:at(gate.cell)})})));
  return sentences(...steps);
}

// Accept a native choice or replay the same operation on a captured choice.
// Preserve the native key order, including for receipts with a continuation.
export function withImmediateActorObligations<T extends ChoiceRationale|undefined>(choice:T):T {
  if(!choice || choice.invalid || !choice.criterion.startsWith('actors.'))return choice;
  const f=choice.facts as unknown as Facts;
  if(!Array.isArray(f.actors) || !Array.isArray(f.directions) || !Array.isArray(f.goals)
    || !choice.evidence.length || !valid(f.from) || !Number.isInteger(f.actor)
    || !Number.isInteger(f.index) || f.index<0 || !Number.isInteger(f.planned) || f.index>=f.planned
    || f.actors.filter(a=>a.ink===f.actor).length!==1 || f.index===0&&!f.actors.some(a=>a.ink===f.actor&&same(a.cell,f.from)))return choice;
  const leg=routeLegReason(f,choice.evidence);
  const expected=(leg && transferCheck(f)) ?? immediateActorCheck(f,choice.evidence);
  const clause=destinationReason(f,choice.evidence) ?? loadingReason(f,choice.evidence)
    ?? (expected && (contactReason(f,choice.evidence) ?? relayReason(f,choice.evidence))) ?? leg;
  if(!expected && !clause)return choice;
  const {capturedAt,continuation,...base}=choice as ChoiceRationale & {capturedAt?:unknown;continuation?:unknown};
  // Grammar nodes have optional properties. The native ledger accepts only explicit JSON.
  return JSON.parse(JSON.stringify({...base,...(clause?{clause}:{}),...(expected?{expected}:{}),
    ...(capturedAt?{capturedAt}:{}),...(continuation?{continuation}:{})})) as T;
}
