import {choiceRationale} from './choice-rationale.ts';
import {action,check,compareTerms,count,input,noun,pair,relate,sentences,site,type Clause,type Term} from './reasoning-english.ts';
type Point=readonly [number,number];type Box=readonly [number,number,number,number];
const at=(p:Point)=>site(p[0]+1,p[1]+1);const px=(p:Point)=>site(p[0],p[1],'pixel');
const command=(ref:string)=>input(Number(ref.replace('ACTION','')));

export interface ChannelChoiceFacts {
  point:Point;sources:readonly {point:Point;color:number}[];outlets:readonly {point:Point;color:number}[];
  remaining:number;total:number;merging:boolean;recipe?:{from:number;other:number;result:number;evidence:string};
  result:number;tested:boolean;otherChannels:number;selection?:{cost:number;support:number;compared:readonly {cost:number;support:number}[];seedLimit:number};
}
export function channelChoiceRationale(f:ChannelChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];const criterion=f.merging?'channels.verify_source_mixture':f.remaining<f.total?'channels.extend_confirmed_openings':'channels.test_separated_connection';
  if(f.merging){
    clauses.push(action('require',{subject:noun('mixture',{of:count('source',f.sources.length)}),object:noun('opening',{location:px(f.point)})}));
    clauses.push(f.recipe?action('produce',{subject:pair(noun('pigment',{ink:f.recipe.from}),noun('pigment',{ink:f.recipe.other})),
      object:noun('color',{ink:f.recipe.result}),tense:'past'})
      :check(action('produce',{subject:noun('mixture'),object:noun('color',{ink:f.result,modifier:'required'})})));
  }else{
    clauses.push(action('require',{subject:noun('connection',{of:count('outlet',f.outlets.length,undefined,'matching')}),object:count('opening',f.remaining)}));
    if(f.remaining<f.total)clauses.push(action('open',{subject:noun('selection',{modifier:'earlier',plural:true}),object:count('cell',f.total-f.remaining),tense:'past'}));
    else clauses.push(f.tested?action('open',{subject:noun('selection',{modifier:'earlier'}),object:noun('cell'),tense:'past'})
      :check(action('open',{subject:noun('click'),object:noun('cell',{location:px(f.point)})})));
  }
  if(f.otherChannels)clauses.push(action('preserve',{subject:noun('route',{modifier:'selected'}),object:noun('separation',{of:count('channel',f.otherChannels,undefined,'other')})}));
  if(f.selection?.compared.length){
    clauses.push(action('minimize',{subject:noun('layout',{modifier:'selected'}),object:noun('count',{of:noun('opening',{plural:true})}),
      destination:{preposition:'among',term:noun('layout',{modifier:'compared',plural:true})}}));
    clauses.push(action('require',{subject:noun('layout',{modifier:'selected'}),object:count('opening',f.selection.cost)}));
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}

