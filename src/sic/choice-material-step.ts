/** Explain a projected entry into the target. Read no action result and run no search. */
import type { ConnectedMaterialFacts } from './choice-connected-material-rationale.ts';
import type { EncounterStep } from './material-route-encounter.ts';
import type { PatrolGroupStep, PatrolStep } from './material-route-patrol.ts';
import type { GuardWatchStep } from './material-route-watch.ts';
import type { GuardDiversionStep } from './material-route-diversion.ts';
import type { AlternatingActor, AlternatingBox, AlternatingPosition as Point } from '../logos-engine/v6-alternating-graph-observation.ts';
import { commandTerm } from './choice-input-rationale.ts';
import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { mergeDemandChoice } from './choice-motion-rationales.ts';
import { checkedMaterialChoice } from './choice-material-check.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Prior = {
  mechanism: string; clearLanding: boolean; guardState: EncounterStep;
  current: AlternatingActor; projected: AlternatingBox; controls: Record<string,Point>;
};
const valid = (point: Point) => Array.isArray(point) && point.length===2 && point.every(x=>Number.isSafeInteger(x) && x>=0);
const same = (a: Point,b: Point) => a[0]===b[0] && a[1]===b[1];
const pixel = ([y,x]:Point) => site(x+1,y+1,'pixel');
const fits = (box:AlternatingBox,[y,x]:Point,size:number) =>
  box[0]===y && box[1]===x && box[2]===y+size-1 && box[3]===x+size-1;

export function timedClearance(facts: ConnectedMaterialFacts, references: readonly string[]): Clause | undefined {
  const f = facts as unknown as Prior;
  const step = f.guardState;
  if (f.mechanism !== 'encounter_route' || !step?.current?.evidence?.length || !step.expected || !f.current?.bbox || !f.projected || !f.controls
    || !f.clearLanding || step.learning || step.measuringPatrols) return;
  const { current: start, expected: end, to } = step;
  const direction = commandTerm(step.input), delta = f.controls[step.input];
  if (!start.evidence.every(ref => references.includes(ref))
    || !direction || !delta || !valid(start.at) || !valid(start.target) || !valid(to)
    || !same(end.target, start.target) || !same(to, end.at) || same(to, start.at)
    || !fits(f.current.bbox, start.at, f.current.size) || !fits(f.projected, to, f.current.size)
    || !same([start.at[0] + delta[0], start.at[1] + delta[1]], to)) return;
  const n = start.patrols.length;
  if (!n || n !== end.patrols.length || !start.fixed || !end.fixed || !start.trail
    || start.fixed.some(g => same(g.position, to) || same(g.front, to))) return;
  const predicted = end.patrols.map(p => p.position), occupied = start.patrols.map(p => p.position);
  const terminal = same(to, start.target);
  if (![...predicted, ...occupied, start.pursuer, end.pursuer].every(valid)
    || [...predicted, ...occupied, start.pursuer, end.pursuer].some(p => same(p, to))
    || (terminal && (start.fixed.length || end.fixed.length || new Set([...predicted, end.pursuer].map(p => p.join(','))).size !== n + 1))
    || !same(start.trail[0] ?? start.pursuer, end.pursuer)) return;
  for (const [i, track] of start.patrols.entries()) {
    if (!track.heading) return;
    const [y, x] = track.position, [dy, dx] = track.heading;
    if (!same([y + dy, x + dx], predicted[i]!) && !same([y - dy, x - dx], predicted[i]!)) return;
  }
  const patrols = n === 1 ? noun('patrol') : count('patrol', n, n);
  const movers = pair(patrols, noun('guard', { modifier: 'following' }));
  const move = action('move', { subject: direction, object: noun('piece', { modifier: 'controlled' }), tense: 'can',
    origin: pixel(start.at), destination: { preposition: 'onto', term: noun(terminal ? 'target' : 'tile', { location: pixel(to) }) } });
  const forecast = action('predict', { subject: such('SIC'), content: action('end', {
    subject: movers, object: noun('step', { article: 'this' }), manner: 'elsewhere' }) });
  return relate('because', move, forecast);
}

