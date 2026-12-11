import { choiceRationale } from './choice-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';
import type { PushAccessPlan } from './observed-push-access.ts';
import type { BoundExchangePlan, ExchangePlan } from './observed-exchange.ts';
import type { PullCircuitPlan } from './observed-pull-circuits.ts';
import type { CoverageMovementStep } from './observed-coverage.ts';
import type { FieldCarryPlan } from './observed-field-carry.ts';
const cell = (key: string): Term => { const [x,y] = key.split(',').map(Number); return site(x! + 1,y! + 1,'pixel'); };
const required = (subject: Term, object: Term, purpose?: Clause) => action('require', { subject, object, ...(purpose ? { purpose } : {}) });
const placementNeed = (where: Term) => required(noun('passage'), noun('control', { modifier: 'held', location: where }));

export function pushAccessChoice(plan: PushAccessPlan, index: number, details: { newSupport?: string; newMark?: string }, evidence: readonly string[] = plan.evidence) {
  const before = plan.steps[index-1]?.after ?? plan.start, step = plan.steps[index]!;
  const { firstPush, commands, basis } = plan.selection;
  const future = plan.steps[firstPush], goal = noun('destination', { modifier: 'matching', location: cell(plan.goal) });
  const reachesGoal = step.after.actor === plan.goal;
  let criterion: string, cause: Clause;
  if (reachesGoal && step.pushed) {
    criterion='clear_occupied_destination'; cause=relate('so', action('occupy', { subject:noun('piece', {modifier:'movable'}),object:goal }),
      action('open', { subject:noun('displacement', {modifier:'measured'}),object:noun('access'),tense:'can' }));
  } else if (details.newSupport) {
    criterion='create_required_foothold'; cause=sentences(action('form', { subject:noun('contact', {modifier:'earlier'}),object:noun('foothold'),tense:'past', destination:{preposition:'on',term:noun('water')} }),
      required(noun('crossing', {modifier:'projected'}),noun('foothold', {modifier:'new',location:cell(details.newSupport)})));
  } else if (details.newMark) {
    criterion='hold_control_during_departure'; cause=relate('so', placementNeed(cell(details.newMark)),
      action('hold', { subject:noun('piece', {modifier:'movable'}),object:noun('control'),tense:'can',
        destination:{preposition:'after',term:noun('movement', {of:noun('actor')})} }));
  } else if (firstPush>index && future) {
    criterion='reach_opposite_push_stance'; const stance=plan.steps[firstPush-1]?.after.actor??plan.start.actor;
    cause=required(noun('push',{of:noun('piece')}),noun('actor',{location:cell(stance)}),
      action('move',{object:noun('piece'),destination:{preposition:'to',term:noun('position',{modifier:'projected'})}}));
  } else if (step.pushed) {
    criterion='reuse_push_for_feasible_route'; cause=sentences(plan.selection.initialWalkingAccess===false ? action('have',{subject:noun('actor'),object:noun('route'),negative:true,destination:{preposition:'to',term:goal},purpose:action('preserve',{object:noun('position',{of:noun('piece',{plural:true})})})}) : action('support',{subject:noun('measurement',{plural:true}),object:noun('displacement',{of:noun('piece')})}),
      action('find',{subject:noun('search'),object:noun('route',{of:count('command',commands)}),tense:'past',
        destination:{preposition:'with',term:noun('displacement',{modifier:'projected'})}}));
  } else {
    criterion='use_clear_walking_route'; cause=sentences(action('have',{subject:noun('arrangement',{modifier:'current'}),object:noun('route',{modifier:'projected'}),
      destination:{preposition:'to',term:goal}}),action('require',{subject:noun('movement',{modifier:'next'}),object:noun('displacement',{of:noun('piece')}),negative:true}));
  }
  if (index===0 && plan.blocked) cause=sentences(cause,action('find',{subject:noun('search'),object:noun('route'),negative:true,tense:'past',
    destination:{preposition:'after',term:commandTerm(plan.blocked.blockedBy.action_ref)??noun('displacement',{modifier:'other'})}}));
  else if (index===0 && basis==='support_guided') cause=sentences(cause,
    action('find',{subject:noun('search',{modifier:'initial'}),object:noun('route'),negative:true,tense:'past',destination:{preposition:'within',term:noun('budget')}}),
    action('use',{subject:noun('search',{modifier:'next'}),object:noun('piece',{modifier:'remaining',plural:true}),purpose:action('form',{object:noun('foothold',{plural:true})})}));
  else if (index===0 && basis==='retained') cause=sentences(action('match',{subject:noun('return',{modifier:'earlier'}),object:noun('prediction'),tense:'past'}),cause);
  return choiceRationale('push.'+criterion,cause,{index,before,step,goal:plan.goal,...details,selection:plan.selection,blocked:plan.blocked??null},evidence,
    {goal:action('reach',{object:goal})});
}

