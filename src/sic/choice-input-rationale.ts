import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';

type Edge = { action: string; destination: string | null; evidence: string };
export type RectangleTest = { source: string; arrival?: Edge & { from: string }; inks?: number[]; key: Edge; clicks: Edge[]; peers: readonly (readonly [number,number,number,number])[] };
type Target = { marker: boolean; repeated: boolean; markerDistanceToCenter?: number; shape?: { color: number; area: number }; box?: readonly [number, number, number, number] | null };
export function commandTerm(key: string): Term | undefined {
  const found = /^ACTION(\d+)(?::(\d+),(\d+))?$/.exec(key);
  if (!found) return;
  return input(Number(found[1]), found[2] === undefined ? undefined : [Number(found[2]), Number(found[3])]);
}

/** The frontier selector supplies the comparison it actually used. No ranking
 * is rerun and no return of the selected command is inspected here. */
export function inputChoiceRationale(choice: ObservedCommandChoice, depth: number,
  change: { readonly action: string; readonly evidence: string } | null | undefined,
  candidates: ReadonlyMap<string, Target> | undefined, evidence: readonly string[], group?: RectangleTest) {
  const probe = commandTerm(choice.probe), alternate = choice.alternative && commandTerm(choice.alternative);
  if (!probe || choice.alternative && !alternate) return;
  const target = depth === 0 ? candidates?.get(choice.probe) : undefined;
  const peer = depth === 0 && choice.alternative ? candidates?.get(choice.alternative) : undefined;
  const key = group && commandTerm(group.key.action);
  const rectangle = group && key && depth === 0 && probe.kind === 'input' && probe.point && target?.repeated && target.box
    && group.peers.length && group.clicks.length === 4 && new Set(group.clicks.map(edge => edge.action)).size === 4
    && group.clicks.every(edge => edge.action.startsWith('ACTION6:')) && /^ACTION[1-5]$/.test(group.key.action)
    && [group.key, ...group.clicks].every(edge => edge.destination === group.source && evidence.includes(edge.evidence))
    ? group : undefined;
  const arrival = rectangle?.arrival;
  const order = (s: string) => /^(.*:epoch:\d+):revision:(\d+):frame:/.exec(s);
  const original = rectangle && order(rectangle.key.evidence);
  const back = arrival && order(arrival.evidence);
  const returnedBy = arrival && original && back && original[1] === back[1] && Number(original[2]) < Number(back[2])
    && evidence.includes(arrival.evidence) && rectangle && arrival.destination === rectangle.source && arrival.from !== rectangle.source
    ? commandTerm(arrival.action) : undefined;
  const mixed = rectangle?.inks && rectangle.inks.length === rectangle.peers.length && target?.shape
    && rectangle.inks.some(ink => ink !== target.shape!.color);
  const address = (term: Term) => term.kind === 'input' && term.point
    ? noun('click', { article: 'a', location: site(term.point[0]+1, term.point[1]+1, 'pixel') }) : term;
  const goal = action(depth ? 'prepare' : 'test', { object: noun('effect', { of: probe }) });
  const shape = (candidate: Target, command: Term, larger = false) => noun('shape', { ink: candidate.shape?.color,
    ...(larger ? { modifier: 'larger' as const } : {}),
    ...(command.kind === 'input' && command.point ? { location: site(command.point[0] + 1, command.point[1] + 1, 'pixel') } : {}) });
  const unknown = action('be', { subject: noun('effect', { of: target?.shape && probe.kind === 'input' ? input(probe.command) : probe,
      ...(target?.shape ? { location: shape(target, probe) } : {}) }), state: 'unknown',
    destination: { preposition: 'in', term: noun('arrangement', { article: 'this' }) } });
  // Use the observation's arrangement only for a direct probe. A route is a
  // preparation for the nearest *known* arrangement with an untested input.
  const location = depth ? relate('so', action('have', { subject: noun('arrangement', { modifier: 'nearest' }),
    object: noun('inputValue', { modifier: 'untested', of: probe }) }),
    action('require', { subject: noun('test', { of: probe }), object: count('step', depth, undefined, 'observed') })) : unknown;
  const reason = rectangle && key ? relate('so', returnedBy ? sentences(
    action('restore', { subject: returnedBy.kind === 'input' && returnedBy.point
      ? noun('click', { location:site(returnedBy.point[0]+1,returnedBy.point[1]+1,'pixel') }) : returnedBy, object: noun('layout', { modifier: 'earlier' }), tense: 'past' }),
    action('leave', { subject: key, object: noun('layout', { article: 'this' }), state: 'unchanged', tense: 'past',
      destination: { preposition: 'on', term: noun('visit', { article: 'a', modifier: 'earlier' }) } }),
    action('leave', { subject: count('click', rectangle.clicks.length), object: noun('layout', { article: 'this' }),
      state: 'unchanged', tense: 'past' }))
    : action('leave', { subject: pair(key, count('click', rectangle.clicks.length, undefined, 'earlier')),
    object: noun('board', { article: 'this', modifier: 'settled' }), state: 'unchanged', tense: 'past' }),
    action('test', { subject: such('SIC'), object: noun('shape', { modifier: 'repeated', article: 'a',
      location: probe.kind === 'input' && probe.point ? site(probe.point[0]+1, probe.point[1]+1, 'pixel') : undefined }) }), 'comma') : location;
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
    rank = rectangle ? relate('so', relate('while',
      action('have', { subject: address(probe), object: count('test', choice.witnessedReturns, undefined, 'recorded'),
        destination: { preposition: 'in', term: noun('comparison', { article: 'this' }) } }),
      action('have', { subject: address(alternate), object: count('test', choice.alternativeReturns) })),
      action('test', { subject: such('SIC'), object: address(probe), state: 'first' }), 'comma')
      : relate('because', action('rank', { subject: probe, state: 'first', destination: { preposition: 'before', term: alternate } }),
      compareTerms(count('test', choice.witnessedReturns), 'is less than', count('test', choice.alternativeReturns)));
  } else {
    if (!alternate || choice.witnessedReturns !== choice.alternativeReturns) return;
    const inComparison = { preposition: 'in' as const, term: noun('comparison', { article: 'this' }) };
    const equal = choice.witnessedReturns
      ? relate('and', action('have', { subject: address(probe), object: count('test', choice.witnessedReturns, undefined, 'recorded'),
          destination: inComparison }),
        action('have', { subject: address(alternate), object: count('test', choice.alternativeReturns, undefined, 'recorded') }), 'comma')
      : action('have', { subject: rectangle ? pair(address(probe), address(alternate)) : pair(probe, alternate),
          object: noun('test', { article: 'no', modifier: 'recorded', ...(rectangle ? { plural: true } : {}) }), destination: inComparison });
    const nearer = target?.markerDistanceToCenter !== undefined && peer?.markerDistanceToCenter !== undefined
      && target.markerDistanceToCenter < peer.markerDistanceToCenter;
    const larger = target?.shape && peer?.shape && !target.repeated && !peer.repeated && !target.marker && !peer.marker
      && target.shape.area > peer.shape.area;
    const tiebreak: Clause = nearer
      ? action('minimize', { subject: probe, object: noun('distance', { of: noun('mark') }),
        destination: { preposition: 'to', term: noun('center', { of: noun('board') }) } })
      : larger && alternate ? relate('because', action('rank', { subject: shape(target, probe, true),
          destination: { preposition: 'before', term: shape(peer!, alternate) } }),
        compareTerms(count('pixel', target.shape!.area), 'exceeds', count('pixel', peer!.shape!.area)))
      : action('rank', { subject: noun('testOrder'), object: rectangle ? address(probe) : probe, state: 'first' });
    criterion += nearer ? '.central_mark' : larger ? '.larger_shape' : '.input_order';
    rank = larger && choice.witnessedReturns > 0 && probe.kind === 'input' && probe.point
      ? sentences(equal, tiebreak, action('use', { subject: such('SIC'), object: noun('click', { article: 'this' }),
        purpose: check(relate('or', action('change', { subject: shape(target, probe) }),
          action('change', { subject: noun('region', { article: 'a', modifier: 'remote' }) }))) }))
      : sentences(equal, tiebreak);
  }
  // A direction with no local target is a fresh control test. Compare the two
  // recorded alternatives only, even when additional directions are available.
  const keys = [choice.probe, ...(choice.nearestAlternatives ?? []).map(a => a.action)];
  if (depth === 0 && target && !target.shape && !target.box && alternate
      && choice.otherInputs === 3 && new Set(keys).size === 4 && keys.every(key => /^ACTION[1-4]$/.test(key))
      && choice.witnessedReturns === 0 && (choice.criterion === 'encounter_order' || choice.criterion === 'fewer_returns')) {
    const movement = action('move', { subject: probe, object: noun('shape', { article: 'a', modifier: 'visible' }) });
    const compare = choice.criterion === 'fewer_returns'
      ? relate('but', action('have', { subject: alternate, object: count('test', choice.alternativeReturns, undefined, 'recorded') }),
        action('have', { subject: probe, object: noun('test', { article: 'no', modifier: 'recorded' }),
          destination: { preposition: 'in', term: noun('comparison', { article: 'this' }) } }), 'comma')
      : rank;
    return choiceRationale(criterion, sentences(compare, action('test', { object: probe,
      purpose: check(action('move', { subject: such('it'), object: noun('shape', { article: 'a', modifier: 'visible' }) })) })),
      { comparison: choice, depth, target, peer: peer ?? null, previousChange: change ?? null },
      [...evidence, ...(choice.evidence ?? []), ...(change ? [change.evidence] : [])],
      { goal, expected: sentences(check(relate('or', movement, action('change', { subject: probe,
          object: noun('appearance', { of: noun('shape', { article:'a' }) }) }))),
        action('compare', { object: noun('animation'), destination: { preposition: 'with', term: noun('board', { modifier: 'settled' }) } }),
        check(action('change', { subject: noun('command', { plural: true, modifier: 'available' }) }))) });
  }
  const expected = depth === 0 ? sentences(
    ...(mixed && rectangle?.inks && target?.shape ? [action('have', {
      subject: count('shape', rectangle.peers.length+1, undefined,'same-sized'),
      object:count('color',new Set([...rectangle.inks,target.shape.color]).size,undefined,'different') })] : []),
    ...(rectangle && target?.shape ? [action('compare', { object: shape(target, probe),
      destination: { preposition: 'with', term: count('shape', rectangle.peers.length, undefined, mixed ? 'same-sized' : 'matching') } })] : []),
    target?.shape && probe.kind === 'input' && probe.point
      ? check(relate('or', action('change', { subject: shape(target, probe) }),
        action('change', { subject: noun('region', { article: 'a', modifier: 'different' }) })))
      : check(action('change', { subject: probe, object: noun('board') })),
    action('compare', { object: noun('animation'), destination: { preposition: 'with', term: noun('board', { modifier: 'settled' }) } }),
    check(action('change', { subject: noun('command', { plural: true, modifier: 'available' }) }))) : undefined;
  const detailed = criterion.endsWith('.larger_shape') && choice.witnessedReturns > 0;
  return choiceRationale(criterion, sentences(...(detailed ? [] : [reason]), rank, ...(choice.otherInputs > 1
    ? [action('have', { subject: noun('comparison', { article: 'this' }), object: count('inputValue', choice.otherInputs, undefined, 'other'), purpose: action('test') })] : [])),
    { comparison: choice, depth, ...(rectangle ? { rectangle } : {}), target: target ?? null, peer: peer ?? null, previousChange: change ?? null },
    [...evidence, ...(choice.evidence ?? []), ...(change ? [change.evidence] : [])], { goal, ...(expected ? { expected } : {}) });
}
