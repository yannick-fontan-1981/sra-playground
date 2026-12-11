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

type Point = readonly number[];
const record = (value: unknown) => value !== null && typeof value === 'object' && !Array.isArray(value)
  ? value as Record<string, unknown> : undefined;
const point = (value: unknown): value is Point => Array.isArray(value) && value.length === 2 && value.every(Number.isInteger);
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const edge = (value: unknown): value is [Point, Point] => Array.isArray(value) && value.length === 2 && value.every(point);

/** Propagation removes a link when either end has its full quota of fixed
 * links. Use only earlier rounds of the retained search, including on a
 * continued prefix. An eventual route is not evidence of what forced it. */
function exclusionWitness(f: TraceCoverageFacts, neighbor: Point, evidence: readonly string[]) {
  const receipt = record(record(f.searchReceipt)?.receipt);
  const scope = record(receipt?.scope), values = record(receipt?.values);
  if (receipt?.operation_ref !== 'mechanics.coverage_partition.single_visit_residual' || receipt.mode_ref !== 'PROPAGATE'
    || receipt.status !== 'COMPLETE' || receipt.cause !== 'RESIDUAL_CONSTRAINTS_CALCULATED'
    || !values || !Array.isArray(values.contradiction_certificates) || values.contradiction_certificates.length
    || typeof scope?.evidence_revision_ref !== 'string' || !evidence.includes(scope.evidence_revision_ref)) return;
  const degrees = record(values.degree_requirements), rounds = values.reduction_witnesses;
  const { allowedEdges } = f, head = f.path[f.covered - 1];
  if (!degrees || !head || !Array.isArray(allowedEdges) || !allowedEdges.every(edge) || !Array.isArray(rounds)
    || !Array.isArray(values.forced_edge_refs) || !Array.isArray(values.forbidden_edge_refs)) return;
  const index = allowedEdges.findIndex(pair => pair.some(p => same(p, head)) && pair.some(p => same(p, neighbor)));
  const blocked = 'e:' + index;
  if (index < 0 || !f.forbiddenEdges.includes(blocked) || !values.forbidden_edge_refs.includes(blocked)) return;
  const fixed = new Set<string>();
  for (const [round, raw] of rounds.entries()) {
    const step = record(raw);
    if (!step || step.round !== round || !Array.isArray(step.removed_edges) || !Array.isArray(step.forced_edges)) return;
    if (step.removed_edges.includes(blocked)) {
      for (const anchor of [head, neighbor]) {
        const required = degrees['cell:' + anchor[0] + ':' + anchor[1]];
        if (required !== 1 && required !== 2) continue;
        const others = allowedEdges.flatMap(([a, b], i) => !fixed.has('e:' + i) ? []
          : same(a, anchor) ? [b] : same(b, anchor) ? [a] : []);
        if (others.length === required) return { anchor, others, required };
      }
      return;
    }
    for (const ref of step.forced_edges) {
      if (typeof ref !== 'string' || !values.forced_edge_refs.includes(ref) || f.forbiddenEdges.includes(ref)) return;
      fixed.add(ref);
    }
  }
}

/** Coordinates and residual witnesses come from the search that chose this
 * step. The requested single-visit experiment remains a hypothesis. */
export function traceCoverageChoice(f:TraceCoverageFacts,evidence:readonly string[]) {
  const remaining=f.total-f.covered, endpoint=noun('endpoint',{modifier:'modeled',location:at(f.endpoint)});
  const clauses:Clause[]=[action('cover',{subject:noun('trace'),object:count('cell',f.covered,f.total)}),
    action('extend',{object:noun('trace'),origin:cell(f.path[f.covered-1]!),destination:{preposition:'to',term:at(f.chosen)}})];
  if(remaining===1) clauses.push(action('remain',{subject:endpoint,destination:{preposition:'after',term:count('cell',f.covered,undefined,'covered')}}));
  else clauses.push(action('cover',{object:count('cell',remaining-1,undefined,'unvisited'),
    destination:{preposition:'before',term:endpoint}}));

  let needsPassage=false;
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
      action('leave',{subject:alternatives.length===1?noun('click',{article:'a',location:at(first.point)}):options,object:at(first.stranded!),
        destination:{preposition:'with',term:count('connection',first.links!,undefined,'remaining')},tense:'would'}),
      action('need',{subject:noun('cell',{article:'this'}),object:count('connection',first.required!)})));
      if(first.required===2) needsPassage=true;
    }
    else if(first.reason==='endpoint') clauses.push(action('reach',{subject:options,object:noun('endpoint',{modifier:'modeled'}),
      destination:{preposition:'with',term:count('cell',first.remaining??remaining-1,undefined,'unvisited')},tense:'would'}));
    else if(first.reason==='visited') clauses.push(action('cover',{subject:noun('trace'), object:options, tense:'past'}));
    else if(first.reason==='closed') clauses.push(action('exclude',{subject:noun('model',{modifier:'current'}),object:options,instrument:noun('separator',{modifier:'wider'})}));
    else if (first.reason === 'forced') {
      for (const other of alternatives) {
        const witness = exclusionWitness(f, other.point, evidence);
        const click = noun('click', { article: 'a', location: at(other.point) });
        if (!witness) {
          clauses.push(action('exclude', { subject: noun('model', { modifier: 'current' }), object: click }));
          continue;
        }
        clauses.push(action('require', { subject: noun('model', { modifier: 'current' }),
          object: count('connection', witness.required, undefined, witness.required === 1 ? 'remaining' : undefined),
          origin: at(witness.anchor), destination: { preposition: 'to', term: termList(...witness.others.map(at)) } }));
        clauses.push(action('require', { subject: click, object: noun('connection', { article: 'a', modifier: 'additional' }),
          tense: 'would' }));
      }
    }
    else {
      clauses.push(action('remain',{subject:options,destination:{preposition:'among',term:noun('option',{modifier:'possible',plural:true})}}));
      clauses.push(action('find',{subject:noun('search'),object:noun('route',{modifier:'complete'}),state:'first',
        destination:{preposition:'through',term:cell(f.chosen)},tense:'past'}));
    }
  }
  if(needsPassage) clauses.push(action('require',{subject:noun('visit',{article:'a'}),object:termList(noun('entry',{article:'a'}),noun('exit',{article:'a'}))}));
  // A ranking explains the order of exploration. Where every alternative
  // is excluded locally, the exclusions themselves determine the move.
  if(f.candidateOrder&&f.candidateOrder.length>1&&f.alternatives.some(a=>!['visited','degree','endpoint','closed','forced'].includes(a.reason))) clauses.push(action('rank',{subject:noun('search'),object:noun('neighbor',{plural:true}),
    destination:{preposition:'by',term:noun('count',{of:noun('connection',{modifier:'remaining',plural:true})})}}));
  // The route has just located the endpoint. State the single-visit
  // condition and the required final visit as one constraint.
  clauses.push(action('require',{subject:noun('test',{modifier:'planned'}),object:count('visit',1),
    location:noun('cell',{article:'each'})}));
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
