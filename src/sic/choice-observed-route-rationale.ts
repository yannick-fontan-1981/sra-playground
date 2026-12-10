import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';

export interface RouteSceneFacts {
  actor: number; carrier: number; exit: number; cue: number | null; walls: readonly number[]; rails: readonly number[];
  rivals: readonly { id: string; color: number; cell: number; cue: number | null }[];
}
export interface RouteChoiceFacts {
  grid: { width: number; height: number; pitch: number; bounds: readonly number[] };
  colors: { actor: number; carrier: number; wall: number };
  before: RouteSceneFacts;
  selected: { kind: string; target: number; actor: number; carrier: number | null; toggle: boolean; action: string;
    rival: RouteSceneFacts['rivals'][number] | null; basis: { kind: string; lead?: number; approach?: number } | null };
  source: { route: readonly number[]; routeWeights: { step: number; wall: number; offRail: number; occupiedWall: number; revisited: number };
    retainedInterception: boolean; candidateRivals: readonly { id: string; pathIndex: number }[];
    targetDistance: number; firstWallDistance: number | null; interventionAction: string; rivalDistance: number | null; rivalCueDistance: number | null;
    candidateMoves: readonly { cell: number; exitDistance: number }[];
    releaseOptions: readonly { opening: number; length: number; cursorDistance: number }[];
    forecast: readonly number[]; meetingTurn: number | null;
    shelter: { phase: string; cell: number; opening?: number } | null;
    retainedShield: boolean; priorRouteVerified: boolean; prefixIndex: number;
    totalPrefixSteps: number; actorBefore: number; previousMatched: boolean | null };
}
const cell = (facts: Pick<RouteChoiceFacts, 'grid'>, at: number) => site(at % facts.grid.width + 1, Math.floor(at / facts.grid.width) + 1);
const marked = (facts: RouteChoiceFacts, at?: number) => noun('piece', { modifier: 'marked', ink: facts.colors.carrier,
  ...(at === undefined ? {} : { location: cell(facts, at) }) });
const cursor = (facts: RouteChoiceFacts, at?: number) => noun('cursor', { ink: facts.colors.actor,
  ...(at === undefined ? {} : { location: cell(facts, at) }) });
const outline = (facts: RouteChoiceFacts) => noun('outline', { modifier: 'matching', ink: facts.colors.carrier, location: cell(facts, facts.before.exit) });
const rival = (facts: RouteChoiceFacts, at?: number) => noun('rival', { ink: facts.selected.rival?.color,
  ...(at === undefined ? {} : { location: cell(facts, at) }) });
const cue = (facts: RouteChoiceFacts, at: number, owner: Term = marked(facts)) => noun('mark', {
  modifier: 'small', of: owner, location: cell(facts, at) });
const target = (facts: RouteChoiceFacts, head: 'wall' | 'square' | 'passage' = 'square') => noun(head, {
  ...(head === 'wall' ? { ink: facts.colors.wall } : {}), location: cell(facts, facts.selected.target),
});
const opens = (kind: string) => ['open', 'prepare', 'release', 'clear_interceptor'].includes(kind);
const control = (facts: RouteChoiceFacts) => input(Number(facts.selected.action.replace(/^ACTION/, '')));
const testToggle = (facts: RouteChoiceFacts, goal: Clause) => {
  const probe = check(action(opens(facts.selected.kind) ? 'open' : 'close', {
    subject: input(Number(facts.source.interventionAction.replace(/^ACTION/, ''))),
    object: target(facts, opens(facts.selected.kind) ? 'wall' : 'square'), tense: 'may', purpose: goal,
  }));
  return facts.selected.toggle ? probe : action('approach', { subject: cursor(facts), object: target(facts), purpose: probe });
};

/** English is built from the same public scene, retained roles and comparisons
 * available at selection. No legacy explanation text enters this constructor. */