export interface SupportChoiceFacts {
  kind:'sequence'|'activation'|'simple';command:string;from:Point|null;target:Point;to:Point|null;stage:string;
  remainingRequests?:number;receipts?:number;distance?:number;activeColor?:number;inactiveColor?:number;activationEvidence?:string;
  outward?:Point;controls?:Readonly<Record<string,Point>>;tried?:readonly string[];nominal?:boolean;previousCommand?:string;
  alternatives?:readonly {command:string;distance?:number}[];routeEnd?:Point;routeLength?:number;knownTarget?:boolean;
  failure?:{evidence?:string;site:unknown;turn:number};
}
export function supportChoiceRationale(f:SupportChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];let criterion:string;const support=noun('support',{location:px(f.target)});
  if(f.failure)clauses.push(action('restore',{subject:noun('crossing',{modifier:'earlier'}),object:noun('arrangement',{modifier:'initial'}),tense:'past'}));
  if(f.kind==='sequence'){
    criterion=f.stage==='hold'?'support.observe_outstanding_request':'support.shortest_unserved_receiver';
    clauses.push(action('lack',{subject:count('request',f.remainingRequests!),object:noun('return',{modifier:'recorded'})}));
    if(f.stage==='hold'){
      clauses.push(action('occupy',{subject:noun('piece',{modifier:'controlled'}),object:support}));
      clauses.push(check(action('change',{subject:noun('request'),destination:{preposition:'during',term:noun('occupancy',{of:support})}})));
    }else{
      clauses.push(action('lack',{subject:support,object:noun('receipt',{modifier:'recorded'})}));
      clauses.push(action('minimize',{subject:noun('route',{of:count('command',f.distance!)}),object:noun('count',{of:noun('command',{plural:true})}),destination:{preposition:'among',term:noun('support',{modifier:'unserved',plural:true})}}));
    }
    if(f.receipts)clauses.push(action('preserve',{subject:noun('route',{modifier:'selected'}),object:count('receipt',f.receipts,undefined,'observed')}));
  }else if(f.kind==='activation'){
    criterion='support.'+f.stage+'_activation';
    if(f.stage==='approach'||f.stage==='contact'){
      clauses.push(action('differ',{subject:noun('color',{ink:f.inactiveColor,of:noun('support',{modifier:'candidate',plural:true})}),
        destination:{preposition:'from',term:noun('color',{ink:f.activeColor,of:noun('support',{modifier:'successful'})})}}));
      clauses.push(check(action('activate',{subject:noun('contact',{of:noun('mark',{modifier:'enclosed'})}),object:support})));
      if(f.stage==='approach')clauses.push(action('require',{subject:noun('test'),object:noun('access',{of:noun('mark',{modifier:'enclosed'})})}));
    }else{
      clauses.push(action('match',{subject:noun('mark',{of:support}),object:noun('mark',{modifier:'earlier',of:noun('support',{modifier:'successful'})}),...(f.activationEvidence?{tense:'past' as const}:{})}));
      if(f.stage==='hold')clauses.push(action('occupy',{subject:noun('piece',{modifier:'controlled'}),object:support}));
      clauses.push(check(action('receive',{subject:support,object:noun('piece',{modifier:'moving'})})));
    }
  }else if(f.stage==='hold'){
    criterion='support.hold_without_leaving_receiver';
    clauses.push(action('occupy',{subject:noun('piece',{modifier:'controlled'}),object:support}));
    clauses.push(action('point',{subject:noun('direction',{modifier:'measured',of:command(f.command)}),destination:{preposition:'outside',term:noun('field')}}));
    clauses.push(check(action('change',{subject:noun('request'),destination:{preposition:'during',term:noun('occupancy',{of:support})}})));
  }else if(f.stage==='recover'){
    criterion='support.locate_after_ambiguous_return';
    clauses.push(action('identify',{subject:noun('return',{modifier:'earlier'}),object:noun('piece',{modifier:'unique'}),negative:true,tense:'past'}));
    if(f.previousCommand)clauses.push(action('reverse',{subject:noun('direction',{modifier:'nominal',of:command(f.command)}),object:noun('direction',{modifier:'nominal',of:command(f.previousCommand)})}));
    clauses.push(check(action('restore',{subject:command(f.command),object:noun('identification')})));
  }else if(f.stage==='route'){
    criterion=f.knownTarget?'support.follow_complete_measured_route':'support.closest_measured_frontier';
    clauses.push(action('support',{subject:noun('displacement',{modifier:'measured',plural:true}),object:noun('route',{of:count('move',f.routeLength!)})}));
    clauses.push(action('require',{subject:noun('reception'),object:noun('occupancy',{of:support})}));
    if(!f.knownTarget)clauses.push(action('minimize',{subject:noun('position',{modifier:'reachable',...(f.routeEnd?{location:px(f.routeEnd)}:{})}),object:noun('distance',{of:support})}));
  }else{
    criterion=f.from?'support.nominal_direction_toward_receiver':'support.first_unmeasured_direction';
    clauses.push(action('lack',{subject:command(f.command),object:noun('displacement',{modifier:'measured'})}));
    if(f.from)clauses.push(action('minimize',{subject:noun('direction',{modifier:'nominal',of:command(f.command)}),object:noun('distance',{of:support})}));
    else clauses.push(action('rank',{subject:command(f.command),state:'first',destination:{preposition:'among',term:noun('direction',{modifier:'untried',plural:true})}}));
    clauses.push(check(action('identify',{subject:noun('return'),object:noun('piece',{modifier:'controlled'})})));
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}

