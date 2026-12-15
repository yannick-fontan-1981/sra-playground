import { choiceRationale } from './choice-rationale.ts';
import { action, check, color, compareTerms, count, noun, pair, relate, sentences, site, type Clause } from './reasoning-english.ts';

const n = (head: Parameters<typeof noun>[0], modifier?: NonNullable<Parameters<typeof noun>[1]>['modifier']) => noun(head, modifier ? { modifier } : {});
const c = (head: Parameters<typeof count>[0], value: number, modifier?: Parameters<typeof count>[3]) => count(head, value, undefined, modifier);
const and = (...clauses: Clause[]) => clauses.reduce((left, right) => relate('and', left, right));

export type FieldRepairFacts = {
  point: readonly number[]; before: number; expected: number; fits: number; support: number;
  sources: readonly { point: readonly number[]; value: number }[]; effectKnown: boolean;
  priorRewrites: readonly { address: string; ref: string; expected: unknown }[];
  candidates: readonly { point: readonly number[]; support: number }[]; continuation: boolean;
  unchangedSources: boolean; modelInputs: unknown;
};

/** The selected candidate and its tie-break are already recorded. Verify them
 * against those options before using a shorter explanation. In particular a
 * previous local change is not a guarantee of the same target colour. */
function supportedRepair(f: FieldRepairFacts, evidence: readonly string[]): Clause | undefined {
  const valid = (p:readonly number[]) => p.length === 2 && p.every(n=>Number.isSafeInteger(n)&&n>=0);
  const coords = (p:readonly number[]) => site(p[0]!+1,p[1]!+1,'pixel');
  const first = f.candidates[0];
  const targets = f.candidates.filter(o=>o.support===f.support);
  if (!f.unchangedSources || f.fits < 1 || !valid(f.point) || !first || (f.candidates.length === 1
      && (f.priorRewrites.length !== 1 || f.effectKnown || f.priorRewrites[0]?.expected === f.expected
        || !Number.isSafeInteger(f.priorRewrites[0]?.expected)))
    || f.sources.length !== f.support || !f.support || !targets.length
    || !f.sources.every(s=>s.value===f.expected && valid(s.point) && s.point.join()!==f.point.join())
    || new Set(f.sources.map(s=>s.point.join())).size!==f.support
    || first.point.join()!==f.point.join() || first.support!==f.support
    || new Set(f.candidates.map(c=>c.point.join())).size!==f.candidates.length
    || f.candidates.some(c=>!valid(c.point) || c.support>f.support)
    || targets.some(c=>c.point[0]!<f.point[0]! || c.point[0]===f.point[0] && c.point[1]!<f.point[1]!)
    || !f.priorRewrites.every(p=>evidence.includes(p.ref))
    || new Set(f.priorRewrites.map(p=>p.address)).size!==f.priorRewrites.length
    || new Set(f.priorRewrites.map(p=>p.ref)).size!==f.priorRewrites.length) return;
  const selected = noun('cell',{ink:f.before,location:coords(f.point)});
  const witnesses = f.sources.slice(0,2).map(s=>coords(s.point));
  const examples = noun('cell',{modifier:'unchanged',...(witnesses.length===2?{plural:true}:{}),
    location:witnesses.length===2?pair(witnesses[0]!,witnesses[1]!):witnesses[0]!});
  const explanation:Clause[] = [
    action('predict',{subject:f.fits===1?noun('pattern'):count('pattern',f.fits,f.fits,'supported'),
      object:color(f.expected),destination:{preposition:'for',term:selected}}),
    f.support>2 ? action('include',{subject:{...count('cell',f.support,undefined,'matching'),ink:f.expected},
      object:examples}) : action('show',{subject:examples,object:color(f.expected)}),
  ];
  if (targets.length>1) explanation.push(action('rank',{
    subject:noun('boardOrder',{article:undefined}),object:noun('cell',{article:'this'}),state:'first',
    destination:{preposition:'among',term:count('repair',targets.length,undefined,'tied')},
  }));
  else if (f.candidates.length === 1) {
    // A solitary candidate wins no comparison. Keep pattern agreement
    // distinct from a previously witnessed rewrite to another colour.
    explanation.push(action('change', { subject: noun('click', { article: 'a', modifier: 'earlier' }),
      object: noun('cell', { article: 'a', ink: f.before }), manner: 'in place', tense: 'past',
      destination: { preposition: 'to', term: color(f.priorRewrites[0]!.expected as number) } }));
    explanation.push(check(action('change', { subject: noun('click', { article: 'this' }),
      object: noun('cell', { modifier: 'selected' }), destination: { preposition: 'to', term: color(f.expected) } })));
    return sentences(...explanation);
  }
  else explanation.push(action('have',{subject:noun('repair',{article:'this'}),
    object:noun('support',{modifier:'highest'}),destination:{preposition:'among',term:count('repair',f.candidates.length,undefined,'eligible')}}));
  const prior = f.priorRewrites.length;
  const successes = f.priorRewrites.filter(p=>p.expected===f.expected).length;
  if (prior) explanation.push(action('change',{subject:count('click',prior,undefined,'earlier'),
    object:noun('cell',{article:prior===1?'a':undefined,ink:f.before,...(prior===1?{}:{plural:true})}),
    manner:'in place',tense:'past'}));
  if (f.effectKnown && prior>=2 && successes) explanation.push(action('show',{
    subject:count('return',successes,prior,'independent'),object:color(f.expected),tense:'past'}));
  else explanation.push(check(action('restore',{subject:noun('click',{article:'this'}),object:noun('correspondence'),manner:'in place'})));
  return sentences(...explanation);
}

