import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import type { Rewrite } from './rewrite-composition.ts';
import type { OperandPlan } from './operand-composition.ts';
import type { FieldForecast } from './compose-field-relations.ts';
import { choiceRationale } from './choice-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, such, type Clause } from './reasoning-english.ts';
const command=(c:NativeCommand)=>commandTerm(c.action_ref==='ACTION6'?`${c.action_ref}:${c.data.x},${c.data.y}`:c.action_ref)!;
type Ranked={command:NativeCommand;score:number[]};
// The matching history counts command types. The local board comparison and
// the later exact-input count instead retain the coordinates of each click.
function clickContinuation(chosen: Ranked, alternative: Ranked, difference: number, previous: readonly string[]) {
  const address = ({ command: c }: Ranked) => c.action_ref === 'ACTION6'
    ? noun('click', { article: 'a', location: site(c.data.x! + 1, c.data.y! + 1, 'pixel') }) : command(c);
  const anchor = previous.length === 1
    ? previous[0] === 'ACTION6' ? noun('click', { article: 'a' }) : commandTerm(previous[0]!)!
    : noun('sequence', { of: count('command', previous.length, undefined, 'last') });
  const occurrences = (item: Ranked) => action('follow', {
    subject: commandTerm(item.command.action_ref)!, object: anchor, tense: 'past',
    destination: { preposition: 'in', term: count('trial', item.score[difference]!) },
  });
  const tied = chosen.score[1] === 0
    ? action('have', { subject: pair(address(chosen), address(alternative)),
      object: noun('test', { article: 'no', modifier: 'recorded', plural: true }),
      destination: { preposition: 'on', term: noun('board', { article: 'this' }) } })
    : action('tie', { subject: pair(address(chosen), address(alternative)),
      destination: { preposition: 'on', term: noun('board', { article: 'this' }) } });
  return sentences(tied,
    ...(previous.length === 1 ? [action('be', { subject: noun('command', { modifier: 'last' }), object: anchor, tense: 'past' })] : []),
    action('count', { subject: such('SIC'), state: 'together',
      object: noun('click', { article: undefined, plural: true, location: noun('position', { modifier: 'all' }) }) }),
    relate('so', relate('and', occurrences(alternative), occurrences(chosen), 'comma'),
      action('test', { subject: such('SIC'), object: address(chosen) }), 'comma'));
}

export function sequenceCompositionChoice(chosen:Ranked,alternative:Ranked|undefined,depth:number,evidence:readonly string[],
  suffix: readonly string[] = []) {
  const difference=alternative?chosen.score.findIndex((value,index)=>value!==alternative.score[index]):-1;
  const previous = difference >= 2 && difference <= depth + 1 && suffix.length === depth
    && (chosen.command.action_ref === 'ACTION6' || alternative?.command.action_ref === 'ACTION6')
    ? suffix.slice(1 - difference) : undefined;
  let criterion:string,why:Clause;
  if(!alternative){criterion='only_admitted_command';why=action('have',{subject:noun('comparison'),object:count('command',1,undefined,'eligible')});}
  else if(difference===0){criterion='untried_current_board';why=sentences(action('have',{subject:noun('board',{modifier:'current'}),object:noun('test',{of:command(chosen.command)}),negative:true}),
    action('have',{subject:noun('board',{modifier:'current'}),object:noun('return',{of:command(alternative.command)})}));}
  else if(difference===1){criterion='fewer_current_board_trials';why=relate('because',action('rank',{subject:command(chosen.command),state:'first',destination:{preposition:'before',term:command(alternative.command)}}),
    compareTerms(count('test',chosen.score[1]!),'is less than',count('test',alternative.score[1]!)));}
  else if(difference>=2&&difference<=depth+1){criterion='fewer_matching_suffix_trials';why=previous ? clickContinuation(chosen,alternative,difference,previous) : sentences(action('match',{subject:noun('prefix',{modifier:'current'}),object:noun('suffix',{of:count('command',difference-1)})}),
    compareTerms(count('return',chosen.score[difference]!),'is less than',count('return',alternative.score[difference]!)),
    action('rank',{subject:command(chosen.command),state:'first',destination:{preposition:'before',term:command(alternative.command)}}));}
  else if(difference===depth+2||difference===depth+3){criterion='fewer_total_trials';why=sentences(action('tie',{subject:noun('comparison',{modifier:'current'})}),
    compareTerms(count('test',chosen.score[difference]!),'is less than',count('test',alternative.score[difference]!)),
    action('rank',{subject:command(chosen.command),state:'first',destination:{preposition:'before',term:command(alternative.command)}}));}
  else if(difference===depth+4){criterion='retained_sequence_preference';why=sentences(action('tie',{subject:noun('count',{modifier:'observed',plural:true})}),
    action('rank',{subject:noun('preference',{modifier:'stored'}),object:command(chosen.command),state:'first',destination:{preposition:'before',term:command(alternative.command)}}));}
  else {criterion='retained_input_order';why=sentences(action('tie',{subject:noun('comparison',{plural:true})}),
    action('rank',{subject:command(chosen.command),state:'first',instrument:noun('order',{of:noun('inputValue')})}));}
  return choiceRationale('composition.'+criterion,why,{chosen,alternative:alternative??null,depth,difference,
    ...(previous ? { matchingCommandTypes: previous } : {})},evidence,
    {goal:action('test',{object:noun('continuation',{of:command(chosen.command)})}),
      ...(previous ? { expected: sentences(
        ...(previous.at(-1) === 'ACTION6' && chosen.command.action_ref !== 'ACTION6'
          ? [action('compare', { object: noun('board', { modifier:'returned' }),
            destination: { preposition:'with', term:noun('layout', { modifier:'post-click' }) } })] : []),
        check(relate('or', action('move', { subject: command(chosen.command), object: noun('piece', { article: 'a' }) }),
          action('change', { subject: noun('command', { modifier: 'available', plural: true }) }))),
        action('compare', { object: noun('animation'), destination: { preposition: 'with', term: noun('board', { modifier: 'settled' }) } })) } : {})});
}

