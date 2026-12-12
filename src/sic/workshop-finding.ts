import { ConcentricGeometryBoundExceeded, FrameGrid, measureConcentricFrames } from '../logos-engine/v5-concentric-frames.ts';
import { DiagramBoundExceeded, measureDiagramRows, measureDiagramTransition, measureEqualRowPairs } from '../logos-engine/v5-symbolic-diagrams.ts';
import { feedbackValues } from '../logos-engine/v6-feedback-sequences-visual.ts';
import { orderedSupportSelectionMatches, type MaterialBand } from '../logos-engine/v6-ordered-support.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { feedbackPixel, type FeedbackChoiceFacts } from './choice-feedback-trial-rationale.ts';
import { support, supportPixel, type SupportChoiceFacts } from './choice-ordered-support-rationale.ts';
import { quantities, type SymbolContributionChoiceFacts } from './choice-symbol-contribution.ts';
import { action, color, count, noun, reference, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
type Facts = Readonly<Record<string, unknown>>;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const finish = (r: DirectionalReturn) => action('complete', { subject: such('SIC'), object: reference('level', r.fromLevel), tense: 'past' });
const width = (n: number) => noun('width', { article: 'a', of: count('pixel', n) });

function stackResult(r: DirectionalReturn, choice: CapturedChoiceRationale, f: Facts, won: boolean, boards: Boards) {
  const s = choice.facts as unknown as SupportChoiceFacts;
  const member = f.member as MaterialBand | undefined;
  if (f.schema !== 'sic.support-return.v1' || !member || member.value !== s.memberInk
    || member.bbox[2] - member.bbox[0] + 1 !== s.extent || s.configuration[s.source]?.at(-1) !== s.extent
    || !s.supportPoints || !r.clickPosition || !same(s.supportPoints[s.selection ? s.source : s.destination], r.clickPosition)) return;
  const source = support(s, s.source, false), destination = support(s, s.destination, false);
  if (s.selection) {
    if (choice.criterion !== 'supports.select_exposed_transfer' || won || f.kind !== 'selected'
      || r.nativeCheck?.reason !== 'check_transfer_selection' || !orderedSupportSelectionMatches(boards.before, boards.after, { member })) return;
    const selected = noun('piece', { ink: member.value, modifier: 'top', with: width(s.extent) });
    return action('select', { subject: noun('click'), object: selected, destination: { preposition: 'on', term: source }, tense: 'past' });
  }
  const previous = choice.continuation;
  if (choice.criterion !== 'supports.place_on_wider_or_empty_receiver' || f.kind !== 'placed' || !previous?.matched
    || previous.observationRef !== f.beforeRef || previous.action !== r.sequence - 1 || previous.reason !== 'check_transfer_selection'
    || previous.guard !== 'ordered_member_and_receiver_verified' || f.target !== s.target || !same(f.configuration, s.expected)) return;
  const stacks = s.configuration.map(stack => [...stack]);
  stacks[s.source]!.pop();
  stacks[s.destination]!.push(s.extent);
  if (!same(stacks, f.configuration)) return;
  const from = stacks[s.source]!.at(-1);
  if (won) {
    const i = f.frameIndex, ordered = stacks[s.target]!;
    if (typeof i !== 'number' || !Number.isInteger(i) || i < 0 || !boards.frames?.[i] || s.target !== s.destination
      || stacks.flat().length !== ordered.length || ordered.some((value, j) => j > 0 && value >= ordered[j - 1]!)) return;
    return sentences(action('show', { subject: reference('frame', i + 1), object: noun('stack', { article: 'a',
      of: count('piece', ordered.length, ordered.length) }), destination: { preposition: 'on', term: noun('support', {
        modifier: 'marked', location: supportPixel(s.supportPoints[s.target]!) }) }, tense: 'past' }),
    action('narrow', { subject: noun('stack'), origin: count('pixel', ordered[0]!),
      destination: { preposition: 'to', term: count('pixel', ordered.at(-1)!) }, tense: 'past' }), finish(r));
  }
  if (r.nativeCheck?.reason !== 'check_ordered_transfer' || f.frameIndex != null) return;
  return sentences(action('move', { subject: noun('piece', { ink: member.value, with: width(s.extent) }),
    origin: source, destination: { preposition: 'to', term: destination }, tense: 'past' }),
  from === undefined ? action('be', { subject: source, state: 'empty' })
    : action('expose', { subject: noun('move', { article: 'this' }), object: noun('piece', { with: width(from) }), tense: 'past' }),
  action('match', { subject: noun('arrangement', { of: noun('stack', { modifier: 'all' }) }), object: noun('forecast'), tense: 'past' }));
}

function trialResult(r: DirectionalReturn, choice: CapturedChoiceRationale, f: Facts, won: boolean, boards: Boards) {
  const a = choice.facts as unknown as FeedbackChoiceFacts;
  if (!choice.criterion.startsWith('feedback.') || f.schema !== 'sic.feedback-return.v1'
    || f.command !== a.command || f.command !== 'ACTION' + r.command || !Array.isArray(f.xs) || f.xs.length !== a.slots
    || !Array.isArray(f.size) || f.size.length !== 2 || typeof f.y !== 'number' || !Array.isArray(f.values)
    || ![...f.xs, ...f.size, f.y].every(n => Number.isSafeInteger(n) && n >= 0)) return;
  const xs = f.xs as number[], size = f.size as [number, number], y = f.y;
  const [w, h] = size;
  if (!w || !h || w > boards.before[0]!.length || h > boards.before.length) return;
  const center = (index: number, row: number) => [xs[index]! + Math.floor(w / 2), row + Math.floor(h / 2)] as const;
  const read = (rows: NativeRows, row: number) => feedbackValues(rows, { xs, size }, row);
  const slot = a.prefix.length;
  if (a.value !== null) {
    const before = f.beforePalette, after = f.afterPalette;
    if (won || f.kind !== 'entry' || r.nativeCheck?.reason !== 'ordered_tile_appended' || typeof f.empty !== 'number'
      || !a.palettePoint || !same(a.palettePoint, r.clickPosition) || !Array.isArray(before) || !Array.isArray(after)
      || !before.includes(a.value) || slot >= a.slots || !same(f.values, [...a.prefix, a.value])
      || !same(read(boards.before, y), [...a.prefix, ...xs.slice(slot).map(() => f.empty)])
      || !same(read(boards.after, y), [...f.values, ...xs.slice(slot + 1).map(() => f.empty)])) return;
    if (typeof f.paletteY !== 'number' || boards.before[a.palettePoint[1]]?.[a.palettePoint[0]] !== a.value) return;
    const kept = same(before, after);
    if (!kept && !same(after, before.filter(ink => ink !== a.value))) return;
    const tile = noun('tile', { ink: a.value });
    const result: Clause[] = [action('fill', { subject: tile, object: noun('slot', { ...(slot ? {} : { modifier: 'first' as const }), location: feedbackPixel(center(slot, y)) }), tense: 'past' })];
    if (slot) result.push(action('stay', { subject: count('tile', slot, undefined, 'earlier'), manner: 'in place', tense: 'past' }));
    if (!kept) result.push(action('disappear', { subject: tile, origin: noun('palette'), tense: 'past' }));
    else if (slot + 1 < a.slots) result.push(action('keep', { subject: noun('palette'), object: tile, tense: 'past',
      destination: { preposition: 'for', term: noun('selection', { article: 'a', modifier: 'additional' }) } }));
    if (slot) result.push(action('be', { subject: count('slot', slot + 1, a.slots), state: 'filled' }));
    return sentences(...result);
  }
  const entryY = won ? y : f.entryY;
  if (slot !== a.slots || typeof entryY !== 'number' || !same(read(boards.before, entryY), a.prefix)
    || !same(f.values, a.prefix) || !same(a.slotPoints, xs.map((_, i) => center(i, entryY)))) return;
  const sequence = noun('sequence', { of: termList(...a.prefix.map(color)) });
  if (won) return f.kind === 'accepted' ? sentences(
    action('fill', { subject: sequence, object: count('slot', slot, slot), tense: 'past' }),
    action('accept', { subject: noun('game'), object: noun('trial'), tense: 'past' }), finish(r)) : undefined;
  if (f.kind !== 'feedback' || r.nativeCheck?.reason !== 'measure_entry_or_feedback_return' || y === entryY
    || !same(read(boards.after, y), a.prefix) || !same(read(boards.after, entryY), xs.map(() => f.empty))
    || !Array.isArray(f.marks) || f.marks.length !== slot || !f.marks.every(mark => typeof mark === 'string' && mark.startsWith('style:'))) return;
  return sentences(action('show', { subject: noun('row', { modifier: 'new', location: feedbackPixel(center(0, y)) }),
    object: sequence, instrument: count('mark', slot), tense: 'past' }),
  action('clear', { subject: noun('row', { location: feedbackPixel(center(0, entryY)) }), tense: 'past',
    destination: { preposition: 'for', term: noun('trial', { modifier: 'next' }) } }));
}

type Inventory = { before: number[]; after: number[]; seats: { box: NativeBox; empty: number }[] };
function recipeResult(s: SymbolContributionChoiceFacts, f: Facts, boards: Boards) {
  if (!s.transferred) {
    if (f.confirmation !== 'symbol_contribution_observed' || !s.recipe || s.guidedRecipeRef !== f.beforeRef
      || f.diagramMatches !== 1 || !s.recipe.right_values.length || s.recipe.branch_value !== f.before) return;
    const first = new FrameGrid(boards.before), second = new FrameGrid(boards.after);
    // The guard counts matching transitions across the whole diagram. Bind it
    // to the chosen recipe only if no other pair and row could account for it.
    const recipes = measureDiagramRows(first);
    const candidates = measureEqualRowPairs(first).flatMap(pair => {
      const inputs = pair.map(({ center: [y, x] }) => boards.before[y]?.[x]);
      return recipes.filter(recipe => same(recipe.left_values, inputs)).map(recipe => ({recipe,pair}));
    });
    const candidate = candidates[0]?.recipe;
    if (candidates.length !== 1 || !candidate || candidate.branch_value !== s.recipe.branch_value
      || candidate.symbol_extent !== s.recipe.symbol_extent || !same(candidate.left_values, s.recipe.left_values)
      || !same(candidate.right_values, s.recipe.right_values) || measureDiagramTransition(first, second) !== 1) return;
    return sentences(action('change', { subject: count('position', candidate.left_values.length, candidate.left_values.length, 'loaded'),
      location: termList(...candidates[0]!.pair.map(({center:[y,x]}) => site(x+1,y+1,'pixel'))), tense: 'past' }),
    action('include', { subject: noun('result', { of: noun('recipe') }), object: quantities(candidate.right_values), tense: 'past' }));
  }
  const stock = f.stock as Inventory | undefined;
  if (f.confirmation !== 'operands_consumed_and_recipe_outputs_observed' || !s.recipe || !stock
    || !stock.seats?.length || !Array.isArray(stock.before) || !Array.isArray(stock.after)) return;
  const inputs = s.recipe.left_values, products = s.recipe.right_values;
  if (!products.length || inputs.length !== stock.seats.length) return;
  for (const [i, { box: [l, t, right, b], empty }] of stock.seats.entries()) {
    const x = Math.floor((l + right) / 2), y = Math.floor((t + b) / 2);
    if (boards.before[y]?.[x] !== inputs[i] || boards.after[y]?.[x] !== empty || empty === inputs[i]) return;
  }
  // Removing the pre-existing stock first keeps an unchanged copy from
  // counting as a second product when a recipe repeats a color.
  const remaining = [...stock.after];
  for (const value of [...stock.before, ...products]) {
    const index = remaining.indexOf(value);
    if (index < 0) return;
    remaining.splice(index, 1);
  }
  return sentences(action('clear', { subject: inputs.length === 1 ? noun('slot', { modifier: 'loaded' })
    : count('slot', inputs.length, inputs.length, 'loaded'), tense: 'past' }),
  action('receive', { subject: noun('stock'), object: quantities(products), origin: noun('recipe'), tense: 'past' }));
}

function symbolResult(r: DirectionalReturn, choice: CapturedChoiceRationale, f: Facts, won: boolean, boards: Boards) {
  const s = choice.facts as unknown as SymbolContributionChoiceFacts;
  if (f.schema !== 'sic.symbol-return.v1' || choice.criterion !== 'symbols.' + s.instruction || f.instruction !== s.instruction
    || !r.clickPosition || !same(r.clickPosition, s.target) || !same(f.target, s.target) || typeof f.outline !== 'number'
    || f.confirmation !== r.nativeCheck?.reason || (!won && f.frameIndex != null)) return;
  const [x, y] = s.target, location = site(x + 1, y + 1, 'pixel');
  if (boards.before[y]?.[x] !== f.before) return;
  if (s.instruction === 'apply_indicated_transformation') return won ? undefined : recipeResult(s, f, boards);
  if (typeof s.value !== 'number' || s.valueSource === 'unavailable') return;
  const outlines = (rows: NativeRows) => measureConcentricFrames(new FrameGrid(rows))
    .filter(frame => frame.outer_value === f.outline && frame.maximum_equal_padding === 1);
  const outline = noun('outline', { modifier: 'selection' }), selected = noun('symbol', { modifier: 'selected', ink: s.value });
  const earlier = outlines(boards.before);
  if (s.instruction === 'select_indicated_symbol') {
    if (won || earlier.length || s.value !== f.before || f.after !== s.value || boards.after[y]?.[x] !== f.after) return;
    const frames = outlines(boards.after);
    if (frames.length !== 1 || !same(frames[0]!.center, [y, x])) return;
    return action('mark', { subject: noun('outline', { article: 'a', modifier: 'selection' }),
      object: noun('symbol', { ink: s.value, location }), destination: { preposition: 'in', term: noun('stock') }, tense: 'past' });
  }
  if (earlier.length !== 1) return;
  const [row, col] = earlier[0]!.center;
  if (boards.before[row]?.[col] !== s.value || (s.selected && (s.selected.observationRef !== f.beforeRef
    || s.selected.value !== s.value || !same(s.selected.point, [col, row])))) return;
  const delivery = s.instruction === 'deliver_matching_symbol';
  if (!delivery && (won || s.instruction !== 'load_indicated_operand')) return;
  const target = delivery ? noun('request', { modifier: 'matching', location }) : noun('slot', { modifier: 'indicated', location });
  const i = f.frameIndex;
  if (won && i === null) {
    if (!s.selected || s.transferred || f.after != null) return;
    return sentences(action('match', { subject: selected, object: noun('request', { location }), tense: 'past',
      destination:{preposition:'before',term:noun('submission')} }),
      action('accept', { subject: noun('game'), object: noun('delivery'), tense: 'past' }), finish(r));
  }
  const board = won ? typeof i === 'number' && Number.isInteger(i) && i >= 0 && boards.frames?.[i] : boards.after;
  if (!board || f.before === s.value || f.after !== s.value || board[y]?.[x] !== s.value || outlines(board).length) return;
  const result: Clause[] = [action('fill', { subject: selected, object: target, tense: 'past',
    ...(won ? { destination: { preposition: 'in' as const, term: reference('frame', Number(i) + 1) } } : {}) }),
  action('disappear', { subject: outline, origin: noun('stock'), tense: 'past' })];
  if (won) result.push(finish(r));
  else if (delivery && r.fromLevel === r.toLevel && !r.restart && !r.gameOver)
    result.push(action('advance', { subject:noun('level'), tense:'past', negative:true }));
  return sentences(...result);
}

/** The common reader binds the observations to consecutive revisions. Local
 * readers additionally bind the chosen entity, slot or transaction. */
export function workshopFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean, boards: Boards): Clause | undefined {
  const c = r.nativeCheck, f = c?.observationFacts;
  if (!c || !f || !f.beforeRef || !f.afterRef || f.beforeRef !== choice.capturedAt.observationRef
    || f.afterRef !== c.observationRef || c.matched === false || won !== (c.reason === 'official_boundary')) return;
  switch (c.family) {
    case 'sic_ordered_support_transfer': return stackResult(r, choice, f, won, boards);
    case 'sic_verify_ordered_feedback': return trialResult(r, choice, f, won, boards);
    case 'sic_follow_and_verify_visible_instruction':
      try { return symbolResult(r, choice, f, won, boards); }
      catch (error) {
        if (error instanceof ConcentricGeometryBoundExceeded || error instanceof DiagramBoundExceeded) return;
        throw error;
      }
  }
}