const controlled = noun('piece', { modifier: 'controlled' });
type Placement = Pick<CoverageMovementStep, 'before' | 'after' | 'reading'>;
function placementCheck({ before, after }: Placement, marks: string[]) {
  const initial = before.arrangement.split(';'), projected = after.arrangement.split(';');
  const covered = marks.filter(mark => projected.includes(mark));
  const landing = projected.find(at => !initial.includes(at));
  const source = initial.find(at => !projected.includes(at));
  const status = action('occupy', {subject: noun('piece',{modifier:'movable',plural:true}),
    object: count('mark', covered.length, marks.length)});
  const movement = landing && source
    ? action('reach', { subject: noun('piece',{location:cell(source)}), object:cell(landing) })
    : initial.length === projected.length && !landing && !source
      ? action('stay',{subject:noun('piece',{modifier:'movable',plural:true}),manner:'in place'}) : undefined;
  return sentences(action('reach',{subject:controlled,object:cell(after.actor),tense:'should'}),
    check(movement && landing ? relate('and',movement,status) : status),
    ...(covered.length && covered.length === marks.length && initial.some(at => !projected.includes(at))
      ? [check(action('open',{subject:noun('passage')}))] : []));
}

export function coverageMovementChoice(steps: readonly CoverageMovementStep[], motion:'push'|'pull',index:number,marks:string[],evidence:readonly string[]) {
  const step=steps[index]!,before=step.before.arrangement.split(';'),after=step.after.arrangement.split(';');
  const gained=marks.filter(at=>after.includes(at)&&!before.includes(at));
  const moved=after.find(at=>!before.includes(at));
  const next=step.nextContact??steps.slice(index+1).find(leg=>leg.before.arrangement!==leg.after.arrangement);
  const nextBody=next?.before.arrangement.split(';').find(at=>!next.after.arrangement.split(';').includes(at));
  const nextLanding=motion==='pull'?next?.after.actor:next?.after.arrangement.split(';').find(at=>!next.before.arrangement.split(';').includes(at));
  const covered=marks.filter(at=>before.includes(at)).length;
  let why=gained.length?relate('so',required(noun('placement',{modifier:'complete'}),count('mark',marks.length)),
      action('hold',{subject:noun('piece',{modifier:'movable'}),object:noun('control',{location:cell(gained[0]!)}),tense:'can',destination:{preposition:'after',term:noun('movement',{of:noun('actor')})}}))
    : moved?sentences(action('have',{subject:noun('arrangement',{modifier:'current'}),object:count('mark',covered,marks.length,'held')}),
      ...(next&&nextBody===moved?[required(noun(motion,{modifier:'later'}),pair(
        noun('piece',{modifier:'adjacent',location:cell(moved)}),noun('actor',{location:cell(next.before.actor)}))),
        action('have',{subject:noun('landing',{modifier:'next',location:cell(nextLanding!)}),object:noun('piece'),negative:true})]:
        [required(noun(motion,{modifier:'measured'}),pair(noun('piece',{modifier:'adjacent'}),noun('landing',{modifier:'free',location:cell(step.landing)}))),
          action('have',{subject:noun('route',{modifier:'selected'}),object:noun('placement',{modifier:'complete'})})]))
    : next?sentences(required(noun(motion,{modifier:'measured'}),pair(
        noun('piece',{modifier:'adjacent',...(nextBody?{location:cell(nextBody)}:{})}),noun('landing',{modifier:'free',...(nextLanding?{location:cell(nextLanding)}:{})}))),
      action('have',{subject:noun('arrangement',{modifier:'current'}),object:count('mark',marks.length-covered,undefined,'unheld')}),
      required(noun('placement',{modifier:'next'}),noun('actor',{location:cell(next.before.actor)})))
    : action('preserve',{subject:noun('movement',{modifier:'projected'}),object:count('mark',covered,marks.length,'held'),purpose:action('reach',{object:noun('exit')})});
  const source = before.find(at=>!after.includes(at));
  if (step.reading && moved && source) {
    const motionPlan = action(motion,{object:noun('piece',{location:cell(source)}),
      destination:gained.length ? {preposition:'onto',term:noun('mark',{location:cell(moved)})} : {preposition:'to',term:cell(moved)}});
    const samePiece = motion==='push' && next && nextBody===moved && nextLanding && nextLanding!==moved;
    why = gained.length
      ? relate('so',motionPlan,relate('while',
          action('hold',{subject:noun('piece',{article:'this'}),object:noun('mark'),tense:'can'}),
          action('move',{subject:controlled,manner:'away'})))
      : samePiece && nextLanding
        ? sentences(motionPlan,action('move',{subject:noun('push',{modifier:'next'}),object:noun('piece',{modifier:'same'}),
            destination:marks.includes(nextLanding)
              ? {preposition:'onto',term:noun('mark',{location:cell(nextLanding)})}
              : {preposition:'to',term:cell(nextLanding)},tense:'would'}),
            ...(step.projectedMark && marks.includes(step.projectedMark) && !marks.includes(nextLanding)
              ? [action('be',{subject:noun('destination',{modifier:'planned',of:noun('piece',{article:'this'})}),
                  object:noun('mark',{location:cell(step.projectedMark)})})] : []))
        : relate('to',motionPlan,action('prepare',{object:noun('placement',{modifier:'next'})}));
  } else if (step.reading && next && nextBody && nextLanding) {
    why=sentences(action('reach',{object:cell(next.before.actor),purpose:action(motion,{object:noun('piece',{location:cell(nextBody)})})}),
      action('remain',{subject:noun('landing',{location:cell(nextLanding)}),state:'empty',tense:'must'}));
  } else if (step.reading?.layout?.exit && !next && !moved && marks.length && covered===marks.length
    && before.length===after.length && before.every(at=>after.includes(at)) && step.before.actor!==step.after.actor) {
    const exit=cell(step.reading.layout.exit);
    why=sentences(relate('while',action('move',{destination:{preposition:'to',term:cell(step.after.actor)}}),
      action('hold',{subject:noun('piece',{modifier:'placed',plural:true}),object:count('mark',covered,marks.length)})),
      step.after.actor===step.reading.layout.exit
        ? check(action('advance',{subject:noun('level'),destination:{preposition:'at',term:noun('exit',{location:exit})}}))
        : check(action('allow',{subject:noun('placement',{article:'this'}),object:noun('level'),
            purpose:action('advance',{destination:{preposition:'at',term:noun('exit',{location:exit})}})})));
  }
  return choiceRationale('coverage.'+(gained.length?'hold_new_mark':moved?'prepare_remaining_placement':next?'reach_interaction_stance':'preserve_coverage'),why,
    {step,motion,gained,moved:moved??null,next:next??null,nextBody:nextBody??null,nextLanding:nextLanding??null,marks,covered},evidence,
    {goal:action('cover',{object:count('mark',marks.length)}), expected:placementCheck(step,marks)});
}

