import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { mergeDemandChoice } from './choice-motion-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Facts = Parameters<typeof mergeDemandChoice>[0];
type Square = { color: number; side: number; point: NativePoint };
type Piece = { ink: number; box: NativeBox; stamp?: string };
type Recipe = { input: number; inputSide: number; output: number; outputSide: number; evidence: string };
type Layout = { receivers: NativeBox[]; request: Piece; square: Piece & { side: number } };
type Compared = { gap: number; input?: Square; partner?: Square; member?: NativePoint; receptor?: NativeBox };
type Selection = { criterion: string; current?: number; selected?: number; gap?: number; compared?: Compared[];
  immediate?: boolean; supplyPreserved?: boolean; affected?: Piece[]; protected?: Piece[]; target?: NativePoint; point?: NativePoint };
const nat = (x: number) => Number.isSafeInteger(x) && x >= 0;
const point = (p?: NativePoint): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(x => nat(x * 2));
const box = (b?: NativeBox): b is NativeBox => Array.isArray(b) && b.length === 4 && b.every(nat) && b[0] <= b[2] && b[1] <= b[3];
const width = (b: NativeBox) => b[2] - b[0] + 1;
const center = ([l, t, r, b]: NativeBox): NativePoint => [(l + r) / 2, (t + b) / 2];
const distance = ([x, y]: NativePoint, [a, b]: NativePoint) => Math.hypot(x - a, y - b);
const anchor = ([x, y]: NativePoint): NativePoint => [Math.round(x), Math.round(y)];
const at = ([x, y]: NativePoint) => site(Math.round(x) + 1, Math.round(y) + 1, 'pixel');
const size = (side: number) => noun('width', { article: 'a', of: count('pixel', side) });
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const square = (a?: Square): a is Square => !!a && nat(a.color) && nat(a.side) && a.side > 0 && point(a.point);
const matches = (a: Square, b: Square) => a.color === b.color && a.side === b.side;
const present = (stock: Square[], x: Square) => stock.some(y => matches(x, y) && same(x.point, y.point));
const piece = (p: Piece) => !!p && nat(p.ink) && box(p.box)
  && (p.stamp ? typeof p.stamp === 'string' : width(p.box) === p.box[3] - p.box[1] + 1);
const receiver = (target: NativePoint) => noun('receiver', { location: at(target) });
const centerTest = (of: Term, predicted: NativePoint) =>
  check(action('be', { subject: noun('center', { of }), location: at(predicted) }));
const contactTest = () => check(relate('or', action('change', { subject: noun('color', { of: noun('square') }) }),
  action('change', { subject: noun('size', { article: 'its' }), destination: { preposition: 'after', term: noun('contact', { article: undefined }) } })));