export function observedRouteChoiceRationale(facts: RouteChoiceFacts, evidence: readonly string[]) {
  const { before, selected: chosen, source } = facts;
  const body = marked(facts, before.carrier), mark = before.cue === null ? null : cue(facts, before.cue);
  let reason: Clause[] = [];
  if (source.prefixIndex > 0) {
    reason.push(action('remain', { subject: target(facts, 'wall'), state: 'closed' }));
    reason.push(chosen.toggle
      ? relate('so', action('occupy', { subject: cursor(facts), object: target(facts) }),
        check(action('open', { subject: control(facts), object: target(facts, 'wall') })), 'comma')
      : action('approach', { subject: cursor(facts, source.actorBefore), object: target(facts, 'wall'),
        purpose: action('prepare', { object: noun('opening', { of: target(facts, 'wall') }) }) }));
  } else switch (chosen.kind) {
    case 'contain': {
      const other = chosen.rival!;
      if (chosen.toggle) reason.push(relate('so', action('share', { subject: pair(cursor(facts), rival(facts)), object: target(facts) }),
        testToggle(facts, action('hold', { object: rival(facts), destination: { preposition: 'outside', term: noun('route', { of: body }) } })), 'comma'));
      else {
        if (source.retainedInterception) reason.push(action('keep', { subject: such('SIC'), object: noun('choice', { modifier: 'earlier', of: rival(facts, other.cell) }) }));
        else {
          const entry = source.candidateRivals.find(value => value.id === other.id);
          const conflict = entry ? source.route[entry.pathIndex] : undefined;
          reason.push(action('occupy', { subject: conflict === other.cue ? cue(facts, other.cue!, rival(facts)) : rival(facts, other.cell),
            object: noun('square', { modifier: 'conflicting', of: noun('route', { modifier: 'projected', of: body }),
              ...(conflict === undefined ? {} : { location: cell(facts, conflict) }) }) }));
          if (source.candidateRivals.length > 1) reason.push(action('rank', { subject: rival(facts), state: 'first',
            along: noun('route', { modifier: 'projected', of: body }),
            destination: { preposition: 'among', term: count('rival', source.candidateRivals.length, undefined, 'eligible') } }));
        }
        if (other.cue !== null) {
          const markDistance = source.rivalCueDistance!, bodyDistance = source.rivalDistance!;
          reason.push(markDistance === bodyDistance
            ? sentences(action('require', { subject: noun('target', { modifier: 'both' }), object: count('move', markDistance) }),
              action('select', { subject: such('SIC'), object: cue(facts, other.cue, rival(facts)), destination: { preposition: 'on', term: noun('tie') } }))
            : action('be', { subject: chosen.target === other.cue ? cue(facts, other.cue, rival(facts)) : rival(facts, other.cell),
              object: noun('target', { modifier: 'nearest' }) }));
        } else reason.push(action('lack', { subject: rival(facts), object: noun('mark', { modifier: 'visible', of: noun('position', { modifier: 'next' }) }) }));
        reason.push(action('approach', { subject: cursor(facts), object: target(facts),
          purpose: check(action('hold', { subject: input(Number(source.interventionAction.replace(/^ACTION/, ''))), object: rival(facts), tense: 'may' })) }));
      }
      break;
    }
    case 'open': {
      if (chosen.basis?.kind === 'heading') {
        reason.push(action('block', { subject: target(facts, 'wall'), object: noun('heading', { modifier: 'observed', of: body }) }));
        reason.push(action('occupy', { subject: noun('mark', { of: noun('rival', { plural: true }), plural: true }),
          object: count('square', Math.min(2, Math.max(0, source.route.length - 1)), undefined, 'first'),
          location: noun('route', { modifier: 'selected' }), negative: true }));
      } else {
        reason.push(action('be', { subject: target(facts, 'wall'), object: noun('wall', { modifier: 'first', of: noun('route', { modifier: 'selected', of: body }) }) }));
        reason.push(action('minimize', { subject: such('SIC'), object: noun('cost', { of: noun('route', { of: outline(facts) }) }) }));
        reason.push(action('increase', { subject: pair(noun('wall', { plural: true }), noun('step', { location: noun('square', { modifier: 'unmarked', plural: true }), plural: true })),
          object: noun('cost', { of: noun('route') }) }));
        reason.push(action('increase', { subject: noun('visit', { modifier: 'repeated', plural: true }), object: noun('cost', { modifier: 'same' }) }));
        if (source.route.some(at => before.walls.includes(at) && before.rivals.some(other => other.cell === at)))
          reason.push(action('have', { subject: noun('wall', { with: noun('rival') }), object: noun('cost', { modifier: 'highest' }) }));
      }
      reason.push(chosen.toggle ? testToggle(facts, action('free', { object: noun('route', { of: body }) }))
        : action('approach', { subject: cursor(facts), object: target(facts, 'wall'), purpose: action('test', { object: noun('opening', { of: target(facts, 'wall') }) }) }));
      break;
    }
    case 'divert':
      reason.push(action('appear', { subject: target(facts, 'passage'), destination: { preposition: 'before', term: noun('wall', { modifier: 'first', of: noun('route', { modifier: 'selected' }) }) } }));
      reason.push(action('require', { subject: noun('approach', { of: target(facts, 'passage') }), object: count('move', source.targetDistance) }));
      if (source.firstWallDistance !== null) reason.push(action('require', { subject: noun('approach', { of: noun('wall', { modifier: 'first' }) }),
        object: count('move', source.firstWallDistance) }));
      reason.push(testToggle(facts, action('redirect', { object: body, destination: { preposition: 'toward', term: outline(facts) } })));
      break;
    case 'accompany': {
      const best = source.candidateMoves[0]?.exitDistance;
      const tied = source.candidateMoves.filter(candidate => candidate.exitDistance === best).length;
      reason.push(action('avoid', { subject: noun('move', { modifier: 'selected' }), object: pair(body,
        mark ? noun('square', { modifier: 'marked', location: cell(facts, before.cue!) }) : noun('square', { of: body })) }));
      reason.push(action('compare', { subject: such('SIC'), object: count('square', source.candidateMoves.length, undefined, 'eligible') }));
      reason.push(action('minimize', { subject: target(facts), object: noun('distance'),
        destination: { preposition: 'to', term: outline(facts) } }));
      if (tied > 1) reason.push(action('resolve', { subject: noun('order', { of: noun('direction', { plural: true }) }), object: noun('tie') }));
      break;
    }
    case 'shield':
      if (chosen.basis?.kind === 'entrance') {
        reason.push(action('predict', { subject: noun('model'), content: action('lead', { subject: rival(facts), object: body,
          destination: { preposition: 'by', term: count('turn', chosen.basis.lead!) }, location: target(facts, 'passage') }) }));
        reason.push(action('reach', { subject: cursor(facts), object: target(facts, 'passage'), tense: 'can',
          destination: { preposition: 'within', term: count('move', chosen.basis.approach!) } }));
      } else reason.push(action('remain', { subject: target(facts, 'passage'), state: 'open', destination: { preposition: 'beside', term: rival(facts, chosen.rival!.cell) } }));
      reason.push(testToggle(facts, action('block', { object: noun('entry', { of: rival(facts) }) })));
      break;
    case 'meet':
      if (source.meetingTurn !== null && source.shelter?.phase !== 'meet') {
        reason.push(action('predict', { subject: noun('model'), content: action('reach', { subject: body,
          object: target(facts), destination: { preposition: 'within', term: count('turn', source.meetingTurn) } }) }));
        reason.push(action('reach', { subject: noun('rival', { modifier: 'visible', article: 'a' }), object: target(facts), tense: 'may',
          destination: { preposition: 'within', term: count('turn', source.meetingTurn) } }));
      } else reason.push(action('keep', { subject: such('SIC'), object: noun('meeting', { modifier: 'earlier', location: target(facts) }) }));
      reason.push(action('reach', { subject: cursor(facts), object: target(facts), tense: 'can',
        ...(source.meetingTurn === null ? {} : { destination: { preposition: 'within' as const, term: count('turn', source.meetingTurn) } }),
        purpose: action('prepare', { object: noun('hold', { of: body }) }) }));
      break;
    case 'hold':
      reason.push(action('point', { subject: cue(facts, before.carrier, rival(facts)), destination: { preposition: 'to', term: body } }));
      reason.push(relate('so', action('share', { subject: pair(cursor(facts), body), object: target(facts) }),
        testToggle(facts, action('keep', { object: body, manner: 'in place', destination: { preposition: 'during', term: noun('preparation', { of: noun('route', { modifier: 'new' }) }) } })), 'comma'));
      break;
    case 'prepare':
      reason.push(action('keep', { subject: noun('plan'), object: body, manner: 'in place',
        destination: { preposition: 'during', term: noun('preparation', { of: noun('route', { modifier: 'new' }) }) } }));
      if (source.previousMatched === null) reason.push(action('remain', { subject: noun('hold', { of: body }), state: 'unconfirmed' }));
      reason.push(action('avoid', { subject: noun('route', { modifier: 'selected', location: target(facts, 'passage') }),
        object: pair(noun('square', { modifier: 'visited', plural: true }), pair(noun('rival', { modifier: 'visible', plural: true }), noun('mark', { of: noun('rival', { plural: true }), plural: true }))) }));
      reason.push(action('minimize', { subject: noun('route', { modifier: 'selected' }), object: noun('length'),
        destination: { preposition: 'among', term: count('route', source.releaseOptions.length, undefined, 'compared') } }));
      if (source.releaseOptions.filter(option => option.length === source.releaseOptions[0]?.length).length > 1)
        reason.push(action('resolve', { subject: noun('distance', { of: cursor(facts) }), object: noun('tie', { modifier: 'remaining', plural: true }) }));
      break;
    case 'release':
      reason.push(chosen.toggle ? action('point', { subject: mark!, destination: { preposition: 'through', term: noun('passage', { modifier: 'new', location: cell(facts, source.shelter!.opening!) }) } })
        : action('be', { subject: noun('passage', { modifier: 'new', location: cell(facts, source.shelter!.opening!) }), state: 'open',
          destination: { preposition: 'beside', term: body } }));
      reason.push(chosen.toggle ? action('allow', { subject: noun('mark', { modifier: 'last' }), object: noun('release', { of: body }) })
        : action('reach', { subject: cursor(facts), object: target(facts), tense: 'must', purpose: action('release', { object: body }) }));
      break;
    case 'seal':
      reason.push(action(before.carrier === chosen.target ? 'occupy' : 'leave', { subject: body, object: target(facts),
        ...(before.carrier === chosen.target ? {} : { tense: 'past' as const }) }));
      reason.push(before.carrier === chosen.target ? action('remain', { subject: target(facts, 'passage'), state: 'open',
        destination: { preposition: 'until', term: noun('departure', { of: body }) } })
        : testToggle(facts, action('block', { object: noun('route', { of: noun('rival', { plural: true }) }), destination: { preposition: 'behind', term: body } })));
      break;
    case 'escort':
      if (mark) reason.push(action('indicate', { subject: mark, object: noun('position', { modifier: 'next', of: body }) }));
      else reason.push(action('lack', { subject: body, object: noun('mark', { modifier: 'visible', of: noun('position', { modifier: 'next' }) }) }));
      if (before.actor === before.exit) {
        reason.push(action('occupy', { subject: cursor(facts), object: outline(facts) }));
        reason.push(action('move', { subject: cursor(facts), manner: 'away', purpose: action('free', { object: outline(facts),
          destination: { preposition: 'for', term: body } }) }));
      } else reason.push(action('approach', { subject: cursor(facts), object: outline(facts),
        purpose: check(action('advance', { subject: body, ...(mark ? { destination: { preposition: 'to' as const, term: cell(facts, before.cue!) } } : {}) })) }));
      break;
    case 'reach_interceptor':
      reason.push(action('occupy', { subject: chosen.rival!.cue === chosen.target ? cue(facts, chosen.target, rival(facts)) : rival(facts, chosen.target),
        object: noun('track', { modifier: 'open', of: outline(facts) }) }));
      reason.push(action('rank', { subject: noun('threat', { modifier: 'nearest' }), state: 'first',
        along: noun('track', { of: outline(facts) }) }));
      reason.push(action('resolve', { subject: noun('distance', { of: cursor(facts) }), object: noun('tie', { modifier: 'remaining', plural: true }) }));
      break;
    case 'cage_interceptor':
      reason.push(action('share', { subject: pair(cursor(facts), rival(facts)), object: target(facts) }));
      reason.push(action('occupy', { subject: pair(body, mark ?? noun('mark', { of: body })), object: target(facts), negative: true }));
      reason.push(testToggle(facts, action('hold', { object: rival(facts), destination: { preposition: 'outside', term: noun('route', { of: body }) } })));
      break;
    case 'clear_interceptor':
      reason.push(action('occupy', { subject: cursor(facts), object: noun('square', { modifier: 'earlier', of: rival(facts), location: cell(facts, chosen.target) }) }));
      reason.push(testToggle(facts, check(action('disappear', { subject: rival(facts), destination: { preposition: 'from', term: noun('track', { of: outline(facts) }) } }))));
      break;
    default: return undefined;
  }
  const predicted: Clause[] = [];
  if (!chosen.toggle) predicted.push(check(action('reach', { subject: cursor(facts), object: cell(facts, chosen.actor) })));
  if (chosen.toggle) {
    if (['contain', 'cage_interceptor'].includes(chosen.kind)) predicted.push(check(action('stay', { subject: rival(facts), location: target(facts) })),
      check(action('be', { subject: noun('mark', { modifier: 'next', of: rival(facts) }), state: 'visible' })));
    else if (chosen.kind === 'hold') predicted.push(check(action('stay', { subject: body, manner: 'in place' })),
      check(action('enter', { subject: noun('rival', { plural: true }), object: target(facts), negative: true })));
    else if (chosen.kind === 'clear_interceptor') predicted.push(check(before.walls.includes(chosen.target)
      ? action('open', { subject: target(facts, 'passage') })
      : action('remain', { subject: target(facts, 'passage'), state: 'open' })),
      check(action('be', { subject: rival(facts), state: 'visible', negative: true })));
    else predicted.push(check(action('be', { subject: target(facts), state: opens(chosen.kind) ? 'open' : 'closed' })));
  }
  if (chosen.kind === 'prepare' && source.shelter?.phase === 'hold') predicted.push(action('require', { subject: noun('plan'),
    content: action('remain', { subject: noun('wall', { modifier: 'inferred', ink: facts.colors.wall, location: cell(facts, source.shelter.cell) }), state: 'closed' }) }));
  if (chosen.kind !== 'hold') predicted.push(chosen.carrier === null
    ? action('identify', { object: noun('position', { modifier: 'next', of: body }) })
    : check(action(chosen.carrier === before.carrier ? 'stay' : 'reach', { subject: body,
      ...(chosen.carrier === before.carrier ? { manner: 'in place' as const } : { object: cell(facts, chosen.carrier) }) })));
  return choiceRationale(`route_intervention.${chosen.kind}_${chosen.toggle ? 'test' : source.prefixIndex ? 'continue' : 'approach'}`,
    sentences(...reason), facts as unknown as Record<string, unknown>, evidence, {
      goal: action('reach', { subject: marked(facts), object: outline(facts) }), expected: sentences(...predicted),
    });
}

