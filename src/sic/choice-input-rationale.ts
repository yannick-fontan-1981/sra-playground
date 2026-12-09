import { choiceRationale } from './choice-rationale.ts';
import { action, compareTerms, count, input, noun, relate, sentences, type Clause, type Term } from './reasoning-english.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';

type Target = { marker: boolean; repeated: boolean; markerDistanceToCenter?: number; shape?: { color: number; area: number } };
export function commandTerm(key: string): Term | undefined {
  const found = /^ACTION(\d+)(?::(\d+),(\d+))?$/.exec(key);
  if (!found) return;
  return input(Number(found[1]), found[2] === undefined ? undefined : [Number(found[2]), Number(found[3])]);
}

/** The frontier selector supplies the comparison it actually used. No ranking
 * is rerun and no return of the selected command is inspected here. */
export function inputChoiceRationale(choice: ObservedCommandChoice, depth: number,
  change: { readonly action: string; readonly evidence: string } | null | undefined,
  candidates: ReadonlyMap<string, Target> | undefined, evidence: readonly string[]) {
  const probe = commandTerm(choice.probe), alternate = choice.alternative && commandTerm(choice.alternative);
  if (!probe || choice.alternative && !alternate) return;
  const target = depth === 0 ? candidates?.get(choice.probe) : undefined;
  const peer = depth === 0 && choice.alternative ? candidates?.get(choice.alternative) : undefined;
  const goal = action(depth ? 'prepare' : 'test', { object: noun('effect', { of: probe }) });
  const unknown = action('require', { subject: noun('effect', { of: probe }), object: noun('measurement'),
    destination: { preposition: 'at', term: noun('arrangement', { modifier: 'current' }) } });
  // Use the observation's arrangement only for a direct probe. A route is a
  // preparation for the nearest *known* arrangement with an untested input.
  const location = depth ? relate('so', action('have', { subject: noun('arrangement', { modifier: 'nearest' }),
    object: noun('inputValue', { modifier: 'untested', of: probe }) }),
    action('require', { subject: noun('test', { of: probe }), object: count('step', depth, undefined, 'observed') })) : unknown;
  let rank: Clause;
  let criterion = 'input.' + choice.criterion;
  if (choice.criterion === 'only') {
    rank = action('have', { subject: noun('comparison'), object: count('inputValue', 1, undefined, 'remaining') });
  } else if (choice.criterion === 'deferred') {
    const previous = change && commandTerm(change.action);
    if (!previous || !alternate) return;
    rank = sentences(action('change', { subject: previous, object: noun('board'), tense: 'past' }),
      relate('so', action('reverse', { subject: alternate, object: noun('change'), tense: 'may' }),
        action('rank', { subject: probe, state: 'first', destination: { preposition: 'before', term: alternate } })));
  } else if (choice.criterion === 'fewer_returns') {
    if (!alternate) return;
    rank = relate('because', action('rank', { subject: probe, state: 'first', destination: { preposition: 'before', term: alternate } }),
      compareTerms(count('test', choice.witnessedReturns), 'is less than', count('test', choice.alternativeReturns)));
  } else {
    const equal = compareTerms(count('test', choice.witnessedReturns), 'equals', count('test', choice.alternativeReturns));
    const nearer = target?.markerDistanceToCenter !== undefined && peer?.markerDistanceToCenter !== undefined
      && target.markerDistanceToCenter < peer.markerDistanceToCenter;
    const larger = target?.shape && peer?.shape && !target.repeated && !peer.repeated && !target.marker && !peer.marker
      && target.shape.area > peer.shape.area;
    const tiebreak: Clause = nearer
      ? action('minimize', { subject: probe, object: noun('distance', { of: noun('mark') }),
        destination: { preposition: 'to', term: noun('center', { of: noun('board') }) } })
      : larger ? compareTerms(count('pixel', target.shape!.area), 'exceeds', count('pixel', peer!.shape!.area))
      : action('rank', { subject: probe, state: 'first', instrument: noun('order', { of: noun('inputValue') }) });
    criterion += nearer ? '.central_mark' : larger ? '.larger_shape' : '.input_order';
    rank = sentences(equal, tiebreak);
  }
  return choiceRationale(criterion, sentences(location, rank),
    { comparison: choice, depth, target: target ?? null, peer: peer ?? null, previousChange: change ?? null },
    [...evidence, ...(choice.evidence ?? []), ...(change ? [change.evidence] : [])], { goal });
}