const positions = (points: readonly Point[]) => termList(...points.map(pixel));
const at = (point: Point) => noun('tile', { location: pixel(point) });

// Attach a falsifiable check to the exact action selected by the route family.
// The actor, controlled displacement and optional forecasts all precede the move.
export function materialStep(f: ConnectedMaterialFacts, evidence: readonly string[]) {
  if (!f.command || !evidence.length) return;
  const actor = f.current as AlternatingActor, direction = commandTerm(f.command);
  if (!direction || !actor?.bbox || !Number.isInteger(actor.size) || actor.size <= 0) return;
  const from: Point = [actor.bbox[0], actor.bbox[1]];
  if (!valid(from) || !fits(actor.bbox, from, actor.size)) return;
  const piece = noun('piece', { modifier: 'controlled', location: pixel(from) });
  if ((f.mechanism === 'repeat' || f.mechanism === 'probe') && !f.projected) {
    const leaves = action('move', { subject: direction, object: piece });
    const why = f.mechanism === 'repeat'
      ? relate('so', action('move', { subject: direction, object: noun('piece', { modifier: 'controlled' }),
        origin: noun('tile', { modifier: 'different', article: 'a' }), tense: 'past' }),
        check(action('move', { subject: direction, object: piece })))
      : action('test', { subject: such('SIC'), object: direction, location: pixel(from),
        purpose: action('find', { object: noun('connection', { article: 'a', modifier: 'new' }) }) });
    return { why, expected: check(relate('or', leaves, action('stay', { subject: such('it'), manner: 'in place' }))) };
  }
  const box = f.projected as AlternatingBox | null;
  const delta = (f.controls as Record<string, Point> | null)?.[f.command];
  if (!box || !delta) return;
  const to: Point = [box[0], box[1]];
  if (!valid(to) || !fits(box, to, actor.size) || same(to, from) || !same([from[0] + delta[0], from[1] + delta[1]], to)) return;
  const arrival = check(action('reach', { subject: piece, object: at(to) }));
  const move = action('move', { subject: direction, object: noun('piece', { modifier: 'controlled' }), tense: 'can',
    origin: pixel(from), destination: { preposition: 'to', term: pixel(to) } });
  const ordinary = check(action('stay', { subject: noun('tile', { modifier: 'neighboring', plural: true }), manner: 'in place' }));
  if (f.mechanism === 'route' && f.routeEnd && valid(f.routeEnd) && f.shortest && f.shortest > 0
    && (f.shortest === 1) === same(f.routeEnd, to)) {
    const target = noun('piece', { modifier: 'distinctive', location: pixel(f.routeEnd) });
    const route = action('reach', { subject: noun('route', { modifier: 'shortest' }), object: target,
      extent: count('command', f.shortest), destination: { preposition: 'through', term: noun('connection', { plural: true, modifier: 'measured' }) }, tense: 'may' });
    return { why: sentences(route, move), expected: f.ordinary ? sentences(arrival, ordinary) : arrival };
  }
  if (f.mechanism === 'guarded') {
    const guard = (f.guardState as { guard?: GuardWatchStep['guard'] } | null)?.guard;
    if (!guard || !valid(guard.front) || !valid(guard.position) || same(guard.front, to) || same(guard.position, to)) return;
    return { why: relate('while', move, action('avoid', { subject: noun('route'),
      object: noun('tile', { modifier: 'facing', location: pixel(guard.front), of: noun('guard', { location: pixel(guard.position) }) }) })),
      expected: f.ordinary ? sentences(arrival, ordinary) : arrival };
  }
  if (f.mechanism === 'contact') {
    const later = check(action('remain', { subject: noun('piece', { modifier: 'other', location: pixel(to) }), state: 'visible',
      destination: { preposition: 'after', term: noun('move', { modifier: 'next' }) } }));
    const why = relate('so', action('expose', { subject: noun('move', { modifier: 'earlier' }), object: noun('tile', { modifier: 'open', article: 'a' }),
      destination: { preposition: 'after', term: noun('contact', { modifier: 'lateral' }) }, tense: 'past' }),
      action('test', { subject: such('SIC'), object: noun('contact', { modifier: 'same', location: pixel(to) }), instrument: direction }));
    return { why, expected: sentences(arrival, later) };
  }
  const step = f.guardState as PatrolStep | PatrolGroupStep | GuardWatchStep | GuardDiversionStep | null;
  if (!step || step.input !== f.command || !valid(step.to) || !same(step.to, to)) return;
  if ((f.mechanism === 'patrol_route' || f.mechanism === 'patrol_measure') && 'learning' in step) {
    const start = 'positions' in step ? step.positions : [step.obstacle.position];
    const next = 'positions' in step ? step.expected : step.expected ? [step.expected] : step.alternatives;
    if (!start.length || !next.length || [...start, ...next].some(p => !valid(p) || same(p, to))) return;
    const patrol = noun('patrol', { plural: start.length > 1 ? true : undefined });
    const positionsNow = noun('position', { modifier: 'current', plural: start.length > 1 ? true : undefined, of: patrol, location: positions(start) });
    const possible = noun('position', { modifier: 'possible', plural: next.length > 1 ? true : undefined, of: patrol, location: positions(next) });
    const clearance = action('avoid', { subject: noun('landing'), object: pair(positionsNow, possible) });
    const forecast = action('compare', { object: noun('position', { of: patrol, plural: start.length > 1 ? true : undefined }),
      destination: { preposition: 'with', term: positions(next) } });
    const markings = check(action('change', { subject: noun('mark', { of: patrol, plural: true }) }));
    const order = check(action('reach', { subject: piece, object: at(to),
      destination: { preposition: 'before', term: noun('movement', { of: patrol }) } }));
    return { why: step.learning ? sentences(move, relate('so', clearance, order)) : relate('because', move, clearance),
      expected: sentences(arrival, forecast, markings) };
  }
  if (f.mechanism === 'watch' && 'guard' in step && 'alternatives' in step) {
    if (!step.alternatives.length || step.alternatives.some(p => !valid(p) || same(p, to))) return;
    const guard = noun('guard', { location: pixel(step.guard.position) });
    const possible = noun('position', { modifier: 'possible', plural: true, of: noun('guard'), location: positions(step.alternatives) });
    return { why: relate('because', move, action('avoid', { subject: at(to), object: possible })),
      expected: sentences(arrival, action('compare', { object: noun('position', { modifier: 'new', of: guard }),
        destination: { preposition: 'with', term: positions(step.alternatives) } })) };
  }
  if (f.mechanism.startsWith('diversion_') && 'passage' in step && valid(step.expected)) {
    if (!valid(step.passage) || !valid(step.guard?.position) || same(step.expected, to)) return;
    const guard = noun('guard', { location: pixel(step.guard.position) });
    const pursuit = same(step.expected, step.guard.position) ? action('stay', { subject: guard, manner: 'in place' })
      : action('move', { subject: guard, destination: { preposition: 'to', term: pixel(step.expected) } });
    const passage = noun('passage', { location: pixel(step.passage) });
    const startsOnPassage = same(step.guard.position, step.passage);
    const endsOnPassage = same(step.expected, step.passage);
    const entering = same(to, step.passage);
    // Reoccupying a passage is compatible with having cleared it on the preceding turn.
    // It is never evidence that the passage will stay open.
    const projection = endsOnPassage
      ? action(startsOnPassage ? 'occupy' : 'reach', {subject: guard, object: passage, tense:'should'})
      : action('move', {subject: guard, origin: passage, destination:{preposition:'to',term:pixel(step.expected)}, tense:'should'});
    const goal = entering ? action('enter',{object:passage})
      : startsOnPassage && !endsOnPassage ? action('open',{object:passage})
      : action('prepare', { object: noun('route', { modifier: 'return' }), destination: { preposition: 'through', term: passage } });
    const why = endsOnPassage ? sentences(move, projection)
      : startsOnPassage ? sentences({ ...move, purpose: goal }, projection)
      : entering ? relate('because',move,action('avoid',{subject:guard,object:passage,tense:'should'}))
      : { ...move, purpose: step.trail.length ? action('keep',{object:passage,state:'open'}) : goal };
    return { why, expected: sentences(arrival, check(pursuit)) };
  }
}

