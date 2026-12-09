import { choiceRationale } from './choice-rationale.ts';
import type { RetainedRouteDependency } from './retained-route-dependency.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Cell = readonly [number, number];
const at = (cell: Cell) => site(cell[0] + 1, cell[1] + 1);
const cmd = (value: string) => input(Number(value.replace('ACTION','')));
const target = (name: 'piece' | 'receiver' | 'control' | 'contact' | 'landing' | 'support', cell?: Cell): Term =>
  noun(name,{...(cell ? {location:at(cell)} : {})});
function omittedStepReason(command:string,dependency:RetainedRouteDependency,goal:Term):Clause {
  return action('predict',{subject:noun('model',{modifier:'selected'}),
    object:dependency.result==='blocked'?noun('move',{modifier:'blocked'}):noun(dependency.result==='complete'?'match':'mismatch',{of:goal}),
    destination:{preposition:'without',term:cmd(command)},instrument:count('command',dependency.remaining,undefined,'remaining')});
}

export interface DeliveryChoiceFacts {
  command:string; intent:'motion'|'attach'|'release'; index:number; pose:Cell; face:Cell; held:Cell|null;
  targets:readonly Cell[]; pending:readonly Cell[]; goal?:Cell; prediction?:{pose:Cell;face:Cell;cargo:Cell|null};
  measured:boolean; knownInteraction:boolean; invitation:boolean; ownTransport?:string;
  delivery?:{part:Cell;receiver:Cell;approach:Cell|null;actions:number;count:number;
    alternatives:readonly {part:Cell;receiver:Cell;approach:Cell|null;actions:number}[]};
  transfer?:{part:Cell;contact:Cell;landing:Cell;handoff:boolean;moves:number;count:number;
    alternatives:readonly {part:Cell;contact:Cell;landing:Cell;handoff:boolean;moves:number}[]};
  rendezvous?:{carrier:Cell;contact:Cell;part:Cell;turn:number;limit:number};
  intercept?:boolean; interceptApproach?:{stance:Cell;forecastTurns?:number};
  wait?:{moves:boolean;reserved:readonly {box:Cell;sources:readonly string[]}[];source:'parallel'|'relay'|'sector'|'passage'|'reserved';
    room?:{distance:number;alternatives:readonly {command:string;distance:number}[]}; waits:number;stalled:number;
    constraint?:{reason:'reserved_parts'|'no_accessible_parts'|'no_direct_route'|'no_new_approach';remaining:number;peers?:number;limit?:number}};
  route?:{remaining:number;end:Cell;cargo:Cell|null};
  handoff?:{kind:'relay'|'sector'|'passage';pending:number;sites:readonly Cell[]};
  selection?:{kind:'interception';mode:'contact'|'timed'|'approach'|'free_space';forecastTurns?:number;length?:number;rank:number;
    alternatives:readonly {command:string;time?:number;length?:number}[];tried:readonly string[]};
  revision?:{observationRef:string;cause:string;expected?:unknown;actual?:unknown};
}
export function deliveryChoiceRationale(f:DeliveryChoiceFacts,evidence:readonly string[]) {
  const clauses:Clause[]=[]; let criterion:string;
  const chosen=cmd(f.command), held=noun('cargo',{modifier:'held'});
  if(f.rendezvous){
    const peer=f.rendezvous; criterion='delivery.wait_for_front_contact';
    clauses.push(action('occupy',{subject:target('piece',peer.part),object:noun('site',{modifier:'shared'})}));
    clauses.push(action('have',{subject:noun('carrier',{modifier:'other'}),object:count('cell',1),destination:{preposition:'before',term:target('contact',peer.contact)}}));
    clauses.push(check(action('reach',{subject:noun('carrier',{modifier:'other'}),object:target('contact',peer.contact)})));
    clauses.push(compareTerms(count('turn',peer.turn,undefined,'waiting'),'is at most',count('turn',peer.limit,undefined,'allowed')));
  }else if(f.interceptApproach){
    criterion='delivery.prepare_carrier_contact';
    clauses.push(action('require',{subject:noun('contact',{of:noun('carrier',{modifier:'other'})}),object:noun('alignment',{location:at(f.interceptApproach.stance)})}));
    if(f.interceptApproach.forecastTurns!==undefined)clauses.push(action('predict',{subject:noun('return',{modifier:'earlier',plural:true}),
      object:noun('arrival',{of:noun('carrier',{modifier:'other'})}),destination:{preposition:'after',term:count('turn',f.interceptApproach.forecastTurns)}}));
    clauses.push(check(action('clear',{subject:noun('contact'),object:noun('route',{of:noun('delivery')})})));
  }else if(f.intercept){
    criterion='delivery.test_interfering_carrier';
    clauses.push(action('occupy',{subject:noun('carrier',{modifier:'other'}),object:target('contact',f.goal)}));
    clauses.push(check(action('clear',{subject:chosen,object:noun('route',{of:noun('delivery')})})));
  }else if(f.selection?.mode==='free_space'){
    criterion='delivery.reposition_after_contact_trials';
    clauses.push(action('lack',{subject:noun('arrangement',{modifier:'current'}),object:noun('approach',{modifier:'untested',of:noun('contact')})}));
    clauses.push(action('allow',{subject:noun('cell',{modifier:'free',...(f.prediction?{location:at(f.prediction.pose)}:{})}),object:noun('arrangement',{modifier:'new',of:noun('contact')})}));
  }else if(f.delivery){
    const route=f.delivery; criterion=f.intent==='release'?'delivery.verify_resting_receiver':'delivery.fewest_complete_commands';
    if(f.intent==='release'){
      clauses.push(action('occupy',{subject:held,object:target('receiver',route.receiver)}));
      clauses.push(check(action('stay',{subject:held,location:at(route.receiver),destination:{preposition:'after',term:noun('detachment')}})));
    }else{
      clauses.push(action('need',{subject:target('receiver',route.receiver),object:noun('piece',{modifier:'resting'})}));
      clauses.push(action('require',{subject:noun('route',{modifier:'selected'}),object:count('command',route.actions),
        destination:{preposition:'among',term:count('route',route.count,undefined,'complete')}}));
      if(route.count>1)clauses.push(action('minimize',{subject:noun('selection'),object:noun('count',{of:noun('command',{plural:true})})}));
      const tied=route.alternatives.find(other=>other.actions===route.actions);
      if(tied)clauses.push(action('resolve',{subject:tied.part.some((v,i)=>v!==route.part[i])||tied.receiver.some((v,i)=>v!==route.receiver[i])
        ?noun('boardOrder'):noun('order',{of:noun('orientation',{plural:true})}),object:noun('tie')}));
      if(!f.held&&route.approach)clauses.push(action('require',{subject:noun('attachment'),object:noun('alignment',{of:target('piece',route.part),location:at(route.approach)})}));
      else clauses.push(action('have',{subject:noun('route',{modifier:'selected'}),object:noun('clearance',{of:pair(noun('carrier'),held)})}));
    }
  }else if(f.transfer){
    const route=f.transfer; criterion=route.handoff?'delivery.prepare_shared_handoff':'delivery.transfer_to_receiver';
    clauses.push(action('require',{subject:route.handoff?noun('delivery',{of:noun('carrier',{modifier:'other'})}):target('receiver',route.landing),
      object:noun('placement',{of:target('piece',route.part),location:at(route.landing)})}));
    if(!f.held)clauses.push(action('require',{subject:noun('attachment'),object:noun('alignment',{location:at(route.contact)})}));
    if(route.count>1)clauses.push(action('minimize',{subject:noun('route',{modifier:'selected'}),object:noun('count',{of:noun('movement',{plural:true})}),
      destination:{preposition:'among',term:count('route',route.count,undefined,'compared')}}));
    if(f.intent==='release')clauses.push(check(action('stay',{subject:held,location:at(route.landing),destination:{preposition:'after',term:noun('detachment')}})));
  }else if(f.wait){
    const wait=f.wait;criterion=wait.moves?'delivery.clear_receiver_access':'delivery.observe_other_transport';
    if(wait.constraint){
      const condition=wait.constraint;
      if(condition.reason==='no_accessible_parts'){
        clauses.push(action('remain',{subject:count('piece',condition.remaining,undefined,'remaining'),destination:{preposition:'outside',term:noun('region',{modifier:'reachable'})}}));
        clauses.push(action('require',{subject:noun('delivery',{modifier:'remaining'}),object:noun('transport',{of:noun('carrier',{modifier:'other'})})}));
      }else if(condition.reason==='no_direct_route'){
        clauses.push(action('find',{subject:noun('search'),object:noun('route',{modifier:'complete',of:noun('delivery')}),negative:true,tense:'past'}));
        if(condition.peers!==undefined)clauses.push(action('occupy',{subject:count('carrier',condition.peers,undefined,'other'),object:noun('field')}));
      }else if(condition.reason==='no_new_approach')clauses.push(action('lack',{subject:noun('arrangement',{modifier:'current'}),object:noun('approach',{modifier:'untested',of:noun('carrier',{modifier:'other'})})}));
      else clauses.push(action('move',{subject:noun('carrier',{modifier:'other',plural:true}),object:count('piece',condition.remaining,undefined,'remaining'),tense:'past'}));
      if(condition.limit!==undefined)clauses.push(compareTerms(count('turn',wait.stalled,undefined,'unchanged'),'is less than',count('turn',condition.limit,undefined,'allowed')));
    }
    if(wait.reserved.length)clauses.push(action('move',{subject:noun('carrier',{modifier:'other',plural:wait.reserved.length>1?true:undefined}),object:count('piece',wait.reserved.length),tense:'past'}));
    else clauses.push(action('stay',{subject:count('receiver',f.pending.length,undefined,'unfilled'),state:'empty'}));
    if(wait.room){
      clauses.push(action('maximize',{subject:noun('landing',{modifier:'selected'}),object:noun('distance',{of:noun('receiver',{plural:true})}),
        destination:{preposition:'among',term:count('option',wait.room.alternatives.length+1,undefined,'eligible')}}));
      clauses.push(action('leave',{subject:noun('landing',{modifier:'selected'}),object:count('cell',wait.room.distance),destination:{preposition:'before',term:noun('receiver',{modifier:'nearest'})}}));
    }else if(wait.moves)clauses.push(action('allow',{subject:noun('square',{modifier:'free'}),object:noun('clearance',{of:noun('delivery')})}));
    clauses.push(check(action('advance',{subject:noun('carrier',{modifier:'other'}),object:noun('delivery')})));
  }else if(f.intent==='attach'){
    criterion='delivery.measure_attachment';
    clauses.push(action('occupy',{subject:target('piece',f.goal),object:noun('contact',{modifier:'facing'})}));
    if(f.invitation)clauses.push(action('change',{subject:noun('border',{of:target('piece',f.goal)}),tense:'past'}));
    clauses.push(check(action('attach',{subject:chosen,object:target('piece',f.goal)})));
    clauses.push(action('require',{subject:noun('transport'),object:noun('attachment')}));
  }else if(f.intent==='release'){
    criterion='delivery.change_approach_side';
    clauses.push(action('need',{subject:noun('delivery',{modifier:'remaining'}),object:noun('direction',{modifier:'different',of:noun('approach')})}));
    clauses.push(action('enable',{subject:noun('detachment'),object:noun('approach',{modifier:'different',of:held})}));
  }else if(f.route){
    criterion='delivery.prepare_facing_contact';
    clauses.push(action('require',{subject:noun('contact',{of:target('piece',f.goal)}),object:noun('position',{location:at(f.route.end)})}));
    clauses.push(action('preserve',{subject:noun('route',{modifier:'selected'}),object:noun('position',{of:noun('piece',{modifier:'other',plural:true})})}));
  }else{
    criterion=f.held?'delivery.measure_loaded_movement':'delivery.measure_free_movement';
    clauses.push(f.held?action('have',{subject:noun('carrier'),object:held}):action('need',{subject:noun('contact',{modifier:'next'}),object:noun('orientation',{of:noun('carrier')})}));
    clauses.push(check(action(f.held?'preserve':'change',{subject:chosen,object:f.held?noun('offset',{of:held}):noun('orientation',{of:noun('carrier')})})));
    if(f.measured)clauses.push(action('move',{subject:chosen,object:noun('carrier'),tense:'past'}));
  }
  if(f.ownTransport&&f.held)clauses.unshift(action('follow',{subject:held,object:noun('carrier'),tense:'past'}));
  if(f.revision)clauses.unshift(action('contradict',{subject:noun('return',{modifier:'earlier'}),object:noun(
    f.revision.cause==='facing'?'orientation':f.revision.cause==='cargo'?'attachment':f.revision.cause==='parts'?'placement':'landing',
    {modifier:'projected'}),tense:'past'}));
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}