export function coveragePlanChoice(facts:{projection?:Placement;actor:string;bodyCount:number;held:number;marks:string[];motion:'push'|'pull';exit:string;
  verify:boolean;retained:boolean;routeCommands:number;command:string},evidence:readonly string[]) {
  const complete=facts.held===facts.marks.length;
  let why=facts.verify?sentences(action('find',{subject:noun('search'),object:noun('placement',{modifier:'complete'}),negative:true,tense:'past'}),
    action('have',{subject:noun('passage',{modifier:'unverified'}),object:noun('test',{modifier:'remaining'})}))
    :complete?sentences(action('hold',{subject:count('piece',facts.bodyCount),object:count('mark',facts.held,facts.marks.length)}),
      action('have',{subject:noun('arrangement',{modifier:'current'}),object:noun('route',{modifier:'projected'}),destination:{preposition:'to',term:noun('exit',{location:cell(facts.exit)})}}),
      action('require',{subject:noun('completion'),object:noun('confirmation')}))
    :sentences(action('have',{subject:noun('arrangement',{modifier:'current'}),object:count('mark',facts.held,facts.marks.length,'held')}),
      action('change',{subject:noun(facts.motion,{modifier:'measured'}),object:noun('occupancy'),tense:'can',destination:{preposition:'without',term:noun('actor',{modifier:'stationary'})}}),
      action('find',{subject:noun('search'),object:noun('placement',{modifier:'simultaneous',of:count('piece',facts.bodyCount)}),tense:'past',
        destination:{preposition:'within',term:count('command',facts.routeCommands)}}));
  if(!facts.verify && !complete && facts.projection && facts.motion==='push'){
    const {before,after}=facts.projection, start=before.arrangement.split(';'), end=after.arrangement.split(';');
    const removed=start.filter(p=>!end.includes(p)), added=end.filter(p=>!start.includes(p));
    if(removed.length===1 && added.length===1 && removed[0]===after.actor && before.actor===facts.actor
      && start.length===facts.bodyCount && facts.held===facts.marks.filter(m=>start.includes(m)).length){
      const target=added[0]!, held=facts.marks.filter(m=>end.includes(m)).length;
      why=sentences(action('push',{object:noun('piece',{location:cell(removed[0]!)}),
        destination:facts.marks.includes(target) ? {preposition:'onto',term:noun('mark',{location:cell(target)})}
          : {preposition:'to',term:cell(target)}}),
        action('occupy',{subject:noun('piece',{modifier:'movable',plural:true}),object:count('mark',held,facts.marks.length),
          tense:'should',destination:{preposition:'after',term:noun('push',{article:'this'})}}),
        action('use',{subject:noun('plan'),object:count('command',facts.routeCommands),
          purpose:relate('and', action('cover',{object:count('mark',facts.marks.length,facts.marks.length)}),
            action('reach',{object:noun('exit',{location:cell(facts.exit)})}))}));
    }
  }
  return choiceRationale('coverage.'+(facts.verify?'test_barrier_after_route_failure':complete?'test_exit_with_full_coverage':'prepare_simultaneous_coverage'),why,facts,evidence,
    {...(facts.projection ? {expected:placementCheck(facts.projection,facts.marks)} : {}), goal:action(complete?'reach':'cover',{object:complete?noun('exit',{location:cell(facts.exit)}):count('mark',facts.marks.length)})});
}