/** Consume the already selected repair; never rediscover, rank or change it.
 * priorRewrites are filtered by the producer to the current initial color,
 * then to distinct addresses AND observation refs. A known effect needs two
 * such returns, including at least one with the current predicted color. */
export function fieldRepairChoice(f: FieldRepairFacts, evidence: readonly string[]) {
  const pixel = (point: readonly number[]) => site(point[0]! + 1, point[1]! + 1, 'pixel');
  const selected = noun('cell', { location: pixel(f.point) });
  const matching = f.sources.filter(source => source.value === f.expected);
  const clauses: Clause[] = [action('be', { subject: selected, object: color(f.before) }),
    action(f.fits > 1 ? 'agree' : 'predict', { subject: count('model', f.fits, undefined, 'retained'), object: color(f.expected), location: pixel(f.point) })];
  for (const source of matching.slice(0, 2)) clauses.push(action('be', {
    subject: noun('cell', { modifier: 'corresponding', location: pixel(source.point) }), object: color(source.value),
  }));
  if (matching.length > 2) clauses.push(action('show', {
    subject: count('cell', matching.length, undefined, 'corresponding'), object: color(f.expected),
  }));
  if (f.candidates.length > 1) {
    const tied = f.candidates.filter(option => option.support === f.support).length;
    clauses.push(action('have', { subject: noun('repair', { modifier: 'selected' }),
      object: count('source', f.support, undefined, 'corresponding') }));
    if (tied > 1) clauses.push(action('have', { subject: count('repair', tied, undefined, 'eligible'),
      object: noun('support', { modifier: 'equal', article: undefined }) }));
    const competitor = f.candidates.find(option => option.point[0] !== f.point[0] || option.point[1] !== f.point[1]);
    if (competitor && tied <= 1) clauses.push(action('have', { subject: noun('repair', { location: pixel(competitor.point) }),
      object: count('source', competitor.support, undefined, 'corresponding') }));
    clauses.push(action('rank', { subject: noun(tied > 1 ? 'boardOrder' : 'support'), object: noun('repair', { modifier: 'selected' }),
      state: 'first', destination: { preposition: 'among', term: count('repair', tied > 1 ? tied : f.candidates.length, undefined, tied > 1 ? 'tied' : 'eligible') } }));
  }
  const sameTarget = f.priorRewrites.filter(item => item.expected === f.expected).length;
  if (f.priorRewrites.length) {
    clauses.push(action('support', { subject: count('return', f.priorRewrites.length, undefined, 'independent'),
      object: noun('rewrite', { modifier: 'local' }), origin: color(f.before), tense: 'past' }));
    if (f.effectKnown && sameTarget > 0) clauses.push(action('show', { subject: count('return', sameTarget, f.priorRewrites.length, 'independent'),
      object: color(f.expected), tense: 'past' }));
  }
  clauses.push(f.effectKnown && sameTarget > 0
    ? action('use', { object: noun('rewrite', { modifier: 'observed' }), purpose: action('restore', { object: noun('correspondence'), location: selected }) })
    : check(action('restore', { subject: noun('click'), object: noun('correspondence'), location: selected, manner: 'in place' })));
  if (f.continuation) clauses.push(action('use', { subject: noun('prediction', { modifier: 'next' }),
    object: f.sources.length === 1 ? noun('source', { modifier: 'unchanged' })
      : noun('cell', { modifier: 'unchanged', plural: true, of: noun('source') }),
    destination: { preposition: 'without', term: noun('cell', { modifier: 'edited', plural: true }) } }));
  const expected = check(relate('and', action('change', { subject: selected, origin: color(f.before),
    destination: { preposition: 'to', term: color(f.expected) }, manner: 'in place' }),
  action('stay', { subject: noun('rest', { of: noun('pattern') }), state: 'unchanged' })));
  return choiceRationale('field-repair.model-consensus-and-independent-rewrite.v1', supportedRepair(f, evidence) ?? sentences(...clauses),
  { ...f, effectSupportScope: { initialColor: f.before, independentReturns: f.priorRewrites.length,
    matchingTargetReturns: sameTarget, requiredIndependentReturns: 2 } }, evidence,
  { goal: action('restore', { object: noun('correspondence'), location: selected }), expected });
}

