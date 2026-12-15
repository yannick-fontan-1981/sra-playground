import type { NativeCommand, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { FieldRepairFacts } from './choice-spatial-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { independentPredictionSupport, type PredictionTrial } from './independent-prediction.ts';
import { action, check, color, count, noun, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';
import { colorName } from './contact-discoveries.ts';

type Facts = FieldRepairFacts & {
  priorRewrites: readonly PredictionTrial<number>[];
  modelInputs: { policy: unknown; fields: readonly { values: readonly [string, number][]; size: NativePoint }[] };
};
type Snapshot = {
  ref: string; rows: NativeRows; command: NativeCommand; size: NativePoint; palette: readonly string[];
  earlier: readonly { point: NativePoint; expected: number; before: number }[];
};
const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const point = (p: readonly number[]): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(natural);
// The native facts use zero-based cell anchors. Display the same one-based
// pixels as the public command, retaining the actual click separately.
const anchor = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1, 'pixel');
const scope = (ref: string) => /^(.*:epoch:\d+):revision:(\d+):frame:[a-f0-9]+$/.exec(ref);

/** Only selection-time data. The previous repair in a prefix is a prediction.
 * The native continuation guard alone can later confirm its public return. */
export function fieldRepairStep(f: Facts, evidence: readonly string[], s: Snapshot) {
  const { ref, rows, command, size, earlier, palette } = s;
  const current = scope(ref);
  const [w, h] = size;
  const root = earlier[0];
  if (!current || ref !== evidence[0] || !point(f.point) || !point(size) || !w || !h || !f.unchangedSources
    || f.continuation !== !!root || !natural(f.fits) || !f.fits || !natural(f.before) || !natural(f.expected)
    || colorName(f.before, palette) === colorName(f.expected, palette)
    || !Array.isArray(f.sources) || !f.sources.length || f.support !== f.sources.length || f.modelInputs.fields.length !== 1) return;
  const [x, y] = f.point;
  const cx = command.data.x!, cy = command.data.y!;
  if (command.action_ref !== 'ACTION6' || !natural(cx) || !natural(cy)
    || cx < x || cx >= x + w || cy < y || cy >= y + h) return;
  const field = f.modelInputs.fields[0]!;
  const cells = new Map(field.values);
  if (field.size.join() !== size.join() || cells.size !== field.values.length) return;
  const seen = new Set<string>();
  const intact = (p: readonly number[], ink: number, projected = ink) => {
    if (!point(p) || seen.has(p.join()) || cells.get(p.join()) !== projected) return false;
    seen.add(p.join());
    for (let r = p[1]; r < p[1] + h; r++) for (let c = p[0]; c < p[0] + w; c++) {
      if (rows[r]?.[c] !== ink) return false;
    }
    return true;
  };
  if (earlier.some(e => e.before !== f.before || e.expected === e.before || !intact(e.point, e.before, e.expected))
    || !intact(f.point, f.before) || f.sources.some(a => a.value !== f.expected || !intact(a.point, a.value))) return;
  const options = f.candidates;
  if (!options.length || options.some(c => !point(c.point)) || options[0]!.support !== f.support || options[0]!.point.join() !== f.point.join()
    || new Set(options.map(c => c.point.join())).size !== options.length
    || options.some(c => !natural(c.support) || !c.support || c.support > f.support
      || c.support === f.support && (c.point[0]! < x || c.point[0] === x && c.point[1]! < y))) return;
  const trials: readonly PredictionTrial<number>[] = f.priorRewrites;
  if (trials.some(t => {
    const prior = scope(t.ref);
    return !t.address || !prior || prior[1] !== current[1] || Number(prior[2]) > Number(current[2])
      || Number(prior[2]) === Number(current[2]) && ref !== t.ref || !evidence.includes(t.ref)
      || !natural(t.expected) || t.expected === f.before || !Array.isArray(t.hypotheses);
  })) return;
  const matches = independentPredictionSupport(['observed_local_rewrite'], trials, ref)[0]!.matches;
  if (matches.length !== trials.length || f.effectKnown !== (matches.length >= 2
    && matches.some(t => t.expected === (root?.expected ?? f.expected)))) return;
  // effectKnown belongs to the route's first decision. It cannot certify another color.
  const sameColor = matches.filter(t => t.expected === f.expected).length;
  const stepEffectKnown = matches.length >= 2 && sameColor > 0;
  const clauses: Clause[] = [];
  const last = earlier.at(-1);
  if (last) clauses.push(action('predict', { subject: noun('plan'), object: color(last.expected),
    location: anchor(last.point), tense: 'past' }));
  const many = f.sources.length > 3;
  const examples = many ? f.sources.slice(0, 2) : f.sources;
  const anchors = termList(...examples.map(a => anchor(a.point)));
  if (many) {
    clauses.push(action('be', { subject: count('cell', f.sources.length, undefined, 'corresponding'), object: color(f.expected) }),
      action('include', { subject: noun('source', { article: 'these', plural: true }),
        object: noun('cell', { plural: true, location: anchors }) }));
  } else {
    clauses.push(action('be', { subject: noun('cell', { modifier: last ? 'unchanged' : 'corresponding',
      ...(examples.length > 1 ? { plural: true as const } : {}), location: anchors }), object: color(f.expected) }));
  }
  const selected = noun('cell', { ink: f.before, location: anchor(f.point) });
  clauses.push(f.fits > 1 ? action('predict', { subject: count('model', f.fits, undefined, 'retained'),
    object: color(f.expected), destination: { preposition: 'for', term: selected } })
    : action('match', { subject: selected, object: such(examples.length > 1 ? 'them' : 'it'), tense: 'should' }));
  const ties = options.filter(o => o.support === f.support).length;
  if (ties > 1) clauses.push(action('rank', { subject: noun('boardOrder', { article: undefined }),
    object: noun('cell', { article: 'this' }), state: 'first',
    destination: { preposition: 'among', term: count('repair', ties, undefined, 'tied') } }));
  else if (options.length > 1) clauses.push(action('have', { subject: noun('repair', { article: 'this' }),
    object: noun('support', { modifier: 'most' }), destination: { preposition: 'among', term: count('repair', options.length) } }));
  const oneResult = matches.length > 0 && matches.every(t => t.expected === matches[0]!.expected);
  // Continuations use the same independent trials as the first click.
  // Scope their count explicitly, without learning from the projected prefix.
  const period = last ? { before: noun('repairPlan', { article: 'this' }) } : {};
  const prior = last ? undefined : 'earlier';
  const countShown = sameColor || matches.length;
  const scopeOfCount = countShown < matches.length ? matches.length : undefined;
  if (sameColor || oneResult) clauses.push(action('change', { ...period, subject: count('click', countShown, scopeOfCount, prior), tense: 'past',
    object: noun('cell', { ink: f.before, ...(countShown === 1 ? { article: 'a' as const } : { article: undefined, plural: true as const }) }),
    destination: { preposition: 'to', term: color(sameColor ? f.expected : matches[0]!.expected) } }));
  else if (matches.length) clauses.push(action('produce', { ...period, subject: count('click', matches.length, undefined, prior),
    tense: 'past', object: noun('cell', { ink: f.expected, article: 'no', plural: true }),
    origin: noun('cell', { ink: f.before, article: undefined, plural: true }) }));
  clauses.push(stepEffectKnown ? action('use', { object: noun('change', { modifier: 'measured' }),
    purpose: action('restore', { object: noun('pattern') }) })
    : action('test', { subject: noun('click', { article: 'this' }), object: noun('change', { modifier: 'predicted' }), manner: 'in place' }));
  const expected = check(relate('and',
    action('change', { subject: noun('cell', { location: anchor(f.point) }), manner: 'in place', origin: color(f.before),
      destination: { preposition: 'to', term: color(f.expected) } }),
    action('stay', { subject: noun('rest', { of: noun('pattern') }), state: 'unchanged' })));
  return choiceRationale('field-repair.model-consensus-and-independent-rewrite.v1', sentences(...clauses),
    { ...f, stepEffectKnown, sameColor, size, click: [cx, cy], earlier,
      effectSupportScope: { initialColor: f.before, independentReturns: matches.length,
        matchingTargetReturns: sameColor, requiredIndependentReturns: 2 } }, evidence,
    { goal: action('restore', { object: noun('correspondence'), location: selected }), expected });
}