type CircuitChanges={bodies:string[];vacatedBodies:string[];pressed:string[];released:string[];opened:PullCircuitPlan['field']['gates'];closed:PullCircuitPlan['field']['gates']};
export function pullCircuitChoice(plan:PullCircuitPlan,index:number,effect:CircuitChanges,evidence:readonly string[]) {
  const before=plan.steps[index-1]?.after??plan.start,step=plan.steps[index]!;
  const path=plan.choicePath??plan.steps;
  const nextIndex=path.findIndex((leg,i)=>i>index&&(leg.after.bodies.some(at=>!path[i-1]!.after.bodies.includes(at))
    ||leg.after.closed.some((closed,j)=>closed!==path[i-1]!.after.closed[j])));
  const next=nextIndex<0?undefined:path[nextIndex]!,nextBefore=nextIndex<0?undefined:path[nextIndex-1]!.after;
  const stance=nextBefore?.actor;
  const futurePull=next&&!next.actuated&&nextBefore&&next.after.bodies.some(at=>!nextBefore.bodies.includes(at));
  const futurePiece=futurePull?nextBefore!.bodies.find(at=>!next!.after.bodies.includes(at)):undefined;
  const futureGateCrossing=path.slice(index+1).find(leg=>effect.opened.some(gate=>gate.at===leg.after.actor));
  const gateEffects=[...effect.opened.map(gate=>action('open',{subject:noun('passage',{location:cell(gate.at)}),tense:'can'})),
    ...effect.closed.map(gate=>action('close',{subject:noun('passage',{location:cell(gate.at)}),tense:'can'}))];
  const pullStance=futurePiece&&stance?sentences(
    required(noun('pull',{modifier:'measured'}),pair(noun('piece',{modifier:'adjacent',location:cell(futurePiece)}),noun('landing',{modifier:'free',location:cell(next!.after.actor)}))),
    action('prepare',{subject:noun('approach',{modifier:'current'}),object:noun('position',{location:cell(stance)}),
      purpose:action('pull',{object:noun('piece'),destination:{preposition:'to',term:cell(stance)}})})):undefined;
  let criterion:string,why:Clause;
  if(plan.revelation){criterion='uncover_ambiguous_gate';why=sentences(action('cover',{subject:noun('piece'),object:noun('orientation',{of:noun('passage')})}),
    action('support',{subject:count('orientation',plan.revelation.length,undefined,'compatible'),object:noun('displacement',{modifier:'same'}),purpose:action('reveal',{object:noun('orientation')})}));}
  else if(step.actuated){
    const from=step.gateMotion??before, shiftedBodies=step.after.bodies.filter(at=>!from.bodies.includes(at));
    const subject=noun(shiftedBodies.length?'piece':'actor');
    const gate=step.gateMotion?.shifts[0]?.gate
      ??effect.closed.find(gate=>from.bodies.includes(gate.at)||from.actor===gate.at)?.at;
    criterion='use_gate_displacement';why=sentences(
      action('predict',{subject:noun('model'),object:noun('passage',{modifier:'occupied',...(gate?{location:cell(gate)}:{})})}),
      action('move',{subject:noun('movement',{modifier:'modeled',of:noun('passage')}),object:subject,tense:'can',
        destination:{preposition:'to',term:shiftedBodies.length===1?cell(shiftedBodies[0]!):shiftedBodies.length?count('position',shiftedBodies.length,undefined,'free'):cell(step.after.actor)}}),
      ...(shiftedBodies.some(at=>Object.hasOwn(plan.field.marks,at))?[action('hold',{subject:noun('piece',{modifier:'same'}),object:noun('control'),tense:'can',
        purpose:action('change',{object:noun('passage',{modifier:'other'})})})]:[]));
  }
  else if((effect.pressed.length||effect.released.length)&&(effect.opened.length||effect.closed.length)){
    const pressing=effect.pressed.length>0,mark=(pressing?effect.pressed:effect.released)[0]!;
    criterion=pressing?'press_linked_gate':'release_linked_gate';
    why=sentences(...(pullStance?[pullStance]:[]),
      relate('when',sentences(...gateEffects),action(pressing?'hold':'release',{
        subject:noun((pressing?step.after:before).bodies.includes(mark)?'piece':'actor'),object:noun('control',{location:cell(mark)}),tense:'present'})),
      ...(futureGateCrossing?[required(noun('crossing',{modifier:'later'}),noun('passage',{modifier:'open',location:cell(futureGateCrossing.after.actor)}))]:[]));
  }
  else if(effect.pressed.some(at=>step.after.bodies.includes(at))){criterion='leave_control_held';why=relate('so',required(noun('passage'),noun('control',{modifier:'held'})),action('hold',{subject:noun('piece',{modifier:'movable'}),object:noun('control'),tense:'can',destination:{preposition:'after',term:noun('movement',{of:noun('actor')})}}));}
  else if(effect.bodies.length){criterion='pull_for_later_access';why=sentences(required(noun('pull',{modifier:'measured'}),pair(noun('piece',{modifier:'adjacent'}),noun('landing',{modifier:'free'}))),
    required(noun('route',{modifier:'projected'}),count('piece',effect.bodies.length,undefined,'placed')));}
  else if(next&&stance){criterion='reach_gate_or_pull_stance';why=pullStance??required(noun(next.actuated?'movement':'contact',{modifier:'planned'}),noun('actor',{location:cell(stance)}),
    action('change',{object:next.actuated?noun('position',{of:noun('piece')}):noun('access')}));}
  else {criterion='walk_through_open_gates';why=sentences(action('have',{subject:noun('arrangement',{of:noun('passage',{plural:true})}),object:noun('route',{modifier:'projected'}),destination:{preposition:'to',term:noun('exit',{location:cell(plan.field.goal)})}}),
    action('require',{subject:noun('movement',{modifier:'next'}),object:noun('displacement',{of:noun('piece')}),negative:true}));}
  if(index===0&&plan.routeEvidence)why=sentences(why,plan.routeEvidence.retained?action('match',{subject:noun('return',{modifier:'earlier'}),object:noun('route',{modifier:'projected'}),tense:'past'})
    :action('find',{subject:noun('model'),object:noun(plan.routeEvidence.reachesExit?'route':'placement',{of:count('command',plan.routeEvidence.commands)}),tense:'past'}));
  return choiceRationale('circuit.'+criterion,why,{index,before,step,effect,next:next??null,nextBefore:nextBefore??null,stance:stance??null,
    futurePiece:futurePiece??null,futureGateCrossing:futureGateCrossing??null,
    routeEvidence:plan.routeEvidence??null,revelation:plan.revelation?.map(candidate=>candidate.pose)??null},evidence,
    {goal:action('reach',{object:noun('exit',{location:cell(plan.field.goal)})})});
}

