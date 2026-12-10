import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { mergeDemandChoice } from './choice-motion-rationales.ts';
import { checkedMaterialChoice } from './choice-material-check.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, such } from './reasoning-english.ts';

type Facts = Parameters<typeof mergeDemandChoice>[0];
type Square = { color: number; side: number; point: NativePoint };
type Recipe = { input: number; inputSide: number; output: number; outputSide: number; evidence: string };
type Step = { point: NativePoint; first: Square; second: Square | null; receiver?: NativeBox };
const at = ([x, y]: NativePoint) => site(Math.round(x) + 1, Math.round(y) + 1, 'pixel');
const width = (side: number) => noun('width', { article: 'a', of: count('pixel', side) });
const square = (ink: number, side: number) => noun('square', { article: 'a', ink, with: width(side) });
const integer = (x: number) => Number.isSafeInteger(x) && x >= 0;
const valid = (s: Square) => integer(s.color) && integer(s.side) && s.side > 0 && s.point?.length === 2 && s.point.every(x => integer(x * 2));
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
    || !valid(first) || !stock.some(p => matches(p, first)) || !point.every(integer) || !f.reach || !integer(f.reach)) return fallback();
  const d = f.demand as Square, s = f.selection as Record<string, unknown>;
  if (!valid(d) || s.criterion !== f.criterion || f.reach !== s.reach || !f.gap || f.gap !== s.gap) return fallback();
  const target = action('be', { subject: noun('target'), object: square(d.color, d.side) });
  const click = noun('click', { location: at(point) });
  const actor = noun('square', { ink: first.color, location: at(first.point) });
  if (f.intent === 'deliver' && f.criterion === 'stock_order_farthest_click' && receiver && !second
    && f.matchingDemand && f.available === 1 && f.affected === 1 && first.side === d.side && first.color === d.color) {
    const center: NativePoint = [(receiver[0] + receiver[2]) / 2, (receiver[1] + receiver[3]) / 2];
    if (distance(first.point, center) !== f.gap || distance(point, center) >= f.gap
      || !point.every((x, i) => x === Math.round(first.point[i]! + Math.min(f.gap!, f.reach!) * (center[i]! - first.point[i]!) / f.gap!))) return fallback();
    const destination = noun('receiver', { location: at(center) });
    const goal = action('use', { object: click, purpose: action('pull', { object: actor, destination: { preposition: 'toward', term: destination } }) });
    const why = sentences(action('match', { subject: actor, object: noun('request', { with: width(d.side) }) }),
      action('measure', { subject: such('SIC'), tense: 'past', object: noun('gap', { article: 'a', of: measured(f.gap) }),
        destination: { preposition: 'between', term: noun('center', { plural: true, of: pair(noun('square'), noun('receiver')) }) } }),
      goal, action('use', { subject: noun('step', { modifier: 'planned' }), object: noun('range', { modifier: 'current', of: count('pixel', f.reach) }) }));
    const expected = sentences(check(action('approach', { subject: actor, object: destination })),
      check(action('complete', { subject: noun('arrival'), object: noun('level') })));
    return choiceRationale('merge.deliver_matching_square', why, { ...f, step }, evidence, { goal, expected });
  }
  if (!second || !valid(second) || !stock.some(p => matches(p, second)) || first.color !== second.color
    || first.side !== second.side || f.available || !f.compatibleInputs || f.matchingDemand || f.affected !== 2
    || f.criterion !== 'rank_then_gap' || distance(first.point, second.point) !== f.gap
    || s.selectedIndex !== 0 || typeof s.selectedRank !== 'number' || typeof s.demandRank !== 'number'
    || !integer(s.selectedRank) || !integer(s.demandRank) || s.selectedRank >= s.demandRank
    || !Array.isArray(s.compared) || s.compared[0]?.gap !== f.gap || s.compared.some(c => c.earlierUnavailable || c.gap < f.gap!)) return fallback();
  const gap = f.gap, positions = pair(at(first.point), at(second.point));
  const subjects = noun('square', { plural: true, ink: first.color, location: positions });
  const closest = noun('pair', { modifier: 'closest', of: noun('square', { article: undefined, plural: true, ink: first.color }) });
  const measurement = action('measure', { subject: such('SIC'), object: noun('gap', { article: 'a', of: measured(gap) }),
    destination: { preposition: 'between', term: noun('center', { plural: true, of: closest }) }, tense: 'past' });
  const limit = noun('limit', { modifier: 'current', of: count('pixel', f.reach) });
  if (f.intent === 'approach' && gap > f.reach && distance(point, second.point) < gap && !f.projected) {
    const goal = action('use', { object: click, purpose: action('pull', { object: actor,
      destination: { preposition: 'toward', term: noun('square', { modifier: 'matching', location: at(second.point) }) } }) });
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
