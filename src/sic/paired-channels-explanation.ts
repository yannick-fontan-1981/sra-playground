import type { NativeBox, NativeObservation, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ChannelChoiceFacts } from './choice-navigation-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { publicCompletionFrames } from './observed-role-completion.ts';
import { action, check, count, input, noun, pair, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

export interface ChannelTile { readonly point: NativePoint; readonly box: NativeBox; readonly color: number }
export interface ChannelPair { readonly color: number; readonly from: ChannelTile; readonly to: ChannelTile;
  readonly other?: ChannelTile; readonly branches?: readonly ChannelTile[] }
export interface ChannelLayout { readonly pitch: number; readonly tiles: readonly ChannelTile[]; readonly pairs: readonly ChannelPair[]; readonly closed: number }
export interface ChannelStep { readonly tile: ChannelTile; readonly pair: ChannelPair; readonly merging?: boolean }
export interface PairedChannelChoiceFacts extends ChannelChoiceFacts {
  readonly selectedBox: NativeBox; readonly sourceBoxes: readonly NativeBox[]; readonly outletBoxes: readonly NativeBox[];
  readonly otherOutlets: number;
}
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const middle = ([l, t, r, b]: NativeBox) => site(Math.floor((l + r) / 2) + 1, Math.floor((t + b) / 2) + 1, 'pixel');
const outlets = (p: ChannelPair) => [p.to, ...(p.branches ?? [])];
const terminals = (p: ChannelPair) => [p.from, ...(p.other ? [p.other] : []), ...outlets(p)];
const colored = (ink: number) => ({ kind: 'color' as const, ink });
const dominantColor = () => noun('color', { modifier: 'same', with: noun('count', { modifier: 'largest', of: noun('pixel', { plural: true }) }) });

/** Names the cell the command actually selects; stored points remain native zero-based tile origins. */
export function pairedChannelExplanation(f: PairedChannelChoiceFacts, evidence: readonly string[]) {
  const cell = noun('cell', { modifier: 'selected', location: middle(f.selectedBox) });
  const target = termList(...f.outletBoxes.map(box => noun('outlet', { modifier: 'marked', location: middle(box) })));
  const sources = termList(...f.sources.map((source, i) => noun('source', { ink: source.color, location: middle(f.sourceBoxes[i]!) })));
  const why: Clause[] = [action('require', { subject: noun('route', { modifier: 'planned', of: target }), object: count('opening', f.remaining) })];
  if (f.remaining === f.total && !f.merging) why.unshift(action('connect', { subject: noun('route', { modifier: 'planned' }),
    object: sources, destination: { preposition: 'to', term: target }, tense: 'should' }));
  if (f.merging) {
    why.push(action('meet', { subject: noun('route', { plural: true, of: sources }), destination: { preposition: 'at', term: cell } }));
    if (f.recipe) why.push(action('produce', { subject: noun('test', { modifier: 'earlier' }),
      object: colored(f.recipe.result), origin: pair(noun('pigment', { ink: f.recipe.from }), noun('pigment', { ink: f.recipe.other })), tense: 'past' }));
    why.push(action('test', { subject: noun('opening', { of: cell }), object: noun('prediction', { of: noun('mixture', { ink: f.result }) }) }));
  } else if (f.remaining < f.total) why.push(action('open', { subject: noun('selection', { modifier: 'earlier', plural: true }),
    object: count('cell', f.total - f.remaining), tense: 'past' }));
  else why.push(f.tested ? relate('so',
    action('open', { subject: noun('selection', { modifier: 'earlier' }), object: noun('cell', { article: 'a' }), tense: 'past' }),
    action('test', { subject: such('SIC'), object: noun('connection', { article: 'this' }), instrument: input(6), tense: 'can' }), 'comma')
    : action('test', { subject: noun('click'), object: noun('opening', { of: cell }) }));
  if (f.otherChannels) why.push(action('preserve', { subject: noun('route', { modifier: 'planned' }),
    object: noun('separation', { of: count('channel', f.otherChannels, undefined, 'other') }), tense: 'should' }));
  if (f.selection?.compared.length) why.push(action('require', { subject: noun('layout', { modifier: 'initial' }),
    object: count('opening', f.selection.cost), tense: 'past' }),
  action('minimize', { subject: noun('layout', { modifier: 'selected' }), object: noun('count', { of: noun('opening', { plural: true }) }),
    destination: { preposition: 'among', term: noun('layout', { modifier: 'compared', plural: true }) } }));
  const expected: Clause[] = [check(action('open', { subject: cell }))];
  if (f.merging) expected.push(check(action('show', { subject: cell, object: colored(f.result) })));
  if (f.remaining === 1) expected.push(check(action('show', { subject: target, object: colored(f.result) })));
  else expected.push(action('require', { subject: noun('route', { modifier: 'remaining' }), object: count('opening', f.remaining - 1), tense: 'should' }));
  if (f.otherOutlets) expected.push(check(action('keep', { subject: count('outlet', f.otherOutlets, undefined, 'other'),
    object: dominantColor() })));
  return choiceRationale(f.merging ? 'channels.verify_source_mixture' : f.remaining < f.total ? 'channels.extend_confirmed_openings' : 'channels.test_separated_connection',
    sentences(...why), { ...f }, evidence, { expected: sentences(...expected) });
}

interface TileReading { readonly box: NativeBox; readonly ink: number; readonly count: number }
interface Comparison { readonly before: TileReading; readonly after: TileReading }
interface SourceComparison extends Comparison { readonly original: number; readonly pigmentChanges: number; readonly otherChanges: number }
interface OutletComparison extends Comparison { readonly expected: number }
export interface PairedChannelsReturn {
  readonly [key: string]: unknown;
  readonly schema: 'sic.paired-channels-return.v1'; readonly beforeRef: string; readonly afterRef: string;
  readonly pitch: number; readonly closed: number; readonly result: number; readonly merging: boolean;
  readonly selectedBox: NativeBox; readonly remainingBefore: readonly NativeBox[];
  readonly returned: null | { readonly selected: Comparison; readonly sources: readonly SourceComparison[];
    readonly outlets: readonly OutletComparison[]; readonly allOutlets: readonly OutletComparison[];
    readonly neighbors: readonly Comparison[]; readonly remaining: readonly NativeBox[]; readonly mixtureConfirmed: boolean };
  readonly frameIndex: number | null; readonly completedLevel: number | null;
}
const natural = (value: unknown): value is number => Number.isSafeInteger(value) && Number(value) >= 0;
const box = (value: unknown): value is NativeBox => Array.isArray(value) && value.length === 4 && value.every(natural)
  && value[0]! <= value[2]! && value[1]! <= value[3]!;
const raster = (value: NativeRows) => Array.isArray(value) && value.length > 0 && Array.isArray(value[0]) && value[0].length > 0
  && value.every(row => Array.isArray(row) && row.length === value[0]!.length && row.every(natural));
function reading(rows: NativeRows, bounds: NativeBox): TileReading | null {
  if (!box(bounds) || bounds[3] >= rows.length || rows.slice(bounds[1], bounds[3] + 1).some(row => bounds[2] >= row.length)) return null;
  const counts = new Map<number, number>();
  for (let y = bounds[1]; y <= bounds[3]; y++) for (let x = bounds[0]; x <= bounds[2]; x++) {
    const ink = rows[y]![x]!; counts.set(ink, (counts.get(ink) ?? 0) + 1);
  }
  const [ink, count] = [...counts].sort((a, b) => b[1] - a[1])[0]!;
  return { box: bounds, ink, count };
}
function compatible(first: NativeRows, next: NativeRows, layout: ChannelLayout): boolean {
  if (!raster(next) || next.length !== first.length || next[0]!.length !== first[0]!.length
    || layout.tiles.some(tile => !reading(next, tile.box))) return false;
  const boxes = layout.tiles.map(tile => tile.box), left = Math.min(...boxes.map(b => b[0])), top = Math.min(...boxes.map(b => b[1])),
    right = Math.max(...boxes.map(b => b[2])), bottom = Math.max(...boxes.map(b => b[3]));
  // The fixed separators inside this grid must remain in place. The reserve outside it may change.
  for (let y = top; y <= bottom; y++) for (let x = left; x <= right; x++) {
    if (!boxes.some(([l, t, r, b]) => x >= l && x <= r && y >= t && y <= b) && first[y]![x] !== next[y]![x]) return false;
  }
  return true;
}
function sourceChanges(source: ChannelTile, color: number, first: NativeRows, next: NativeRows) {
  let pigmentChanges = 0, otherChanges = 0;
  for (let y = source.box[1]; y <= source.box[3]; y++) for (let x = source.box[0]; x <= source.box[2]; x++) {
    const old = first[y]![x]!, current = next[y]![x]!;
    if (old === current) continue;
    if (old !== source.color || current !== color) otherChanges++;
    else pigmentChanges++;
  }
  return { original: source.color, pigmentChanges, otherChanges };
}
const filled = (outlet: OutletComparison, pitch: number, side: 'before' | 'after') => outlet[side].ink === outlet.expected && outlet[side].count >= pitch ** 2 - 1;

/** Re-measures the selected tile, outlet colors and remaining closed cells on the same grid. */
export function measurePairedChannelsReturn(args: { before: NativeObservation; after: NativeObservation; first: NativeRows; second: NativeRows;
  frames: readonly NativeRows[]; layout: ChannelLayout; step: ChannelStep; route: readonly ChannelTile[] }): PairedChannelsReturn | undefined {
  const { before, after, first, second, frames, layout, step, route } = args;
  if (!raster(first) || !layout.tiles.length || !natural(layout.pitch) || layout.pitch < 1) return;
  const allTiles = [...layout.tiles, step.tile, ...layout.pairs.flatMap(terminals), ...route];
  if (allTiles.some(tile => !reading(first, tile.box) || tile.box[2] - tile.box[0] + 1 !== layout.pitch || tile.box[3] - tile.box[1] + 1 !== layout.pitch)) return;
  const completed = after.levels_completed === before.levels_completed + 1;
  if (!completed && (after.levels_completed !== before.levels_completed || after.level_epoch !== before.level_epoch || after.state !== before.state)) return;
  const remainingBefore = route.filter(tile => reading(first, tile.box)!.ink === layout.closed).map(tile => tile.box);
  const compare = (next: NativeRows, tile: ChannelTile): Comparison => ({ before: reading(first, tile.box)!, after: reading(next, tile.box)! });
  const measure = (next: NativeRows): NonNullable<PairedChannelsReturn['returned']> | null => {
    if (!compatible(first, next, layout) || allTiles.some(tile => !reading(next, tile.box))) return null;
    const selected = compare(next, step.tile), sources = [step.pair.from, ...(step.pair.other ? [step.pair.other] : [])]
      .map(tile => ({ ...compare(next, tile), ...sourceChanges(tile, step.pair.color, first, next) }));
    const neighbors = layout.pairs.filter(p => !same(p.to.point, step.pair.to.point)).flatMap(outlets).map(tile => compare(next, tile));
    const makeOutlet = (tile: ChannelTile, expected: number): OutletComparison => ({ ...compare(next, tile), expected });
    return { selected, sources, neighbors,
      outlets: outlets(step.pair).map(tile => makeOutlet(tile, step.pair.color)),
      allOutlets: layout.pairs.flatMap(p => outlets(p).map(tile => makeOutlet(tile, p.color))),
      remaining: route.filter(tile => reading(next, tile.box)!.ink === layout.closed).map(tile => tile.box),
      mixtureConfirmed: !!(step.merging && step.pair.other && sources.every(source => source.after.ink === step.pair.color
        || selected.after.ink === step.pair.color && source.pigmentChanges > 0 && source.otherChanges === 0)) };
  };
  let returned: PairedChannelsReturn['returned'] = null, frameIndex: number | null = null;
  if (completed) {
    const allowed = new Set(publicCompletionFrames(before, after, second, frames.filter(raster)));
    for (let index = 0; index < frames.length; index++) {
      if (!allowed.has(frames[index]!)) continue;
      const candidate = measure(frames[index]!);
      if (!candidate || candidate.selected.before.ink !== layout.closed || candidate.selected.after.ink === layout.closed
        || !candidate.allOutlets.every(outlet => filled(outlet, layout.pitch, 'after'))
        || candidate.allOutlets.every(outlet => filled(outlet, layout.pitch, 'before'))
        || candidate.neighbors.some(peer => peer.before.ink !== peer.after.ink)
        || step.merging && !candidate.mixtureConfirmed) continue;
      // Other source markers are part of the old layout identity too.
      if (layout.pairs.filter(p => !same(p.to.point, step.pair.to.point)).flatMap(p => [p.from, ...(p.other ? [p.other] : [])])
        .some(source => reading(first, source.box)!.ink !== reading(frames[index]!, source.box)!.ink)) continue;
      returned = candidate; frameIndex = index; break;
    }
  } else returned = measure(second);
  return { schema: 'sic.paired-channels-return.v1', beforeRef: before.observation_ref, afterRef: after.observation_ref,
    pitch: layout.pitch, closed: layout.closed, result: step.pair.color, merging: !!step.merging, selectedBox: step.tile.box,
    remainingBefore, returned, frameIndex, completedLevel: completed ? before.level_epoch : null };
}

export function readPairedChannelsReturn(value: unknown, beforeRef: string, afterRef: string): PairedChannelsReturn | undefined {
  if (!value || typeof value !== 'object') return;
  const f = value as PairedChannelsReturn;
  if (f.schema !== 'sic.paired-channels-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef || !natural(f.pitch) || f.pitch < 1
    || !natural(f.closed) || !natural(f.result) || typeof f.merging !== 'boolean' || !box(f.selectedBox)
    || !Array.isArray(f.remainingBefore) || !f.remainingBefore.every(box)
    || f.completedLevel !== null && (!natural(f.completedLevel) || f.completedLevel < 1)
    || f.frameIndex !== null && !natural(f.frameIndex)) return;
  if (f.returned === null) return f.frameIndex === null ? structuredClone(f) : undefined;
  const readingOk = (v: TileReading) => !!v && box(v.box) && v.box[2] - v.box[0] + 1 === f.pitch && v.box[3] - v.box[1] + 1 === f.pitch
    && natural(v.ink) && natural(v.count) && v.count > 0 && v.count <= f.pitch ** 2;
  const comparisonOk = (v: Comparison) => !!v && readingOk(v.before) && readingOk(v.after) && same(v.before.box, v.after.box);
  const outletOk = (v: OutletComparison) => comparisonOk(v) && natural(v.expected);
  const r = f.returned;
  if (!comparisonOk(r.selected) || !same(r.selected.before.box, f.selectedBox)
    || !Array.isArray(r.sources) || !r.sources.length || !r.sources.every(source => comparisonOk(source) && natural(source.original)
      && natural(source.pigmentChanges) && natural(source.otherChanges) && source.pigmentChanges + source.otherChanges <= f.pitch ** 2)
    || !Array.isArray(r.neighbors) || !r.neighbors.every(comparisonOk)
    || !Array.isArray(r.outlets) || !r.outlets.length || !r.outlets.every(outletOk)
    || !Array.isArray(r.allOutlets) || !r.allOutlets.length || !r.allOutlets.every(outletOk)
    || !Array.isArray(r.remaining) || !r.remaining.every(box) || typeof r.mixtureConfirmed !== 'boolean'
    || r.outlets.some(outlet => outlet.expected !== f.result || !r.allOutlets.some(all => same(all, outlet)))
    || r.mixtureConfirmed !== (f.merging && r.sources.length === 2 && r.sources.every(source => source.after.ink === f.result
      || r.selected.after.ink === f.result && source.pigmentChanges > 0 && source.otherChanges === 0))
    || r.allOutlets.length !== r.outlets.length + r.neighbors.length
    || new Set(r.allOutlets.map(outlet => outlet.after.box.join(','))).size !== r.allOutlets.length
    || r.neighbors.some(peer => !r.allOutlets.some(o => same(o.before, peer.before) && same(o.after, peer.after)))
    || f.completedLevel !== null && (f.frameIndex === null || !r.allOutlets.every(outlet => filled(outlet, f.pitch, 'after'))
      || r.allOutlets.every(outlet => filled(outlet, f.pitch, 'before'))
      || r.selected.before.ink !== f.closed || r.selected.after.ink === f.closed
      || r.neighbors.some(n => n.before.ink !== n.after.ink) || f.merging && !r.mixtureConfirmed)
    || f.completedLevel === null && f.frameIndex !== null) return;
  return structuredClone(f);
}

export function composePairedChannelsReturn(f: PairedChannelsReturn): Clause {
  const clauses: Clause[] = [], r = f.returned;
  if (r) {
    const selected = noun('cell', { modifier: 'selected', location: middle(f.selectedBox) });
    if (r.selected.before.ink === f.closed && r.selected.after.ink !== f.closed) clauses.push(action('open', { subject: selected, tense: 'past' }));
    else clauses.push(action('show', { subject: selected, object: colored(r.selected.after.ink), tense: 'past' }));
    if (f.merging) {
      if (r.mixtureConfirmed) clauses.push(action('show', { subject: r.selected.after.ink === f.result ? noun('cell', { modifier: 'selected' }) : count('source', 2, 2),
        object: colored(f.result), tense: 'past' }), action('match', { subject: noun('mixture', { modifier: 'measured' }), object: noun('prediction'), tense: 'past' }));
      else clauses.push(action('remain', { subject: noun('mixture', { modifier: 'predicted' }), state: 'unconfirmed' }));
    }
    const unchanged = r.neighbors.filter(peer => peer.before.ink === peer.after.ink).length;
    if (r.neighbors.length === 1 && unchanged === 1) clauses.push(action('keep', { subject: noun('outlet', { modifier: 'other' }),
      object: dominantColor(), tense: 'past' }));
    else if (r.neighbors.length) clauses.push(action('keep', { subject: count('outlet', unchanged, r.neighbors.length, 'other'),
      object: dominantColor(), tense: 'past' }));
    const reached = r.outlets.filter(outlet => filled(outlet, f.pitch, 'after'));
    for (const outlet of reached) clauses.push(action('show', { subject: noun('outlet', { modifier: 'marked', location: middle(outlet.after.box) }),
      object: colored(outlet.expected), tense: 'past' }));
    if (f.frameIndex !== null) clauses.push(action('show', { subject: reference('frame', f.frameIndex + 1),
      object: noun('color', { modifier: 'planned', plural: true }), destination: { preposition: 'at', term: count('outlet', r.allOutlets.length, r.allOutlets.length, 'marked') }, tense: 'past' }));
    if (r.remaining.length) clauses.push(action('require', { subject: noun('route', { modifier: 'remaining' }), object: count('opening', r.remaining.length) }),
      action('test', { subject: such('SIC'), object: noun('opening', { of: noun('cell', { modifier: 'next', location: middle(r.remaining[0]!) }) }), tense: 'can' }));
    else if (reached.length !== r.outlets.length) clauses.push(action('remain', { subject: noun('color', { modifier: 'planned', of: noun('outlet', { plural: true }) }), state: 'unconfirmed' }));
    else if (f.completedLevel === null && r.selected.before.ink === f.closed && r.selected.after.ink !== f.closed
      && unchanged === r.neighbors.length) {
      const filledOutlets = r.allOutlets.filter(outlet => filled(outlet, f.pitch, 'after')).length;
      if (filledOutlets < r.allOutlets.length) clauses.push(
        action('show', { subject: count('outlet', filledOutlets, r.allOutlets.length, 'marked'),
          object: noun('color', { modifier: 'planned', plural: true }), tense: 'past' }),
        action('test', { subject: such('SIC'), object: noun('connection', { modifier: 'next' }), tense: 'can' }));
    }
  } else clauses.push(action('remain', { subject: noun('opening', { of: noun('cell', { modifier: 'selected', location: middle(f.selectedBox) }) }), state: 'unconfirmed' }),
    action('remain', { subject: noun('fill', { of: noun('outlet', { plural: true }) }), state: 'unconfirmed' }));
  if (f.completedLevel !== null) clauses.push(action('record', { subject: noun('game'), object: noun('completion', { of: reference('level', f.completedLevel) }), tense: 'past' }));
  return sentences(...clauses);
}
