import type { NativeCommand } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';

type Target = { command?: NativeCommand; marker: boolean; repeated: boolean; markerDistanceToCenter?: number; shape?: { color: number; area: number }; box?: readonly [number, number, number, number] | null };
export function commandTerm(key: string): Term | undefined {
  const found = /^ACTION(\d+)(?::(\d+),(\d+))?$/.exec(key);
  if (!found) return;
  return input(Number(found[1]), found[2] === undefined ? undefined : [Number(found[2]), Number(found[3])]);
}

// A command alone does not identify a visible shape. Bind both measured
// components to the actual comparison before describing the two click sites.
function measuredClick(target: Target | undefined, term: Term | '' | undefined):
  target is Target & { shape: NonNullable<Target['shape']> } {
  if (!target?.shape || target.box?.length !== 4 || target.marker !== false || target.repeated !== false
    || target.markerDistanceToCenter !== undefined
    || !term || term.kind !== 'input' || term.command !== 6 || !term.point || target.command?.action_ref !== 'ACTION6') return false;
  const [x, y] = term.point, [left, top, right, bottom] = target.box;
  const { color, area } = target.shape;
  return [left, top, right, bottom, x, y, color, area].every(n => Number.isSafeInteger(n) && n >= 0)
    && x === target.command.data?.x && y === target.command.data?.y && left <= x && x <= right && top <= y && y <= bottom
    && area > 0 && area <= (right - left + 1) * (bottom - top + 1);
}

/** The frontier selector supplies the comparison it actually used. No ranking
 * is rerun and no return of the selected command is inspected here. */