export interface CarryChoiceFacts {
  phase:string;command:string;actor:Box|null;object?:Box;frame?:Box;held:Box|null;movedTogether:boolean;
  beforeDistance?:number;afterDistance?:number;nominalCloser?:boolean;interaction?:string;delivered?:number;nextPickup?:Box;
  pickupOrder?:{basis:'center'|'reachable_row';from:Box;selected:number;distance:number|null;options:readonly {object:Box;distance:number|null}[];evidence:string};
  alternatives?:readonly {command:string;distance?:number;closer?:boolean}[];crossing?:{from:number;to:number;forward:string;back:string};
  remainingPickups?:number;alignment?:{axis:'row'|'column';target:number;returnOverlap?:boolean};
  guarded?:{bank:number;afterBank:number;held:number|null;afterHeld:number|null;banks:readonly number[];afterBanks:readonly number[];
    hazards:readonly (readonly number[])[];protectedPairs:number;separatedPairs:number;radius:number;remaining:number;
    next?:{role:string;after:number;at:Point};revised:boolean;transportEvidence?:string;pickupDistances?:readonly number[];rejected:number};
}
export function carryChoiceRationale(f:CarryChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];let criterion:string;const object=noun('object',{...(f.object?{location:px([f.object[0],f.object[1]])}:{})});
  if(f.guarded){
    const g=f.guarded;criterion='carry.guarded_'+f.phase;
    if(g.revised)clauses.push(action('precede',{subject:noun('pairing',{modifier:'earlier'}),object:noun('reset'),tense:'past'}));
    if(g.protectedPairs)clauses.push(action('preserve',{subject:noun('route',{modifier:'selected'}),object:noun('presence',{of:noun('carrier')}),destination:{preposition:'within',term:count('pixel',g.radius)},
      purpose:action('protect',{object:count('pair',g.protectedPairs,undefined,'retained')})}));
    if(g.separatedPairs)clauses.push(action('preserve',{subject:noun('route',{modifier:'selected'}),object:noun('separation',{of:count('pair',g.separatedPairs,undefined,'retained')})}));
    if(f.phase==='take'){
      if(g.pickupDistances?.length)clauses.push(action('minimize',{subject:object,object:noun('distance',{of:noun('carrier')}),destination:{preposition:'among',term:noun('object',{modifier:'reachable',plural:true})}}));
      clauses.push(action('require',{subject:noun('transport',{modifier:'next'}),object:noun('pickup',{of:object})}));
    }
    else if(f.phase==='release')clauses.push(action('free',{subject:noun('release',{of:object}),object:noun('carrier'),purpose:action('prepare',{object:noun('crossing',{modifier:'next'})})}));
    else if(g.next)clauses.push(action('require',{subject:noun(g.next.role==='take'?'pickup':g.next.role==='release'?'release':'crossing',{modifier:'next'}),
      object:noun('position',{location:px(g.next.at)})}));
    else clauses.push(action('require',{subject:noun('completion'),object:noun('placement',{of:count('object',g.banks.length),modifier:'simultaneous'})}));
    if(g.transportEvidence&&g.held!==null)clauses.push(action('follow',{subject:object,object:noun('carrier'),tense:'past'}));
    clauses.push(action('minimize',{subject:noun('route',{of:count('command',g.remaining)}),object:noun('count',{of:noun('command',{plural:true})}),destination:{preposition:'among',term:noun('route',{modifier:'feasible',plural:true})}}));
  }else if(f.phase==='measure_transport_control'){
    criterion=f.nominalCloser?'carry.measure_promising_direction':'carry.first_unmeasured_direction';
    clauses.push(action('lack',{subject:command(f.command),object:noun('effect',{modifier:'measured'})}));
    clauses.push(f.nominalCloser?action('reduce',{subject:noun('direction',{modifier:'nominal',of:command(f.command)}),object:noun('distance',{of:object})})
      :action('resolve',{subject:noun('order',{of:noun('command',{plural:true})}),object:noun('tie')}));
  }else if(f.phase==='test_transport_interaction'||f.phase==='take'){
    criterion='carry.test_reachable_pickup';
    clauses.push(action('overlap',{subject:noun('piece',{modifier:'controlled'}),object:noun('position',{of:object})}));
    clauses.push(action('fit',{subject:object,object:noun('frame',{modifier:'matching'})}));
    clauses.push(check(action('attach',{subject:command(f.command),object:object})));
  }else if(f.phase==='test_delivery_at_frame'||f.phase==='release'){
    criterion='carry.test_delivery_after_transport';
    clauses.push(action('follow',{subject:object,object:noun('piece',{modifier:'controlled'}),tense:'past'}));
    clauses.push(action('reach',{subject:object,object:noun('frame',{modifier:'matching'}),tense:'past'}));
    clauses.push(check(action('preserve',{subject:noun('release'),object:noun('placement',{of:object})})));
  }else if(f.phase==='align'||f.phase==='cross'||f.phase==='return'){
    criterion='carry.'+(f.phase==='align'&&f.nextPickup?'prepare_following_pickup':f.phase==='cross'?'reuse_observed_crossing':f.phase==='return'?'return_after_deposit':'prepare_crossing_departure');
    if(f.phase==='return'&&f.delivered!==undefined)clauses.push(action('remain',{subject:count('delivery',f.delivered),state:'complete'}));
    if(f.phase==='return'&&f.remainingPickups!==undefined)clauses.push(action('need',{subject:count('object',f.remainingPickups,undefined,'remaining'),object:noun('pickup'),
      destination:{preposition:'from',term:noun('region',{modifier:'initial'})}}));
    if(f.phase==='cross'||f.phase==='return')clauses.push(action('connect',{subject:noun('crossing',{modifier:'observed'}),object:count('region',2)}));
    else clauses.push(action('require',{subject:noun(f.nextPickup?'pickup':'crossing',{modifier:'next'}),object:noun('alignment',{of:noun('carrier')})}));
    if(f.phase==='align'&&f.nextPickup&&f.alignment?.returnOverlap){
      clauses.push(action('overlap',{subject:noun('return',{modifier:'projected',of:noun('carrier')}),object:noun('footprint',{of:noun('object',{modifier:'next'})}),
        destination:{preposition:'at',term:noun('row',{location:site(f.actor?.[0]??0,f.alignment.target,'pixel')})}}));
      clauses.push(action('preserve',{subject:noun('alignment'),object:noun('attachment',{of:object})}));
    }else if(f.phase==='align'&&f.crossing&&f.actor){
      clauses.push(action('begin',{subject:noun('crossing',{modifier:'observed'}),location:px([f.crossing.from,f.actor[1]])}));
      clauses.push(action('differ',{subject:noun('position',{modifier:'current',location:px([f.actor[0],f.actor[1]])}),
        destination:{preposition:'from',term:noun('departure',{location:px([f.crossing.from,f.actor[1]])})}}));
    }else if(f.phase==='cross'&&f.movedTogether){
      clauses.push(action('follow',{subject:object,object:noun('carrier'),tense:'past'}));
      clauses.push(action('require',{subject:noun('frame',{modifier:'matching'}),object:noun('transfer',{of:object}),destination:{preposition:'through',term:noun('gap')}}));
    }
  }else if(f.beforeDistance!==undefined&&f.afterDistance!==undefined){
    criterion=f.held&&!f.movedTogether?'carry.test_attachment_with_minimum_gap':'carry.minimum_measured_gap';
    clauses.push(action('reduce',{subject:noun('displacement',{modifier:'measured',of:command(f.command)}),object:noun('distance'),
      origin:count('pixel',f.beforeDistance),destination:{preposition:'to',term:count('pixel',f.afterDistance)}}));
    clauses.push(action('minimize',{subject:noun('landing',{modifier:'selected'}),object:noun('gap'),destination:{preposition:'among',term:noun('move',{modifier:'measured',plural:true})}}));
    if(f.held&&!f.movedTogether)clauses.push(check(action('follow',{subject:object,object:noun('piece',{modifier:'controlled'})})));
  }else{
    criterion='carry.approach_matching_pickup';
    clauses.push(action('fit',{subject:object,object:noun('frame',{modifier:'matching'})}));
    if(f.pickupOrder){
      clauses.push(action('rank',{subject:object,state:'first',destination:{preposition:'among',term:noun('object',{modifier:'remaining',plural:true})}}));
      clauses.push(action('minimize',{subject:noun('selection',{modifier:'retained'}),object:noun('distance',{of:noun(f.pickupOrder.basis==='reachable_row'?'row':'center',{modifier:'initial'})})}));
      if(f.pickupOrder.distance!==null)clauses.push(action('require',{subject:noun('alignment',{modifier:'initial'}),object:count('pixel',f.pickupOrder.distance)}));
    }
    clauses.push(action('require',{subject:noun('pickup'),object:noun('alignment',{of:noun('carrier')})}));
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}