export type TraceConstraint = { point: readonly number[]; reason: 'visited' | 'closed' | 'endpoint' | 'forced' | 'degree' | 'first_complete';
  remaining?: number; stranded?: readonly number[]; links?: number; required?: number };
export function traceCoverageChoice(facts: {
  covered: number; total: number; measuredExtensions: number; transferredEffect?: boolean; endpoint: readonly number[];
  path: readonly (readonly number[])[]; chosen: readonly number[]; alternatives: readonly TraceConstraint[];
  allowedEdges: unknown; forbiddenEdges: readonly string[]; searchReceipt?: unknown;
  candidateOrder?: readonly { point: readonly number[]; onwardLinks: number }[];
}, evidence: readonly string[]) {
  const remaining = facts.total - facts.covered;
  const constraints: Clause[] = [];
  for (const reason of ['visited', 'closed', 'endpoint', 'forced', 'degree'] as const) {
    const alternatives = facts.alternatives.filter(option => option.reason === reason);
    if (!alternatives.length) continue;
    const other = c('neighbor', alternatives.length, 'other');
    if (reason === 'visited') constraints.push(action('repeat', { subject: other, object: n('visit', 'earlier') }));
    if (reason === 'closed') constraints.push(action('exclude', { subject: n('model', 'current'), object: other,
      instrument: n('separator', 'wider') }));
    if (reason === 'endpoint') constraints.push(action('reach', { subject: other, object: n('endpoint'),
      destination: { preposition: 'before', term: c('cell', alternatives[0]!.remaining ?? remaining - 1, 'unvisited') } }));
    if (reason === 'forced') constraints.push(action('conflict', { subject: other, object: n('connection', 'required') }));
    if (reason === 'degree') constraints.push(...alternatives.map(option => relate('while',
      action('leave', { subject: n('step', 'other'), object: c('connection', option.links!, 'remaining') }),
      action('need', { subject: n('cell', 'remaining'), object: c('connection', option.required!) }))));
  }
  const route = remaining === 1 ? action('remain', { subject: n('endpoint'),
    destination: { preposition: 'after', term: c('cell', facts.covered, 'covered') } })
    : and(action('cover', { subject: n('route', 'selected'), object: c('cell', remaining, 'unvisited') }),
      action('reach', { subject: n('route', 'same'), object: n('endpoint'), destination: { preposition: 'after', term: n('coverage', 'complete') } }));
  const tied = facts.alternatives.some(option => option.reason === 'first_complete');
  return choiceRationale('trace-coverage.single-visit-and-endpoint-constraints.v1', sentences(route, ...constraints,
    ...(tied ? [action('find', { subject: n('search'), object: n('route', 'complete'), state: 'first', tense: 'past' })] : []),
    ...(facts.candidateOrder && facts.candidateOrder.length > 1 ? [action('rank', { subject: n('search'), object: n('neighbor'),
      destination: { preposition: 'by', term: noun('count', { of: n('connection', 'remaining') }) },
      purpose: action('find', { object: n('route', 'complete') }) })] : []),
    facts.transferredEffect ? action('support', { subject: n('return', 'earlier'), object: n('extension', 'compatible'), tense: 'past' }) : facts.measuredExtensions >= 2
      ? action('support', { subject: c('return', facts.measuredExtensions, 'earlier'), object: n('extension', 'local'), tense: 'past' })
      : check(action('extend', { subject: n('click', 'adjacent'), object: n('trace'), purpose: action('preserve', { object: n('prefix', 'earlier') }) }))), facts, evidence);
}