export function inputChoiceRationale(choice: ObservedCommandChoice, depth: number,
  change: { readonly action: string; readonly evidence: string; readonly destination?: string } | null | undefined,
  candidates: ReadonlyMap<string, Target> | undefined, evidence: readonly string[],
  edition: 'current' | 'original' = 'current') {
  const probe = commandTerm(choice.probe), alternate = choice.alternative && commandTerm(choice.alternative);
  if (!probe || choice.alternative && !alternate) return;
  const target = depth === 0 ? candidates?.get(choice.probe) : undefined;
  const peer = depth === 0 && choice.alternative ? candidates?.get(choice.alternative) : undefined;
  const goal = action(depth ? 'prepare' : 'test', { object: noun('effect', { of: probe }) });
  const shape = (candidate: Target, command: Term, larger = false) => noun('shape', { ...(edition==='current' ? { distinguishTint: true as const } : {}), ink: candidate.shape?.color,
    ...(larger ? { modifier: 'larger' as const } : {}),
    ...(command.kind === 'input' && command.point ? { location: site(command.point[0] + 1, command.point[1] + 1, 'pixel') } : {}) });
  const unknown = action('be', { subject: noun('effect', { of: target?.shape && probe.kind === 'input' ? input(probe.command) : probe,
      ...(target?.shape ? { location: shape(target, probe) } : {}) }), state: 'unknown',
    destination: { preposition: 'in', term: noun('arrangement', { article: 'this' }) } });
  // Use the observation's arrangement only for a direct probe. A route is a
  // preparation for the nearest *known* arrangement with an untested input.
  let location: Clause = depth ? relate('so', action('have', { subject: noun('arrangement', { modifier: 'nearest' }),
    object: noun('inputValue', { modifier: 'untested', of: probe }) }),
    action('require', { subject: noun('test', { of: probe }), object: count('step', depth, undefined, 'observed') })) : unknown;
  let rank: Clause;
  let remaining = choice.otherInputs > 1 ? action('have', { subject: noun('comparison', { article: 'this' }),
    object: count('inputValue', choice.otherInputs, undefined, 'other'), purpose: action('test') }) : undefined;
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
    const equal = choice.witnessedReturns === 0 && choice.alternativeReturns === 0 && alternate
      ? action('have', { subject: pair(probe, alternate), object: noun('test', { article: 'no', modifier: 'recorded' }),
        destination: { preposition: 'in', term: noun('comparison', { article: 'this' }) } })
      : compareTerms(count('test', choice.witnessedReturns), 'equals', count('test', choice.alternativeReturns));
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
      : action('rank', { subject: noun('testOrder'), object: probe, state: 'first' });
    criterion += nearer ? '.central_mark' : larger ? '.larger_shape' : '.input_order';
    rank = sentences(equal, tiebreak);
    const next = choice.nearestAlternatives?.[0];
    const previous = change && commandTerm(change.action);
    const hash = change && /:frame:([0-9a-f]+)$/.exec(change.evidence)?.[1];
    const transition = depth === 0 && change && previous && hash && evidence[0] === change.evidence
      && change.destination?.startsWith(hash + ':') && action('change', { subject: noun('arrangement'), tense: 'past',
        destination: { preposition: 'after', term: previous } });
    if (edition === 'current' && depth === 0 && evidence.length && alternate && choice.probe !== choice.alternative
      && choice.witnessedReturns === 0 && choice.alternativeReturns === 0 && choice.otherInputs > 0
      && next && next.action === choice.alternative && next.returns === 0 && next.deferred === false
      && measuredClick(target, probe) && measuredClick(peer, alternate) && target.shape.area >= peer.shape.area) {
      // The alternatives describe what the click will test, not its outcome.
      // Keep the tie break separate from the question about a local response.
      location = action('use', { subject: such('SIC'), object: noun('click', { article: 'this' }),
        purpose: check(relate('or', action('respond', { subject: shape(target, probe) }),
          action('change', { subject: noun('board'), manner: 'elsewhere' }))) });
      if (transition && evidence.length === 1) location = sentences(transition, location);
      const order = action('precede', { subject: noun('shape', { article: 'this' }), object: shape(peer, alternate),
        destination: { preposition: 'in', term: noun('testOrder') } });
      const priority = larger
        ? relate('because', order, compareTerms(count('pixel', target.shape.area), 'exceeds', count('pixel', peer.shape.area)))
        : relate('so', action('tie', { subject: pair(noun('shape', { article: 'this' }), shape(peer, alternate)),
          destination: { preposition: 'at', term: count('pixel', target.shape.area) } }),
          action('rank', { subject: noun('testOrder'), object: noun('click', { article: 'this' }), state: 'first' }), 'comma');
      remaining = action('have', { subject: such('SIC'), object: count('inputValue', choice.otherInputs, undefined, 'other'),
        purpose: action('test', { destination: { preposition: 'in', term: noun('arrangement', { article: 'this' }) } }) });
      rank = sentences(priority, action('have', { subject: noun('comparison', { article: 'this' }),
        object: noun('test', { article: 'no', modifier: 'recorded', of: noun('click', { article: undefined, modifier: 'either' }) }) }));
    } else if (transition && probe.kind === 'input' && !probe.point && target?.command?.action_ref === choice.probe
      && alternate && measuredClick(peer, alternate) && next && next.action === choice.alternative && next.deferred === false
      && next.returns === choice.alternativeReturns && Number.isSafeInteger(choice.witnessedReturns)
      && choice.witnessedReturns > 0 && choice.witnessedReturns === choice.alternativeReturns
      && choice.evidence && choice.evidence.length === 2 * choice.witnessedReturns
      && new Set(choice.evidence).size === choice.evidence.length && !choice.evidence.includes(evidence[0]!)) {
      // Counts come from comparisons across arrangements, not from this board alone.
      location = sentences(transition, action('use', { subject: such('SIC'), object: probe,
        purpose: check(action('respond', { subject: noun('board') })) }));
      rank = relate('so', action('tie', { subject: pair(probe, alternate),
        destination: { preposition: 'at', term: count('test', choice.witnessedReturns, undefined, 'recorded') } }),
        action('rank', { subject: noun('testOrder'), object: probe, state: 'first' }), 'comma');
    }
  }
  // A fresh, direct key test may reveal a moving shape or a change in
  // appearance. Do not infer control from the key label, or describe an
  // earlier change unless the current observation is its destination.
  const nextKey = choice.nearestAlternatives?.[0];
  const priorKey = change && commandTerm(change.action);
  const frame = change && /:frame:([0-9a-f]+)$/.exec(change.evidence)?.[1];
  const changed = priorKey && change && frame && evidence[0] === change.evidence
    && change.destination?.startsWith(frame + ':') && /^ACTION[1-4]$/.test(change.action);
  const directions = new Set([choice.probe, ...(choice.nearestAlternatives ?? []).map(v => v.action)]);
  const firstDirections = !change && ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'].every(key => directions.has(key));
  const visible = noun('shape', { article: 'a', modifier: 'visible' });
  const freshKey = edition === 'current' && depth === 0 && evidence.length && target?.command?.action_ref === choice.probe
    && !target?.shape && /^ACTION[1-5]$/.test(choice.probe) && alternate && choice.probe !== choice.alternative
    && nextKey && nextKey.action === choice.alternative && nextKey.deferred === false && choice.witnessedReturns === 0
    && nextKey.returns === choice.alternativeReturns && (changed || firstDirections)
    && (criterion === 'input.encounter_order.input_order' && !nextKey.returns
      || criterion === 'input.fewer_returns' && nextKey.returns > 0 && choice.evidence?.length === nextKey.returns);
  if (freshKey && alternate) {
    const question = choice.probe === 'ACTION5'
      ? action('respond', { subject: noun('board') })
      : action('move', { subject: visible });
    const test = action('use', { object: probe, purpose: check(question) });
    location = changed && priorKey ? sentences(action('change', { subject: noun('arrangement'), tense: 'past',
      destination: { preposition: 'after', term: priorKey } }), test) : test;
    const comparison = noun('comparison', { article: 'this' });
    rank = choice.criterion === 'fewer_returns'
      ? relate('while', action('have', { subject: probe, object: noun('test', { article: 'no', modifier: 'recorded' }),
          destination: { preposition: 'in', term: comparison } }),
        action('have', { subject: alternate, object: count('test', choice.alternativeReturns, undefined, 'recorded') }))
      : relate('so', action('have', { subject: pair(probe, alternate), object: noun('test', { article: 'no', modifier: 'recorded' }),
          destination: { preposition: 'in', term: comparison } }),
        action('rank', { subject: noun('testOrder'), object: probe, state: 'first' }), 'comma');
    remaining = undefined;
  }
  const expected = depth === 0 ? sentences(
    freshKey ? check(relate('or', action('move', { subject: visible }),
      action('change', { subject: noun('appearance', { article: 'its' }), destination: { preposition: 'after', term: probe } })))
      : target?.shape && probe.kind === 'input' && probe.point
      ? check(relate('or', action('change', { subject: shape(target, probe) }),
        action('change', { subject: noun('region', { article: 'a', modifier: 'different' }) })))
      : check(action('change', { subject: probe, object: noun('board') })),
    action('compare', { object: noun('animation'), destination: { preposition: 'with', term: noun('board', { modifier: 'settled' }) } }),
    check(action('change', { subject: noun('command', { plural: true, modifier: 'available' }) }))) : undefined;
  return choiceRationale(criterion, sentences(location, rank, ...(remaining ? [remaining] : [])),
    { comparison: choice, depth, target: target ?? null, peer: peer ?? null, previousChange: change ?? null },
    [...evidence, ...(choice.evidence ?? []), ...(change ? [change.evidence] : [])], { goal, ...(expected ? { expected } : {}) });
}

