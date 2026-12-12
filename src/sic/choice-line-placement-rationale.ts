import { choiceRationale } from './choice-rationale.ts';
import { linePlacementRationale as originalLineChoice, type LinePlacementFacts } from './choice-structure-rationales.ts';
import { action, cellGroup, check, count, input, noun, pair, sentences, site, termList, type Clause } from './reasoning-english.ts';

type Point = readonly [number, number];
export type LocatedLineFacts = LinePlacementFacts & {
  gridOrigin?: readonly number[];
  clickPoint?: Point;
  lineCells?: readonly Point[];
};
const cell = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1);
const pixel = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1, 'pixel');
const same = (a: readonly number[], b: readonly number[]) => a[0] === b[0] && a[1] === b[1];
const placement = (p: readonly number[]) => noun('placement', { location: cell(p) });
function markInk(roles: unknown, role: 'own' | 'other'): number | undefined {
  const r = roles as { colors?: { own?: string; other?: string; empty?: string } } | undefined;
  const values = r?.colors?.[role]?.split(',').filter(v => !r.colors!.empty?.split(',').includes(v)).map(Number);
  return values?.length === 1 && Number.isFinite(values[0]) ? values[0] : undefined;
}

/** The same selected placement and evidence; only its private explanation changes. */
export function linePlacementRationale(facts: LocatedLineFacts, evidence: readonly string[]) {
  const base = originalLineChoice(facts, evidence);
  const selected = facts.selected, chosen = placement(selected.point);
  const click = facts.clickPoint ? input(6, facts.clickPoint) : noun('click', { modifier: 'selected' });
  const grid = noun('grid', { modifier: 'active', ...(facts.gridOrigin ? { location: pixel(facts.gridOrigin) } : {}) });
  const ownInk = markInk(facts.markRoles, 'own'), otherInk = markInk(facts.markRoles, 'other');
  const own = noun('mark', { modifier: 'controlled', ...(ownInk === undefined ? {} : { ink: ownInk }), location: cell(selected.point) });
  const opposing = noun('mark', { modifier: 'opposing', ...(otherInk === undefined ? {} : { ink: otherInk }) });
  const lineDirection = facts.lineCells?.length ? facts.lineCells.every(p => p[0] === facts.lineCells![0]![0]) ? 'vertical' as const
    : facts.lineCells.every(p => p[1] === facts.lineCells![0]![1]) ? 'horizontal' as const : undefined : undefined;
  const clauses: Clause[] = [];
  if (facts.restoredRef) clauses.push(action('restore', { subject: noun('return', { of: noun('action', { modifier: 'earlier', evidenceActionRef: facts.restoredRef }) }), object: grid, tense: 'past' }));
  if (facts.needsConfirmation) {
    clauses.push(action('differ', { subject: grid, destination: { preposition: 'from', term: noun('grid', { modifier: 'earlier' }) } }));
    const candidate = facts.clickPoint ? noun('mark', {modifier:'controlled', ...(ownInk === undefined ? {} : {ink:ownInk})}) : own;
    clauses.push(check(action('preserve', { subject: pair(candidate, opposing), object: noun('role', { modifier: 'earlier', plural: true }) })));
  }
  if (facts.immediate || facts.ownLineLength > 1) {
    const earlier = facts.lineCells?.filter(p => !same(p, selected.point));
    if (earlier?.length) clauses.push(action('occupy', { subject: count('mark', earlier.length, undefined, 'matching'), object: termList(...earlier.map(cell)) }));
    clauses.push(action('complete', { subject: chosen, object: noun('line', { of: count('mark', facts.lineLength), ...(lineDirection ? { modifier: lineDirection } : {}) }), tense: 'should', destination: { preposition: 'in', term: grid } }));
  } else if (facts.vacant === 1) {
    clauses.push(action('remain', { subject: count('cell', 1, undefined, 'empty'), location: cell(selected.point), destination: { preposition: 'in', term: grid } }));
    clauses.push(action('fill', { subject: click, object: grid, tense: 'should' }));
  } else {
    if (facts.blocks) clauses.push(action('prevent', { subject: chosen, object: noun('completion', { of: noun('line', { modifier: 'opposing' }) }), tense: facts.needsConfirmation ? 'may' : 'should', destination: { preposition: 'on', term: noun('reply', { modifier: 'next' }) } }));
    const tied = facts.candidates.filter(p => p.value === selected.value);
    const equallyTried = tied.filter(p => p.attempts === selected.attempts);
    const sameWindows = equallyTried.filter(p => p.windows === selected.windows);
    const lessTried = tied.find(p => p.attempts > selected.attempts);
    const fewerLines = equallyTried.find(p => p.windows < selected.windows);
    if (tied.length > 1) clauses.push(action('tie', { subject: count('placement', tied.length, undefined, 'possible'), destination: { preposition: 'under', term: noun('reply', { modifier: 'modeled', plural: true }) } }));
    if (lessTried) {
      clauses.push(action('have', { subject: chosen, object: count('trial', selected.attempts, undefined, 'earlier') }));
      clauses.push(action('have', { subject: placement(lessTried.point), object: count('trial', lessTried.attempts, undefined, 'earlier') }));
      clauses.push(action('minimize', { subject: noun('selection'), object: noun('count', { of: noun('trial', { modifier: 'earlier', plural: true }) }) }));
    }
    if (fewerLines) {
      clauses.push(action('belong', { subject: noun('cell', { location: cell(selected.point) }), object: count('line', selected.windows, undefined, 'possible') }));
      clauses.push(action('belong', { subject: noun('cell', { location: cell(fewerLines.point) }), object: count('line', fewerLines.windows, undefined, 'possible') }));
    }
    if (sameWindows.length > 2) {
      // Retain the exact final tie, without naming the selected cell twice.
      const others = sameWindows.filter(p => !same(p.point,selected.point));
      clauses.push(action('rank',{subject:noun('boardOrder'),object:chosen,
        destination:{preposition:'before',term:cellGroup(...others.map(p=>cell(p.point)))}}));
    } else if (sameWindows.length > 1) clauses.push(action('rank', { subject: chosen, state: 'first', instrument: noun('boardOrder'), destination: { preposition: 'among', term: termList(...sameWindows.map(p => placement(p.point))) } }));
    if (tied.length === 1 && !facts.blocks) clauses.push(action('leave', { subject: chosen, object: noun('position', { modifier: 'best' }), tense: 'should', destination: { preposition: 'against', term: noun('reply', { modifier: 'modeled', plural: true }) } }));
    if (facts.strongestReply && facts.replyForecast === 'open' && tied.length > 1)
      clauses.push(action('remain',{subject:noun('completion',{of:noun('line')}),state:'open',
        destination:{preposition:'after',term:noun('reply',{modifier:'modeled',location:cell(facts.strongestReply)})}}));
    else if (facts.strongestReply) clauses.push(action('use', { subject: noun('comparison'), object: noun('reply', { modifier: 'modeled', location: cell(facts.strongestReply) }) }));
    if (facts.replyForecast === 'open' && !(facts.strongestReply && tied.length > 1)) clauses.push(action('remain', { subject: noun('completion', { of: noun('line') }), state: 'open', destination: { preposition: 'under', term: noun('reply', { modifier: 'modeled', plural: true }) } }));
  }
  if (facts.clickPoint) clauses.push(action('select', { subject: click, object: noun('cell', { location: cell(selected.point) }),
    ...(!facts.needsConfirmation ? {destination: { preposition: 'in' as const, term: grid }} : {}) }));
  const checks: Clause[] = [check(action('appear', { subject: own, destination: { preposition: 'in', term: grid } }))];
  if (facts.immediate || facts.ownLineLength > 1) {
    checks.push(check(action('complete', { subject: own, object: noun('line', { of: count('mark', facts.lineLength), ...(lineDirection ? { modifier: lineDirection } : {}), ...(facts.lineCells?.length ? { location: termList(...facts.lineCells.map(cell)) } : {}) }) })));
    checks.push(check(action('advance', { subject: noun('game') })));
  } else if (facts.vacant === 1) checks.push(check(action('appear', { subject: noun('grid', { modifier: 'new' }), destination: { preposition: 'after', term: noun('completion', { of: grid }) } })));
  else if (facts.strongestReply) checks.push(action('compare', { object: noun('reply', { modifier: 'returned' }), destination: { preposition: 'with', term: noun('reply', { modifier: 'modeled', location: cell(facts.strongestReply) }) } }));
  else checks.push(check(action('appear', { subject: opposing, destination: { preposition: 'in', term: noun('cell', { modifier: 'different' }) } })));
  if (facts.needsConfirmation) checks.push(check(action('preserve', { subject: pair(own, opposing), object: noun('role', { modifier: 'earlier', plural: true }) })));
  return choiceRationale(base.criterion, sentences(...clauses), { ...facts }, evidence, { goal: base.goal, expected: sentences(...checks) });
}