// Stock positions use [x, y], unlike the route points above.
type Facts = Parameters<typeof mergeDemandChoice>[0];
type Square = { color: number; side: number; point: NativePoint };
type Recipe = { input: number; inputSide: number; output: number; outputSide: number; evidence: string };
type Step = { point: NativePoint; first: Square; second: Square | null; receiver?: NativeBox };
const squareAt = ([x, y]: NativePoint) => site(Math.round(x) + 1, Math.round(y) + 1, 'pixel');
const width = (side: number) => noun('width', { article: 'a', of: count('pixel', side) });
const square = (ink: number, side: number) => noun('square', { article: 'a', ink, with: width(side) });
const integer = (x: number) => Number.isSafeInteger(x) && x >= 0;
const validSquare = (s: Square) => integer(s.color) && integer(s.side) && s.side > 0 && s.point?.length === 2 && s.point.every(x => integer(x * 2));
const matches = (s: Square, t: Square) => s.color === t.color && s.side === t.side && s.point?.every((x, i) => x === t.point[i]);
const distance = ([x, y]: NativePoint, [a, b]: NativePoint) => Math.hypot(x - a, y - b);
const measured = (gap: number) => count('pixel', Number(gap.toFixed(1)));

/** Keep the exact distances for comparison. Round only a reported measurement,
 * never the reach test or the coordinates used to choose the click. */
