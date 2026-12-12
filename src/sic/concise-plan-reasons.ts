import { choiceReasonClause, type CapturedChoiceRationale as Choice } from './choice-rationale.ts';
import { action, color, count, input, noun, pair, reference, relate, sentences, site, termList,
  type Clause, type Term } from './reasoning-english.ts';

type Point = readonly [number, number];
type Box = readonly [number, number, number, number];
type Statement = Extract<Clause, {kind: 'action'}>;
const isAction = (c: Clause | undefined, v: Statement['verb']): c is Statement =>
  c?.kind === 'action' && !c.negative && c.verb === v;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const pixel = ([x,y]: Point) => site(x + 1, y + 1, 'pixel');
const direction = (cmd: string) => /^ACTION[1-4]$/.test(cmd) ? input(Number(cmd.slice(6))) : undefined;
const prior = (c: Choice): Clause[] => c.continuation ? [action('support', {
  subject: noun('return', {of: reference('action', c.continuation.action)}), tense: 'past',
  object: noun('prediction', {modifier:'earlier'}) })] : [];

// A queue model can have several equally good futures. Retain the shared
// command, one concrete duel and both horizons. Never recast a tie as a
// selected reinforcement or treat the hypothesized legend as an observation.
function tiedEncounter(c: Choice, parts: readonly Clause[]) {
  const f = c.facts as unknown as {
    engage: boolean; known: boolean; final: boolean; cost: number; survivors: number;
    own: number[]; enemy: number[]; followingTypes: number[];
    candidates: {cost:number; survivors:number; kind:string}[];
    forecast: {phase:string; queue:number[]; enemy:number[]; quota:number};
    clarity: {ownSites:Point[]; enemySites:Point[]; lineup:{type:number; controlledInk:number; opposingInk:number}[]};
    hypotheses: {engage_prior:string}; trace: {outcome:string}[];
  };
  const [model, encounter, next, last, first] = parts, agree = parts.at(-2), options = parts.at(-1);
  const tied = f.candidates.filter(p => p.cost === f.cost && p.survivors === f.survivors);
  if (c.continuation || !f.engage || f.known || f.final || f.forecast.phase !== 'RECRUIT'
    || f.forecast.enemy.length || f.forecast.queue.length !== 1 || !(f.forecast.quota > 0)
    || tied.length < 2 || !tied.every(p => p.kind === 'engage') || f.trace[0]?.outcome !== 'RIGHT'
    || !isAction(agree, 'agree') || !same(agree.subject, count('plan', tied.length, undefined, 'tied'))
    || agree.destination?.term.kind !== 'input' || 'ACTION' + agree.destination.term.command !== f.hypotheses.engage_prior
    || !isAction(options,'include') || !isAction(model,'use') || !same(model.subject, noun('model',{modifier:'conditional'}))
    || !isAction(encounter,'compare') || !same(encounter.object, pair(count('piece', f.own.length, undefined, 'controlled'),
      count('piece', f.enemy.length, undefined, 'opposing')))
    || !isAction(next,'project') || !same(next.object, count('piece',f.forecast.queue.length,undefined,'remaining'))
    || !isAction(last,'project') || !same(last.object, count('piece',f.survivors,undefined,'remaining'))
    || first?.kind !== 'link' || first.relation !== 'while' || !isAction(first.lead,'remove') || !isAction(first.follow,'remain')
    || first.lead.tense !== 'would' || first.follow.tense !== 'would') return;
  const map = new Map(f.clarity.lineup.map(item => [item.type,item]));
  const own = (t:number) => map.get(t)!.controlledInk;
  const survivor = own(f.forecast.queue[0]!);
  const check = c.expected?.kind === 'sentences' && c.expected.clauses[1];
  if (!check || check.kind !== 'test' || !isAction(check.prediction,'match')
    || !same(check.prediction.object, noun('sequence',{of:termList(color(survivor))}))
    || map.size !== f.clarity.lineup.length
    || !same(first.lead.object,noun('piece',{modifier:'controlled',ink:own(f.own[0]!),location:pixel(f.clarity.ownSites[0]!)}))
    || !same(first.follow.subject,noun('piece',{modifier:'opposing',ink:map.get(f.enemy[0]!)!.opposingInk,location:pixel(f.clarity.enemySites[0]!)}))
    || !same(options.object,termList(...f.followingTypes.map(t => color(own(t)))))) return;
  return sentences(agree, model, first, {...next, object:{...count('piece',1), ink:survivor}}, options, last);
}

