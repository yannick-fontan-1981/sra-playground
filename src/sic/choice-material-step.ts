import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { mergeDemandChoice } from './choice-motion-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, such } from './reasoning-english.ts';

type Facts = Parameters<typeof mergeDemandChoice>[0];
type Square = { color: number; side: number; point: NativePoint };
type Recipe = { input: number; inputSide: number; output: number; outputSide: number; evidence: string };
type Step = { point: NativePoint; first: Square; second: Square | null };
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const width = (side: number) => noun('width', { article: 'a', of: count('pixel', side) });
const square = (ink: number, side: number) => noun('square', { article: 'a', ink, with: width(side) });
const integer = (x: number) => Number.isSafeInteger(x) && x >= 0;
const valid = (s: Square) => integer(s.color) && integer(s.side) && s.side > 0 && s.point?.length === 2 && s.point.every(x => integer(x * 2));
const matches = (s: Square, t: Square) => s.color === t.color && s.side === t.side && s.point?.every((x, i) => x === t.point[i]);

/** The selected pair is supplied by the search, never inferred from a return.
 * Keep the exact Euclidean gap for the decision. A strict upper bound avoids
 * turning a fractional separation into a claim of equality. */
export function materialStepChoice(f: Facts, evidence: readonly string[], step: Step) {
  const fallback = () => mergeDemandChoice(f, evidence);
  const stock = f.before;
  if (f.variant !== 'single' || f.intent !== 'merge' || f.criterion !== 'rank_then_gap' || !f.recipeKnown
    || f.recipeInduced || f.available || f.requested !== 1 || !f.compatibleInputs || f.matchingDemand
    || f.affected !== 2 || !Array.isArray(stock) || stock.length !== f.totalPieces || !f.recipe || !f.selection
    || !f.projected || !f.demand || !step.second || !evidence.length || !evidence.every(Boolean)) return fallback();
  const { first, second, point } = step;
  const r = f.recipe as Recipe, d = f.demand as Square, output = f.projected as Pick<Square, 'color' | 'side'>;
  const s = f.selection as Record<string, unknown>;
  const gap = Math.hypot(first.point[0] - second.point[0], first.point[1] - second.point[1]);
  if (!valid(d) || !valid(first) || !valid(second) || !point.every(integer)
    || !evidence.includes(r.evidence) || r.input !== first.color || r.inputSide !== first.side
    || r.input !== second.color || r.inputSide !== second.side || !integer(r.output) || !integer(r.outputSide) || r.outputSide < 1
    || r.output !== output.color || r.outputSide !== output.side || !gap || gap !== f.gap || gap !== s.gap
    || !f.reach || !integer(f.reach) || f.reach !== s.reach || gap > f.reach
    || s.criterion !== f.criterion || s.midpointAvailable !== true || s.midpointTried !== false || s.midpointInBounds !== true
    || s.selectedIndex !== 0 || typeof s.selectedRank !== 'number' || typeof s.demandRank !== 'number'
    || !integer(s.selectedRank) || !integer(s.demandRank) || s.selectedRank >= s.demandRank
    || !Array.isArray(s.compared) || s.compared[0]?.gap !== gap || s.compared.some(c => c.earlierUnavailable || c.gap < gap)
    || ![first, second].every(t => stock.some(p => matches(p, t)))
    || !point.every((x, i) => x === Math.round((first.point[i]! + second.point[i]!) / 2))) return fallback();
  const final = r.output === d.color && r.outputSide === d.side;
  const result = square(r.output, r.outputSide);
  const merged = action('combine', { subject: noun('merge', { article: 'a', modifier: 'earlier', evidenceActionRef: r.evidence }),
    object: noun('square', { article: undefined, plural: true, ink: r.input, with: width(r.inputSide) }),
    destination: { preposition: 'into', term: result }, tense: 'past' });
  const target = action('be', { subject: noun('target'), object: square(d.color, d.side) });
  const closest = noun('pair', { modifier: 'closest', of: noun('square', { article: undefined, ink: r.input, plural: true }) });
  const eligible = relate('and', compareTerms(noun('gap', { of: closest }), integer(gap) ? 'equals' : 'is less than',
    count('pixel', Math.ceil(gap))), action('be', { subject: such('it'), destination: { preposition: 'within',
      term: noun('limit', { modifier: 'current', of: count('pixel', f.reach) }) } }));
  const goal = action('use', { object: noun('click', { location: at(point) }),
    purpose: action('produce', { object: final ? noun('square', { modifier: 'required' }) : noun('material', { article: undefined, modifier: 'intermediate' }) }) });
  const expected = check(action('form', { subject: noun('square', { plural: true, ink: r.input,
    location: pair(at(first.point), at(second.point)) }), object: result }));
  return choiceRationale('merge.measured_pair', sentences(target, merged, eligible, goal), { ...f, step }, evidence, { goal, expected });
}