export type LightRouteFacts = {
  kind: 'direct' | 'ranked' | 'refuge' | 'sample' | 'timed_wait' | 'timed_route' | 'finish';
  lit: number; toward: number; routeLength: number; samples: number; period: number | null;
  compared: readonly { lit: number; toward: number; length: number; nearFailure?: boolean }[];
  failedSites: readonly (readonly number[])[]; exposedSites: readonly string[]; interrupted: boolean;
  scene: unknown; timing: unknown; route: readonly (readonly number[])[];
  origin?: readonly number[]; target?: readonly number[]; goal?: readonly number[];
  transitFrames?: number; pauseFrames?: number;
  timingPlan?: { start:number; through:number; projected:boolean;
    substitution?: NonNullable<ReturnType<typeof import('./inner-voice-scheduled-route.ts').compareTimedReturn>> };
};
export function lightRouteChoice(facts: LightRouteFacts, evidence: readonly string[]) {
  const at = (point: readonly number[]) => site(point[0]! + 1, point[1]! + 1, 'pixel');
  const destination = facts.target ? noun(facts.goal && facts.target.every((v, i) => v === facts.goal![i]) ? 'exit' : 'tile',
    { modifier: 'selected', location: at(facts.target) }) : n('tile', 'selected');
  const moving = noun('piece', { modifier: 'controlled', ...(facts.origin ? { location: at(facts.origin) } : {}) });
  const waiting = facts.kind === 'sample' || facts.kind === 'timed_wait';
  let clause: Clause;
  if (facts.kind === 'sample') clause = facts.samples
    ? relate('so', action('reveal', { subject: c('observation', facts.samples, 'consecutive'), object: n('period', 'verified'), negative: true, tense: 'past' }),
      action('extend', { subject: n('pause'), object: n('sequence', 'measured'), purpose: action('identify', { object: n('window', 'safe') }) }))
    : relate('so', facts.interrupted ? action('have', { subject: n('tile', 'current'), object: c('pixel', 0, 'exposed') })
      : action('avoid', { subject: n('tile', 'current'), object: pair(n('light', 'visible'), n('patrol', 'visible')) }),
      check(action('repeat', { subject: n('exposure'), purpose: action('identify', { object: n('window', 'safe') }) })));
  else if (facts.kind === 'timed_wait' || facts.kind === 'timed_route') clause = sentences(
    action('repeat', { subject: n('exposure', 'measured'), destination: { preposition: 'every', term: c('frame', facts.period!) } }),
    relate('because',
      action(waiting ? 'prepare' : 'use', { subject: n(waiting ? 'pause' : 'crossing'), object: n('window', 'safe') }),
      action('predict', { subject: n('cycle', 'measured'), content: action('avoid', {
        subject: moving, object: pair(n('light'), n('patrol')),
        ...(waiting ? { location: facts.origin ? at(facts.origin) : n('tile', 'current') }
          : { along: n('route', 'selected') }),
        ...((waiting ? facts.pauseFrames : facts.transitFrames) !== undefined
          ? { extent: c('frame', (waiting ? facts.pauseFrames : facts.transitFrames)!) } : {}),
      }) })),
    ...(!waiting && facts.target ? [action('reach', { subject: n('crossing', 'planned'), object: destination, tense: 'may',
      ...(facts.transitFrames !== undefined ? { destination: { preposition: 'after' as const, term: c('frame', facts.transitFrames) } } : {}) })] : []));
  else if (facts.kind === 'refuge') clause = and(action('have', { subject: n('route', 'selected'), object: c('pixel', 0, 'exposed') }),
    action('include', { subject: n('observation', 'earlier'), object: n('tile', 'selected'), location: n('exposure'), negative: true }),
    action('exclude', { subject: n('search'), object: c('site', facts.failedSites.length, 'failed') }));
  else if (facts.kind === 'finish') clause = relate('when', action('reach', { subject: n('corridor', 'retained'), object: n('exit') }),
    action('confirm', { subject: n('guard', 'current'), object: c('tile', facts.routeLength, 'unlit') }));
  else if (facts.kind === 'direct') clause = relate('because', check(action('reach', { subject: n('piece'), object: n('exit') })),
    action('have', { subject: n('route', 'shortest'), object: c('tile', facts.routeLength, 'unlit') }));
  else {
    const runnerUp = facts.compared[1];
    const criterion = !runnerUp || runnerUp.lit !== facts.lit ? 'exposure' : runnerUp.toward !== facts.toward ? 'distance' : 'length';
    clause = sentences(action('have', { subject: n('route', 'selected'), object: c('pixel', facts.lit, 'exposed') }),
      action('compare', { subject: n('search'), object: n('exposure', 'visible'),
        destination: { preposition: 'before', term: n('distance', 'remaining') } }),
      action('minimize', { subject: n('search'), object: n(criterion, criterion === 'distance' ? 'remaining' : undefined),
        destination: { preposition: 'among', term: criterion === 'exposure' ? c('route', facts.compared.length, 'compared')
          : noun('route', { modifier: 'compared', plural: true,
            with: criterion === 'distance' ? n('exposure', 'same') : pair(n('exposure', 'same'), n('distance', 'same')) }) } }),
      action('remain', { subject: c('tile', facts.toward), destination: { preposition: 'between', term: pair(destination,
        facts.goal ? noun('exit', { location: at(facts.goal) }) : n('exit')) } }));
  }
  const expected = waiting ? sentences(check(action('stay', { subject: moving, manner: 'in place' })),
    action('follow', { object: pair(noun('light', { modifier: 'moving' }), noun('patrol', { modifier: 'moving' })) }))
    : check(relate('while', action('reach', { subject: moving, object: destination }),
      action('change', { subject: n('light') })));
  return choiceRationale('lit-route.exposure-ranking-and-measured-phase.v1', sentences(clause,
    ...(facts.kind === 'refuge' && facts.compared.length > 1 ? [action('rank', { subject: n('search'), object: n('tile', 'selected'), state: 'first',
      destination: { preposition: 'by', term: pair(noun('distance', { of: n('site', 'failed') }), noun('length', { of: n('route') })) } })] : []),
    ...(facts.interrupted && (facts.kind === 'refuge' || facts.kind === 'sample') ? [action('revise', { subject: n('interruption', 'earlier'), object: n('site', 'selected'), tense: 'past' })] : [])), facts, evidence,
    { expected });
}

