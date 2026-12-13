import { matchesExplanationFacts, explanationClauseShapeSha256 } from './explanation-match.ts';
import type { BrowserReviewCriteria } from './resolution-explanation-migration.ts';
import reviews from './choice-rationale-reviewed.json' with { type: 'json' };
import { lineCompletionScore } from './column-alignment-plan.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, reference, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

const pixel = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1, 'pixel');
const point = (p: unknown): p is [number, number] => Array.isArray(p) && p.length === 2
  && p.every(n => Number.isSafeInteger(n) && n >= 0);
const record = (v: unknown): Record<string, unknown> | undefined => v && typeof v === 'object'
  && !Array.isArray(v) ? v as Record<string, unknown> : undefined;
const number = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const natural = (v: unknown): v is number => number(v) && Number.isSafeInteger(v) && v >= 0;
function command(v: unknown): Extract<Term, {kind:'input'}> | undefined {
  if (typeof v !== 'string') return;
  const m = /^ACTION([1-7])(?::(\d+),(\d+))?$/.exec(v);
  if (!m || (m[1] === '6') !== !!m[2]) return;
  const location = m[2] ? [Number(m[2]), Number(m[3])] : undefined;
  if (location && !point(location)) return;
  return { kind:'input', command:Number(m[1]), ...(point(location) ? {point:location} : {}) };
}

// Keep an independently reviewed original reason when the producer's facts
// and captured clause shape match its guard. No text or return participates.
// This only selects wording. The viewer still validates the exact English,
// provenance and evidence before it can show an approved field.
function retainedReason(c: CapturedChoiceRationale): boolean {
  const variants = (reviews.criteria as unknown as BrowserReviewCriteria)[c.criterion]?.variants;
  if (!variants?.length || !c.clause) return false;
  const shape = explanationClauseShapeSha256(c.clause);
  return variants.some(v => v.reasonReviewed === true && v.clauseShapeSha256 === shape
    && v.editorialReview?.channel === 'reason' && matchesExplanationFacts(c.facts, v.match));
}

/** Tie-breakers compare trial counts on the current frontier, not cumulative
 * results. A larger area is an ordering cue, never evidence of control. */