// Only compare the current stock with the solver's proposed stock. The
// closest pair alone is ambiguous if an isolated click was unavailable.
function stockTest(f: Facts, s: Selection, evidence: readonly string[]): Clause | undefined {
  const old = f.before as Square[], next = f.projected as Square[];
  if (!Array.isArray(old) || !Array.isArray(next) || !old.length || f.totalPieces !== old.length
    || !old.every(square) || !next.every(square)) return;
  const removed = old.filter(p => !present(next, p)), added = next.filter(p => !present(old, p));
  if (f.variant === 'protect') {
    if (f.intent !== 'divert' || f.criterion !== 'maximum_clearance' || removed.length || added.length
      || f.excluded !== old.length || next.length !== old.length || s.current !== f.beforeClearance || s.selected !== f.projectedClearance
      || !Number.isFinite(s.current) || !Number.isFinite(s.selected) || s.current >= s.selected) return;
    return check(relate('while', action('be', { subject: noun('piece', { modifier: 'moving' }), state: 'farther',
      destination: { preposition: 'from', term: noun('square', { plural: true }) } }),
      action('stay', { subject: count('square', old.length, old.length > 1 ? old.length : undefined), manner: 'in place' })));
  }
  const [a, b] = removed, [product] = added;
  if (!a || !product || added.length !== 1 || !f.gap || s.gap !== f.gap || !Array.isArray(s.compared)) return;
  const candidates = s.compared.filter(c => c?.gap === f.gap);
  if (candidates.length !== 1) return;
  const { member, receptor, input, partner } = candidates[0]!;
  if (f.intent === 'deliver') {
    const d = f.demand as Square;
    if (b || !f.matchingDemand || f.criterion !== 'nearest_assignment' || !square(d) || !matches(a, d) || !matches(a, product)
      || !point(member) || !same(a.point, member) || !box(receptor)
      || distance(anchor(member), center(receptor)) !== f.gap || distance(anchor(product.point), center(receptor)) >= f.gap) return;
    return sentences(check(action('approach', { subject: noun('square', { ink: a.color, location: at(a.point) }),
      object: receiver(center(receptor)) })), check(action('complete', { subject: noun('arrival'), object: noun('level') })));
  }
  if (f.criterion !== 'distance_order_preserve_supply' || !f.compatibleInputs || s.supplyPreserved !== true
    || !square(input) || !square(partner) || !matches(input, partner) || !present(removed, input)
    || !present(old, partner) || distance(input.point, partner.point) !== f.gap) return;
  const inputs = noun('square', { plural: true, ink: input.color, location: pair(at(input.point), at(partner.point)) });
  if (f.intent === 'approach' && s.immediate === false && !b && matches(input, product)
    && distance(product.point, partner.point) < f.gap) {
    return check(action('narrow', { subject: noun('gap'), destination: { preposition: 'between', term: inputs } }));
  }
  const recipe = f.recipe as Recipe;
  if (f.intent !== 'merge' || s.immediate !== true || removed.length !== 2 || !present(removed, partner)
    || !f.recipeKnown || f.recipeInduced || !recipe || !evidence.includes(recipe.evidence)
    || recipe.input !== input.color || recipe.inputSide !== input.side
    || recipe.output !== product.color || recipe.outputSide !== product.side) return;
  return check(action('form', { subject: inputs, object: noun('square', { article: 'a', ink: product.color,
    with: size(product.side), location: at(product.point) }) }));
}

type World = { square: { at: NativePoint }; mobile: { at: NativePoint } };
function contact(f: Facts): Clause | undefined {
  const before = f.before as World, next = f.projected as World;
  if (!point(before?.square?.at) || !point(before?.mobile?.at) || !point(next?.square?.at) || !point(next?.mobile?.at)
    || f.gap !== distance(before.square.at, before.mobile.at)) return;
  const actor = noun('piece', { modifier: 'patterned', location: at(before.mobile.at) });
  const target = noun('square', { location: at(before.square.at) });
  if (f.intent === 'deliver') {
    const zones = (f.demand as { receivers?: Piece[] })?.receivers;
    if (!f.matchingDemand || !Array.isArray(zones) || zones.length !== 2 || !box(zones[0]?.box) || !box(zones[1]?.box)) return;
    return sentences(centerTest(noun('square'), next.square.at), centerTest(noun('piece', { modifier: 'patterned' }), next.mobile.at),
      check(action('contain', { subject: receiver(center(zones[0].box)), object: noun('square', { modifier: 'complete' }) })),
      check(action('contain', { subject: receiver(center(zones[1].box)), object: noun('pattern', { modifier: 'complete' }) })));
  }
  if (distance(next.square.at, next.mobile.at) >= f.gap) return;
  if (f.intent === 'advance' && f.excluded === 2 && !f.affected && same(before.square.at, next.square.at)) {
    return check(relate('while', action('advance', { subject: actor }),
      action('stay', { subject: noun('square'), location: at(before.square.at) })));
  }
  if (f.intent === 'approach') return sentences(
    check(action('narrow', { subject: noun('gap'), destination: { preposition: 'between', term: pair(actor, target) } })), contactTest());
}

