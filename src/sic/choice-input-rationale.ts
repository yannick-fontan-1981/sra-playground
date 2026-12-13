import { oppositeDirection } from './observed-command-frontier.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeCommand, NativeRows } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, renderTerm, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';

type Edge = { action: string; destination: string | null; evidence: string };
export type RectangleTest = { source: string; arrival?: Edge & { from: string }; inks?: number[]; key: Edge; clicks: Edge[]; peers: readonly (readonly [number,number,number,number])[] };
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

// A palette may include colors absent from this arrangement. Use a
// finer vocabulary only if two visible inks would share a name.
function resolvesAmbiguity(palette: readonly string[], rows?: NativeRows): boolean {
  const inks = new Set<number>();
  if (rows) for (const row of rows) for (const ink of row) inks.add(ink);
  else palette.forEach((_, ink) => inks.add(ink));
  const names = new Map<string, string>();
  for (const ink of inks) {
    if (!palette[ink]) continue;
    const name = renderTerm({ kind: 'color', ink }, palette);
    const tint = renderTerm({ kind: 'color', ink, distinguishTint: true }, palette);
    if (names.has(name) && names.get(name) !== tint) return true;
    names.set(name, tint);
  }
  return false;
}

// When an outline frames the initial scene, keep both position and
// appearance in the directional comparison, before any response is known.
function hasOutline(rows: NativeRows): boolean {
  return geometricComponents(rows).some(({ bbox: [x,y,u,v], area, mask }) => {
    const w = u - x + 1, h = v - y + 1;
    return h >= 3 && w > h && area === 2 * (w + h) - 4
      && mask.every(([i,j]) => !i || !j || i === w - 1 || j === h - 1);
  });
}

/** The frontier selector supplies the comparison it actually used. No ranking
 * is rerun and no return of the selected command is inspected here. */
