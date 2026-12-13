import { splitMaterialStep } from './split-material-step.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { observedMixedGlyphs, type MixedDemand } from './mixed-demand.ts';
import { motionAnchor } from './joint-demand-route.ts';
import { action, count, noun, pair, reference, relate, sentences, termList, site, such, type Clause } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
type Piece = { ink: number; box: NativeBox; stamp?: string };
type Square = { color: number; side: number; box: NativeBox; point: NativePoint };
type Step = { first: Square; second: Square | null; receiver?: NativeBox; point: NativePoint };
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);
const natural = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const width = ([l, , r]: NativeBox) => r - l + 1;
const center = ([l, t, r, b]: NativeBox): NativePoint => [(l + r) / 2, (t + b) / 2];
const distance = (a: NativeBox, b: NativeBox) => Math.hypot(center(a)[0] - center(b)[0], center(a)[1] - center(b)[1]);
const at = (b: NativeBox) => site(motionAnchor(b)[0] + 1, motionAnchor(b)[1] + 1, 'pixel');
const valid = (rows: NativeRows, b: unknown): b is NativeBox => Array.isArray(b) && b.length === 4 && b.every(natural)
  && b[0]! <= b[2]! && b[1]! <= b[3]! && b[3]! < rows.length && b[2]! < (rows[0]?.length ?? 0);
const within = (b: NativeBox, [l, t, r, bot]: NativeBox) => b[0] >= l && b[1] >= t && b[2] <= r && b[3] <= bot;
const squares = (rows: NativeRows): Piece[] => geometricComponents(rows)
  .filter(p => p.rectangular && width(p.bbox) === p.bbox[3] - p.bbox[1] + 1).map(p => ({ ink: p.color, box: p.bbox }));
const contains = (pieces: Piece[], target: Piece) => pieces.some(p =>
  p.ink === target.ink && p.stamp === target.stamp && same(p.box, target.box));
const asPiece = (p: Square): Piece => ({ ink: p.color, box: p.box });
const size = (b: NativeBox) => noun('width', { article: 'a', of: count('pixel', width(b)) });
const product = (p: Piece) => noun('square', { ink: p.ink, with: size(p.box), article: 'a', location: at(p.box) });
const gap = (before: number, after: number) => action('narrow', { subject: noun('gap'),
  origin: count('pixel', Number(before.toFixed(1))), destination: { preposition: 'to', term: count('pixel', Number(after.toFixed(1))) }, tense: 'past' });
const completed = (level: number) => action('complete', { subject: such('SIC'), object: reference('level', level), tense: 'past' });

/** Read only the selected pair and the actual board delta. An approach may
 * unexpectedly consume both inputs, even outside the model's midpoint limit. */