export function pairedPassageChoice(facts: {
  kind: 'switch' | 'cross' | 'approach' | 'exit'; confirmedPair: boolean; neutral: boolean;
  completeCoverage: boolean; switching: boolean; remainingVisits: number; routeLength: number;
  switchDistances: readonly number[]; rejected: readonly string[]; route: unknown; pairs: unknown; markings: unknown;
}, evidence: readonly string[]) {
  let cause: Clause;
  if (facts.switching) cause = relate('so', action('find', { subject: n('search'), object: n('route', 'complete'), tense: 'past', negative: true }),
    check(action('change', { subject: n('contact', 'planned'), object: n('pairing', 'current') })));
  else if (facts.kind === 'cross') cause = facts.confirmedPair
    ? relate('because', action('give', { subject: n('transfer', 'verified'), object: n('access', 'remaining') }),
      action('confirm', { subject: n('return', 'earlier'), object: n('pairing'), tense: 'past' }))
    : relate('so', action('share', { subject: c('opening', 2, 'paired'), object: facts.neutral ? n('pattern', 'internal') : pair(n('border', 'matching'), n('mark', 'matching')) }),
      check(action('transfer', { subject: n('entry'), object: n('piece'), destination: { preposition: 'beyond', term: n('opening', 'paired') } })));
  else if (facts.remainingVisits) cause = and(action('need', { subject: n('coverage', 'planned'), object: c('visit', facts.remainingVisits, 'unverified') }),
    action('give', { subject: n('floor', 'connected'), object: n('access'), destination: { preposition: 'to', term: n('opening', 'unverified') } }));
  else cause = relate('because', check(action('reach', { subject: n('piece'), object: n('exit') })),
    action('confirm', { subject: n('return', 'earlier'), object: n('coverage', 'required'), tense: 'past' }));
  const selection = facts.switching ? action('minimize', { subject: n('test', 'selected'), object: n('distance'),
    destination: { preposition: 'among', term: c('site', facts.switchDistances.length, 'untested') } })
    : action('find', { subject: n('search'), object: n('route', 'shortest'), tense: 'past', extent: c('move', facts.routeLength),
      purpose: action(facts.completeCoverage ? 'cover' : 'reach', { object: n(facts.completeCoverage ? 'visit' : 'passage', 'remaining') }) });
  return choiceRationale('paired-passage.visit-coverage-and-pairing-evidence.v1', sentences(cause, selection,
    ...(facts.rejected.length ? [action('exclude', { subject: n('route', 'selected'), object: c('step', facts.rejected.length, 'contradicted') })] : [])), facts, evidence);
}