// An outline can temporarily need a dimension which differs from the
// destination. Distinguish the immediate resize, the intermediate color
// contact and the later source. Check still gives the complete geometry.
function temporarySize(c: Choice, parts: readonly Clause[]) {
  const f = c.facts as unknown as {
    knownEffect:boolean; effect:string; selecting:boolean; finalCovered:boolean;
    color:number; nextColor:number; finalColor:number; markers:number;
    nextContact:string; contactIn:number; requiredColorContactIn:number; remainingMoves:number;
    display:{command:string; materialRevision:unknown; nextContactPiece:{color:number};
      temporaryFit:{kind:string; axis:number; edge:Point; source:{box:Box;color:number}; moves:number; restoreIn:number;
        projected:Box; restored:Box}};
    before:{active:number;pieces:{shape:{box:Box};color:number}[]};
    expected:{active:number;pieces:{shape:{box:Box};color:number}[]};
    final:{shape:{box:Box};color:number};
  };
  const {temporaryFit: fit, command, nextContactPiece: intermediate} = f.display;
  const cmd = direction(command), start = f.before.pieces[f.before.active]!, end = f.expected.pieces[f.expected.active]!;
  if (!cmd || f.selecting || !f.knownEffect || f.effect !== 'shape' || !f.finalCovered || f.display.materialRevision
    || f.nextContact !== 'material' || fit.kind !== 'acquire' || !(fit.axis === 0 || fit.axis === 1)
    || f.before.active !== f.expected.active || f.color !== start.color || f.nextColor !== f.color || end.color !== f.color
    || f.finalColor !== fit.source.color || f.final.color !== f.finalColor || intermediate.color === f.finalColor
    || ![f.contactIn,fit.moves,fit.restoreIn,f.remainingMoves].every(natural) || !(f.contactIn > 0 && f.contactIn < fit.moves
      && fit.moves === f.requiredColorContactIn && fit.moves < fit.restoreIn && fit.restoreIn <= f.remainingMoves)
    || !fit.edge.every((value,i) => value >= fit.source.box[i]! && value <= fit.source.box[i+2]!
      && value >= fit.projected[i]! && value <= fit.projected[i+2]!)) return;
  const span = (b: Box, i: number) => b[i+2]! - b[i]! + 1;
  const size = fit.axis === 0 ? 'width' : 'height';
  const resize = parts.find(p => isAction(p,'change') && p.object?.kind === 'noun' && p.object.head === size);
  const placement = parts.find(p => isAction(p,'prepare'));
  const touch = parts.find(p => isAction(p,'use'));
  const spanAfter = span(end.shape.box,fit.axis);
  if (!isAction(resize,'change') || !same(resize.origin,count('pixel',span(start.shape.box,fit.axis)))
    || resize.tense !== 'can' || !same(resize.destination?.term,count('pixel',spanAfter))
    || !isAction(touch,'use') || !same(touch.object,noun(size,{article:'a',modifier:'temporary',of:count('pixel',spanAfter)}))
    || !isAction(touch.purpose,'touch') || !same(touch.purpose.location,pixel(fit.edge))
    || !same(touch.purpose.object,noun('source',{ink:f.finalColor}))
    || !isAction(placement,'prepare') || !isAction(placement.purpose,'cover')
    || !same(placement.purpose.object,{...count('mark',f.markers,undefined,'assigned'),ink:f.finalColor})
    || spanAfter === span(f.final.shape.box,fit.axis) || ![0,1].every(i => span(fit.projected,i) === span(end.shape.box,i)
      && span(fit.restored,i) === span(f.final.shape.box,i))) return;
  return sentences({...resize, subject:cmd, object:noun(size,{of:noun('outline',{ink:f.color})})},
    ...prior(c), action('become',{subject:noun('outline',{article:'this'}),tense:'can',
      object:color(intermediate.color),destination:{preposition:'after',term:count('move',f.contactIn)},
      location:noun('contact',{modifier:'next'})}),
    {...touch, purpose:{...touch.purpose,destination:{preposition:'after',term:count('move',fit.moves)}}},
    action('restore',{subject:noun('contact',{article:'a',modifier:'later'}), tense:'can',
      object:noun('dimension',{modifier:'final',plural:true})}), placement);
}

