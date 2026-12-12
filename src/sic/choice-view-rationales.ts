import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, sentences, site, such, type Clause } from './reasoning-english.ts';
type Box=readonly [number,number,number,number];
const at=(box:Box)=>site(box[0]+1,box[1]+1,'pixel');
const command=(ref:string)=>input(Number(ref.replace(/^ACTION/,'')));

export interface StableViewFacts {
  width:number;height:number;examined:number;window:Box|null;repeat:boolean;command:string;options:readonly string[];
  reference:Box;image:Box;checked:readonly {key:string;matches:number;ref:string}[];
}
export function stableViewChoice(f:StableViewFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];
  const sample=noun('sample',{of:pair(count('pixel',f.width,undefined,'horizontal'),count('pixel',f.height,undefined,'vertical'))});
  if (f.window && f.command === 'ACTION6' && f.checked.length === 1
    && f.checked[0]?.matches === 1 && f.checked[0].ref === evidence[0]
    && f.window[2]-f.window[0]+1 === f.width && f.window[3]-f.window[1]+1 === f.height) {
    const start = at(f.window), source = site(f.reference[0]+2, f.reference[1]+2, 'pixel');
    const click = noun('click', { location: site(f.window[0]+Math.floor(f.width/2)+1, f.window[1]+Math.floor(f.height/2)+1, 'pixel') });
    const why = sentences(
      action('compare', { subject: such('SIC'), tense: 'past', object: count('window', f.examined),
        destination: { preposition: 'with', term: noun('sample', { location: source,
          of: pair(count('pixel', f.width, undefined, 'horizontal'), count('pixel', f.height, undefined, 'vertical')) }) } }),
      action('be', { subject: noun('window', { location: start }), object: noun('match', { modifier: 'unique' }) }),
      action('use', { subject: such('SIC'), object: click,
        purpose: check(action('complete', { subject: noun('match', { article: 'this', modifier: 'exact' }), object: noun('level') })) }));
    return choiceRationale('view.submit_only_exact_window', why, { ...f }, evidence, {
      expected: check(action('advance', { subject: noun('counter', { of: noun('level') }), destination: { preposition: 'after', term: click } })),
    });
  }
  if(f.window){
    clauses.push(action('match',{subject:count('window',1,f.examined),object:sample}));
    clauses.push(check(action('satisfy',{subject:noun('selection',{of:noun('match',{modifier:'unique',location:at(f.window)})}),object:noun('condition',{of:noun('level')})})));
  }else{
    clauses.push(action('match',{subject:count('window',0,f.examined),object:sample}));
    if(f.repeat)clauses.push(relate('while',action('change',{subject:command(f.command),object:noun('view'),tense:'past'}),
      action('remain',{subject:sample,state:'unchanged',tense:'past'})));
    else clauses.push(action('rank',{subject:command(f.command),state:'first',instrument:noun('order',{modifier:'fixed'}),
      destination:{preposition:'among',term:count('direction',f.options.length,undefined,'untried')}}));
    clauses.push(check(action('reveal',{subject:command(f.command),object:noun('view',{modifier:'new'}),
      purpose:action('find',{object:noun('match',{of:sample})})})));
  }
  const misses=f.checked.filter(view=>view.matches===0).length;
  if(misses>1)clauses.push(action('contain',{subject:count('view',misses,undefined,'searched'),object:noun('match',{of:sample}),negative:true}));
  return choiceRationale(f.window?'view.submit_only_exact_window':f.repeat?'view.repeat_sample_preserving_change':'view.test_first_untried_direction',sentences(...clauses),{...f},evidence);
}