export function boundExchangeChoice(plan:BoundExchangePlan,index:number,details:{swap:boolean;threatSwap:boolean;leavesWeight:boolean;preservedControl:boolean;openFloor:boolean;passageOpen:boolean;clearance:number},evidence:readonly string[]){
  const before=plan.steps[index-1]?.after??plan.pose,step=plan.steps[index]!,{field}=plan;
  let criterion:string,why:Clause;
  if(plan.bridgeTarget&&!before.bridges?.includes(plan.bridgeTarget)){criterion='prepare_support_by_gate';why=sentences(
    action('form',{subject:noun('contact',{modifier:'earlier'}),object:noun('foothold'),tense:'past'}),required(noun('route'),noun('foothold',{location:cell(plan.bridgeTarget)})));}
  else if(details.leavesWeight){criterion='exchange_to_hold_control';why=relate('so',required(noun('passage'),noun('control',{modifier:'held',location:cell(before.actor)})),
    action('preserve',{subject:noun('transfer',{modifier:'measured'}),object:noun('placement'),tense:'can',destination:{preposition:'after',term:noun('movement',{of:noun('actor')})}}));}
  else if(plan.pressureTarget&&!before.pieces.includes(plan.pressureTarget)&&before.actor!==plan.pressureTarget){criterion=field.unresolvedControls?.includes(plan.pressureTarget)?'approach_unmeasured_control':'prepare_linked_pressure';why=criterion==='approach_unmeasured_control'
    ?sentences(action('identify',{subject:noun('observation',{modifier:'earlier',plural:true}),object:noun('passage'),negative:true,
        destination:{preposition:'for',term:noun('control',{location:cell(plan.pressureTarget)})}}),
      relate('so',action('hold',{subject:noun('arrangement',{modifier:'current'}),object:noun('control',{location:cell(plan.pressureTarget)}),negative:true}),
        action('hold',{subject:noun('route',{modifier:'projected',...(plan.pressureProbe?{of:count('command',plan.pressureProbe.pathLength)}:{})}),
          object:noun('control',{location:cell(plan.pressureTarget)}),tense:'can',purpose:action('test',{object:noun('effect',{of:noun('control')})})})))
    :placementNeed(cell(plan.pressureTarget));}
  else if(details.threatSwap){criterion='exchange_avoiding_threat';why=sentences(action('move',{subject:noun('transfer',{modifier:'measured'}),object:noun('obstacle'),destination:{preposition:'to',term:cell(before.actor)}}),
    action('have',{subject:noun('route',{modifier:'projected'}),object:noun('landing',{modifier:'free',plural:true}),destination:{preposition:'for',term:count('piece',2)}}));}
  else if(details.swap){criterion='exchange_to_clear_landing';why=relate('so',action('occupy',{subject:noun('piece'),object:cell(step.after.actor)}),
    action('clear',{subject:noun('transfer',{modifier:'measured'}),object:noun('landing'),tense:'can'}));}
  else if(details.passageOpen){criterion='cross_open_passage';why=relate('so',action('stay',{subject:noun('passage',{location:cell(step.after.actor)}),state:'open'}),
    action('support',{subject:noun('arrangement',{modifier:'current'}),object:noun('crossing')}));}
  else if(details.preservedControl){criterion='keep_pressure_while_crossing';why=action('hold',{subject:noun('piece',{modifier:'placed'}),object:noun('control',{location:cell(plan.pressureTarget!)}),purpose:action('keep',{object:noun('passage'),state:'open'})});}
  else if(field.threat&&details.clearance>=2){criterion='keep_hazard_clearance';why=sentences(action('end',{subject:noun('landing',{modifier:'earlier'}),object:noun('trial'),tense:'past'}),
    action('have',{subject:noun('landing',{modifier:'projected'}),object:noun('distance',{of:count('square',details.clearance)}),destination:{preposition:'from',term:noun('hazard',{modifier:'nearest'})}}));}
  else {criterion='use_unoccupied_route';why=sentences(action('occupy',{subject:noun('piece'),object:noun('landing',{modifier:'next',location:cell(step.after.actor)}),negative:true}),
    action('preserve',{subject:noun('movement',{modifier:'projected'}),object:noun('placement',{of:noun('piece',{plural:true})})}));}
  return choiceRationale('exchange.'+criterion,why,{index,before,step,...details,pressureTarget:plan.pressureTarget??null,bridgeTarget:plan.bridgeTarget??null,
    pressureProbe:plan.pressureProbe??null,unresolvedControls:field.unresolvedControls??[],doors:field.doors,exit:field.exit},evidence,{goal:action('reach',{object:noun('exit',{location:cell(field.exit)})})});
}