export function observedMaterialReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean, boards?: Boards): Clause | undefined {
  const check = receipt.nativeCheck, f = choice.facts, start = choice.capturedAt;
  if (check?.family !== 'sic_merge_to_meet_visible_demand' || !boards || check.matched !== true || !check.boardFingerprint
    || !check.observationRef?.endsWith(':frame:' + check.boardFingerprint) || !choice.evidence.includes(start.observationRef)
    || receipt.command !== 6 || !receipt.clickPosition || receipt.sequence !== start.sequence + 1 || receipt.fromLevel !== start.level
    || won !== (check.reason === 'official_boundary') || (!won && receipt.toLevel !== receipt.fromLevel)
    || !Array.isArray(f.before) || !f.before.length || f.before.length !== f.totalPieces || !boards.frames?.length
    || boards.frames.length !== receipt.frameCount || !same(boards.frames.at(-1), boards.after)
    || !boards.before.length || !boards.before[0]?.length || boards.frames.some(frame => frame.length !== boards.before.length
      || frame.some(row => row.length !== boards.before[0]!.length))) return;
  const { before, after, frames } = boards;
  if (f.variant === 'mixed' || f.variant === 'joint') return mixedReturn(choice, receipt, won, boards, frames);
  const split = f.variant === 'split' ? splitMaterialStep(choice) : undefined;
  const step: Step | undefined = split ?? (f.variant === 'single' && choice.criterion.startsWith('merge.') ? f.step as Step : undefined);
  const demand = f.demand as Square;
  if (!step || !same(step.point, receipt.clickPosition)
    || !demand || !valid(before, demand.box) || !natural(demand.color) || typeof f.gap !== 'number') return;
  const initial = squares(before);
  const seen = (s: Square) => s && valid(before, s.box) && width(s.box) === s.side && same(center(s.box), s.point)
    && contains(initial, asPiece(s));
  if (!seen(demand) || !f.before.every(seen) || !seen(step.first)) return;
  const { first, second, receiver } = step, a = asPiece(first);
  const persists = (p: Piece) => p.ink === a.ink && width(p.box) === first.side;
  if (won) {
    if (second || !receiver || !valid(before, receiver) || f.intent !== 'deliver' || !f.matchingDemand
      || !persists(asPiece(demand)) || initial.some(p => persists(p) && within(p.box, receiver))) return;
    for (const [i, frame] of frames.entries()) {
      const view = squares(frame);
      if (!contains(view, asPiece(demand))) break;
      const arrived = view.filter(p => persists(p) && within(p.box, receiver));
      if (arrived.length === 1 && !contains(view, a)) return sentences(
        action('show', { subject: reference('frame', i + 1), tense: 'past', object: product(arrived[0]!),
          destination: { preposition: 'in', term: noun('receiver', { location: at(receiver) }) } }), completed(receipt.fromLevel));
    }
    return;
  }
  const settled = squares(after);
  if (!contains(settled, asPiece(demand)) || contains(settled, a)) return;
  const added = settled.filter(p => !contains(initial, p));
  const missing = initial.filter(p => !contains(settled, p));
  if (added.length !== 1) return;
  const output = added[0]!;
  if (split && !contains(settled, asPiece(split.next))) return;
  if (second && (!seen(second) || !persists(asPiece(second)) || same(second.box, first.box) || !f.compatibleInputs)) return;
  if (check.reason === 'two_inputs_consumed_and_output_observed' && second && !contains(settled, asPiece(second))
    && missing.length === 2 && width(output.box) > first.side && distance(first.box, second.box) === f.gap) {
    const formed = action('form', { subject: noun('square', { ink: first.color, plural: true,
      location: pair(at(first.box), at(second.box)) }), object: product(output), tense: 'past' });
    if (split) {
      const left = f.before.length - 2;
      return left ? sentences(formed, action('stay', { subject: count('square', left, undefined, 'other'),
        manner: 'in place', tense: 'past' })) : formed;
    }
    const ready = output.ink === demand.color && width(output.box) === demand.side;
    return sentences(f.intent === 'approach' ? relate('but', action('predict', { subject: such('SIC'), tense: 'past',
      object: noun('gap', { article: 'a', modifier: 'smaller' }) }), formed, 'comma') : formed,
      ready ? action('match', { subject: noun('square', { modifier: 'new' }), object: pair(noun('color', { modifier: 'required' }),
        noun('size', { modifier: 'required' })), tense: 'past' })
        : action('require', { subject: noun('target'), object: noun('square', { article: 'a', ink: demand.color, with: size(demand.box) }) }));
  }
  if (check.reason !== 'material_approached_destination' || missing.length !== 1 || !persists(output)) return;
  const target = second?.box ?? receiver;
  if (!target || !valid(before, target)) return;
  const measure = (box: NativeBox) => {
    if (!split || second) return distance(box, target);
    const [x,y] = motionAnchor(box), [u,v] = center(target);
    return Math.hypot(x-u, y-v);
  };
  if (measure(first.box) !== f.gap || measure(output.box) >= f.gap) return;
  return sentences(action('move', { subject: noun('square', { ink: a.ink }), tense: 'past', origin: at(a.box),
    destination: { preposition: 'to', term: at(output.box) } }),
    ...(second ? [action('remain', { subject: noun('square', { modifier: 'other' }), tense: 'past', location: at(target) })]
      : [action('approach', { subject: such('it'), tense: 'past', object: noun('receiver', { location: at(target) }) })]),
    gap(f.gap, measure(output.box)));
}

type Selection = { point?: NativePoint; target?: NativePoint; affected?: Piece[]; protected?: Piece[] };
const positions = (pieces: Piece[]) => termList(...pieces.map(p => at(p.box)));
const isType = (a: Piece, b: Piece) => a.ink === b.ink && a.stamp === b.stamp && width(a.box) === width(b.box);