export interface OutlineChoiceFacts {
  strategy:'test_outline_motion'|'approach_framed_locus'|'test_framed_operator'|'accompany_marked_body'|'test_marker_turn'|'verify_outline_contact';
  input:string;origin:Box;landing:Box|null;target:Box;locus:Box;bound:boolean;opened:boolean;turned:boolean;
  continuation:string|null;marker:Box|null;body:Box|null;merged:boolean;index:number;
  selection?:{basis:'continue_past_match'|'continue_direction'|'minimum_axis_gap';beforeDistance:number;afterDistance:number;
    options:readonly {input:string;landing:Box;distance:number;axisGap:number;continuation:boolean}[]};
  priorities:readonly {id:string;applicability?:string;result?:string}[];
}
export function outlineChoiceRationale(f:OutlineChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];let criterion='outlines.'+f.strategy;
  if(f.landing){
    if(f.strategy==='test_outline_motion'){
      clauses.push(action('match',{subject:noun('dimensions',{of:noun('outline')}),object:noun('opening',{of:noun('frame')})}));
      clauses.push(check(action('move',{subject:command(f.input),object:noun('outline',{location:at(f.origin)})})));
    }else{
      clauses.push(action('move',{subject:noun('direction',{modifier:f.input===f.continuation?'measured':'nominal',of:command(f.input)}),
        object:noun('outline'),tense:f.input===f.continuation?'can':'may'}));
      if(f.selection?.basis==='continue_past_match'){
        clauses.push(action('share',{subject:count('outline',2),object:noun('position',{location:at(f.origin)})}));
        clauses.push(check(action('bring',{subject:noun('continuation'),object:noun('piece',{modifier:'marked'}),destination:{preposition:'into',term:noun('contact',{of:noun('outline',{modifier:'matching'})})}})));
      }else if(f.selection){
        clauses.push(action('reduce',{subject:noun('displacement',{modifier:'modeled'}),object:noun('distance',{of:noun(f.opened?'outline':'frame',{modifier:'matching'})}),
          origin:count('pixel',f.selection.beforeDistance),destination:{preposition:'to',term:count('pixel',f.selection.afterDistance)}}));
        clauses.push(f.selection.basis==='continue_direction'
          ? action('give',{subject:noun('selection'),object:noun('priority'),destination:{preposition:'to',term:noun('direction',{modifier:'earlier'})}})
          : action('minimize',{subject:noun('direction',{modifier:'selected'}),object:noun('gap',{modifier:'largest',of:noun('axis')}),
            destination:{preposition:'among',term:count('direction',f.selection.options.length,undefined,'compared')}}));
        if(!f.opened)clauses.push(action('require',{subject:noun('test',{of:noun('frame')}),object:noun('fit',{modifier:'exact'})}));
      }
    }
  }else if(f.strategy==='test_framed_operator'){
    clauses.push(action('fit',{subject:noun('outline',{modifier:'controlled'}),object:noun('frame',{location:at(f.locus)})}));
    clauses.push(check(action('open',{subject:command(f.input),object:noun('frame')})));
  }else if(f.strategy==='test_marker_turn'){
    clauses.push(action('occupy',{subject:noun('mark'),object:noun('position'),destination:{preposition:'outside',term:noun('outline',{modifier:'moving'})}}));
    clauses.push(action('remain',{subject:noun('piece',{modifier:'marked'}),location:at(f.body!),destination:{preposition:'beside',term:noun('outline',{modifier:'controlled'})}}));
    clauses.push(check(action('reach',{subject:command(f.input),object:noun('mark',{location:at(f.marker!)})})));
  }else{
    clauses.push(action('form',{subject:pair(noun('piece',{modifier:'marked'}),noun('outline',{modifier:'matching'})),object:count('shape',1)}));
    clauses.push(action('open',{subject:command(f.input),object:noun('frame'),tense:'past'}));
    clauses.push(check(action('change',{subject:command(f.input),object:noun('contact',{modifier:'current'})})));
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}

export interface PeriodicChoiceFacts {
  strategy:'measure_collective_shift'|'select_profile_for_residual'|'align_profile_sums';input:string;selected:number;previousSelected:number;
  shifts:readonly number[]|null;gain:readonly number[]|null;profiles:readonly (readonly number[])[];totals:readonly number[];targets:readonly number[];
  predicted:readonly number[]|null;beforeGap:number;afterGap:number|null;routeLength?:number;left:boolean;reverseConfirmed:boolean;
  conditionalReverse:boolean;directions:Readonly<Record<string,number>>;
  followUp:readonly {action:unknown;selected:number;shifts:readonly number[];totals:readonly number[];usesLeftControl:boolean}[];
  alternatives:readonly {action:unknown;predicted:readonly number[];routeLength?:number;exhausted:boolean;equalLength:boolean}[];
}
export function periodicChoiceRationale(f:PeriodicChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];let criterion:string;
  clauses.push(action('have',{subject:count('gauge',f.targets.length),object:noun('gap',{of:count('pixel',f.beforeGap)})}));
  if(f.shifts===null){
    criterion='profiles.test_shared_shift';
    clauses.push(action('move',{subject:noun('direction',{modifier:'measured',plural:true}),object:noun('profile',{modifier:'selected'}),tense:'past'}));
    clauses.push(action('match',{subject:count('button',2),object:noun('appearance')}));
    clauses.push(check(action('shift',{subject:noun('button',{modifier:'rightmost'}),object:count('profile',f.profiles.length),tense:'may'})));
    clauses.push(action('rank',{subject:noun('button',{modifier:'rightmost'}),state:'first',instrument:noun('order',{modifier:'fixed'})}));
  }else{
    const selecting=f.strategy==='select_profile_for_residual';
    criterion=selecting?'profiles.select_required_contributor':f.left&&!f.reverseConfirmed?'profiles.test_inverse_shared_shift':'profiles.reuse_shift_in_shortest_sum_route';
    if(selecting){
      clauses.push(action('differ',{subject:noun('profile',{modifier:'selected'}),destination:{preposition:'from',term:noun('profile',{modifier:'required',of:count('selection',f.selected+1)})}}));
      clauses.push(action('require',{subject:noun('shift',{modifier:'following'}),object:noun('selection',{of:noun('profile',{modifier:'required'})})}));
    }else if(f.left&&!f.reverseConfirmed){
      clauses.push(action('shift',{subject:noun('button',{modifier:'rightmost'}),object:count('profile',f.profiles.length),tense:'past'}));
      clauses.push(check(action('reverse',{subject:noun('button',{modifier:'leftmost'}),object:noun('displacement',{modifier:'measured',plural:true})})));
    }else clauses.push(action('support',{subject:noun('return',{modifier:'earlier',plural:true}),object:noun('shift',{of:command(f.input)}),tense:'past'}));
    if(f.afterGap!==null&&!selecting)clauses.push(action('project',{subject:noun('model'),object:noun('gap',{of:count('pixel',f.afterGap)})}));
    if(f.afterGap!==null&&f.afterGap>f.beforeGap)clauses.push(action('increase',{subject:noun('step',{modifier:'current'}),object:noun('gap'),tense:'may',
      purpose:action('enable',{object:noun('shift',{modifier:'following'})})}));
    if(f.routeLength){
      clauses.push(action('find',{subject:noun('search'),object:noun('route',{modifier:'shortest',of:count('command',f.routeLength)}),
        purpose:action('match',{subject:noun('sum',{modifier:'modeled',plural:true}),object:noun('target',{modifier:'all',plural:true})}),tense:'past'}));
      if(f.conditionalReverse)clauses.push(action('require',{subject:noun('forecast'),object:noun('hypothesis',{of:noun('shift',{modifier:'reverse'})})}));
      if(f.alternatives.some(option=>option.equalLength))clauses.push(action('resolve',{subject:noun('order',{of:noun('search')}),object:noun('tie',{of:noun('route',{modifier:'shortest',plural:true})})}));
    }
  }
  return choiceRationale(criterion,sentences(...clauses),{...f},evidence);
}

