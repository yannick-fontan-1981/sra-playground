import type { ActorRevisionRecoveryDetail, RevisionCell, RevisionReflector, RevisionRouteSearch } from './actor-revision-recovery-evidence.ts';
import { action, count, noun, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

const at = (cell: RevisionCell) => site(cell[0] + 1, cell[1] + 1);
const same = (a: RevisionCell, b: RevisionCell) => a[0] === b[0] && a[1] === b[1];
const sameArms = (a: RevisionReflector, b: RevisionReflector) => a.arms.every(axis => b.arms.some(other => same(axis, other)));
const validCell = (value: unknown): value is RevisionCell => Array.isArray(value) && value.length === 2
  && value.every(number => Number.isInteger(number) && number >= 0 && number < 64);
const cells = (value: unknown): value is readonly RevisionCell[] => Array.isArray(value) && value.every(validCell);
const references = (value: unknown): value is readonly string[] => Array.isArray(value) && value.length > 0
  && value.every(ref => typeof ref === 'string' && ref.length > 0);
const record = (value: unknown): Record<string, unknown> | undefined => value !== null && typeof value === 'object'
  && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
const nonnegative = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;
function reflector(value: unknown): value is RevisionReflector {
  const item = record(value);
  return !!item && validCell(item.at) && Array.isArray(item.arms) && item.arms.length === 2
    && item.arms.every(axis => Array.isArray(axis) && axis.length === 2
      && axis.every(Number.isInteger) && Math.abs(axis[0]) + Math.abs(axis[1]) === 1)
    && item.arms[0][0] * item.arms[1][0] + item.arms[0][1] * item.arms[1][1] === 0;
}
function search(value: unknown): value is RevisionRouteSearch {
  const item = record(value);
  return !!item && typeof item.observation === 'string' && cells(item.actors) && cells(item.reflectors)
    && cells(item.goals) && nonnegative(item.returnedMoves) && typeof item.atDestinations === 'boolean'
    && Array.isArray(item.attempts) && item.attempts.every(value => {
      const attempt = record(value);
      return !!attempt && nonnegative(attempt.maxNodes) && Number(attempt.maxNodes) > 0
        && typeof attempt.cancelAdjacentSubjects === 'boolean' && nonnegative(attempt.returnedMoves)
        && ['route_found', 'at_destinations', 'model_exhausted', 'state_limit', 'interrupted'].includes(String(attempt.result))
        && (attempt.result === 'route_found' ? attempt.returnedMoves > 0 : attempt.returnedMoves === 0);
    });
}
/** Optional detail is accepted only in its native typed form. Serialized mirror
 * keys, legacy prose and the later reset return are not inputs to this composer. */
function detail(value: unknown): ActorRevisionRecoveryDetail | undefined {
  const item = record(value), baseline = record(item?.baseline), current = record(item?.current), grid = record(item?.grid);
  if (item?.schema !== 'sic.actor-revision-recovery.v1' || !baseline || !current || !grid
    || !validCell(grid.phase) || !nonnegative(grid.pitch) || grid.pitch < 1
    || typeof baseline.observation !== 'string' || typeof current.observation !== 'string'
    || !Array.isArray(baseline.reflectors) || !baseline.reflectors.length || !baseline.reflectors.every(reflector)
    || !Array.isArray(current.reflectors) || !current.reflectors.length || !current.reflectors.every(reflector)
    || !nonnegative(item.checkedArrangements) || item.checkedArrangements < 2 || !cells(item.goals)
    || !Array.isArray(item.searches) || !item.searches.every(search)
    || !Array.isArray(item.gateLaws) || !item.gateLaws.length || !item.gateLaws.every(value => {
      const law = record(value);
      return !!law && validCell(law.control) && validCell(law.passage) && typeof law.closedWhenOccupied === 'boolean'
        && typeof law.provisional === 'boolean' && references(law.evidence)
        && (law.pistonAxis === undefined || Array.isArray(law.pistonAxis) && law.pistonAxis.length === 2
          && law.pistonAxis.every(Number.isInteger) && Math.abs(law.pistonAxis[0]) + Math.abs(law.pistonAxis[1]) === 1);
    })) return;
  return item as unknown as ActorRevisionRecoveryDetail;
}

function reflectorChange(before: readonly RevisionReflector[], after: readonly RevisionReflector[]): Clause | undefined {
  if (before.length === after.length && before.every(left => after.some(right => same(left.at, right.at) && sameArms(left, right)))) return;
  // When the visible directions differ, name them at their actual positions.
  // No stable identity is inferred between visually identical reflectors.
  if (![...before, ...after].every(item => sameArms(before[0]!, item))) {
    const directions = (item: RevisionReflector, tense: 'past' | 'present'): Clause => action('point', {
      subject: noun('reflector', { location: at(item.at) }), tense, destination: { preposition: 'in', term: termList(...item.arms.map(axis =>
        noun('direction', { modifier: axis[0] > 0 ? 'rightward' : axis[0] < 0 ? 'leftward' : axis[1] > 0 ? 'downward' : 'upward' }))) } });
    return sentences(...before.map(item => directions(item, 'past')), ...after.map(item => directions(item, 'present')));
  }
  if (before.length === 1 && after.length === 1) return action('move', { subject: noun('reflector'),
    origin: at(before[0]!.at), destination: { preposition: 'to', term: at(after[0]!.at) }, tense: 'past' });
  // Sets avoid claiming an individual pairing between identical reflectors.
  return sentences(action('be', { subject: noun('reflector', { ...(before.length > 1 ? { plural: true as const } : {}) }),
    location: termList(...before.map(item => at(item.at))), tense: 'past' }),
  action('be', { subject: noun('reflector', { ...(after.length > 1 ? { plural: true as const } : {}) }), location: termList(...after.map(item => at(item.at))) }));
}

export function actorRevisionRecoveryCause(facts: Readonly<Record<string, unknown>>): Clause | undefined {
  const value = detail(facts.revisionDetail);
  if (!value || facts.reason !== 'revision_restart' || facts.checked !== value.checkedArrangements
    || facts.laws !== value.gateLaws.length) return;
  const changed = reflectorChange(value.baseline.reflectors, value.current.reflectors);
  if (!changed) return;
  const completeSearches = value.searches.length === value.checkedArrangements && value.searches.every(search =>
    search.returnedMoves === 0 && !search.atDestinations && search.attempts.length > 0
    && search.attempts.every(attempt => ['model_exhausted', 'state_limit'].includes(attempt.result)));
  const limits = value.searches.flatMap(search => search.attempts).filter(attempt => attempt.result === 'state_limit').length;
  const clauses: Clause[] = [changed];
  if (completeSearches) clauses.push(action('find', { subject: such('SIC'), object: noun('route', { article: 'a' }),
    negative: true, tense: 'past', destination: { preposition: 'among', term: count('arrangement', value.checkedArrangements, undefined, 'tested') },
    instrument: noun('rule', { modifier: value.gateLaws.some(law => law.provisional) ? 'retained' : 'measured', plural: true }) }));
  else clauses.push(action('test', { subject: such('SIC'), object: count('arrangement', value.checkedArrangements), tense: 'past' }),
    action('have', { subject: such('SIC'), object: noun('plan', { article: 'no', modifier: 'remaining' }) }));
  if (limits) clauses.push(action('reach', { subject: count('search', limits), object: noun('limit', { modifier: 'search' }), tense: 'past' }));
  for (const law of value.gateLaws) {
    const mark = noun('mark', { location: at(law.control) });
    const passage = noun('passage', { location: at(law.passage) });
    if (law.provisional) {
      // This native branch measured closure under occupancy only. The covered
      // opposite phase was never observed and must not become a confirmed law.
      if (!law.closedWhenOccupied) return;
      clauses.push(relate('while', action('be', { subject: passage, state: 'closed', tense: 'past' }),
        action('be', { subject: mark, state: 'occupied', tense: 'past' })),
      action('verify', { subject: such('SIC'), object: noun('opening', { of: passage }), negative: true, tense: 'past',
        destination: { preposition: 'after', term: noun('release', { of: mark }) } }));
    } else clauses.push(relate('while', action('stay', { subject: passage, state: 'open' }),
      action('stay', { subject: mark, state: law.closedWhenOccupied ? 'empty' : 'occupied' })));
  }
  clauses.push(action('keep', { subject: such('SIC'), object: noun('rule', value.gateLaws.length > 1
    ? { article: 'these', plural: true } : { article: 'this' }),
    destination: { preposition: 'for', term: noun('search', { modifier: 'next' }) } }));
  return sentences(...clauses);
}