export function exchangeTrialChoice(plan:ExchangePlan, evidence:readonly string[], index=0,
  before?:{actor:string;pieces:string[]}, after=plan.route?.[index]?.pose??plan.prediction.pose) {
  const [target,control]=plan.subjects, prior=before??{actor:plan.focus,pieces:plan.partner?[plan.partner]:[]};
  let criterion:string, why:Clause;
  if(plan.goal==='test_transport') {
    criterion='prepare_unmeasured_gate_transport';
    why=sentences(action('border',{subject:noun('passage',{location:cell(target!)}),object:noun('gap')}),
      relate('so',action('change',{subject:noun('control',{modifier:'matching',location:cell(control!)}),object:noun('access'),tense:'may'}),
        required(noun('test',{of:noun('transport')}),pair(noun('piece',{location:cell(target!)}),noun('actor',{location:cell(control!)})))));
  } else if(plan.goal==='hold_control') {
    criterion='leave_pressure_after_departure';
    why=sentences(action('match',{subject:noun('pattern',{of:noun('control',{location:cell(target!)})}),object:noun('pattern',{of:noun('passage')})}),
      action('keep',{subject:noun('piece',{modifier:'placed'}),object:noun('control'),state:'held',tense:'can',destination:{preposition:'after',term:noun('movement',{of:noun('actor')})}}));
  } else if(plan.route?.[index]?.certain===false) {
    criterion='test_uncertain_route_interaction';
    why=sentences(action('find',{subject:noun('search'),object:noun('route',{of:count('command',plan.route.length)}),tense:'past',destination:{preposition:'to',term:noun('exit',{location:cell(target!)})}}),
      required(noun('interaction',{modifier:'next'}),noun('confirmation'),action('use',{object:noun('route',{modifier:'remaining'})})));
  } else if(prior.pieces.includes(after.actor)||index===0&&plan.partner) {
    criterion='reuse_exchange_for_occupied_route';
    why=relate('so',action('occupy',{subject:noun('piece'),object:noun('landing',{location:cell(after.actor)})}),
      action('open',{subject:noun('exchange',{modifier:'measured'}),object:noun('access'),tense:'can',destination:{preposition:'without',term:noun('push')}}));
  } else {
    criterion='preserve_pieces_on_clear_route';
    why=sentences(action('occupy',{subject:noun('piece'),object:noun('landing',{modifier:'next',location:cell(after.actor)}),negative:true}),
      action('require',{subject:noun('movement',{modifier:'next'}),object:noun('exchange'),negative:true}));
  }
  return choiceRationale('exchange.'+criterion,why,{index,before:prior,after,goal:plan.goal,subjects:plan.subjects,
    route:plan.route??null,partner:plan.partner??null},evidence,
    {goal:action(plan.goal==='test_transport'?'test':plan.goal==='hold_control'?'hold':'reach',{
      object:noun(plan.goal==='test_transport'?'transport':plan.goal==='hold_control'?'control':'exit',{location:cell(target!)})})});
}

