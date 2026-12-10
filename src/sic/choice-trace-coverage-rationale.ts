import { choiceRationale } from './choice-rationale.ts';
import type { TraceConstraint } from './choice-spatial-rationales.ts';
import { action, check, count, noun, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

export interface TraceCoverageFacts {
  covered: number; total: number; measuredExtensions: number; transferredEffect?: boolean; endpoint: readonly number[];
  path: readonly (readonly number[])[]; chosen: readonly number[]; alternatives: readonly TraceConstraint[];
  allowedEdges: unknown; forbiddenEdges: readonly string[]; searchReceipt?: unknown;
  candidateOrder?: readonly { point: readonly number[]; onwardLinks: number }[];
}
const at=(point:readonly number[])=>site(point[0]!+1,point[1]!+1);
const cell=(point:readonly number[],modifier?:'selected'|'remaining'|'unvisited'):Term=>noun('cell',{location:at(point),...(modifier?{modifier}:{})});

/** Coordinates and residual witnesses come from the search that chose this
 * step. The requested single-visit experiment remains a hypothesis. */
export function traceCoverageChoice(f:TraceCoverageFacts,evidence:readonly string[]) {
  const remaining=f.total-f.covered, endpoint=noun('endpoint',{modifier:'modeled',location:at(f.endpoint)});
  const clauses:Clause[]=[action('cover',{subject:noun('trace'),object:count('cell',f.covered,f.total)}),
    action('extend',{object:noun('trace'),origin:cell(f.path[f.covered-1]!),destination:{preposition:'to',term:cell(f.chosen,'selected')},
    purpose:action('preserve',{object:noun('route',{modifier:'complete'})})})];
  if(remaining===1) clauses.push(action('remain',{subject:endpoint,destination:{preposition:'after',term:count('cell',f.covered,undefined,'covered')}}));
  else clauses.push(action('cover',{subject:noun('route',{modifier:'selected'}),object:count('cell',remaining-1,undefined,'unvisited'),
    destination:{preposition:'before',term:noun('arrival',{location:at(f.endpoint)})},tense:'should'}));

  const grouped=new Map<string,TraceConstraint[]>();
  for(const alternative of f.alternatives) {
    const key=alternative.reason==='degree'?JSON.stringify([alternative.reason,alternative.stranded,alternative.links,alternative.required])
      :JSON.stringify([alternative.reason,alternative.remaining]);
    grouped.set(key,[...(grouped.get(key)??[]),alternative]);
  }
  for(const alternatives of grouped.values()) {
    const first=alternatives[0]!;
    const options=noun('neighbor',{modifier:'other',plural:alternatives.length>1?true:undefined,location:termList(...alternatives.map(a=>at(a.point)))});
    if(first.reason==='degree') {
      clauses.push(relate('while',
      action('leave',{subject:noun('step',{of:options}),object:cell(first.stranded!,'remaining'),
        destination:{preposition:'with',term:count('connection',first.links!,undefined,'remaining')},tense:'would'}),
      action('need',{subject:cell(first.stranded!,'remaining'),object:count('connection',first.required!)})));
      if(first.required===2) clauses.push(action('require',{subject:noun('visit',{of:cell(first.stranded!)}),object:termList(noun('entry',{article:'a'}),noun('exit',{article:'a'}))}));
    }
    else if(first.reason==='endpoint') clauses.push(action('reach',{subject:noun('step',{of:options}),object:endpoint,
      destination:{preposition:'with',term:count('cell',first.remaining??remaining-1,undefined,'unvisited')},tense:'would'}));
    else if(first.reason==='visited') clauses.push(action('repeat',{subject:noun('step',{of:options}),object:noun('visit',{modifier:'earlier'}),tense:'would'}));
    else if(first.reason==='closed') clauses.push(action('exclude',{subject:noun('model',{modifier:'current'}),object:options,instrument:noun('separator',{modifier:'wider'})}));
    else if(first.reason==='forced') clauses.push(action('conflict',{subject:noun('step',{of:options}),destination:{preposition:'with',term:noun('connection',{modifier:'required',of:noun('model',{modifier:'current'})})},tense:'would'}));
    else {
      clauses.push(action('remain',{subject:options,destination:{preposition:'among',term:noun('option',{modifier:'possible',plural:true})}}));
      clauses.push(action('find',{subject:noun('search'),object:noun('route',{modifier:'complete'}),state:'first',
        destination:{preposition:'through',term:cell(f.chosen)},tense:'past'}));
    }
  }
  if(f.candidateOrder&&f.candidateOrder.length>1) clauses.push(action('rank',{subject:noun('search'),object:noun('neighbor',{plural:true}),
    destination:{preposition:'by',term:noun('count',{of:noun('connection',{modifier:'remaining',plural:true})})}}));
  clauses.push(action('require',{subject:noun('test',{modifier:'planned'}),object:count('visit',1),location:noun('cell',{article:'each'})}));
  clauses.push(action('require',{subject:noun('test',{modifier:'planned'}),object:noun('visit',{modifier:'last',location:at(f.endpoint)})}));
  if(f.measuredExtensions<2&&!f.transferredEffect) clauses.push(action('remain',{subject:noun('role',{of:endpoint}),state:'unconfirmed'}));
  clauses.push(f.transferredEffect?action('support',{subject:noun('return',{modifier:'earlier'}),object:noun('extension',{modifier:'compatible'}),tense:'past'})
    :f.measuredExtensions>=2?action('support',{subject:count('return',f.measuredExtensions,undefined,'earlier'),object:noun('extension',{modifier:'local'}),tense:'past'})
      :check(action('extend',{subject:noun('click',{modifier:'adjacent'}),object:noun('trace')})));
  const expected=sentences(check(action('appear',{subject:noun('connection',{modifier:'new'}),
      destination:{preposition:'between',term:termList(cell(f.path[f.covered-1]!),cell(f.chosen))}})),
    check(action('stay',{subject:noun('connection',{modifier:'earlier',plural:true}),state:'visible'})),
    ...(remaining===1?[check(action('show',{subject:noun('field'),object:count('cell',f.total,undefined,'connected')})),
      check(action('confirm',{subject:noun('score',{modifier:'official'}),object:noun('completion')}))]:[]));
  return choiceRationale('trace-coverage.single-visit-and-endpoint-constraints.v1',sentences(...clauses),{...f},evidence,{expected});
}