export function relationalCompositionChoice(facts:{command:NativeCommand;goal:{gap:number;actor:string;target:string};score:number[];
  alternative?:number[];priority:number|null},evidence:readonly string[]) {
  let criterion='only_reducing_motion';
  let why=relate('so',action('move',{subject:command(facts.command),object:noun('piece'),tense:'past'}),
    action('reduce',{subject:noun('movement',{modifier:'same'}),object:noun('gap'),tense:'may',origin:count('pixel',facts.goal.gap),
      destination:{preposition:'to',term:count('pixel',facts.score[3]!)}}));
  if(facts.priority===0){criterion='continue_observed_convergence';why=sentences(action('reduce',{subject:noun('return',{modifier:'earlier'}),object:noun('gap'),tense:'past'}),why);}
  else if(facts.priority===2){criterion='untried_direction_in_context';why=sentences(why,action('have',{subject:noun('board',{modifier:'current'}),object:noun('test',{of:command(facts.command)}),negative:true}));}
  else if(facts.priority!==null&&facts.priority>=0&&facts.alternative){
    criterion=facts.priority===1?'fewer_pair_trials':facts.priority===3?'smaller_predicted_gap':'smaller_initial_gap';
    const head=facts.priority===1?'test':'pixel';
    why=sentences(why,compareTerms(count(head,facts.score[facts.priority]!),'is less than',count(head,facts.alternative[facts.priority]!)));
  } else if(facts.priority===-1){criterion='tied_relation_order';why=sentences(why,action('rank',{subject:noun('pair'),state:'first',instrument:noun('order',{of:noun('search')})}));}
  return choiceRationale('composition.'+criterion,why,facts,evidence,{goal:action('test',{object:noun('contact',{of:noun('pair')})})});
}

export function rewriteCompositionChoice(program:{steps:Rewrite[];index:number;origin:string;nextEffect?:string},evidence:readonly string[]) {
  const current=program.steps[program.index]!,next=program.steps[program.index+1];
  const enabled=next?.changes.filter(([pixel,before])=>current.changes.some(([p,,after])=>p===pixel&&after===before))??[];
  const why=sentences(action('match',{subject:noun('patch',{modifier:'current'}),object:noun('condition',{modifier:'observed',plural:true})}),
    enabled.length?relate('so',action('require',{subject:commandTerm(next!.op)??noun('operation',{modifier:'next'}),object:count('cell',enabled.length,undefined,'changed')}),
      action('prepare',{subject:commandTerm(current.op)??noun('operation'),object:noun('condition',{modifier:'required',plural:true}),tense:'can'}))
      :action('have',{subject:noun('sequence'),object:noun('effect',{modifier:'unverified'}),destination:{preposition:'after',term:count('step',program.index,undefined,'observed')}}));
  return choiceRationale('composition.'+(enabled.length?'prepare_required_rewrite':'test_composed_rewrite'),why,{program,enabled},evidence,
    {goal:action('test',{object:noun('effect',{of:commandTerm(current.op)??noun('operation')})})});
}

export function operandCompositionChoice(operand:OperandPlan,evidence:readonly string[]) {
  const step=operand.steps[operand.index]!,target=site(operand.target[0]+1,operand.target[1]+1,'pixel');
  const why=sentences(action('match',{subject:noun('site',{modifier:'new',location:target}),object:noun('condition',{of:noun('change',{modifier:'observed'})})}),
    action('have',{subject:count('site',operand.kept.length,undefined,'other'),object:noun('result',{modifier:'required'})}),
    step.at?action('require',{subject:noun('change',{modifier:'measured'}),object:noun('actor',{location:site(step.at[0]+1,step.at[1]+1,'pixel')})})
      :action('preserve',{subject:noun('test',{modifier:'local'}),object:noun('result',{modifier:'earlier',plural:true}),tense:'can'}));
  return choiceRationale('composition.'+(step.at?'prepare_operand_contact':'reuse_operand_at_new_site'),why,{operand},evidence,
    {goal:action('change',{object:noun('site',{location:target})})});
}

export function fieldCompositionChoice(facts:FieldForecast,evidence:readonly string[]) {
  const why=sentences(action('differ',{subject:noun('site',{modifier:'current',location:site(facts.target.box[0]+1,facts.target.box[1]+1,'pixel')}),
    destination:{preposition:'from',term:noun('relation',{modifier:'predicted'})}}),
    facts.examples.length?action('support',{subject:count('example',facts.examples.length,undefined,'visible'),object:noun('relation')})
      :action('predict',{subject:noun('model',{of:noun('layout',{modifier:'relative'})}),object:noun('relation')}),
    action('match',{subject:count('site',facts.held.length,undefined,'other'),object:noun('relation',{modifier:'required'})}));
  return choiceRationale('composition.test_unmet_field_relation',why,facts,evidence,
    {goal:action('test',{object:noun('relation',{of:noun('site',{location:site(facts.target.box[0]+1,facts.target.box[1]+1,'pixel')})})})});
}