export function fieldCarryChoice(plan:FieldCarryPlan,index:number,details:{placed:string[];addedSupport:boolean;movedSupport:boolean;onSupport:boolean;supportAt?:string},exit?:string) {
  const before=plan.steps[index-1]?.after??plan.start,step=plan.steps[index]!,after=step.after;
  const paired=plan.reflectionTrial||step.action.action_ref===plan.memory.mirror?.action;
  let criterion:string,why:Clause;
  if(plan.observe) {criterion='measure_direction_with_outline';why=sentences(
    required(noun('direction',{of:commandTerm(step.action.action_ref)??noun('inputValue')}),noun('measurement')),
    action('identify',{subject:noun('outline'),object:noun('piece',{modifier:'tracked'})}));}
  else if(plan.gateProbe) {criterion='replace_unavailable_control_holder';why=relate('so',
    action('have',{subject:noun('control'),object:noun('piece',{modifier:'available'}),negative:true}),
    action('hold',{subject:noun('actor'),object:noun('control'),tense:'may'}));}
  else if(plan.bridge?.probeAt===index||plan.testControl&&index===plan.steps.length-1) {criterion='measure_prepared_control_access';why=sentences(
    action('have',{subject:noun('control'),object:noun('effect',{modifier:'unmeasured'})}),
    action('prepare',{subject:noun('placement',{modifier:'projected'}),object:noun('comparison',{of:pair(noun('foothold',{plural:true}),noun('passage',{plural:true}))})}));}
  else if(paired&&before.actor!==after.actor) {criterion=plan.reflectionTrial?'test_matching_reflection':'reuse_measured_reflection';why=sentences(
    action('match',{subject:noun('mark',{modifier:'visible'}),object:noun('landing',{modifier:'projected',location:cell(after.actor)})}),
    plan.reflectionTrial?action('reach',{subject:commandTerm(step.action.action_ref),object:noun('landing'),tense:'may'})
      :action('support',{subject:noun('reflection',{modifier:'measured'}),object:noun('access')}));}
  else if(details.addedSupport||details.movedSupport) {criterion=details.addedSupport?'create_crossing_support':'place_crossing_support';why=sentences(
    required(noun('crossing',{modifier:'projected'}),noun('foothold',{location:cell(details.supportAt??plan.target)})),
    action(details.addedSupport?'form':'move',{subject:noun('interaction',{modifier:'measured'}),object:noun('support'),tense:'can'}));}
  else if(details.onSupport) {criterion='use_supported_landing';why=action('support',{subject:noun('foothold',{modifier:'measured'}),object:noun('landing',{location:cell(after.actor)})});}
  else if(plan.composition&&plan.composition.target[0]!==plan.composition.target[1]) {
    criterion=plan.composition.at===index?'test_joint_effect':'prepare_joint_contact';
    const held=Object.keys(plan.marks).filter(at=>before.bodies.includes(at)&&after.bodies.includes(at));
    const failed=plan.composition.searches?.filter(search=>!search.found)??[];
    why=sentences(...failed.map(search=>action('find',{subject:noun('search'),object:noun('route'),negative:true,tense:'past',
      destination:{preposition:'to',term:search.kind==='exit'?noun('exit'):noun('control',{modifier:'unheld'})}})),
      action('have',{subject:noun('arrangement',{modifier:'initial'}),object:noun('contact',{of:count('piece',2)}),negative:true}),
      action('form',{subject:noun('route',{modifier:'projected'}),object:noun('contact',{of:count('piece',2)}),tense:'can',
        ...(held.length?{destination:{preposition:'without' as const,term:noun('release',{of:count('control',held.length,undefined,'held')})}}:{})}),
      required(noun('effect',{of:noun('contact')}),noun('measurement')));
  }
  else if(details.placed.some(at=>!!plan.marks[at])||plan.localRoute?.purpose==='hold_control'||plan.bridge?.controls?.length) {
    criterion=plan.bridge&&!plan.bridge.linked?'prepare_unmeasured_crossing_control':'leave_piece_holding_control';
    why=criterion==='prepare_unmeasured_crossing_control'?relate('so',action('form',{subject:noun('control',{modifier:'matching'}),object:noun('crossing'),tense:'may'}),
      required(noun('test'),noun('placement',{of:noun('piece')})))
      :relate('so',required(noun('passage'),noun('control',{modifier:'held'})),action('hold',{subject:noun('piece'),object:noun('control'),tense:'can',destination:{preposition:'after',term:noun('movement',{of:noun('actor')})}}));
  } else if(plan.localRoute?.purpose==='leave_range') {criterion='separate_direction_test_from_weight';why=relate('so',
    action('move',{subject:noun('direction',{modifier:'untested'}),object:noun('piece',{modifier:'nearby'}),tense:'may'}),
    action('keep',{subject:noun('distance'),object:noun('control'),state:'held',tense:'can'}));}
  else if(plan.localRoute?.purpose==='test_control') {criterion='approach_unmeasured_control';why=sentences(
    required(noun('effect',{of:noun('control')}),noun('measurement')),action('have',{subject:noun('layout',{modifier:'current'}),object:noun('route',{modifier:'free'}),destination:{preposition:'to',term:noun('control',{location:cell(plan.target)})}}));}
  else {
    criterion='reuse_feasible_carry_route';
    const held=Object.keys(plan.marks).filter(at=>(before.actor===at||before.bodies.includes(at))&&(after.actor===at||after.bodies.includes(at)));
    why=sentences(action('find',{subject:noun('model',{modifier:'measured'}),object:noun('route',{of:count('command',plan.localRoute?.commands??plan.bridge?.commands??plan.steps.length)}),tense:'past',
      destination:{preposition:'to',term:noun('destination',{location:cell(exit??plan.target)})}}),
      held.length?action('preserve',{subject:noun('movement',{modifier:'projected'}),object:count('control',held.length,undefined,'held')})
        :action('have',{subject:noun('landing',{modifier:'projected'}),object:noun('support',{modifier:'measured'})}));
  }
  return choiceRationale('carry.'+criterion,why,{index,before,step,details,exit:exit??null,target:plan.target,marks:plan.marks,
    observe:plan.observe,gateProbe:plan.gateProbe??false,testControl:plan.testControl??false,localRoute:plan.localRoute??null,
    reflectionTrial:plan.reflectionTrial??false,mirror:plan.memory.mirror??null,bridge:plan.bridge??null,composition:plan.composition??null},plan.evidence,
    {goal:action(plan.observe?'test':'reach',{object:plan.observe?noun('direction'):noun('destination',{location:cell(plan.target)})})});
}