export function materialStepChoice(f: Facts, evidence: readonly string[], step: Step) {
  if (f.variant !== 'single') return checkedMaterialChoice(f, evidence);
  const fallback = () => mergeDemandChoice(f, evidence);
  const stock = f.before, { first, second, point, receiver } = step;
  if (f.recipeInduced || f.requested !== 1 || !Array.isArray(stock)
    || stock.length !== f.totalPieces || !f.selection || !f.demand || !evidence.length || !evidence.every(Boolean)
    || !validSquare(first) || !stock.some(p => matches(p, first)) || !point.every(integer) || !f.reach || !integer(f.reach)) return fallback();
  const d = f.demand as Square, s = f.selection as Record<string, unknown>;
  if (!validSquare(d) || s.criterion !== f.criterion || f.reach !== s.reach || !f.gap || f.gap !== s.gap) return fallback();
  const target = action('be', { subject: noun('target'), object: square(d.color, d.side) });
  const click = noun('click', { location: squareAt(point) });
  const actor = noun('square', { ink: first.color, location: squareAt(first.point) });
  if (f.intent === 'deliver' && f.criterion === 'stock_order_farthest_click' && receiver && !second
    && f.matchingDemand && f.available === 1 && f.affected === 1 && first.side === d.side && first.color === d.color) {
    const center: NativePoint = [(receiver[0] + receiver[2]) / 2, (receiver[1] + receiver[3]) / 2];
    if (distance(first.point, center) !== f.gap || distance(point, center) >= f.gap
      || !point.every((x, i) => x === Math.round(first.point[i]! + Math.min(f.gap!, f.reach!) * (center[i]! - first.point[i]!) / f.gap!))) return fallback();
    const destination = noun('receiver', { location: squareAt(center) });
    const goal = action('use', { object: click, purpose: action('pull', { object: actor, destination: { preposition: 'toward', term: destination } }) });
    const why = sentences(action('match', { subject: actor, object: noun('request', { with: width(d.side) }) }),
      action('measure', { subject: such('SIC'), tense: 'past', object: noun('gap', { article: 'a', of: measured(f.gap) }),
        destination: { preposition: 'between', term: noun('center', { plural: true, of: pair(noun('square'), noun('receiver')) }) } }),
      goal, action('use', { subject: noun('step', { modifier: 'planned' }), object: noun('range', { modifier: 'current', of: count('pixel', f.reach) }) }));
    const expected = sentences(check(action('approach', { subject: actor, object: destination })),
      check(action('complete', { subject: noun('arrival'), object: noun('level') })));
    return choiceRationale('merge.deliver_matching_square', why, { ...f, step }, evidence, { goal, expected });
  }
  if (!second || !validSquare(second) || !stock.some(p => matches(p, second)) || first.color !== second.color
    || first.side !== second.side || f.available || !f.compatibleInputs || f.matchingDemand || f.affected !== 2
    || f.criterion !== 'rank_then_gap' || distance(first.point, second.point) !== f.gap
    || s.selectedIndex !== 0 || typeof s.selectedRank !== 'number' || typeof s.demandRank !== 'number'
    || !integer(s.selectedRank) || !integer(s.demandRank) || s.selectedRank >= s.demandRank
    || !Array.isArray(s.compared) || s.compared[0]?.gap !== f.gap || s.compared.some(c => c.earlierUnavailable || c.gap < f.gap!)) return fallback();
  const gap = f.gap, positions = pair(squareAt(first.point), squareAt(second.point));
  const subjects = noun('square', { plural: true, ink: first.color, location: positions });
  const closest = noun('pair', { modifier: 'closest', of: noun('square', { article: undefined, plural: true, ink: first.color }) });
  const measurement = action('measure', { subject: such('SIC'), object: noun('gap', { article: 'a', of: measured(gap) }),
    destination: { preposition: 'between', term: noun('center', { plural: true, of: closest }) }, tense: 'past' });
  const limit = noun('limit', { modifier: 'current', of: count('pixel', f.reach) });
  if (f.intent === 'approach' && gap > f.reach && distance(point, second.point) < gap && !f.projected) {
    const goal = action('use', { object: click, purpose: action('pull', { object: actor,
      destination: { preposition: 'toward', term: noun('square', { modifier: 'matching', location: squareAt(second.point) }) } }) });
    const why = sentences(target, measurement, compareTerms(noun('gap', { article: 'this' }), 'exceeds', limit),
      relate('to', goal, action('prepare', { object: noun('merge', { article: 'a' }) })));
    const expected = check(action('narrow', { subject: noun('gap'), destination: { preposition: 'between', term: subjects } }));
    return choiceRationale('merge.approach_pair', why, { ...f, step }, evidence, { goal, expected });
  }
  if (f.intent !== 'merge' || gap > f.reach || s.midpointAvailable !== true || s.midpointTried !== false || s.midpointInBounds !== true
    || !point.every((x, i) => x === Math.round((first.point[i]! + second.point[i]!) / 2))) return fallback();
  const eligible = action('be', { subject: noun('gap', { article: 'this' }), destination: { preposition: 'within', term: limit } });
  if (!f.recipeKnown && !f.recipe && !f.projected) {
    const goal = action('use', { object: click, purpose: action('test', { object: noun('merge', { article: 'a',
      of: noun('square', { ink: first.color, plural: true, with: width(first.side) }) }) }) });
    const expected = check(action('form', { subject: subjects, object: noun('square', { article: 'a', modifier: 'larger' }) }));
    return choiceRationale('merge.test_pair', sentences(target, measurement, eligible, goal), { ...f, step }, evidence, { goal, expected });
  }
  const r = f.recipe as Recipe, output = f.projected as Pick<Square, 'color' | 'side'>;
  if (!f.recipeKnown || !r || !output || !evidence.includes(r.evidence) || r.input !== first.color || r.inputSide !== first.side
    || !integer(r.output) || !integer(r.outputSide) || r.outputSide < 1 || r.output !== output.color || r.outputSide !== output.side) return fallback();
  const final = r.output === d.color && r.outputSide === d.side;
  const result = square(r.output, r.outputSide);
  const merged = action('combine', { subject: noun('merge', { article: 'a', modifier: 'earlier', evidenceActionRef: r.evidence }),
    object: noun('square', { article: undefined, plural: true, ink: r.input, with: width(r.inputSide) }),
    destination: { preposition: 'into', term: result }, tense: 'past' });
  const goal = action('use', { object: click,
    purpose: action('produce', { object: final ? noun('square', { modifier: 'required' }) : noun('material', { article: undefined, modifier: 'intermediate' }) }) });
  const expected = check(action('form', { subject: subjects, object: result }));
  return choiceRationale('merge.measured_pair', sentences(target, merged, measurement, eligible, goal), { ...f, step }, evidence, { goal, expected });
}