function mixed(f: Facts, s: Selection, evidence: readonly string[]): Clause | undefined {
  const selected = f.before as Piece[], d = f.demand as Layout;
  if (!point(s.point) || !point(s.target) || !Array.isArray(selected) || !selected.length || selected.length !== f.totalPieces
    || !selected.every(piece) || !Array.isArray(d?.receivers) || !d.receivers.length || !d.receivers.every(box)) return;
  const target = s.target, [a, b] = selected;
  if (!a) return;
  if (f.variant === 'joint') {
    // The next return has its own anchors. The terminal search node in
    // selection.projected can be several clicks away.
    const anchors = f.projected;
    if (!f.matchingDemand || f.requested !== selected.length || !Array.isArray(anchors)
      || anchors.length !== selected.length * 2 || !anchors.every(nat)) return;
    const tests = selected.map((p, i) => centerTest(p.stamp ? noun('piece', { modifier: 'patterned' })
      : noun('square', { ink: p.ink, with: size(width(p.box)) }), [anchors[2 * i], anchors[2 * i + 1]]));
    return sentences(...tests, action('compare', { object: noun('center', { article: 'these', plural: true }),
      destination: { preposition: 'with', term: noun('region', { modifier: 'receiving', plural: true }) } }));
  }
  const retained = s.protected;
  if (f.criterion !== 'isolated_closest_click' || !Array.isArray(retained) || !retained.every(piece)
    || f.excluded !== retained.length || JSON.stringify(selected) !== JSON.stringify(s.affected)
    || selected.length > 2 || f.affected !== selected.length
    || retained.some(p => selected.some(q => same(center(p.box), center(q.box))))) return;
  const actor = noun(a.stamp ? 'pattern' : 'square', { ink: a.ink, location: at(center(a.box)) });
  const preserved = (pieces: Piece[]) => {
    const patterns = pieces.filter(p => p.stamp), squares = pieces.length - patterns.length;
    const others = count('pattern', patterns.length, undefined, 'other');
    return check(action('preserve', { subject: noun('click'), object: !patterns.length ? count('square', squares)
      : squares ? pair(count('square', squares), others) : others }));
  };
  if (b) {
    if (!f.compatibleInputs || a.ink !== b.ink || a.stamp !== b.stamp || width(a.box) !== width(b.box)
      || !f.gap || f.gap !== distance(center(a.box), center(b.box))) return;
    const inputs = noun(a.stamp ? 'pattern' : 'square', { ink: a.ink, plural: true, location: pair(at(center(a.box)), at(center(b.box))) });
    if (f.intent === 'produce_glyph' && a.stamp && retained.length) {
      return sentences(check(action('form', { subject: inputs, object: noun('pattern', { article: 'a', modifier: 'new' }) })),
        preserved(retained));
    }
    if (f.intent === 'produce_square' && !a.stamp && piece(d.square) && d.square.side === width(d.square.box)) {
      const r = f.recipe as Recipe;
      if (f.recipeKnown ? !r || !evidence.includes(r.evidence) || r.input !== a.ink || r.inputSide !== width(a.box)
        || r.output !== d.square.ink || r.outputSide !== d.square.side : !f.recipeInduced || !!r) return;
      return check(action('form', { subject: inputs, object: noun('square', { article: 'a', ink: d.square.ink, with: size(d.square.side) }) }));
    }
    return;
  }
  if (f.intent === 'deliver_square' || f.intent === 'deliver_glyph') {
    if (!f.matchingDemand || !d.receivers.some(zone => same(center(zone), target))
      || (f.intent === 'deliver_glyph' ? !a.stamp || a.stamp !== d.request?.stamp || a.ink !== d.request?.ink
        : !!a.stamp || d.square?.ink !== a.ink || d.square.side !== width(a.box))) return;
    return check(action('enter', { subject: actor, object: receiver(target) }));
  }
  const partners = retained.filter(p => same(center(p.box), target));
  const partner = partners[0];
  if (!a.stamp || !partner || partners.length !== 1) return;
  if (f.intent === 'gather_pair' && retained.length > 1 && partner.stamp === a.stamp && partner.ink === a.ink) {
    return sentences(check(action('approach', { subject: actor, object: noun('pattern', { modifier: 'matching', location: at(target) }) })),
      preserved(retained.filter(p => p !== partner)));
  }
  if (f.intent === 'redirect_contact' && !partner.stamp) {
    return sentences(check(action('approach', { subject: actor, object: noun('square', { ink: partner.ink, location: at(target) }) })),
      contactTest());
  }
}

/** The planner supplies these facts before the click. Retain the original
 * rationale and let the reader fall back to legacy checks on incomplete data. */
export function checkedMaterialChoice(f: Facts, evidence: readonly string[]) {
  const base = mergeDemandChoice(f, evidence), s = f.selection as Selection;
  if (!s?.criterion || s.criterion !== f.criterion || !evidence.length || !evidence.every(Boolean)) return base;
  const expected = f.variant === 'split' || f.variant === 'protect' ? stockTest(f, s, evidence)
    : f.variant === 'contact' ? contact(f)
      : f.variant === 'mixed' || f.variant === 'joint' ? mixed(f, s, evidence) : undefined;
  return expected ? choiceRationale(base.criterion, base.clause, base.facts, evidence, { expected }) : base;
}