function equalTrials(c: CapturedChoiceRationale): Clause | undefined {
  const {depth, comparison, target, peer} = c.facts;
  const rank = record(comparison), selected = record(target), other = record(peer);
  if (depth !== 0 || !rank || rank.criterion !== 'encounter_order' || !natural(rank.witnessedReturns)
    || rank.witnessedReturns !== rank.alternativeReturns || !natural(rank.otherInputs) || rank.otherInputs < 1) return;
  const probe = command(rank.probe), alternate = command(rank.alternative);
  if (!probe || !alternate || rank.probe === rank.alternative || selected?.repeated || selected?.marker) return;
  const shape = record(selected?.shape), rival = record(other?.shape);
  const larger = c.criterion === 'input.encounter_order.larger_shape';
  if (larger && (!shape || !rival || other?.repeated || other?.marker || !natural(shape.area)
    || !natural(rival.area) || shape.area <= rival.area)) return;
  if (retainedReason(c)) return;
  // A captured key test can already name both its purpose and the tie-break.
  // Preserve that decision even when the frontier also contains click sites.
  const namesTest = (part: Clause): boolean => part.kind === 'sentences'
    ? part.clauses.some(namesTest)
    : part.kind === 'action' && part.verb === 'use' && part.object?.kind === 'input'
      && part.object.command === probe.command && part.purpose?.kind === 'test';
  if (!probe.point && c.clause && namesTest(c.clause)) return;
  // A tie between a key and an untried site may already explain both
  // the uncertainty and the order of tests. A Check would lose that Why.
  if (!probe.point && alternate.point && rank.witnessedReturns === 0 && c.clause?.kind === 'sentences') {
    const [opening, comparison] = c.clause.clauses;
    const tied = comparison?.kind === 'sentences' ? comparison.clauses : [];
    const pair = tied[0]?.kind === 'action' && tied[0].verb === 'have' ? tied[0].subject : undefined;
    const order = tied[1];
    if (opening?.kind === 'action' && opening.verb === 'be' && opening.state === 'unknown'
      && opening.subject?.kind === 'noun' && opening.subject.head === 'effect'
      && opening.subject.of?.kind === 'input' && opening.subject.of.command === probe.command
      && pair?.kind === 'pair' && pair.left.kind === 'input' && pair.left.command === probe.command
      && pair.right.kind === 'input' && pair.right.point?.[0] === alternate.point[0]
      && pair.right.point[1] === alternate.point[1] && order?.kind === 'action' && order.verb === 'rank'
      && order.state === 'first' && order.object?.kind === 'input' && order.object.command === probe.command) return;
  }
  const stages: Clause[] = [];
  // A directed probe with four movement alternatives may defer the reverse
  // of the last observed change. Its producer already explains that evidence.
  if (!probe.point && rank.otherInputs === 3) return;
  const goal = probe.point ? noun(shape ? 'shape' : 'site', { location: pixel(probe.point),
    ...(natural(shape?.color) ? { ink:shape.color } : {}) }) : undefined;
  if (goal) {
    stages.push(check(relate('or', action('change', {subject:goal,destination:{preposition:'after',term:noun('click',{article:'this'})}}),
      action('change', {subject:noun('region',{modifier:'different',article:'a'})}))));
  } else if (probe.command <= 4) {
    stages.push(check(action('move', {subject:probe, object:noun('shape',{modifier:'visible',article:'a'}),
      destination:{preposition:'in',term:noun('arrangement',{article:'this'})}})));
  } else {
    stages.push(check(action('change',{subject:probe,object:noun('board'),destination:{preposition:'in',term:noun('arrangement',{article:'this'})}})));
  }
  const attempts = rank.witnessedReturns;
  const peerTerm = larger && natural(rival?.color) && alternate.point ?
    noun('shape',{ink:rival.color,location:pixel(alternate.point)}) : alternate;
  stages.push(action('have',{subject:pair(larger && goal ? noun('shape',{article:'this'}) : probe,peerTerm),
    object:attempts ? count('test',attempts,undefined,'recorded')
      : noun('test',{article:'no',modifier:'recorded'}),
    destination:{preposition:'in',term:noun('comparison',{article:'this'})},...(attempts?{manner:'each' as const}:{})}));
  if (larger && natural(shape?.area) && natural(rival?.area)) {
    stages.push(relate('because', action('rank',{subject:noun('testOrder'),object:noun('shape',{modifier:'larger'}),state:'first'}),
      compareTerms(count('pixel',shape.area),'exceeds',count('pixel',rival.area))));
  } else stages.push(action('rank',{subject:noun('testOrder'),object:probe,state:'first'}));
  stages.push(action('have',{subject:noun('comparison',{article:'this'}),object:count('inputValue',rank.otherInputs,undefined,'other')}));
  return sentences(...stages);
}

/** A native probe may open with a test of the board or its animation.
 * The uncertainty belongs in Why. Keep the separate Check intact and
 * require both members and the ordering of the untried pair to agree. */
export function untriedInputReason(c: CapturedChoiceRationale, clause: Clause): Clause | undefined {
  if (c.criterion !== 'input.encounter_order.input_order' || c.continuation || c.facts.previousChange !== null
    || c.clause.kind !== 'sentences' || clause.kind !== 'sentences') return;
  const rank = record(c.facts.comparison);
  if (!rank || rank.witnessedReturns !== 0 || rank.alternativeReturns !== 0) return;
  const key = command(rank.probe), click = command(rank.alternative);
  if (!key || key.point || !click?.point || !c.evidence.includes(c.capturedAt.observationRef)
    || JSON.stringify(equalTrials(c)) !== JSON.stringify(clause)) return;
  const [, trials, order, total] = clause.clauses;
  if (!trials || order?.kind !== 'action' || total?.kind !== 'action') return;
  const probe = check(relate('or', action('change',{subject:key,tense:'can',object:noun('board')}),
    action('produce',{object:noun('response',{article:'a',modifier:'visible'}),
      destination:{preposition:'during',term:noun('animation')}})));
  const tie = sentences(trials,{...order,purpose:action('resolve',{object:noun('tie')})});
  const remaining = {...total,purpose:action('test')};
  if (JSON.stringify(c.clause) !== JSON.stringify(sentences(probe, tie, remaining))) return;
  return sentences(action('be', {subject:noun('effect',{of:key}), state:'unknown',
    destination:{preposition:'in',term:noun('arrangement',{article:'this'})}}), trials, order, remaining);
}