export interface GridChoiceFacts {
  branch:string;command:string;kind:'pulse'|'wait'|'move';from:Point;target:Point;destination:Point;uncertain:boolean;
  charges:number;unknown:number;blocked:boolean;predictedDanger:boolean;currentSafe:boolean;waits:number;
  path?:readonly {target:Point;cost?:number}[];marker?:Point;knownLanding?:Point;openingEvidence?:string;
  hold?:{period:number;count:number;proof:string};riskCells:number;patrolCells:number;failedEntrances:number;
  avoided?:{target:Point;blocked:boolean;threatened:boolean};
}
export function gridChoiceRationale(f:GridChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];const criterion='grid.'+f.branch;
  if(f.avoided){
    clauses.push(f.avoided.blocked?action('block',{subject:noun('passage',{modifier:'closed',location:at(f.avoided.target)}),object:noun('route',{modifier:'earlier'})})
      :action('threaten',{subject:noun('obstacle',{modifier:'projected'}),object:noun('landing',{modifier:'earlier',location:at(f.avoided.target)})}));
    clauses.push(action('avoid',{subject:noun('move',{modifier:'first'}),object:f.avoided.blocked
      ?noun('passage',{modifier:'closed'}):noun('hazard',{modifier:'projected',plural:true})}));
  }
  if(f.kind==='pulse'){
    if(f.blocked)clauses.push(action('block',{subject:noun('passage',{modifier:'closed'}),object:noun('route',{modifier:'selected'})}));
    else if(f.marker)clauses.push(action('lack',{subject:noun('landing',{of:noun('mark',{modifier:'directional',location:at(f.marker)})}),object:noun('measurement')}));
    else if(f.unknown)clauses.push(action('contain',{subject:noun('route',{modifier:'selected'}),object:count('cell',f.unknown,undefined,'unverified')}));
    else clauses.push(action('lack',{subject:noun('layout',{modifier:'adjacent'}),object:noun('scan',{modifier:'recorded'})}));
    clauses.push(action('have',{subject:noun('reserve'),object:count('pulse',f.charges)}));
    clauses.push(check(action(f.blocked?'open':'reveal',{subject:command(f.command),object:noun(f.blocked?'passage':'layout')})));
  }else if(f.kind==='wait'){
    clauses.push(f.blocked?action('block',{subject:noun('passage',{modifier:'closed'}),object:noun('crossing',{modifier:'next'})})
      :action('threaten',{subject:noun('obstacle',{modifier:f.predictedDanger||f.branch==='wait_predicted_hazard'?'projected':'visible'}),object:noun('crossing',{modifier:'next'})}));
    if(f.command!=='ACTION5')clauses.push(action('preserve',{subject:noun('direction',{of:noun('wall',{modifier:'adjacent'})}),object:pair(noun('position'),noun('reserve',{of:noun('pulse',{plural:true})}))}));
    else clauses.push(check(action('change',{subject:noun('obstacle'),object:noun('position')})));
    if(f.branch==='wait_exhausted_reserve')clauses.push(action('have',{subject:noun('reserve'),object:count('pulse',f.charges)}));
    if(f.branch==='wait_predicted_hazard')clauses.push(action('threaten',{subject:noun('obstacle',{modifier:'projected'}),object:noun('position',{modifier:'current'}),negative:true}));
    if(f.hold){
      clauses.push(action('preserve',{subject:command(f.command),object:noun('position'),tense:'past'}));
      clauses.push(action('predict',{subject:noun('model'),object:noun('motion',{of:noun('obstacle')}),destination:{preposition:'every',term:count('turn',f.hold.period)}}));
    }
  }else if(f.branch==='safe_refuge'){
    clauses.push(action('threaten',{subject:noun('obstacle',{modifier:'projected'}),object:noun('route',{modifier:'earlier'})}));
    clauses.push(action('avoid',{subject:noun('cell',{modifier:'free',location:at(f.target)}),object:noun('hazard',{modifier:'projected',plural:true})}));
    clauses.push(action('minimize',{subject:noun('selection'),object:pair(noun('risk',{modifier:'recorded'}),noun('distance',{of:noun('crossing')}))}));
  }else if(f.marker){
    clauses.push(f.knownLanding?action('deliver',{subject:noun('mark',{modifier:'directional',location:at(f.marker)}),object:noun('piece'),destination:{preposition:'to',term:at(f.knownLanding)},tense:'past'})
      :check(action('redirect',{subject:noun('mark',{modifier:'directional',location:at(f.marker)}),object:noun('piece')})));
    clauses.push(action('require',{subject:noun('route',{modifier:'selected'}),object:noun('landing',{location:at(f.target)})}));
  }else{
    clauses.push(action('minimize',{subject:noun('route',{modifier:'selected'}),object:noun('cost',{of:pair(noun('movement'),pair(noun('knowledge',{modifier:'missing'}),noun('risk',{modifier:'recorded'})))})}));
    if(f.unknown)clauses.push(action('contain',{subject:noun('route',{modifier:'selected'}),object:count('cell',f.unknown,undefined,'unverified')}));
    if(f.branch==='weighted_safe_route')clauses.push(action('threaten',{subject:noun('obstacle',{modifier:'projected'}),object:noun('landing',{modifier:'next'}),negative:true}));
    if(f.uncertain)clauses.push(check(action('enter',{subject:noun('piece'),object:noun('cell',{location:at(f.target)})})));
    else clauses.push(action('allow',{subject:noun('opening',{modifier:'measured',location:at(f.target)}),object:noun('access',{of:noun('destination')})}));
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}