// Mobile shapes are identified by their full 8-connected masks, never by
// the isolated single-pixel components found by the square detector.
function mixedReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn, won: boolean, boards: Boards, frames: readonly NativeRows[]) {
  const f = choice.facts, layout = f.demand as MixedDemand['layout'], selected = f.before as Piece[];
  const selection = f.selection as Selection, reason = receipt.nativeCheck?.reason;
  const { before, after } = boards;
  if (choice.criterion !== 'merge-for-demand.material-compatibility-and-preservation.v1'
    || !layout || !valid(before, layout.arena) || !Array.isArray(layout.mobileRanks) || !layout.mobileRanks.every(natural)
    || !Array.isArray(layout.receivers) || !layout.receivers.length || !layout.receivers.every(b => valid(before, b))
    || !selection || !same(selection.point, receipt.clickPosition) || !layout.request?.stamp || !layout.square
    || !valid(before, layout.request.box) || !valid(before, layout.square.box) || !natural(layout.request.ink)
    || !contains(observedMixedGlyphs(before, layout.request.box, [layout.request.ink]), layout.request)
    || !contains(squares(before), layout.square)
    || !selected.every(p => p && valid(before, p.box) && natural(p.ink))) return;
  const { arena, receivers, mobileRanks, request, square } = layout;
  const shapes = (rows: NativeRows) => observedMixedGlyphs(rows, arena, mobileRanks);
  const stock = (rows: NativeRows) => squares(rows).filter(p => within(p.box, arena) && width(p.box) > 1);
  const initial = [...stock(before), ...shapes(before)];
  if (!selected.every(p => contains(initial, p))) return;
  if (f.variant === 'joint') {
    if (!won && reason !== 'joint_delivery_projection_confirmed' || !Array.isArray(f.projected)
      || f.projected.length !== selected.length * 2 || !f.projected.every(natural) || f.requested !== selected.length
      || !selected.some(p => p.ink === request.ink && p.stamp === request.stamp)) return;
    const projected = f.projected;
    for (const [i, rows] of (won ? frames : [after]).entries()) {
      const world = [...stock(rows), ...shapes(rows)];
      const hits = selected.map((p, j) => world.filter(b => isType(b, p)
        && same(motionAnchor(b.box), projected.slice(j * 2, j * 2 + 2))));
      if (hits.some(h => h.length !== 1)) continue;
      const pieces = hits.flat();
      if (new Set(pieces).size !== pieces.length) return;
      const zones = pieces.map(p => receivers.find(([l, t, r, b]) => {
        const [x, y] = motionAnchor(p.box);
        return x >= l && x <= r && y >= t && y <= b;
      }));
      const result = [action('show', { subject: won ? reference('frame', i + 1) : noun('board'),
        tense: 'past', object: termList(...pieces.map(p => p.stamp ? noun('pattern', { ink: p.ink, location: at(p.box) }) : product(p))) }),
      action('find', { subject: such('SIC'), object: count('center', zones.filter(Boolean).length, pieces.length),
        destination: { preposition: 'in', term: noun('region', { plural: true, modifier: 'receiving' }) }, tense: 'past' })];
      if (won) {
        if (zones.some(z => !z)) return;
        const shared = receivers.find(z => zones.filter(r => r === z).length > 1);
        const together = pieces.filter((p, j) => !p.stamp && zones[j] === shared);
        if (!shared || together.length !== 2) return;
        const partial = together.find(p => !within(p.box, shared));
        if (!partial) return;
        const [l, t, r, b] = partial.box;
        const overlap = (1 + Math.min(r, shared[2]) - Math.max(l, shared[0])) * (1 + Math.min(b, shared[3]) - Math.max(t, shared[1]));
        if (overlap <= 0 || overlap >= width(partial.box) ** 2) return;
        result.push(action('share', { subject: noun('center', { plural: true, of: noun('square', { modifier: 'both' }) }),
          object: noun('region', { modifier: 'receiving', location: at(shared) }), tense: 'past' }),
        action('extend', { subject: noun('region', { article: 'this' }), origin: site(shared[0] + 1, shared[1] + 1, 'pixel'),
          destination: { preposition: 'to', term: site(shared[2] + 1, shared[3] + 1, 'pixel') }, tense: 'past' }),
        action('contain', { subject: such('it'), object: count('pixel', overlap, width(partial.box) ** 2),
          destination: { preposition: 'from', term: noun('square', { ink: partial.ink }) }, tense: 'past' }),
        action('remain', { subject: noun('rule', { modifier: 'exact', of: noun('placement', { article: undefined }) }), state: 'unconfirmed', tense: 'past' }),
        completed(receipt.fromLevel));
      }
      return sentences(...result);
    }
    return;
  }
  const { affected, protected: retained } = selection;
  if (won || !affected || !Array.isArray(retained) || !same(affected, selected)
    || !retained.every(p => p && valid(before, p.box) && contains(initial, p))) return;
  const a = selected[0]!, b = selected[1], oldSquares = stock(before), newSquares = stock(after);
  const requestSquare = (p: Piece) => p.ink === square.ink && width(p.box) === square.side;
  if (!a.stamp) {
    const hits = newSquares.filter(p => requestSquare(p) && !contains(initial, p));
    if (hits.length !== 1 || contains(newSquares, a)) return;
    const output = hits[0]!;
    if (f.intent === 'produce_square' && reason === 'additional_requested_square_observed' && b && isType(a, b)
      && !contains(newSquares, b) && newSquares.filter(requestSquare).length === oldSquares.filter(requestSquare).length + 1) {
      return sentences(action('form', { subject: noun('square', { plural: true, ink: a.ink, location: positions(selected) }),
        object: product(output), tense: 'past' }), action('match', { subject: noun('square', { modifier: 'new' }),
        object: noun('sample', { ink: square.ink, location: at(square.box) }), tense: 'past' }));
    }
    const zone = receivers.find(r => same(center(r), selection.target));
    if (f.intent === 'deliver_square' && reason === 'observed_piece_approached_its_target' && !b && zone
      && isType(a, output) && !distance(output.box, zone) && distance(a.box, zone) > 0) return sentences(
      action('reach', { subject: noun('square', { ink: a.ink, with: size(a.box) }),
        object: noun('center', { of: noun('receiver', { location: at(zone) }) }), tense: 'past' }),
      gap(distance(a.box, zone), 0));
    return;
  }
  const old = shapes(before), current = shapes(after);
  if (f.intent === 'gather_pair' && !b && reason === 'observed_piece_approached_its_target') {
    const previous = old.filter(p => isType(a, p)), next = current.filter(p => isType(a, p));
    if (previous.length !== 2 || next.length !== 2 || !previous.some(p => same(center(p.box), selection.target))) return;
    const was = distance(previous[0]!.box, previous[1]!.box), now = distance(next[0]!.box, next[1]!.box);
    if (was <= now) return;
    const result = [action('show', { subject: noun('board'), object: noun('pattern', { ink: a.ink, plural: true }),
      location: positions(next), tense: 'past' }),
      gap(was, now)];
    const removed = oldSquares.filter(p => !contains(newSquares, p)), added = newSquares.filter(p => !contains(oldSquares, p));
    if (removed.length || added.length) {
      if (removed.length !== 1 || added.length !== 1) return;
      result.push(action('disappear', { subject: noun('square', { ink: removed[0]!.ink, location: at(removed[0]!.box), with: size(removed[0]!.box) }),
        tense: 'past' }), action('appear', { subject: product(added[0]!), tense: 'past' }));
    }
    return sentences(...result);
  }
  if (f.intent !== 'produce_glyph' || !b || !isType(a, b) || same(a.box, b.box) || !mobileRanks.includes(a.ink)
    || old.filter(p => isType(a, p)).length !== current.filter(p => isType(a, p)).length + 2
    || current.length !== old.length - 1 || !oldSquares.every(p => contains(newSquares, p))) return;
  const output = mobileRanks[mobileRanks.indexOf(a.ink) + 1];
  const hits = current.filter(p => p.ink === output), prior = old.filter(p => p.ink === output);
  if (hits.length !== prior.length + 1 || hits.some(p => p.stamp !== hits[0]!.stamp)
    || prior.some(p => p.stamp !== hits[0]!.stamp)) return;
  const final = output === request.ink;
  if (final ? reason !== 'selected_pair_became_requested_glyph' || hits[0]!.stamp !== request.stamp
    : reason !== 'intermediate_glyph_observed') return;
  const body = noun('pattern', { ink: a.ink, plural: true, location: positions(selected) });
  const result = [action('form', { subject: body, object: noun('pattern', { ink: output, article: 'a' }), tense: 'past' }),
    action('show', { subject: noun('board'), object: { ...count('pattern', hits.length), ink: output }, location: positions(hits), tense: 'past' })];
  if (final) {
    result.push(action('match', { subject: noun('pattern', { ink: output }), object: noun('request', { location: at(request.box) }),
      tense: 'past' }));
    // An identical spare is trackable only when every image has a
    // single complete copy of its mask, continuous with the previous one.
    const spare = retained.filter(p => isType(a, p));
    if (spare.length === 1 && old.filter(p => isType(a, p)).length === selected.length + 1
      && !contains(selected, spare[0]!)) {
      const origin = spare[0]!;
      let last = origin;
      const continuous = frames.every(rows => {
        const copies = shapes(rows).filter(p => isType(a, p)), next = copies[0];
        if (!next || copies.length !== 1 || center(next.box).some((value, i) => Math.abs(value - center(last.box)[i]!) > 1)) return false;
        last = next;
        return true;
      });
      if (continuous && !same(last.box, origin.box)) result.push(action('move', {
        subject: noun('piece', { modifier: 'unselected', with: noun('pattern', { article: 'a', ink: a.ink }) }), origin: at(origin.box),
        destination: { preposition: 'to', term: at(last.box) }, tense: 'past' }));
    }
    if (oldSquares.length) result.push(action('remain', { subject: count('square', oldSquares.length, oldSquares.length),
      state: 'visible', location: positions(oldSquares), tense: 'past' }));
  } else result.push(action('require', { subject: noun('target'), object: noun('pattern', { article: 'a', ink: request.ink,
    location: at(request.box) }) }));
  return sentences(...result);
}