/** An alpha-beta bound is not an observed or exact score. In particular a
 * matching bound on another column does not prove a tactical draw. */
function drop(c: CapturedChoiceRationale): Clause | undefined {
  const {cell, preparation, reason, lineLength} = c.facts;
  const p = record(preparation);
  if (!point(cell) || reason !== 'prepare' || !p || !natural(p.depth) || !number(p.score)
    || !natural(lineLength) || !Array.isArray(p.alternatives)) return;
  const checks: Clause[] = [action(p.alternatives.length?'compare':'test',{subject:such('SIC'), object:count('drop',p.alternatives.length+1,undefined,'possible'),
    tense:'past', purpose:action('prepare',{object:noun('line',{article:'a',of:count('piece',lineLength)})})}),
    action('test',{subject:noun('search'),object:noun('reply',{modifier:'modeled',plural:true}),
      extent:{...count('placement',p.depth),quantity:'at most'},tense:'past'})];
  const place = noun('drop',{location:site(cell[1]+1,cell[0]+1)});
  if (p.score >= lineCompletionScore) {
    checks.push(action('predict',{subject:noun('model'),content:action('complete',{subject:such('SIC'),tense:'can',object:noun('line'),destination:{preposition:'after',term:place}})}));
  } else if (p.score > -lineCompletionScore) {
    checks.push(action('compare',{subject:noun('search'),object:pair(noun('line',{plural:true,modifier:'open'}),
      noun('landingCell',{plural:true})),destination:{preposition:'for',term:noun('color',{modifier:'both'})}}),
      action('have',{subject:place,object:noun('score',{modifier:'highest',of:count('point',p.score)})}));
    const records = p.alternatives.map(record);
    if (!records.every(a=>a && number(a.score) && a.score <= (p.score as number)
      && (a.bound==='exact'||a.bound==='at_most'))) return;
    const limit=Math.max(...records.map(a=>a!.score as number));
    if (limit > -lineCompletionScore) checks.push(action('have',{subject:noun('drop',{article:'each',modifier:'other'}),
      object:{...count('point',limit),quantity:'at most'},destination:{preposition:'in',term:noun('comparison',{article:'this'})}}));
  } else return;
  return sentences(...checks);
}

/** Reuse the chosen horizon. Only the measured, non-horizon second
 * component is a mean. A sum over retained rules has a different unit. */
function meanForecast(c: CapturedChoiceRationale, parts:readonly Clause[]): Clause | undefined {
  const {rank,alternativeRank,measured,horizon,display,grammarDependency} = c.facts;
  const d = record(display), alternative = command(d?.alternativeStart), selected = command(d?.selectedStart);
  if (!Array.isArray(grammarDependency) || !grammarDependency.includes('average_of_forecasts')
      || !measured || horizon || !d || d.continued || !selected || !alternative || !Array.isArray(rank)
      || !Array.isArray(alternativeRank) || rank[0] !== alternativeRank[0] || !natural(rank[0])
      || !number(rank[1]) || !number(alternativeRank[1]) || !(rank[1]>alternativeRank[1])) return;
  const last=parts.at(-1);
  if (last?.kind!=='action' || last.verb!=='rank') return;
  const average = (start:Term, cells:number) => action('predict',{subject:noun('plan',{with:start}),
    object:noun('average',{article:'a',of:count('cell',cells)}),
    destination:{preposition:'across',term:noun('forecast',{modifier:'compared',plural:true})}});
  return sentences(...parts.slice(0,-2), action('tie',{subject:noun('plan',{modifier:'both'}),
    destination:{preposition:'on',term:noun('forecast',{modifier:'lowest'})}}),
    relate('while',average(selected,rank[1]),average(alternative,alternativeRank[1]),'comma'));
}