export function cascadeChoice(facts: {
  kind: 'focus' | 'relay' | 'guard' | 'clear_route' | 'expose_link' | 'contact' | 'approach' | 'launch' | 'continue';
  routeLength: number; competingLength: number | null; branchLength: number; guards: number; forcedJunction: boolean;
  targets: number; priorAdvance: { links: number; activated: number; remaining: number; effect: boolean } | null;
  revealed: boolean; covered: boolean; focusKnown: boolean; setup: unknown; scene: unknown; selectedStep: unknown;
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.kind === 'focus' || facts.kind === 'contact') clause = relate('because',
    check(action('transfer', { subject: n(facts.kind === 'focus' ? 'selection' : 'contact'), object: n('control'), destination: { preposition: 'to', term: n('piece', 'required') } })),
    action('need', { subject: n('preparation', 'planned'), object: n('piece', 'other') }));
  else if (facts.kind === 'relay') clause = facts.forcedJunction
    ? relate('because', action('open', { subject: n('relay'), object: c('branch', facts.targets), tense: 'may' }),
      action('require', { subject: n('route', 'modeled'), object: n('junction', 'occupied') }))
    : relate('because', action('connect', { subject: n('relay'), object: n('branch', 'incoming'), destination: { preposition: 'to', term: n('branch', 'remaining') }, tense: 'may' }),
      action('have', { subject: n('route', 'modeled'), object: n('gap') }));
  else if (facts.kind === 'guard' || facts.kind === 'approach' || facts.kind === 'launch' && facts.competingLength !== null) clause = and(
    action('meet', { subject: c('branch', 2, 'incoming'), location: n('junction', 'shared') }),
    ...(facts.competingLength === null ? [] : [compareTerms(c('connection', facts.competingLength, 'competing'), 'is less than', c('connection', facts.branchLength, 'required'))]),
    check(action('prevent', { subject: n('occupancy', 'planned'), object: n('arrival', 'earlier'),
      purpose: action('preserve', { object: n('branch', 'required') }) })));
  else if (facts.kind === 'clear_route') clause = relate('so', action('occupy', { subject: n('piece', 'selected'), object: n('route', 'required') }),
    action('free', { subject: n('movement'), object: n('route', 'modeled') }));
  else if (facts.kind === 'expose_link') clause = relate('so', action('cover', { subject: n('piece', 'selected'), object: n('connection', 'candidate') }),
    check(action('connect', { subject: n('cell', 'covered'), object: pair(n('branch', 'incoming'), n('receiver')) })));
  else if (facts.kind === 'continue' && facts.priorAdvance) {
    const last = facts.priorAdvance;
    clause = and(last.effect ? action('change', { subject: n('advance', 'earlier'), object: n('board'), tense: 'past' })
      : action('change', { subject: n('advance', 'earlier'), object: c(last.activated ? 'receiver' : 'cell', last.activated || last.links), tense: 'past' }),
    last.remaining ? action('need', { subject: c('receiver', last.remaining, 'remaining'), object: n('activation', 'observed') })
      : check(action('confirm', { subject: n('activation', 'observed'), object: n('completion') })));
  } else clause = and(facts.revealed
    ? action('reveal', { subject: n('movement', 'earlier'), object: n('connection', 'missing'), tense: 'past' })
    : action('reach', { subject: n('route', 'modeled'), object: c('receiver', facts.targets),
      ...(facts.guards ? { instrument: c('guard', facts.guards, 'placed') } : {}) }),
    check(action('propagate', { subject: n('activation'), destination: { preposition: 'through', term: n('route', 'prepared') } })));
  return choiceRationale('gated-cascade.arrival-order-and-preparation-constraints.v1', clause, facts, evidence);
}