// The active and historical forms must be derivable from exactly the same
// recorded comparison. This never visits a later observation or changes the
// frontier selector. The caller still needs a complete field certificate.
export function priorInputForm(choice: import('./choice-rationale.ts').CapturedChoiceRationale) {
  if (!choice.criterion.startsWith('input.') || choice.invalid || choice.continuation || choice.capturedAt.stepIndex) return;
  const { comparison, depth, target, peer, previousChange } = choice.facts as unknown as {
    comparison: ObservedCommandChoice; depth: number; target: Target | null; peer: Target | null;
    previousChange: Parameters<typeof inputChoiceRationale>[2];
  };
  if (!comparison || depth !== 0 || !comparison.probe || !comparison.alternative) return;
  const options = new Map<string,Target>();
  if (target) options.set(comparison.probe,target);
  if (peer) options.set(comparison.alternative,peer);
  const build = (edition: 'current'|'original') => inputChoiceRationale(comparison,depth,previousChange,
    options,[choice.capturedAt.observationRef],edition);
  try {
    const active = build('current'), old = build('original');
    if (!active || !old) return;
    for(const key of ['schema','criterion','facts','evidence','goal','clause','expected'] as const) {
      if (JSON.stringify(choice[key])!==JSON.stringify(active[key])) return;
      if (key!=='clause' && key!=='expected' && JSON.stringify(old[key])!==JSON.stringify(active[key])) return;
    }
    if (JSON.stringify(old)===JSON.stringify(active)) return;
    return { ...choice, clause: old.clause, expected: old.expected };
  } catch { return; }
}