function queue(c: CapturedChoiceRationale, parts: readonly Clause[]):Clause|undefined {
  const estimated=meanForecast(c,parts);
  const rule=record(record(c.facts.display)?.clearingRule);
  if (!rule || !Array.isArray(c.facts.grammarDependency)
    || !c.facts.grammarDependency.includes('matching_line_rule_directions')
    || !natural(rule.minimum) || rule.minimum<2 || !Array.isArray(rule.directions)) return estimated;
  const axes: Term[]=[];
  for (const dir of rule.directions) {
    if (!Array.isArray(dir) || dir.length!==2 || !dir.every(x=>[-1,0,1].includes(x))
      || (dir[0]===0&&dir[1]===0)) return;
    axes.push(noun(!dir[0]?'row':!dir[1]?'column':dir[0]===dir[1]?'fallingDiagonal':'risingDiagonal',
      {plural:true, article:undefined}));
  }
  if (!axes.length) return;
  return sentences(...(estimated?.kind==='sentences'?estimated.clauses:parts),
    action('clear',{subject:noun('rule',{modifier:'measured'}),
      object:noun('line',{plural:true,article:undefined,of:{...count('cell',rule.minimum,undefined,'matching'),quantity:'at least'}}),
      destination:{preposition:'in',term:termList(...axes)}}));
}

function preview(c: CapturedChoiceRationale): Clause | undefined {
  const details = record(c.facts.preview), witness = record(details?.witness);
  const control = command(details?.command), to = details?.indicated, from = details?.from;
  if (!control || !point(to) || !point(from) || !witness || witness.command!==details?.command
    || details?.basis!=='observed_in_previous_level' || !natural(witness.epoch) || witness.epoch>=c.capturedAt.level
    || typeof witness.after!=='string' || !c.evidence.includes(witness.after)
    || [...to,...from].some(x=>x%2!==0)) return;
  const at = ([x,y]:[number,number]) => pixel([x/2,y/2]);
  return sentences(action('reach',{subject:noun('piece',{article:'a'}),object:noun('indicator',{modifier:'matching'}),
    tense:'past',destination:{preposition:'on',term:reference('level',witness.epoch)},instrument:control}),
    check(action('move',{subject:control,object:noun('piece',{location:at(from)}),
      destination:{preposition:'to',term:noun('indicator',{location:at(to)})}})));
}

// Refer back to visible pieces and controls once their positions are known.
// The earlier observation, rule exceptions and counterexamples are retained.
function recall(c:CapturedChoiceRationale,parts:readonly Clause[]): Clause | undefined {
  const f=c.facts,d=record(f.display),chosen=record(d?.chosen),earlier=record(d?.reference);
  if (!chosen || !point(chosen.point) || !natural(chosen.color) || !natural(d?.total)) return;
  const piece=noun('piece',{ink:chosen.color,location:pixel(chosen.point)});
  if (f.mode==='framed' && parts.length===3) {
    return sentences(action('have',{subject:piece, object:noun('frame',{modifier:'visible',article:'a'})}),
      ...(d.total>1?[action('have',{subject:count('piece',1,d.total),object:noun('frame',{article:'a'})})]:[]),
      check(action('advance',{subject:noun('click',{article:'this'}),object:noun('sequence')})));
  }
  if(f.mode!=='supported'||f.withColor!==false||f.candidates!==1||!natural(f.rules)||f.rules<2
    || !earlier || !point(earlier.point) || !natural(earlier.color)
    || !['previous','unchosen'].includes(String(f.relation)) || !d.referenceRef
    || !c.evidence.includes(String(d.referenceRef))) return;
  const remembered=noun('piece',{of:noun('board',{modifier:'earlier'}),ink:earlier.color,location:pixel(earlier.point)});
  const match=action('match',{subject:piece, object:noun('shape',{of:remembered})});
  const recall=f.relation==='unchosen' ? [action('select',{subject:such('SIC'),object:remembered,tense:'past',negative:true}),
    action('match',{subject:piece,object:noun('shape',{article:'its'})})] : [match];
  return sentences(...recall,...parts.slice(recall.length,-1),
    action('agree',{subject:count('rule',f.rules,undefined,'supported'), destination:{preposition:'on',term:noun('selection',{article:'this'})}}));
}

function parallelRows(c:CapturedChoiceRationale,parts:readonly Clause[]):Clause|undefined {
  const {lengths,routeLength,resets}=c.facts;
  if(!Array.isArray(lengths) || lengths.length<2 || !natural(routeLength) || !routeLength || !natural(resets)) return;
  const goal=parts.at(resets?-3:-2),last=parts.at(-1);
  if(goal?.kind!=='action'||goal.verb!=='complete'||last?.kind!=='action'||last.verb!=='require') return;
  const shortest=action('complete',{subject:noun('testedRoute',{modifier:'shortest'}),
    object:count('row',lengths.length,lengths.length),tense:'can',instrument:count('command',routeLength)});
  const lead=parts.slice(0,resets?-3:-2);
  return sentences(...lead, resets?relate('although',shortest,action('include',{subject:such('it'),object:noun('reset',{modifier:'possible'})}),'comma'):shortest);
}