export interface EdgeChoiceFacts {
  kind:'attach'|'release'|'slide';input:string;direction:number|null;known:boolean;attached:boolean;beforeContacts:number;afterContacts:number;
  fixed:number;moved:number;total:number;remaining:number;refuted:readonly string[];before:unknown;after:unknown;blockers:unknown;edges:readonly number[];
  omissionContacts:number;finalContacts:number;nextContact?:{ink:number;side:number;inMoves:number};
  conditionalSwitch:boolean;
}
export function edgeChoiceRationale(f:EdgeChoiceFacts,evidence:readonly string[]){
  const clauses:Clause[]=[];
  if(f.kind==='attach'){
    clauses.push(action('touch',{subject:count('piece',f.beforeContacts,f.total),object:noun('edge',{modifier:'matching',plural:true})}));
    clauses.push(f.known?action('preserve',{subject:noun('attachment',{modifier:'measured'}),object:noun('contact',{modifier:'matching',plural:true}),tense:'can'})
      :check(action('preserve',{subject:noun('attachment'),object:noun('contact',{modifier:'matching',plural:true})})));
  }else if(f.kind==='release'){
    clauses.push(action('prevent',{subject:noun('attachment'),object:noun('movement',{of:count('piece',f.beforeContacts,undefined,'matching')})}));
    clauses.push(f.known?action('enable',{subject:noun('release',{modifier:'measured'}),object:noun('slide',{modifier:'following'}),tense:'can'})
      :check(action('enable',{subject:noun('release'),object:noun('slide',{modifier:'following'})})));
  }else{
    clauses.push(action('move',{subject:noun('gravity',{modifier:'modeled',of:command(f.input)}),object:count('piece',f.moved)}));
    if(f.attached&&f.fixed)clauses.push(action('preserve',{subject:noun('attachment'),object:count('contact',f.fixed,undefined,'matching')}));
    if(f.attached&&f.afterContacts>f.beforeContacts)clauses.push(action('project',{subject:noun('model'),object:count('contact',f.afterContacts-f.beforeContacts,undefined,'new')}));
  }
  if(f.omissionContacts<f.finalContacts)clauses.push(action('project',{subject:noun('model'),object:count('contact',f.omissionContacts,f.total, 'matching'),
    destination:{preposition:'without',term:noun('step',{modifier:'current'})}}));
  clauses.push(action('find',{subject:noun('search'),object:noun('route',{modifier:'shortest',of:count('command',f.remaining)}),
    purpose:action('preserve',{object:count('contact',f.finalContacts,f.total,'matching')}),tense:'past'}));
  if(f.conditionalSwitch)clauses.push(action('require',{subject:noun('forecast'),object:noun('hypothesis',{of:noun('attachment')})}));
  if(f.refuted.length)clauses.push(action('exclude',{subject:noun('search'),object:count('transition',f.refuted.length,undefined,'refuted')}));
  return choiceRationale('edges.'+f.kind+(f.kind==='slide'?(f.attached&&f.afterContacts>f.beforeContacts?'_new_contact':'_prepare_contact'):f.known?'_measured':'_hypothesis'),sentences(...clauses),{...f},evidence);
}