export function layeredFitChoice(facts: {
  stage: 'select' | 'measure' | 'fit'; shared: boolean; clipped: boolean; measuredStep: number | null;
  paneIndex: number; panes: number; independent: boolean; compatibleModels: number; routeLength: number; minimumCost: number | null;
  targetCount: number; occluded: number; outline: readonly (readonly number[])[]; fitBasis: unknown;
  scene: unknown; selected: unknown;
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.stage === 'select') clause = relate('because', check(action('enable', { subject: n('selection'), object: n('movement', 'independent') })),
    facts.shared ? action('share', { subject: c('piece', 2, 'separate'), object: n('color', 'same') })
      : action('require', { subject: n('reference'), object: n('overlap'), destination: { preposition: 'between', term: c('layer', facts.panes) } }));
  else if (facts.stage === 'measure') clause = relate('so', action('lack', { subject: n('model'), object: facts.clipped ? n('outline', 'complete') : n('displacement', 'measured') }),
    action('reveal', { subject: n('movement', 'selected'), object: facts.clipped ? n('outline', 'clipped') : n('displacement'),
      purpose: action('fit', { object: n('layer'), destination: { preposition: 'to', term: n('reference') } }) }));
  else clause = and(action('agree', { subject: c('model', facts.compatibleModels, 'compatible'), object: n('transform', 'same') }),
    action('match', { subject: n(facts.shared ? 'combination' : 'outline', 'projected'), object: c('pixel', facts.targetCount, 'required'), location: n('canvas') }),
    ...(facts.minimumCost === null ? [] : [action('minimize', { subject: n('transform', 'retained'), object: n('cost'), extent: c('command', facts.minimumCost),
      destination: { preposition: 'among', term: n('transform', 'compatible') } })]));
  return choiceRationale('layered-fit.layer-membership-and-projected-mask.v1', sentences(clause,
    ...(facts.paneIndex > 0 ? [action('preserve', { subject: n('transform', 'selected'), object: c('layer', facts.paneIndex, 'fitted') })] : []),
    ...(facts.occluded && facts.stage === 'fit' ? [check(action('match', { subject: c('pixel', facts.occluded, 'occluded'), object: n('reference') }))] : [])), facts, evidence);
}

export function highlightedRouteChoice(facts: {
  kind: 'plain' | 'collection' | 'switching' | 'transfer'; known: boolean; atExit: boolean; mark: boolean;
  changesPhase: boolean; phase: number | null; nextPhase: number | null; requiredMarks: number; confirmedMarks: number;
  provisional: boolean; consumedSupports: number; possibleSupports: number; routeLength: number;
  candidateDistances: readonly number[]; offset: readonly number[]; route: unknown; scene: unknown;
}, evidence: readonly string[]) {
  const clauses: Clause[] = [];
  if (facts.kind === 'transfer') clauses.push(relate('so', action('share', { subject: c('opening', 2, 'paired'), object: n('pattern', 'matching') }),
    facts.known ? action('use', { subject: n('route'), object: n('landing', 'verified') })
      : check(action('transfer', { subject: n('opening', 'highlighted'), object: n('piece'), destination: { preposition: 'to', term: n('landing', 'projected') } }))));
  if (facts.changesPhase) clauses.push(relate('and', check(action('open', { subject: n('tile', 'patterned'), object: n('group', 'next') })),
    action('use', { subject: n('route', 'projected'), object: n('group', 'next') })));
  if (facts.requiredMarks > facts.confirmedMarks) clauses.push(action('include', { subject: n('collection', 'planned'), object: c('mark', facts.requiredMarks - facts.confirmedMarks, 'unverified') }));
  if (facts.provisional) clauses.push(check(action('appear', { subject: n('mark'), negative: true, destination: { preposition: 'after', term: n('departure') } })));
  if (facts.possibleSupports) clauses.push(relate('so', action('disappear', { subject: n('support', 'marked'), tense: 'may',
    destination: { preposition: 'after', term: n('departure') } }), action('repeat', { subject: n('route', 'projected'),
    object: n('visit'), location: n('support', 'same'), negative: true })));
  if (facts.mark) clauses.push(action('include', { subject: n('landing', 'highlighted'), object: n('mark', 'remaining') }));
  if (facts.atExit) clauses.push(relate('so', action('include', { subject: n('highlight', 'current'), object: n('exit') }),
    check(action('advance', { subject: n('arrival'), object: n('level') }))));
  if (facts.kind === 'plain') clauses.push(action('minimize', { subject: n('landing', 'selected'), object: noun('distance', { of: n('exit') }),
    destination: { preposition: 'among', term: c('landing', facts.candidateDistances.length, 'reachable') }, extent: c('jump', facts.routeLength) }));
  else clauses.push(action('find', { subject: n('search'), object: n('route', 'shortest'), extent: c('jump', facts.routeLength), tense: 'past',
    purpose: action('preserve', { object: pair(n('coverage', 'required'), n('landing', 'available')) }) }));
  if (!facts.known && facts.kind === 'plain') clauses.push(check(action('move', { subject: n('click'), object: n('piece'), destination: { preposition: 'to', term: n('landing', 'highlighted') } })));
  return choiceRationale('highlighted-route.jump-coverage-and-stateful-landings.v1', sentences(...clauses), facts, evidence);
}