function display(c:CapturedChoiceRationale,parts:readonly Clause[]):Clause|undefined {
  const rank=record(c.facts.ranking),runner=record(rank?.runner);
  if(!rank||!runner||!number(rank.score)||!number(runner.score)||rank.score<=runner.score) return;
  const leading=Math.round(rank.score*100), next=Math.round(runner.score*100);
  if(leading<=next) return;
  const revised=parts.map(clause=>{
    if(clause.kind!=='action')return clause;
    if(clause.verb==='rank' && clause.subject?.kind==='noun' && clause.subject.head==='comparison'
      && clause.instrument?.kind==='noun' && clause.instrument.head==='score') {
      const points=(subject:Term,n:number)=>action('have',{subject,object:noun('score',{modifier:'internal',article:'a',of:count('point',n)})});
      return relate('while',points(noun('setting',{modifier:'planned'}),leading),
        points(noun('setting',{modifier:'competing'}),next),'comma');
    }
    if((clause.verb==='activate'||clause.verb==='return') && clause.object?.kind==='list'
      && clause.object.items.length>1 && clause.object.items.every(t=>t.kind==='noun' && t.head==='control' && !!t.location)){
      const sites=clause.object.items.flatMap(t=>t.kind==='noun'&&t.location?[t.location]:[]);
      return {...clause,object:noun('control',{plural:true,location:termList(...sites)})};
    }
    if(clause.verb==='remain' && clause.state==='unconfirmed' && clause.object===undefined) {
      return action('remain',{subject:noun('activation',{of:noun('indicator',{modifier:'final'})}),state:'unconfirmed',
        destination:{preposition:'for',term:noun('setting',{article:'this'})}});
    }
    return clause;
  });
  return sentences(...revised);
}

function selection(parts:readonly Clause[]):Clause|undefined{
  const select=parts.find(a=>a.kind==='action'&&a.verb==='select');
  if(select?.kind!=='action'||select.purpose?.kind!=='action'||select.purpose.object?.kind!=='noun'
    ||select.purpose.object.head!=='movement'||!select.purpose.object.of)return;
  const revised=parts.map(part=>{
    if(part.kind==='action'&&part.verb==='require'&&part.subject?.kind==='noun'&&part.subject.head==='movement')
      return action('require',{subject:noun('movement',{modifier:'projected'}),object:noun('test',{article:'a',modifier:'new'})});
    if(part.kind==='link'&&part.relation==='when'&&part.lead.kind==='action'&&part.lead.verb==='be'
      &&part.lead.subject?.kind==='noun'&&part.lead.subject.head==='center'&&part.follow.kind==='action'
      &&part.follow.verb==='move'){
      return relate('if',{...part.lead,subject:noun('center',{of:noun('piece')})},
        {...part.follow,subject:noun('mark',{modifier:'selected'})});
    }
    return part;
  });
  return revised.some((v,i)=>v!==parts[i])?sentences(...revised):undefined;
}

/** Recompose only from facts bound to the pre-action certificate. The separate
 * continuation prefix is attached by choiceReasonClause. */
export function continuityReason(c: CapturedChoiceRationale):Clause|undefined {
  if (c.criterion==='input.encounter_order.input_order'||c.criterion==='input.encounter_order.larger_shape')return equalTrials(c);
  if (c.criterion==='column_detail.prepare')return drop(c);
  if (c.criterion==='prepared.recheck_witnessed_preview')return preview(c);
  if (c.clause.kind!=='sentences') return;
  const parts=c.clause.clauses;
  if (c.criterion.startsWith('queued_detail.'))return queue(c,parts);
  if (c.criterion.startsWith('occurrence_detail.'))return recall(c,parts);
  if (c.criterion.startsWith('prefix_detail.'))return parallelRows(c,parts);
  if (c.criterion==='display_detail.projected_activation_and_next_control')return display(c,parts);
  if (c.criterion==='linked_group.select_for_next_move')return selection(parts);
}

