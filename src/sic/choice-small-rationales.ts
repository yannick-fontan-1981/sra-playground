import type { NativeBox, NativeCommand, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, compareTerms, count, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';
import type { RouteRefusals } from './route-refusals.ts';
const at=([x,y]:NativePoint)=>site(x+1,y+1,'pixel');
type PointFacts={actor:NativePoint;to:NativePoint;reserve:number;radius:number;cost:number|null;blocked:RouteRefusals;
  layout:{goal:NativeBox;field:NativeBox;side:number;[key:string]:unknown}};
export function pointReachChoice(facts:PointFacts,evidence:readonly string[]) {
  const {actor,to,layout,radius,cost,reserve}=facts;
  const contact=to[0]>=layout.goal[0]&&to[0]<=layout.goal[2]&&to[1]>=layout.goal[1]&&to[1]<=layout.goal[3];
  const why=!radius?sentences(action('match',{subject:pair(noun('shape',{of:noun('mark')}),noun('color',{of:noun('mark')})),
    object:pair(noun('shape',{of:noun('piece')}),noun('color',{of:noun('piece')}))}),
    action('require',{subject:pair(noun('range'),noun('cost')),object:noun('measurement',{article:'a'})}),
    action('move',{subject:noun('click',{location:at(to)}),object:noun('piece'),tense:'may'}))
    :sentences(action('limit',{subject:noun('range',{modifier:'measured'}),object:noun('approach',{modifier:'direct'})}),
      contact?action('have',{subject:noun('receiver'),object:noun('landing',{modifier:'reachable',location:at(to)}),purpose:action('test',{object:noun('contact')})})
        :action('rank',{subject:noun('point',{modifier:'farthest',location:at(to)}),state:'first',destination:{preposition:'among',term:noun('landing',{modifier:'unrefused',plural:true})}}));
  const bounded=cost===null?why:sentences(why,compareTerms(
    noun('cost',{modifier:'measured',of:count('pixel',cost)}),'is at most',
    noun('reserve',{modifier:'remaining',of:count('pixel',reserve)})));
  return choiceRationale('point.'+(!radius?'measure_range_and_cost':contact?'test_receiver_with_measured_range':'farthest_admissible_direct_step'),bounded,
    {...facts,contact},[...evidence,...facts.blocked.map(refusal=>refusal.evidence)],{goal:action(!radius?'test':'reach',{object:!radius?noun('movement'):noun('receiver',{location:at([layout.goal[0],layout.goal[1]])})})});
}

export function gaugeChoice(facts:{axis:0|1;color:number;goal:NativePoint;button:NativePoint;beforeLength:number;targetLength:number;
  old?:{delta:number;evidence:string};untested:number;alternatives:{delta:number;evidence:string}[]},evidence:readonly string[]) {
  const {old,untested,axis}=facts;
  const cause=old?sentences(action('increase',{subject:noun('press',{modifier:'earlier'}),object:noun('length',{of:noun('gauge',{ink:facts.color})}),
    tense:'past',destination:{preposition:'by',term:count('pixel',old.delta)}}),compareTerms(
      noun('length',{modifier:'current',of:count('pixel',facts.beforeLength)}),'is less than',
      noun('length',{modifier:'required',of:count('pixel',facts.targetLength)})))
    :sentences(action('share',{subject:count('mark',2),object:noun('color',{of:noun('gauge',{modifier:'unfinished',ink:facts.color})})}),
      untested===2?action('have',{subject:noun('comparison'),object:count('control',2,undefined,'untested')})
        :action('increase',{subject:noun('control',{modifier:'other'}),object:noun('length',{of:noun('gauge')}),negative:true,tense:'past'}),
      untested===2?action('rank',{subject:noun('mark',{modifier:axis===0?'rightmost':'lowest'}),state:'first',instrument:noun('order',{modifier:'positional'})})
        :action('have',{subject:noun('comparison'),object:count('control',1,undefined,'untested')}));
  return choiceRationale('gauge.'+(old?'reuse_positive_increment':untested===2?'compare_matching_controls':'test_remaining_control'),cause,facts,
    [...evidence,...facts.alternatives.map(item=>item.evidence)],{goal:action(old?'reach':'test',{object:old?noun('mark',{location:at(facts.goal)}):noun('effect',{of:noun('control',{location:at(facts.button)})})})});
}

export function pairedOrientationChoice(facts:{learned:boolean;step:number;command:NativeCommand;expected:unknown;
  scene:{goal:NativePoint;bodies:{point:NativePoint;direction:NativePoint;selected:boolean}[]};measurement?:{command:string;clockwise:boolean;refs:string[]}|null},evidence:readonly string[]) {
  const selecting=facts.command.action_ref==='ACTION6';
  const phase=selecting?'prepare_unaligned_piece':facts.learned?'reuse_measured_quarter_turn':'test_geometric_alignment';
  const why=selecting?sentences(action('have',{subject:noun('pair'),object:count('piece',1,2,'aligned')}),
    action('require',{subject:noun('rotation',{modifier:'planned'}),object:noun('selection',{of:noun('piece',{modifier:'other'})})}))
    :facts.learned?sentences(action('change',{subject:commandTerm(facts.measurement!.command),object:noun('orientation'),tense:'past',destination:{preposition:'by',term:noun('turn',{modifier:'quarter',article:'a'})}}),
      action('have',{subject:noun('pair',{modifier:'initial'}),object:noun('face',{modifier:'opposite',plural:true,article:undefined}),tense:'past'}),
      action('align',{subject:noun('rotation',{modifier:'measured'}),object:noun('face',{plural:true}),tense:'may'}))
      :sentences(action('match',{subject:noun('face',{of:noun('piece',{modifier:'selected'})}),object:noun('face',{of:noun('piece',{modifier:'other'})}),tense:'may',
        destination:{preposition:'after',term:noun('turn',{modifier:'quarter'})}}),
        action('reach',{subject:noun('alignment'),object:noun('mark',{location:at(facts.scene.goal)}),tense:'may'}));
  return choiceRationale('orientation.'+phase,why,facts,evidence,{goal:action('align',{object:noun('face',{plural:true}),destination:{preposition:'through',term:noun('mark',{location:at(facts.scene.goal)})}})});
}

export function cursorReuseChoice(facts:{unique:boolean;continuation:boolean;role:{sprite:string;learned:number;observations:number};
  effect:{action:string;delta:NativePoint;floor:string;evidence:readonly string[]};candidates:unknown[];move:{from:NativePoint;to:NativePoint}|null},evidence:readonly string[]) {
  const op=commandTerm(facts.effect.action)??noun('control');
  const why=sentences(action('move',{subject:op,object:noun('piece',{modifier:'matching'}),tense:'past',destination:{preposition:'at',term:noun('level',{modifier:'earlier'})}}),
    facts.unique?action('match',{subject:pair(noun('surface',{of:noun('landing',{modifier:'projected',location:facts.move?at(facts.move.to):undefined})}),noun('space')),
      object:pair(noun('surface',{modifier:'observed'}),noun('space',{modifier:'observed'}))})
      :relate('so',action('have',{subject:noun('board'),object:count('piece',facts.candidates.length,undefined,'matching')}),
        action('distinguish',{subject:noun('movement',{modifier:'measured'}),object:noun('piece',{modifier:'active'}),tense:'can'})));
  return choiceRationale('cursor.'+(facts.unique?'reuse_compatible_landing':'distinguish_matching_pieces'),why,facts,evidence,
    {goal:action(facts.unique?'move':'identify',{object:noun('piece',{modifier:'active'})})});
}