export interface ContactChoiceFacts {
  phase:string;command:string;index:number;remaining:number|null;order:readonly string[];measured:readonly string[];
  prefixBefore:number;prefixAfter:number;predicted:boolean; moved:number; rootBefore:readonly number[];rootAfter?:readonly number[];
  reachBefore:number;reachAfter?:number;guides:number;receivers:boolean;counterexample:readonly string[];transferred:readonly string[];
  probeOrder:readonly string[];rejectedPhases:readonly string[];
  omission?:RetainedRouteDependency;
  nextContact?:{after:number;moved:number;root:readonly number[];reach:number};
  crossed?:{axis:0|1;select:boolean;knownSelection:boolean;active:number|null;possible:number;progressBefore:readonly {matched:number;total:number}[];
    progressAfter:readonly {matched:number;total:number}[];nextContact?:{after:number;moved:number;axis:0|1}};
}
export function contactChoiceRationale(f:ContactChoiceFacts,evidence:readonly string[]) {
  const clauses:Clause[]=[];let criterion:string;
  const crossing=f.crossed, support=noun('support',{...(crossing?{modifier:crossing.axis===0?'horizontal' as const:'vertical' as const}:{})});
  if(crossing?.active===null){
    criterion='contact.identify_active_support';
    clauses.push(action('have',{subject:cmd(f.command),object:count('landing',crossing.possible,undefined,'feasible')}));
    clauses.push(check(action('identify',{subject:noun('movement'),object:noun('support',{modifier:'active'})})));
  }else if(crossing?.select){
    criterion='contact.select_required_support';
    clauses.push(action('require',{subject:noun('contact',{modifier:'next'}),object:noun('control',{of:support})}));
    clauses.push(crossing.knownSelection?action('change',{subject:noun('selection',{modifier:'same'}),object:noun('highlight',{plural:true}),tense:'past'})
      :check(action('select',{subject:cmd(f.command),object:support})));
  }else if(!f.predicted){
    criterion='contact.measure_support_displacement';
    clauses.push(action('lack',{subject:cmd(f.command),object:noun('effect',{modifier:'measured',of:support})}));
    clauses.push(check(action('change',{subject:cmd(f.command),object:pair(noun('position',{of:support}),noun('length',{of:support}))})));
  }else{
    const before=crossing?crossing.progressBefore.reduce((n,p)=>n+p.matched,0):f.prefixBefore;
    const after=crossing?crossing.progressAfter.reduce((n,p)=>n+p.matched,0):f.prefixAfter;
    criterion=after>before?'contact.extend_reference_prefix':after<before?'contact.release_prefix_for_reconstruction':'contact.prepare_next_piece_contact';
    if(f.phase==='revise_contact_chain'&&f.counterexample.length)clauses.push(action('contradict',{subject:noun('contact',{modifier:'observed'}),object:noun('displacement',{modifier:'earlier'}),tense:'past'}));
    if(after>before)clauses.push(action('extend',{subject:noun('contact',{modifier:'projected'}),object:noun('prefix',{modifier:'matching'}),origin:count('piece',before),destination:{preposition:'to',term:count('piece',after)}}));
    else if(after<before){
      clauses.push(action('remove',{subject:noun('contact',{modifier:'projected'}),object:count('match',before-after,undefined,'current')}));
      clauses.push(action('restore',{subject:noun('route',{modifier:'retained'}),object:noun('order',{modifier:'reference'}),tense:'can'}));
    }else if(crossing?.nextContact||f.nextContact){
      const next=crossing?.nextContact??f.nextContact!;
      clauses.push(action('require',{subject:noun('contact',{modifier:'later',of:count('piece',next.moved)}),object:noun('position',{of:support})}));
      clauses.push(action('have',{subject:noun('route',{modifier:'retained'}),object:count('command',next.after),destination:{preposition:'before',term:noun('contact',{modifier:'next'})}}));
    }else{
      clauses.push(action('require',{subject:noun('order',{modifier:'reference'}),object:noun('alignment',{of:count('piece',f.order.length)})}));
      clauses.push(action('allow',{subject:noun('support',{modifier:'projected'}),object:noun('alignment',{modifier:'required'})}));
    }
    if(f.guides)clauses.push(action('allow',{subject:count('guide',f.guides,undefined,'fixed'),object:noun('release',{of:noun('piece',{plural:true})})}));
    if(f.omission)clauses.push(omittedStepReason(f.command,f.omission,noun('order',{modifier:'reference'})));
    if(f.transferred.length&&f.phase==='revalidate_contact_composition')clauses.push(check(action('preserve',{subject:noun('arrangement',{modifier:'new'}),object:noun('contact',{modifier:'measured'})})));
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}

export interface CrossingChoiceFacts {
  command:string;axis:0|1;lane:number;cell:Cell;color:number;desired:number;selecting:boolean;measured:boolean;progress:number;length:number;
  experiment?:{cell:Cell;peerReady:boolean;peerColor:number;other?:Cell};
  swatch?:{supplied:readonly Cell[];original:number;selected:number;changes:number};
  interaction?:{peerColor:number;command:string;expected:number;known:boolean;owner?:0|1};
  order:readonly string[];tried:readonly string[];preferred:readonly string[];contrary:readonly string[];
  pair?:{commands:readonly string[];owner:0|1;proof:string};
}
export function crossingChoiceRationale(f:CrossingChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];let criterion:string;const line=noun(f.axis===0?'row':'column',{location:at(f.cell)});
  if(f.selecting&&f.experiment){
    criterion='crossings.prepare_distinguishing_colors';
    clauses.push(action('supply',{subject:pair(noun('row'),noun('column')),object:noun('color',{modifier:'different',plural:true}),destination:{preposition:'at',term:at(f.experiment.cell)}}));
    clauses.push(f.experiment.peerReady?action('occupy',{subject:noun('color',{ink:f.experiment.peerColor}),object:at(f.experiment.cell)})
      :action('require',{subject:noun('comparison'),object:noun('contribution',{modifier:'first',of:line})}));
    clauses.push(check(action('preserve',{subject:noun('crossing'),object:noun('color',{modifier:'reference'})})));
    if(f.experiment.other)clauses.push(action('minimize',{subject:noun('crossing',{modifier:'selected'}),object:noun('distance',{of:noun('origin')})}));
  }else if(f.selecting&&f.swatch){
    criterion='crossings.select_compatible_swatch';
    clauses.push(action('supply',{subject:f.swatch.supplied.length?line:noun('line',{modifier:'other',plural:true}),
      object:f.swatch.supplied.length?count('cell',f.swatch.supplied.length,undefined,'matching'):noun('color',{modifier:'reference',plural:true}),
      instrument:noun('pair',{modifier:'measured',of:noun('command',{plural:true})})}));
    clauses.push(action('minimize',{subject:noun('assignment',{modifier:'selected'}),object:noun('count',{of:noun('change',{modifier:'swatch',plural:true})})}));
  }else if(f.selecting){
    criterion='crossings.select_unfinished_contributor';
    clauses.push(compareTerms(count('cell',f.progress,undefined,'filled'),'is less than',count('cell',f.length,undefined,'required')));
    clauses.push(action('require',{subject:noun('cell',{modifier:'next',location:at(f.cell)}),object:noun('contribution',{of:line})}));
  }else if(f.interaction&&f.interaction.peerColor!==f.color){
    criterion=f.interaction.known?'crossings.reuse_measured_color_owner':'crossings.measure_color_owner';
    clauses.push(action('supply',{subject:pair(line,noun('line',{modifier:'other'})),object:noun('color',{modifier:'different',plural:true})}));
    clauses.push(f.interaction.known?action('preserve',{subject:noun('pair',{modifier:'measured',of:pair(cmd(f.command),cmd(f.interaction.command))}),
      object:noun('color',{ink:f.desired,modifier:'reference'}),tense:'past'})
      :check(action('preserve',{subject:cmd(f.command),object:noun('color',{ink:f.desired,modifier:'reference'})})));
  }else{
    criterion=f.measured?'crossings.reuse_line_advance':'crossings.measure_line_advance';
    clauses.push(f.measured?action('advance',{subject:cmd(f.command),object:line,tense:'past'})
      :action('lack',{subject:cmd(f.command),object:noun('effect',{modifier:'measured',of:line})}));
    clauses.push(action('allow',{subject:noun('cell',{modifier:'next',location:at(f.cell)}),object:noun('comparison',{of:noun('advance')})}));
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}

export interface ReceptionChoiceFacts {
  command:string;actor:Cell;target?:{pos:Cell;color:number};receiver?:{pos:Cell;color:number};
  kind:'follow'|'orient'|'continue'|'dial'|'route'|'trial'|'exposure';direction?:Cell;distance?:number;measured:boolean;
  bearing?:Cell;dial?:{point:Cell;vector:Cell};alternatives?:readonly {vector:Cell;score:number}[];score?:number;beamEvidence?:string;
  exposure?:{filledBefore:number;filledAfter:number;total:number;newMatches:readonly Cell[];lostMatches:readonly Cell[];
    moved:readonly Cell[];recolored:readonly Cell[];next?:{after:number;matches:readonly Cell[]};restoresAll:boolean;continuedFrom?:string;
    beforeFacing:number;afterFacing:number;beforeActor:Cell;afterActor:Cell;omission?:RetainedRouteDependency};
}
export function receptionChoiceRationale(f:ReceptionChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];let criterion:string;
  if(f.exposure){
    const e=f.exposure;criterion=e.lostMatches.length?'reception.release_match_for_completion':e.newMatches.length?'reception.match_position_and_color':'reception.prepare_next_match';
    if(e.continuedFrom)clauses.push(action('confirm',{subject:noun('return',{modifier:'earlier'}),object:noun('arrangement',{modifier:'projected'}),tense:'past'}));
    if(e.lostMatches.length){
      clauses.push(action('remove',{subject:noun('movement',{modifier:'projected'}),object:count('match',e.lostMatches.length,undefined,'current')}));
      if(e.restoresAll)clauses.push(action('restore',{subject:noun('route',{modifier:'retained'}),object:count('match',e.total,undefined,'required'),tense:'can'}));
    }else if(e.newMatches.length)clauses.push(action('match',{subject:noun('placement',{modifier:'projected'}),object:pair(noun('position'),noun('color')),
      destination:{preposition:'for',term:count('receiver',e.newMatches.length)}}));
    else if(e.next){
      clauses.push(action('require',{subject:count('match',e.next.matches.length,undefined,'later'),object:noun(e.recolored.length?'color':'position',{modifier:'projected',of:noun('piece',{plural:true})})}));
      clauses.push(action('have',{subject:noun('route',{modifier:'retained'}),object:count('command',e.next.after),destination:{preposition:'before',term:noun('match',{modifier:'next'})}}));
    }else{
      clauses.push(action('require',{subject:count('receiver',e.total-e.filledBefore,undefined,'unmatched'),object:noun('alignment',{of:pair(noun('piece',{plural:true}),noun('beam'))})}));
      clauses.push(action('preserve',{subject:noun('move',{modifier:'projected'}),object:count('match',e.filledAfter,undefined,'current')}));
    }
    if(e.omission)clauses.push(omittedStepReason(f.command,e.omission,count('receiver',e.total,undefined,'required')));
  }else if(f.kind==='follow'){
    criterion='reception.test_adjacent_following';
    clauses.push(action('stay',{subject:target('piece',f.target?.pos),destination:{preposition:'beside',term:noun('actor')}}));
    clauses.push(action('occupy',{subject:target('piece',f.target?.pos),object:noun('beam'),negative:true}));
    clauses.push(check(action('follow',{subject:target('piece',f.target?.pos),object:noun('actor'),destination:{preposition:'toward',term:target('receiver',f.receiver?.pos)}})));
  }else if(f.kind==='continue'){
    criterion='reception.continue_observed_beam';
    clauses.push(action('move',{subject:noun('beam'),object:target('piece',f.target?.pos),tense:'past'}));
    clauses.push(action('have',{subject:target('piece',f.target?.pos),object:count('cell',f.distance!),destination:{preposition:'before',term:target('receiver',f.receiver?.pos)}}));
    clauses.push(check(action('repeat',{subject:noun('beam'),object:noun('displacement',{modifier:'observed'})})));
  }else if(f.kind==='orient'||f.kind==='dial'){
    criterion=f.kind==='dial'?'reception.closest_untried_orientation':'reception.align_beam_with_receiver';
    if(f.kind==='dial')clauses.push(action('differ',{subject:noun('color',{of:target('piece',f.target?.pos)}),destination:{preposition:'from',term:noun('color',{of:target('receiver',f.receiver?.pos)})}}));
    else clauses.push(action('require',{subject:target('receiver',f.receiver?.pos),object:noun('displacement',{of:count('cell',f.distance!)})}));
    if(f.score!==undefined){
      clauses.push(action('rank',{subject:noun('orientation',{modifier:'selected'}),state:'first',destination:{preposition:'by',term:noun('alignment',{of:target('piece',f.target?.pos)})}}));
      if(f.alternatives?.some(option=>Math.abs(option.score-f.score!)<1e-9))clauses.push(action('resolve',{subject:noun('order',{modifier:'retained'}),object:noun('tie')}));
    }
    clauses.push(check(action('change',{subject:noun('beam'),object:noun(f.kind==='dial'?'color':'position',{of:target('piece',f.target?.pos)})})));
  }else{
    criterion=f.measured?'reception.use_measured_route_direction':'reception.measure_required_route_direction';
    clauses.push(action('require',{subject:noun('route',{of:noun('receiver',{plural:true})}),object:noun('direction',{modifier:'next'})}));
    clauses.push(f.measured?action('produce',{subject:cmd(f.command),object:noun('displacement',{modifier:'required'}),tense:'past'})
      :check(action('produce',{subject:cmd(f.command),object:noun('displacement',{modifier:'required'})})));
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}