export interface RouteObservationFacts extends Readonly<Record<string, unknown>> {
  schema: 'sic.route-intervention-return.v1'; beforeRef: string; afterRef: string;
  choice: RouteChoiceFacts; next: RouteSceneFacts | null; matched: boolean | null;
  completedLevel: number | null; visibleArrival: boolean;
}
export function readObservedRouteReturn(value: unknown, beforeRef: string, afterRef?: string): RouteObservationFacts | undefined {
  if (!value || typeof value !== 'object') return;
  const facts = value as RouteObservationFacts;
  if (facts.schema !== 'sic.route-intervention-return.v1' || !beforeRef || !afterRef || facts.beforeRef !== beforeRef || facts.afterRef !== afterRef
    || !facts.choice || !Number.isSafeInteger(facts.choice.grid?.width) || facts.choice.grid.width < 1
    || !Number.isSafeInteger(facts.choice.grid?.height) || facts.choice.grid.height < 1
    || !Number.isSafeInteger(facts.choice.before?.carrier) || !Number.isSafeInteger(facts.choice.selected?.target)
    || !Number.isSafeInteger(facts.choice.colors?.carrier) || (facts.matched !== null && typeof facts.matched !== 'boolean')
    || facts.next !== null && (!Number.isSafeInteger(facts.next.actor) || !Number.isSafeInteger(facts.next.carrier)
      || !Array.isArray(facts.next.rivals) || !Array.isArray(facts.next.walls))
    || facts.completedLevel !== null && (!Number.isSafeInteger(facts.completedLevel) || facts.completedLevel < 1)
    || typeof facts.visibleArrival !== 'boolean') return;
  const max = facts.choice.grid.width * facts.choice.grid.height;
  const validCell = (at: unknown): at is number => Number.isSafeInteger(at) && Number(at) >= 0 && Number(at) < max;
  const validScene = (scene: RouteSceneFacts) => scene && validCell(scene.actor) && validCell(scene.carrier) && validCell(scene.exit)
    && (scene.cue === null || validCell(scene.cue)) && Array.isArray(scene.walls) && scene.walls.every(validCell)
    && Array.isArray(scene.rails) && scene.rails.every(validCell) && Array.isArray(scene.rivals)
    && scene.rivals.every(other => other && typeof other.id === 'string' && Number.isSafeInteger(other.color)
      && validCell(other.cell) && (other.cue === null || validCell(other.cue)));
  if (!validScene(facts.choice.before) || facts.next !== null && !validScene(facts.next)
    || !validCell(facts.choice.selected.actor) || !validCell(facts.choice.selected.target)
    || (facts.choice.selected.carrier !== null && !validCell(facts.choice.selected.carrier))
    || typeof facts.choice.selected.toggle !== 'boolean' || typeof facts.choice.selected.kind !== 'string'
    || !Number.isSafeInteger(facts.choice.colors.actor) || !Number.isSafeInteger(facts.choice.colors.wall)) return;
  return facts;
}
export function observedRouteReturnClause(result: RouteObservationFacts): Clause {
  const facts = result.choice, { before, selected: chosen } = facts, next = result.next;
  if (result.completedLevel !== null) return sentences(...(result.visibleArrival ? [
    action('leave', { subject: marked(facts), object: cell(facts, before.carrier), tense: 'past' }),
    action('appear', { subject: marked(facts), destination: { preposition: 'in', term: outline(facts) }, tense: 'past' }),
  ] : [action('verify', { subject: noun('animation', { modifier: 'retained' }),
    object: noun('arrival', { of: marked(facts) }), negative: true, tense: 'past' })]),
  action('be', { subject: reference('level', result.completedLevel), state: 'complete' }));
  if (!next) return sentences(action('identify', { subject: noun('board', { modifier: 'returned' }),
    object: pair(cursor(facts), marked(facts)), negative: true, tense: 'past' }),
  action('require', { subject: noun('plan'), object: noun('observation', { modifier: 'new' }) }));
  const findings: Clause[] = [next.actor === before.actor
    ? action('stay', { subject: cursor(facts, next.actor), manner: 'in place', tense: 'past' })
    : action('reach', { subject: cursor(facts), object: cell(facts, next.actor), tense: 'past' }),
    next.carrier === before.carrier ? action('stay', { subject: marked(facts, next.carrier), manner: 'in place', tense: 'past' })
      : action('reach', { subject: marked(facts), object: next.carrier === before.cue
        ? noun('square', { modifier: 'marked', location: cell(facts, next.carrier) }) : cell(facts, next.carrier), tense: 'past' })];
  if (chosen.toggle && ['contain', 'cage_interceptor'].includes(chosen.kind)) {
    const returned = next.rivals.find(other => other.id === chosen.rival?.id && other.cell === chosen.target);
    findings.push(returned ? action('stay', { subject: rival(facts, returned.cell), manner: 'in place', tense: 'past' })
      : action('occupy', { subject: rival(facts), object: target(facts), negative: true, tense: 'past' }));
    if (returned) findings.push(action('be', { subject: noun('mark', { modifier: 'next', of: rival(facts) }), state: 'visible',
      ...(returned.cue === null ? { negative: true as const } : {}), tense: 'past' }));
    if (result.matched === null) findings.push(relate('so',
      action('cover', { subject: rival(facts), object: target(facts) }),
      action('remain', { subject: noun('hold', { of: rival(facts) }), state: 'unconfirmed' }), 'comma'));
  } else if (chosen.kind === 'hold' && chosen.toggle && result.matched !== false) {
    findings.push(action('enter', { subject: noun('rival', { plural: true }), object: target(facts), negative: true, tense: 'past' }));
    findings.push(relate('so', action('cover', { subject: marked(facts), object: target(facts) }),
      action('remain', { subject: noun('hold', { of: marked(facts) }), state: 'unconfirmed' }), 'comma'));
  } else if (chosen.toggle && result.matched === true) {
    findings.push(action(opens(chosen.kind) ? 'open' : 'close', { subject: target(facts, 'passage'), tense: 'past' }));
    if (chosen.kind === 'clear_interceptor') findings.push(action('be', { subject: rival(facts), state: 'visible',
      location: target(facts), negative: true, tense: 'past' }));
  } else if (!chosen.toggle && chosen.kind === 'contain' && chosen.rival) {
    const returned = next.rivals.find(other => other.id === chosen.rival!.id);
    if (returned) {
      findings.push(action('be', { subject: rival(facts), location: cell(facts, returned.cell), tense: 'past' }));
      if (returned.cue !== null) findings.push(action('point', { subject: noun('mark', { modifier: 'small', of: rival(facts) }),
        destination: { preposition: 'to', term: cell(facts, returned.cue) } }));
    }
    findings.push(action('require', { subject: noun('capture', { of: rival(facts) }), object: noun('check', { modifier: 'new' }) }));
  } else if (!chosen.toggle && chosen.kind === 'open') findings.push(action('remain', {
    subject: target(facts, 'wall'), state: next.walls.includes(chosen.target) ? 'closed' : 'open' }));
  if (result.matched === false) {
    if (next.actor !== chosen.actor) findings.push(action('reach', { subject: cursor(facts),
      object: noun('square', { modifier: 'expected', location: cell(facts, chosen.actor) }), negative: true, tense: 'past' }));
    if (chosen.carrier !== null && next.carrier !== chosen.carrier) findings.push(action('reach', { subject: marked(facts),
      object: noun('square', { modifier: 'expected', location: cell(facts, chosen.carrier) }), negative: true, tense: 'past' }));
    if (chosen.toggle) findings.push(action('verify', { subject: noun('return'),
      object: noun('change', { modifier: 'expected', location: target(facts) }), negative: true, tense: 'past' }));
    findings.push(action('require', { subject: noun('return', { modifier: 'unexpected' }), object: noun('revision', { of: noun('plan') }) }));
  }
  if (next.cue !== null) findings.push(action('point', { subject: noun('mark', { modifier: 'small', of: marked(facts) }),
    destination: { preposition: 'to', term: cell(facts, next.cue) } }));
  return sentences(...findings);
}