// Keep the competing first input and the actual deciding metric. The
// selected placement is later than this move. It can clear nothing itself.
function queuedPlacement(c: Choice, parts: readonly Clause[]) {
  const f = c.facts as unknown as {
    phase:string; measured:boolean; ambiguity:number; control:string; grammarDependency:string[];
    currentColumn:number; nextColumn:number; placementColumn:number; beforeValues:number[]; afterValues:number[];
    rank:[number,number,number]; alternativeRank:[number,number,number];
    display:{continued:boolean;input:string; selectedStart:string; alternativeStart:string; immediateClears:number[];
      rows:number[]; lookedAheadGroups:number; clearingRule:{minimum:number;directions:Point[]}};
  };
  const {rank:a,alternativeRank:b,display:d} = f;
  const first = direction(d.input), other = direction(d.alternativeStart), reorder = f.control === 'reorder';
  const [move,clear,,forecast,contrast] = parts;
  if (!first || !other || d.continued || c.continuation || !f.measured || f.phase !== 'prepare' || f.ambiguity !== (reorder ? 1 : 0)
    || d.selectedStart !== d.input || d.alternativeStart === d.input || !same(d.immediateClears,[0])
    || !isAction(move, reorder ? 'change' : 'move') || !same(move.subject,first)
    || !isAction(clear,'clear') || !isAction(forecast,'predict') || !same(forecast.extent,count('group',d.lookedAheadGroups,undefined,'visible'))
    || !same(forecast.object,noun('removal',{of:count('cell',a[0])}))
    || !natural(d.lookedAheadGroups) || d.lookedAheadGroups < 2 || !natural(a[0]) || !natural(b[0])
    || a[0] < b[0] || a[0] > a[1] || b[0] > b[1] || !natural(a[1]) || !natural(b[1])
    || ![f.currentColumn,f.nextColumn,f.placementColumn].every(natural) || d.rows.length !== f.beforeValues.length
    || d.rows.length !== f.afterValues.length || !d.rows.length || d.rows[0] !== 0
    || !f.grammarDependency.includes('matching_line_rule_directions') || d.clearingRule.minimum < 2) return;
  const column = (i:number) => reference('column', i+1);
  const group = noun('group',{of:count('cell',d.rows.length),location:column(f.currentColumn)});
  const place = {purpose:action('prepare',{object:noun('placement',{article:'a'}),destination:{
    preposition:'in',term:column(f.placementColumn)}})};
  let lead: Clause;
  if (reorder) {
    if (c.criterion !== 'queued_detail.prepare_named_order' || f.currentColumn !== f.nextColumn
      || !same(move.origin,termList(...f.beforeValues.map(color))) || !same(move.destination?.term,termList(...f.afterValues.map(color)))
      || !same([...f.beforeValues].sort(),[...f.afterValues].sort()) || same(f.beforeValues,f.afterValues)) return;
    lead = {...move, object:noun('order',{of:group}), ...place};
  } else {
    if (c.criterion !== 'queued_detail.prepare_named_column' || f.control !== 'translate'
      || f.currentColumn === f.nextColumn || !same(f.beforeValues,f.afterValues)
      || !same(move.destination?.term,noun('column',{location:site(f.nextColumn+1,1)}))) return;
    lead = {...move,object:group,destination:{preposition:'to',term:column(f.nextColumn)},...place};
  }
  const baseline = action('clear',{subject:noun('placement',{article:'this'}),tense:'should',
    object:{...count('cell',0),quantity:'no'}});
  const estimate = (cmd:Term, n:number, mean=false) => action('predict',{
    subject:mean ? noun('plan',{with:cmd}) : noun('forecast',{modifier:'lowest',with:cmd}),
    object:mean ? noun('average',{article:'a',of:count('cell',n)}) : noun('removal',{of:count('cell',n)})});
  let comparison:Clause[];
  if (a[0] === b[0]) {
    if (!isAction(contrast,'tie') || a[1] <= b[1] || !f.grammarDependency.includes('average_of_forecasts')) return;
    comparison = [action('predict',{subject:noun('forecast',{modifier:'lowest',of:noun('plan',{article:'each'})}),
      object:forecast.object,extent:forecast.extent}), relate('while',estimate(first,a[1],true),estimate(other,b[1],true),'comma')];
  } else {
    if (!isAction(contrast,'predict') || !same(contrast.object,noun('removal',{of:count('cell',b[0])}))) return;
    comparison = [relate('while',{...estimate(first,a[0]),extent:forecast.extent},estimate(other,b[0]),'comma')];
  }
  const original = choiceReasonClause(c);
  const rule = original.kind === 'sentences' ? original.clauses.at(-1) : undefined;
  if (!isAction(rule,'clear') || !same(rule.subject,noun('rule',{modifier:'measured'}))) return;
  return sentences(lead,baseline,...comparison,rule);
}