export function nestedPassageChoice(facts: {
  kind: 'select' | 'test' | 'opening' | 'clear_wall' | 'prepare_wall' | 'clear_room' | 'move';
  shortest: boolean; routeLength: number; carried: number; onlyShift: boolean; rejected: readonly string[];
  opening: { before: readonly number[]; after: readonly number[]; projected: readonly number[] } | null;
  clearance: unknown; connection: unknown; before: unknown; projected: unknown; route: unknown;
}, evidence: readonly string[]) {
  let clause: Clause;
  if (facts.kind === 'select') clause = relate('because', action('enable', { subject: n('selection'), object: n('movement', 'independent') }),
    facts.clearance ? action('overlap', { subject: n('room', 'selected'), object: n('footprint', 'required') })
      : action('require', { subject: n('connection', 'projected'), object: n(facts.opening ? 'opening' : 'movement'), location: n('room', 'selected') }));
  else if (facts.kind === 'test') clause = relate('so', action('connect', { subject: n('opening', 'measured'), object: pair(n('source'), n('exit')) }),
    check(action('reach', { subject: n('flow'), object: n('exit') })));
  else if (facts.kind === 'opening' && facts.opening) {
    const gap = (point: readonly number[]) => Math.abs(point[0]! - facts.opening!.projected[0]!) + Math.abs(point[1]! - facts.opening!.projected[1]!);
    const before = gap(facts.opening.before), after = gap(facts.opening.after);
    clause = and(action('require', { subject: n('passage', 'projected'), object: n('opening', 'aligned') }),
      after ? compareTerms(noun('gap', { modifier: 'projected', of: c('pixel', after) }),
        after < before ? 'is less than' : after === before ? 'equals' : 'exceeds', noun('gap', { modifier: 'current', of: c('pixel', before) }))
        : action('align', { subject: n('movement', 'projected'), object: n('opening'), destination: { preposition: 'with', term: n('passage', 'required') } }));
  }
  else if (facts.kind === 'clear_wall' || facts.kind === 'prepare_wall') clause = relate('because',
    action(facts.kind === 'clear_wall' ? 'free' : 'prepare', { subject: n('movement'), object: n('passage', 'projected') }),
    action('occupy', { subject: n('wall', 'current'), object: n('passage', 'required') }));
  else if (facts.kind === 'clear_room') clause = relate('because', action('free', { subject: n('movement'), object: n('footprint', 'required') }),
    action('overlap', { subject: n('room', 'selected'), object: n('room', 'later') }));
  else clause = and(action('fit', { subject: n('room', 'projected'), object: n('room', 'enclosing') }),
    action('connect', { subject: n('arrangement', 'projected'), object: pair(n('source'), n('exit')) }));
  return choiceRationale('nested-passage.opening-connection-and-room-clearance.v1', sentences(clause,
    ...(facts.carried ? [action('carry', { subject: n('movement', 'same'), object: c('room', facts.carried, 'enclosed') })] : []),
    facts.onlyShift ? action('exclude', { subject: n('model', 'current'), object: n('shift', 'other') })
      : action('find', { subject: n('search'), object: n('route', facts.shortest ? 'shortest' : 'complete'), tense: 'past', extent: c('command', facts.routeLength) }),
    ...(facts.rejected.length ? [action('exclude', { subject: n('return', 'earlier'), object: c('placement', facts.rejected.length, 'contradicted'), tense: 'past' })] : [])), facts, evidence);
}