export function inputChoiceRationale(choice: ObservedCommandChoice, depth: number,
  change: { readonly action: string; readonly evidence: string; readonly destination?: string } | null | undefined,
  candidates: ReadonlyMap<string, Target> | undefined, evidence: readonly string[],
  form: 'current' | 'original' | RectangleTest = 'current', palette?: readonly string[], rows?: NativeRows) {
  const group = typeof form === 'object' ? form : undefined;
  const edition = typeof form === 'string' ? form : 'current';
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
  const mixedInks = rectangle?.inks && rectangle.inks.length === rectangle.peers.length && target?.shape
    && rectangle.inks.some(ink => ink !== target.shape!.color);
  const address = (term: Term) => term.kind === 'input' && term.point
    ? noun('click', { article: 'a', location: site(term.point[0]+1, term.point[1]+1, 'pixel') }) : term;
  const goal = action(depth ? 'prepare' : 'test', { object: noun('effect', { of: probe }) });
  const tinted = edition === 'current' && !!target?.shape && (palette === undefined || resolvesAmbiguity(palette, rows));
  // Repeated candidates are identified by their position in the pattern.
  // Keep the unqualified color term in both Why and Check. Measured,
  // independent shapes retain their opt-in tint distinction.
  const shape = (candidate: Target, command: Term, larger = false) => noun('shape', {
    ...(tinted && !candidate.repeated ? { distinguishTint: true as const } : {}), ink: candidate.shape?.color,
    ...(larger ? { modifier: 'larger' as const } : {}),
    ...(command.kind === 'input' && command.point ? { location: site(command.point[0] + 1, command.point[1] + 1, 'pixel') } : {}) });
  const unknown = action('be', { subject: noun('effect', { of: target?.shape && probe.kind === 'input' ? input(probe.command) : probe,
      ...(target?.shape ? { location: shape(target, probe) } : {}) }), state: 'unknown',
    destination: { preposition: 'in', term: noun('arrangement', { article: 'this' }) } });
  // At an untested locus the comparison orders probes. It supplies no
  // evidence that the selected shape is a card, or that a click will work.
  const directProbe = choice.criterion === 'encounter_order' && !choice.witnessedReturns
    && !choice.alternativeReturns && evidence.length && probe.kind === 'input';
  const question = directProbe && target?.shape && probe.command === 6 && probe.point
    ? check(relate('or', action('change', { subject: input(6), object: shape(target, probe), tense: 'can' }),
        action('affect', { object: noun('region', { article: 'a', modifier: 'different' }) })))
    : directProbe && [1, 2, 3, 4].includes(probe.command)
      ? action('compare', { object: noun('position', { plural:true, of:noun('shape',{modifier:'visible',plural:true}) }),
        purpose:check(action('move',{subject:probe,object:noun('shape',{article:'a'})})) })
      : directProbe && probe.command===5
        ? check(relate('or', action('change',{subject:probe,tense:'can',object:noun('board')}),
          action('produce',{object:noun('response',{article:'a',modifier:'visible'}),
            destination:{preposition:'during',term:noun('animation')}})))
        : unknown;
  // Use the observation's arrangement only for a direct probe. A route is a
  // preparation for the nearest *known* arrangement with an untested input.
  let location: Clause = depth ? relate('so', action('have', { subject: noun('arrangement', { modifier: 'nearest' }),
    object: noun('inputValue', { modifier: 'untested', of: probe }) }),
    action('require', { subject: noun('test', { of: probe }), object: count('step', depth, undefined, 'observed') })) : question;
  if (rectangle && key) location = relate('so', returnedBy ? sentences(
    action('restore', { subject: returnedBy.kind === 'input' && returnedBy.point
      ? noun('click', { location:site(returnedBy.point[0]+1,returnedBy.point[1]+1,'pixel') }) : returnedBy, object: noun('layout', { modifier: 'earlier' }), tense: 'past' }),
    action('leave', { subject: key, object: noun('layout', { article: 'this' }), state: 'unchanged', tense: 'past',
      destination: { preposition: 'on', term: noun('visit', { article: 'a', modifier: 'earlier' }) } }),
    action('leave', { subject: count('click', rectangle.clicks.length), object: noun('layout', { article: 'this' }),
      state: 'unchanged', tense: 'past' }))
    : action('leave', { subject: pair(key, count('click', rectangle.clicks.length, undefined, 'earlier')),
    object: noun('board', { article: 'this', modifier: 'settled' }), state: 'unchanged', tense: 'past' }),
    action('test', { subject: such('SIC'), object: noun('shape', { modifier: 'repeated', article: 'a',
      location: probe.kind === 'input' && probe.point ? site(probe.point[0]+1, probe.point[1]+1, 'pixel') : undefined }) }), 'comma');
  let rank: Clause, detailed = false;
  let remaining = choice.otherInputs > 1 ? action('have', { subject: noun('comparison', { article: 'this' }),
    object: count('inputValue', choice.otherInputs, undefined, 'other'), purpose: action('test') }) : undefined;
  let criterion = 'input.' + choice.criterion;
  if (choice.discrimination && alternate && target?.shape && peer?.shape) {
    const test = choice.discrimination;
    if (depth || test.action !== choice.probe || test.original !== choice.alternative ||
        !evidence.includes(test.ref) || !evidence.includes(test.evidence)) return;
    if ('boundary' in test) {
      const prior = commandTerm(test.actionTested);
      const other = test.boundary.otherTest && commandTerm(test.boundary.otherTest);
      if (!prior || (test.boundary.mode === 'probe' && !other)) return;
      criterion = 'input.boundary_' + test.boundary.mode;
      const regions = count('region', 2);
      const fact = other ? action('leave', { subject: pair(prior,other), object: noun('board', { modifier:'settled' }),
        state:'unchanged', tense:'past' }) : action('connect', { subject:prior, object:regions, tense:'past' });
      rank = relate('so', fact, action('test', { subject:such('SIC'), object:shape(target,probe),
        purpose:check(action('connect',{subject:probe, object:regions, tense:'can'})) }), 'comma');
    } else {
      criterion = 'extension' in test ? 'input.discriminate_series' : 'input.discriminate_shape';
      rank = relate('so', action('change', { subject: commandTerm(test.actionTested),
        object: noun('board', { article: 'this' }), tense: 'past' }),
        action('test', { subject: such('SIC'), object: shape(target,probe),
          destination: { preposition: 'before', term: shape(peer,alternate) } }), 'comma');
    }
  } else if (choice.criterion === 'only') {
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
    const addressed = !!rectangle || (choice.witnessedReturns > 0 && alternate && alternate.kind === 'input'
      && !!alternate.point && !!peer?.shape && !peer.repeated && !peer.marker);
    if (addressed && (!alternate || choice.witnessedReturns !== choice.alternativeReturns)) return;
    const inComparison = { preposition: 'in' as const, term: noun('comparison', { article: 'this' }) };
    let equal: Clause;
    if (addressed && alternate && choice.witnessedReturns) {
      equal = relate('and', action('have', { subject: address(probe), object: count('test', choice.witnessedReturns, undefined, 'recorded'),
        destination: inComparison }),
        action('have', { subject: address(alternate), object: count('test', choice.alternativeReturns, undefined, 'recorded') }), 'comma');
    } else if (alternate && !choice.witnessedReturns && !choice.alternativeReturns) {
      equal = action('have', { subject: rectangle ? pair(address(probe), address(alternate)) : pair(probe, alternate),
        object: noun('test', { article: 'no', modifier: 'recorded', ...(rectangle ? { plural: true } : {}) }), destination: inComparison });
    } else if (alternate && choice.witnessedReturns === choice.alternativeReturns) {
      equal = action('have', { subject: pair(probe, alternate), object: count('test', choice.witnessedReturns, undefined, 'recorded'), manner: 'each' });
    } else {
      equal = compareTerms(count('test', choice.witnessedReturns), 'equals', count('test', choice.alternativeReturns));
    }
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
      : action('rank', { subject: noun('testOrder'), object: rectangle ? address(probe) : probe, state: 'first',
          ...(!rectangle && alternate && choice.witnessedReturns === choice.alternativeReturns
            ? { purpose: action('resolve', { object: noun('tie') }) } : {}) });
    criterion += nearer ? '.central_mark' : larger ? '.larger_shape' : '.input_order';
    detailed = !!(addressed && larger && probe.kind === 'input' && probe.point);
    rank = detailed && target
      ? sentences(equal, tiebreak, action('use', { subject: such('SIC'), object: noun('click', { article: 'this' }),
        purpose: check(relate('or', action('change', { subject: shape(target, probe) }),
          action('change', { subject: noun('region', { article: 'a', modifier: 'remote' }) }))) }))
      : sentences(equal, tiebreak);
    const next = choice.nearestAlternatives?.[0];
    const previous = change && commandTerm(change.action);
    const hash = change && /:frame:([0-9a-f]+)$/.exec(change.evidence)?.[1];
    const transition = depth === 0 && change && previous && hash && evidence[0] === change.evidence
      && change.destination?.startsWith(hash + ':') && action('change', { subject: noun('arrangement'), tense: 'past',
        destination: { preposition: 'after', term: previous } });
    if (tinted && depth === 0 && evidence.length && alternate && choice.probe !== choice.alternative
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
  // When a visible outline competes with clickable shapes, retain both
  // position and appearance in the test. A click in the shortlist alone
  // cannot displace a witnessed directional comparison on an open board.
  const mixed = !depth && probe.kind === 'input' && probe.command >= 1 && probe.command <= 4
    && choice.criterion === 'encounter_order' && choice.otherInputs > 3
    && choice.witnessedReturns === 0 && choice.alternativeReturns === 0 && !target?.shape
    && choice.nearestAlternatives?.some(item=>item.action.startsWith('ACTION6:'))
    && (!rows || hasOutline(rows));
  // A fresh, direct key test may reveal a moving shape or a change in
  // appearance. Do not infer control from the key label, or describe an
  // earlier change unless the current observation is its destination.
  const nextKey = choice.nearestAlternatives?.[0];
  const priorKey = change && commandTerm(change.action);
  const frame = change && /:frame:([0-9a-f]+)$/.exec(change.evidence)?.[1];
  const changed = priorKey && change && frame && evidence[0] === change.evidence
    && change.destination?.startsWith(frame + ':') && /^ACTION[1-4]$/.test(change.action);
  const directions = new Set([choice.probe, ...(choice.nearestAlternatives ?? []).map(v => v.action)]);
  // Only the nearest alternatives are retained. Other available commands
  // can lie outside the shortlist even when all four directions appear.
  const firstDirections = !change && ['ACTION1', 'ACTION2', 'ACTION3', 'ACTION4'].every(key => directions.has(key));
  const visible = noun('shape', { article: 'a', modifier: 'visible' });
  const freshKey = edition === 'current' && !mixed && depth === 0 && evidence.length && target?.command?.action_ref === choice.probe
    && !target?.shape && /^ACTION[1-5]$/.test(choice.probe) && alternate && choice.probe !== choice.alternative
    && nextKey && nextKey.action === choice.alternative && nextKey.deferred === false && choice.witnessedReturns === 0
    && nextKey.returns === choice.alternativeReturns && (changed || firstDirections && (!rows || !hasOutline(rows)))
    && (criterion === 'input.encounter_order.input_order' && !nextKey.returns
      || criterion === 'input.fewer_returns' && nextKey.returns > 0 && choice.evidence?.length === nextKey.returns);
  const active = [choice.probe,...(choice.nearestAlternatives ?? []).map(item=>item.action)];
  // A direction with no local target is a fresh control test. Compare the two
  // recorded alternatives only, even when additional directions are available.
  if (edition === 'current' && !freshKey && depth === 0 && target && !target.shape && !target.box && alternate
      && choice.otherInputs === 3 && new Set(active).size === 4 && active.every(key => /^ACTION[1-4]$/.test(key))
      && choice.witnessedReturns === 0 && (choice.criterion === 'encounter_order' || choice.criterion === 'fewer_returns')
      && !choice.nearestAlternatives.some(item => item.deferred) && (!rows || !hasOutline(rows))) {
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
  // The frontier defers the opposite of the last board-changing direction
  // before comparing trial counts. Never infer reversal from the command name.
  if ((!freshKey || choice.nearestAlternatives.some(item => item.deferred))
    && !depth && !target?.shape && !peer?.shape && alternate && choice.otherInputs===3
    && choice.witnessedReturns===0 && new Set(active).size===4 && active.every(key=>Object.hasOwn(oppositeDirection,key))
    && ['encounter_order','fewer_returns'].includes(choice.criterion)) {
    const previous=change && commandTerm(change.action);
    const delayed=choice.nearestAlternatives.find(item=>item.deferred);
    const opposite=delayed && commandTerm(delayed.action);
    const extra:Clause[]=[];
    if(previous && change && delayed && opposite && delayed.action===oppositeDirection[change.action] && evidence.includes(change.evidence))
      extra.push(relate('so', action('change',{subject:previous,object:noun('board'),tense:'past'}),
        action('defer',{subject:noun('search'),object:opposite,
          destination:{preposition:'as',term:noun('direction',{modifier:'opposite'})}}),'comma'));
    const compare=choice.criterion==='fewer_returns'
      ? relate('but',action('have',{subject:alternate,object:count('test',choice.alternativeReturns,undefined,'recorded')}),
        action('have',{subject:probe,object:noun('test',{article:'no',modifier:'recorded'})}),'comma')
      : rank;
    const purpose=check(action('move',{subject:probe,object:noun('shape',{article:'a',modifier:'visible'})}));
    return choiceRationale(criterion,sentences(...extra,compare,purpose),
      {comparison:choice,depth,target:target??null,peer:peer??null,previousChange:change??null},
      [...evidence,...(choice.evidence??[]),...(change?[change.evidence]:[])],
      {goal,expected:sentences(
        action('compare',{object:pair(noun('position',{plural:true}),noun('appearance',{of:noun('shape',{modifier:'visible',plural:true})})),
          destination:{preposition:'after',term:probe}}),
        action('compare',{object:noun('animation'),destination:{preposition:'with',term:noun('board',{modifier:'settled'})}}),
        check(action('change',{subject:noun('command',{plural:true,modifier:'available'})})))});
  }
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
  const expected = choice.discrimination && 'boundary' in choice.discrimination
    ? check(action('connect',{subject:probe, object:count('region',2)})) : mixed ? sentences(
    action('compare',{object:pair(noun('position',{plural:true}),noun('appearance',{of:noun('shape',{modifier:'visible',plural:true})})),
      destination:{preposition:'after',term:probe}}),
    action('compare',{object:noun('animation'),destination:{preposition:'with',term:noun('board',{modifier:'settled'})}}),
    check(action('change',{subject:noun('command',{plural:true,modifier:'available'})}))) : depth === 0 ? sentences(
    ...(mixedInks && rectangle?.inks && target?.shape ? [action('have', {
      subject: count('shape', rectangle.peers.length+1, undefined,'same-sized'),
      object:count('color',new Set([...rectangle.inks,target.shape.color]).size,undefined,'different') })] : []),
    ...(rectangle && target?.shape ? [action('compare', { object: shape(target, probe),
      destination: { preposition: 'with', term: count('shape', rectangle.peers.length, undefined, mixedInks ? 'same-sized' : 'matching') } })] : []),
    freshKey ? check(relate('or', action('move', { subject: visible }),
      action('change', { subject: noun('appearance', { article: 'its' }), destination: { preposition: 'after', term: probe } })))
      : target?.shape && probe.kind === 'input' && probe.point
      ? check(relate('or', action('change', { subject: shape(target, probe) }),
        action('change', { subject: noun('region', { article: 'a', modifier: 'different' }) })))
      : check(action('change', { subject: probe, object: noun('board') })),
    action('compare', { object: noun('animation'), destination: { preposition: 'with', term: noun('board', { modifier: 'settled' }) } }),
    check(action('change', { subject: noun('command', { plural: true, modifier: 'available' }) }))) : undefined;
  return choiceRationale(criterion, sentences(...(detailed ? [] : [location]), rank, ...(remaining ? [remaining] : [])),
    { comparison: choice, depth, ...(rectangle ? { rectangle } : {}), target: target ?? null, peer: peer ?? null, previousChange: change ?? null },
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