// Combine overlapping pairs only if they refer to the same unladen
// approach and exactly the same protective square, including the boundary.
function protectedApproach(c: Choice, parts: readonly Clause[]) {
  const f = c.facts as unknown as {
    command:string; phase:string; held:unknown; movedTogether:boolean;
    guarded:{held:unknown;afterHeld:unknown;revised:boolean; next:{role:string;after:number;at:Point};
      banks:number[]; afterBanks:number[]; protectedPairs:number; hazards:Point[]; separatedPairs:number; radius:number;remaining:number};
    display:{cargo:{ink:number; centers:Point[]}[]; nextPickup:number; newPlan:boolean; beforeActor:Point; afterActor:Point;
      guardSquare:Box; guardRadius:number; next:{role:string;expected:{held:number;actor:Point}}};
  };
  const {guarded:g,display:d} = f;
  const [approach,reach] = parts, protections = parts.filter(p => isAction(p,'keep')), cmd = direction(f.command);
  if (f.phase !== 'move' || f.held !== null || f.movedTogether || !cmd || g.held !== null || g.afterHeld !== null
    || g.revised || g.separatedPairs || !same(g.banks,g.afterBanks) || g.next.role !== 'take'
    || d.next.role !== 'take' || d.next.expected.held !== d.nextPickup || !same(g.next.at,d.next.expected.actor)
    || g.protectedPairs !== protections.length || g.protectedPairs !== g.hazards.length || protections.length < 2
    || g.radius !== d.guardRadius || !natural(g.radius) || !natural(g.next.after) || !g.next.after
    || !isAction(approach,'require') || !same(approach.object,count('move',g.next.after)) || !isAction(reach,'reach')
    || !same(reach.object,pixel(d.afterActor)) || same(d.beforeActor,d.afterActor)
    || !same(d.guardSquare,[...d.afterActor.map(x => x-g.radius),...d.afterActor.map(x => x+g.radius)])) return;
  const objects = d.cargo.map(({ink,centers},i) => {
    const p = centers[g.banks[i]!]!;
    if (!p.every((x,j) => Math.abs(d.afterActor[j]!-x) <= g.radius)) return;
    return noun('object',{ink,location:pixel(p)});
  });
  const target = objects[d.nextPickup];
  const square = noun('square',{of:noun('carrier',{location:pixel(d.afterActor)})});
  if (target?.kind !== 'noun' || !natural(target.ink!) || d.cargo.filter(o => o.ink === target.ink).length !== 1
    || !objects.every(Boolean) || !same(approach.subject,noun('approach',{of:target}))
    || new Set(objects.map(o => JSON.stringify(o))).size !== objects.length
    || new Set(g.hazards.flat()).size !== objects.length
    || !g.hazards.every(p => p.includes(d.nextPickup)) || new Set(g.hazards.map(p => [...p].sort().join(','))).size !== g.hazards.length || !g.hazards.every(([a,b],i) => {
      const p = protections[i];
      return a !== b && objects[a] && objects[b] && isAction(p,'keep') && isAction(p.purpose,'protect')
        && same(p.object,pair(objects[a]!,objects[b]!)) && p.destination?.preposition === 'within'
        && same(p.destination.term,square);
    })) return;
  const remaining = parts[2+protections.length], shortest = parts[3+protections.length];
  if (!isAction(remaining,'have') || !same(remaining.object,count('command',g.remaining,undefined,'remaining'))
    || (d.newPlan ? !isAction(shortest,'require') : !!shortest)) return;
  return sentences(action('move',{subject:cmd, tense:'should', object:noun('carrier'),
      destination:{preposition:'to',term:reach.object!},purpose:action('approach',{object:target})}),
    ...prior(c), {...approach,subject:noun('approach',{article:'this'})},
    action('extend',{subject:noun('square',{modifier:'protected'}),object:count('pixel',g.radius),
      origin:noun('carrier'),along:noun('axis',{article:'each'})}),
    action('stay',{subject:termList(noun('object',{ink:target.ink}),...objects.filter((o):o is Term => !!o && o !== target)),
      tense:'should',destination:{preposition:'within',term:noun('square',{article:'this'})},
      purpose:action('protect',{object:count('pair',g.protectedPairs,g.protectedPairs)})}),
    remaining, ...(shortest ? [shortest] : []));
}

/** Called only after the native certificate has passed the common checks.
 * Each alternative uses pre-command facts and typed clauses, never the return. */
export function shortPlanReason(c: Choice): Clause | undefined {
  if (!c.expected || c.clause.kind !== 'sentences' || !c.evidence.length) return;
  const p = c.continuation;
  if (p ? p.matched !== true || p.action !== c.capturedAt.sequence || p.observationRef !== c.capturedAt.observationRef
    : !c.evidence.includes(c.capturedAt.observationRef)) return;
  switch (c.criterion) {
    case 'marker_stop.contact_shape_on_selected_route': return temporarySize(c,c.clause.clauses);
    case 'queued_detail.prepare_named_column':
    case 'queued_detail.prepare_named_order': return queuedPlacement(c,c.clause.clauses);
    case 'carry_identity.move.next_obligation': return protectedApproach(c,c.clause.clauses);
    case 'encounters.clarity_immediate_then_final_order': return tiedEncounter(c,c.clause.clauses);
  }
}