type TravelScore={cell:string;score:number;goal:boolean;cost:number;near:number;switchBonus:number};
export function travelChoice(phase:'unmapped_direction'|'switch_on_changed_surface'|'select_cheaper_actor'|'reach_mark_before_contact'|'rank_contact'|'reuse_switch'
  |'test_switch'|'approach_separation'|'test_separation', facts:{command:string;actor:string;target:string;active?:TravelScore|null;runner?:TravelScore|null;
    grid?:import('./observed-travel-frontier.ts').ObservedTravel['grid'];landing?:string;peer?:TravelScore|null;reuse?:string;patternCount?:number;departure?:string;knownDirections?:number},evidence:readonly string[]) {
  const target=noun('landing',{location:cell(facts.target)}),op=commandTerm(facts.command)??noun('control');
  let why:Clause;
  if(phase==='unmapped_direction')why=sentences(action('have',{subject:noun('comparison'),object:count('direction',facts.knownDirections!,undefined,'measured')}),
    required(noun('effect',{of:op}),noun('measurement'),action('compare',{object:noun('movement',{plural:true})})));
  else if(phase==='switch_on_changed_surface')why=sentences(action('change',{subject:noun('return',{modifier:'earlier'}),object:noun('surface',{location:cell(facts.actor)}),tense:'past'}),
    action('have',{subject:noun('control'),object:noun('test'),negative:true,destination:{preposition:'on',term:noun('surface',{modifier:'changed'})}}));
  else if(phase==='select_cheaper_actor')why=facts.active?sentences(
    compareTerms(count('point',facts.peer!.score+8),'is less than',count('point',facts.active.score)),
    action('include',{subject:noun('comparison'),object:count('point',8),destination:{preposition:'for',term:noun('selection',{of:noun('actor',{modifier:'other'})})}}))
    :relate('so',action('have',{subject:noun('actor',{modifier:'active'}),object:noun('route',{modifier:'eligible'}),negative:true}),
      action('have',{subject:noun('actor',{location:cell(facts.target)}),object:noun('route',{modifier:'eligible'})}));
  else if(phase==='reach_mark_before_contact')why=sentences(action('have',{subject:noun('direction',{modifier:'measured',plural:true}),object:noun('route'),destination:{preposition:'to',term:target}}),
    action('rank',{subject:noun('mark',{modifier:'reachable'}),state:'first',destination:{preposition:'before',term:noun('landing',{modifier:'unconfirmed'})}}));
  else if(phase==='rank_contact') {const a=facts.active!;
    why=sentences(action('have',{subject:noun('route',{modifier:'selected'}),object:noun('cost',{of:count('point',a.cost)})}),
      action('have',{subject:target,object:noun('distance',{of:count('cell',a.near)}),destination:{preposition:'to',term:noun('mark',{modifier:'nearest'})}}),
      action('use',{subject:noun('comparison'),object:count('point',4),destination:{preposition:'for',term:noun('cell',{article:'a'})}}));
    if(a.switchBonus)why=sentences(why,action('reduce',{subject:noun('test',{of:noun('control')}),object:noun('cost',{of:count('point',a.switchBonus)})}));
    if(facts.runner)why=sentences(why,a.score<facts.runner.score?compareTerms(count('point',a.score),'is less than',count('point',facts.runner.score))
      :action('rank',{subject:target,state:'first',instrument:noun('order',{of:noun('search')})}));
  } else if(phase==='reuse_switch')why=sentences(action('move',{subject:op,object:noun('actor'),tense:'past',destination:{preposition:'from',term:cell(facts.actor)}}),
    action('have',{subject:noun('landing',{modifier:'observed',location:cell(facts.reuse!)}),object:noun('route'),destination:{preposition:'to',term:target}}));
  else if(phase==='test_switch')why=relate('so',action('have',{subject:noun('surface',{modifier:'changed'}),object:noun('control',{modifier:'untested'})}),
    action('open',{subject:op,object:noun('access'),tense:'may'}));
  else if (facts.departure && facts.patternCount) {
    const adjacent = noun('object',{location:cell(facts.target)});
    const question = check(action('follow',{subject:adjacent,object:controlled,
      destination:{preposition:'into',term:cell(facts.departure)}}));
    const purpose = check(action('follow',{subject:adjacent,object:controlled}));
    why = sentences(action('have',{subject:noun('board'),object:count('object',facts.patternCount,undefined,'matching')}),
      phase === 'approach_separation'
        ? action('reach',{subject:controlled,tense:'must',object:cell(facts.departure),purpose})
        : action('leave',{subject:controlled,object:cell(facts.departure),tense:'can',purpose:question}));
  }
  else why=sentences(action('have',{subject:noun('board'),object:count('object',facts.patternCount!,undefined,'matching')}),
    required(noun('test',{of:noun('following')}),noun('position',{modifier:'vacated',location:cell(facts.departure!)})),
    phase==='approach_separation'?required(noun('departure'),noun('actor',{location:cell(facts.departure!)}))
      :action('move',{subject:noun('object',{location:cell(facts.target)}),destination:{preposition:'to',term:cell(facts.departure!)},tense:'may'}));
  let expected:Clause|undefined;
  if(facts.landing && facts.grid && facts.landing !== facts.actor) {
    const landing = action('reach',{subject:controlled,object:cell(facts.landing),tense:'should'});
    const pattern = noun('object',{location:cell(facts.target)});
    if (phase==='rank_contact') {
      expected=sentences(landing,check(action('change',{subject:noun('pattern',{location:cell(facts.target)})})));
      const a=facts.active!, b=facts.runner;
      if (b && a.cell===facts.target && a.cell!==b.cell && a.score<b.score && !a.switchBonus && a.cost+4*a.near===a.score) {
        why=sentences(action(facts.landing===a.cell?'test':'approach',{object:noun('contact',{location:cell(a.cell)}),
            destination:{preposition:'before',term:noun('contact',{location:cell(b.cell)})}}),
          action('cost',{subject:noun('route',{modifier:'selected'}),object:count('point',a.cost)}),
          action('be',{subject:noun('mark',{modifier:'nearest'}),object:count('cell',a.near),manner:'away'}),
          action('add',{subject:noun('cell',{article:'each'}),object:count('point',4)}),
          action('be',{subject:noun('score',{modifier:'total'}),object:count('point',a.score),
            destination:{preposition:'against',term:count('point',b.score)}}));
      }
    } else if (phase==='approach_separation') expected=sentences(landing,
      check(action('stay',{subject:pattern,manner:'in place'})));
    else if (phase==='test_separation' && facts.departure===facts.actor) expected=sentences(landing,
      check(action('move',{subject:pattern,destination:{preposition:'into',term:cell(facts.actor)}})));
  }
  return choiceRationale('travel.'+phase,why,facts,evidence,{...(expected?{expected}:{}),goal:action(phase==='select_cheaper_actor'?'select':'test',{object:target})});
}
