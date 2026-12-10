import { oppositeDirection } from './observed-command-frontier.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';
import type { ObservedCommandChoice } from './observed-command-frontier.ts';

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
  candidates: ReadonlyMap<string, Target> | undefined, evidence: readonly string[]) {
  const probe = commandTerm(choice.probe), alternate = choice.alternative && commandTerm(choice.alternative);
  if (!probe || choice.alternative && !alternate) return;
  const target = depth === 0 ? candidates?.get(choice.probe) : undefined;
  const peer = depth === 0 && choice.alternative ? candidates?.get(choice.alternative) : undefined;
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
  }
  // The frontier defers the opposite of the last board-changing direction
  // before comparing trial counts. That order explains why an unused command
  // can still lose. Never infer a reversal from the name of the command.
  const active = [choice.probe,...choice.nearestAlternatives.map(item=>item.action)];
  if (!depth && !target?.shape && !peer?.shape && alternate && choice.otherInputs===3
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
  // A frontier may mix movement commands and clicks. A directional
  // trial still examines shape identity, appearance and command access.
  const mixed = !depth && probe.kind === 'input' && probe.command >= 1 && probe.command <= 4
    && choice.criterion === 'encounter_order' && choice.otherInputs > 3
    && choice.witnessedReturns === 0 && choice.alternativeReturns === 0 && !target?.shape
    && choice.nearestAlternatives.some(item=>item.action.startsWith('ACTION6:'));
  const expected = mixed ? sentences(
    action('compare',{object:pair(noun('position',{plural:true}),noun('appearance',{of:noun('shape',{modifier:'visible',plural:true})})),
      destination:{preposition:'after',term:probe}}),
    action('compare',{object:noun('animation'),destination:{preposition:'with',term:noun('board',{modifier:'settled'})}}),
    check(action('change',{subject:noun('command',{plural:true,modifier:'available'})}))) : depth === 0 ? sentences(
    target?.shape && probe.kind === 'input' && probe.point
      ? check(relate('or', action('change', { subject: shape(target, probe) }),
        action('change', { subject: noun('region', { article: 'a', modifier: 'different' }) })))
      : check(action('change', { subject: probe, object: noun('board') })),
    action('compare', { object: noun('animation'), destination: { preposition: 'with', term: noun('board', { modifier: 'settled' }) } }),
    check(action('change', { subject: noun('command', { plural: true, modifier: 'available' }) }))) : undefined;
  return choiceRationale(criterion, sentences(location, rank, ...(choice.otherInputs > 1
    ? [action('have', { subject: noun('comparison', { article: 'this' }), object: count('inputValue', choice.otherInputs, undefined, 'other'), purpose: action('test') })] : [])),
    { comparison: choice, depth, target: target ?? null, peer: peer ?? null, previousChange: change ?? null },
    [...evidence, ...(choice.evidence ?? []), ...(change ? [change.evidence] : [])], { goal, ...(expected ? { expected } : {}) });
}
