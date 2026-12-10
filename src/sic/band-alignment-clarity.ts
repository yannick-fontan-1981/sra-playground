import { bandQuantities, type BandRecord } from '../logos-engine/v6-band-transfer.ts';
import type { NativeBoardFocus, NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { passageBox, passageTargetsAligned, readPassage, type PassageLayout } from './band-passage.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, reference, relate, sentences, site, such, termList, type Clause } from './reasoning-english.ts';

export interface BandAlignmentIntent {
  readonly kind: 'probe' | 'transfer' | 'door'; readonly area: 'band' | 'compartment'; readonly axis: 0 | 1;
  readonly control: NativePoint; readonly centers: readonly NativePoint[]; readonly connected: readonly number[];
  readonly before: readonly number[]; readonly projected: readonly number[] | null;
  readonly targets: readonly { band: number; amount: number }[]; readonly routeLength: number;
  readonly markerCount: number; readonly known: boolean;
  readonly measuredLimits?: unknown;
  readonly carried?: readonly number[]; readonly projectedCarried?: readonly number[];
  readonly targetPurpose?: 'passage' | 'alignment';
  readonly finalTargets?: readonly { band: number; amount: number }[];
  readonly passageGoal?: { readonly control: NativePoint; readonly before: readonly number[]; readonly after: readonly number[] };
  readonly markerInks?: readonly number[];
  readonly followingUse?: { readonly afterCommands: number; readonly before: readonly number[]; readonly after: readonly number[] };
  readonly recentRefusal?: { readonly band: number; readonly amount: number; readonly ref: string };
}
type Marker = { readonly ink: number; readonly band: number; readonly at: NativePoint; readonly reference: NativePoint;
  readonly visible: boolean; readonly referenceVisible: boolean; readonly aligned: boolean };
type Reading = { readonly quantities: readonly number[]; readonly markers: readonly Marker[] };
export interface BandAlignmentReturn extends Readonly<Record<string, unknown>> {
  readonly schema: 'sic.band-alignment.return.v1'; readonly beforeRef: string; readonly afterRef: string;
  readonly intent: BandAlignmentIntent; readonly before: Reading; readonly after: Reading | null;
  readonly completion?: { readonly level: number; readonly animationFrame?: number };
}
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const center = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const band = (intent: BandAlignmentIntent, index: number) => noun(intent.area, { location: at(intent.centers[index]!) });
const length = (intent: BandAlignmentIntent, index: number) => noun('length', { modifier: 'filled', of: band(intent, index) });
const raster = (rows: NativeRows) => rows.length > 0 && !!rows[0]?.length
  && rows.every(row => row.length === rows[0]!.length && row.every(Number.isSafeInteger));
const fits = (rows: NativeRows, box: NativeBox) => box.length === 4 && box.every(n => Number.isSafeInteger(n) && n >= 0)
  && box[0] <= box[2] && box[1] <= box[3] && box[2] < rows[0]!.length && box[3] < rows.length;
const visible = (rows: NativeRows, box: NativeBox, ink: number) => fits(rows, box)
  && rows.slice(box[1], box[3] + 1).every(row => row.slice(box[0], box[2] + 1).every(value => value === ink));

/** These points come from the exact sampling rays used by bandQuantities. */
export function simpleBandCenters(model: BandRecord): NativePoint[] {
  return (model.probes as number[][]).map(probes => model.axis === 0
    ? [model.end, Math.floor((Math.min(...probes) + Math.max(...probes)) / 2)]
    : [Math.floor((Math.min(...probes) + Math.max(...probes)) / 2), model.end]);
}
export function passageBandCenters(layout: PassageLayout): NativePoint[] {
  return layout.bands.map(([l, r], index) => center(passageBox(layout.view,
    [l, layout.depths?.[index]?.top ?? 0, r, layout.depths?.[index]?.base ?? layout.view.depth - 1])));
}
function transfer(before: readonly number[], after: readonly number[]) {
  if (before.length !== after.length) return null;
  const donors = after.flatMap((value, i) => value < before[i]! ? [i] : []);
  const receivers = after.flatMap((value, i) => value > before[i]! ? [i] : []);
  if (donors.length !== 1 || receivers.length !== 1) return null;
  const donor = donors[0]!, receiver = receivers[0]!, amount = before[donor]! - after[donor]!;
  return amount === after[receiver]! - before[receiver]! ? { donor, receiver, amount } : null;
}
const change = (intent: BandAlignmentIntent, before: readonly number[], after: readonly number[], tense: 'past' | 'should') => {
  const effect = transfer(before, after);
  return effect && action('transfer', { subject: noun('material'), origin: band(intent, effect.donor),
    destination: { preposition: 'to', term: band(intent, effect.receiver) }, extent: count('pixel', effect.amount), tense });
};
const targetClauses = (intent: BandAlignmentIntent) => intent.targets.map(target =>
  intent.targetPurpose === 'passage'
    ? action('require', { subject: noun('passage', { ...(intent.passageGoal ? { location: at(intent.passageGoal.control) } : {}) }),
      object: count('pixel', target.amount, undefined, 'filled'), destination: { preposition: 'in', term: band(intent, target.band) } })
    : action('require', { subject: noun('reference', { of: band(intent, target.band) }), object: count('pixel', target.amount, undefined, 'filled'),
      ...(intent.before[target.band] === target.amount && intent.projected?.[target.band] === target.amount
        ? { purpose: action('preserve', { object: noun('alignment') }) } : {}) }));

/** The later withdrawal is taken from the selected route, never inferred from
 * a desired target. Explain refills and temporarily sacrificed target amounts. */
export function bandAlignmentFollowingUse(before: readonly number[], projected: readonly number[] | null,
  following: readonly (readonly number[])[], targets: BandAlignmentIntent['targets']): BandAlignmentIntent['followingUse'] {
  if (!projected) return;
  const advances = targets.some(({ band, amount }) => Math.abs(projected[band]! - amount) < Math.abs(before[band]! - amount));
  const sacrifices = targets.some(({ band, amount }) => Math.abs(projected[band]! - amount) > Math.abs(before[band]! - amount));
  if (advances && !sacrifices) return;
  const effect = transfer(before, projected);
  if (!effect) return;
  for (let index = 0; index < following.length; index++) {
    const prior = following[index - 1] ?? projected, next = following[index]!;
    const use = transfer(prior, next);
    if (use?.donor === effect.receiver) return { afterCommands: index + 1, before: [...prior], after: [...next] };
  }
}
const plannedMarkers = (intent: BandAlignmentIntent, from: readonly number[], to: readonly number[], tense: 'should' | 'present') =>
  to.flatMap((destination, index) => destination === from[index] ? [] : [action('move', {
    subject: noun('mark', { ...(intent.markerInks?.[index] === undefined ? {} : { ink: intent.markerInks[index] }) }),
    origin: band(intent, from[index]!), destination: { preposition: 'to', term: band(intent, destination) }, tense })]);

function routeBasis(intent: BandAlignmentIntent): Clause[] {
  const clauses: Clause[] = [];
  const limits = Array.isArray(intent.measuredLimits) ? intent.measuredLimits.filter((limit: any) => object(limit)
    && natural(limit.band) && limit.band < intent.before.length && natural(limit.amount) && natural(limit.occupant)
    && intent.carried?.[limit.occupant] === limit.band && typeof limit.ref === 'string' && typeof limit.support === 'string') : [];
  for (const limit of limits) clauses.push(relate('because', relate('while', action('limit', { subject: noun('search'), object: length(intent, limit.band),
    destination: { preposition: 'to', term: count('pixel', limit.amount, undefined, 'filled') } }),
    action('occupy', { subject: noun('mark', { ...(intent.markerInks?.[limit.occupant] === undefined ? {} : { ink: intent.markerInks[limit.occupant] }) }), object: band(intent, limit.band) })),
    action('leave', { subject: termList(noun('return', { modifier: 'first', evidenceActionRef: limit.support }), noun('return', { modifier: 'later', evidenceActionRef: limit.ref })),
      object: length(intent, limit.band), destination: { preposition: 'at', term: count('pixel', limit.amount, undefined, 'filled') }, tense: 'past' })));
  if (!limits.length && intent.recentRefusal) clauses.push(action('increase', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: intent.recentRefusal.ref }),
    object: length(intent, intent.recentRefusal.band), tense: 'past', negative: true }),
    action('exclude', { subject: noun('search'), object: noun('transfer', { modifier: 'refused' }), destination: { preposition: 'in', term: noun('arrangement', { modifier: 'earlier' }) } }));
  return clauses;
}

/** Immutable selection-time basis: no future return and no inherited prose. */
export function bandAlignmentChoice(intent: BandAlignmentIntent, evidence: readonly string[]) {
  const control = noun('control', { location: at(intent.control) });
  const pair = termList(...intent.connected.map(index => band(intent, index)));
  const projected = intent.projected && change(intent, intent.before, intent.projected, 'should');
  let why: Clause, expected: Clause;
  if (intent.kind === 'probe') {
    why = sentences(action('connect', { subject: control, object: pair }),
      action('use', { subject: such('SIC'), object: input(6, intent.control), purpose: action('measure', { object: noun('direction', { of: noun('transfer') }) }) }));
    expected = sentences(action('compare', { object: noun('length', { modifier: 'filled', of: pair }) }),
      check(action('follow', { subject: noun('mark', { modifier: 'moving', plural: true }), object: noun('fill', { modifier: 'changed' }) })));
  } else if (intent.kind === 'door') {
    why = sentences(...targetClauses(intent), action('match', { subject: noun('length', { modifier: 'observed', plural: true }), object: noun('threshold', { modifier: 'required', plural: true }) }),
      action('use', { subject: such('SIC'), object: input(6, intent.control), purpose: action(intent.known ? 'move' : 'test', { object: noun(intent.known ? 'mark' : 'passage', { plural: intent.known ? true : undefined }) }) }));
    const changes = intent.carried && intent.projectedCarried ? plannedMarkers(intent, intent.carried, intent.projectedCarried, 'present') : [];
    expected = sentences(...(changes.length ? changes.map(clause => check(clause)) : [check(action('move', { subject: noun('mark', { modifier: 'moving', plural: true }), destination: { preposition: 'between', term: pair } }))]),
      check(action('stay', { subject: noun('length', { modifier: 'filled', plural: true }), state: 'unchanged' }), 'that'));
  } else {
    const changes = intent.projected?.flatMap((amount, index) => amount === intent.before[index] ? [] : [action('change', {
      subject: length(intent, index), origin: count('pixel', intent.before[index]!), destination: { preposition: 'to', term: count('pixel', amount) }, tense: 'should' })]) ?? [];
    const use = intent.followingUse, later = use && change(intent, use.before, use.after, 'should');
    const refill = use && later ? [relate('so', action('supply', { subject: noun('transfer', { modifier: 'current' }), object: band(intent, transfer(use.before, use.after)!.donor) }),
      action('prepare', { subject: such('SIC'), object: noun('transfer', { modifier: 'later' }), destination: { preposition: 'after', term: count('command', use.afterCommands) } })), later,
      ...intent.targets.flatMap(({ band: index, amount }) => Math.abs(use.after[index]! - amount) < Math.abs(use.before[index]! - amount)
        ? [action('change', { subject: noun('transfer', { modifier: 'later' }), object: length(intent, index),
          origin: count('pixel', use.before[index]!), destination: { preposition: 'to', term: count('pixel', use.after[index]!) }, tense: 'should' })] : [])] : [];
    const finalProgress = intent.targetPurpose === 'passage' && intent.projected
      ? (intent.finalTargets ?? []).flatMap(({ band: index, amount }) => intent.targets.some(target => target.band === index && target.amount === amount)
        || Math.abs(intent.projected![index]! - amount) >= Math.abs(intent.before[index]! - amount) ? []
        : [action('require', { subject: noun('alignment', { modifier: 'final' }), object: count('pixel', amount, undefined, 'filled'),
          destination: { preposition: 'in', term: band(intent, index) } })]) : [];
    const passage = intent.targetPurpose === 'passage' && intent.passageGoal
      ? plannedMarkers(intent, intent.passageGoal.before, intent.passageGoal.after, 'should').map(clause =>
        relate('when', clause, action('use', { subject: such('SIC'), object: noun('passage', { location: at(intent.passageGoal!.control) }) }))) : [];
    why = sentences(...routeBasis(intent), ...(projected ? [projected] : []), ...changes, ...refill, ...finalProgress, ...targetClauses(intent), ...passage,
      action('find', { subject: noun('search'), object: noun('route', { modifier: 'shortest' }), extent: count(intent.area === 'compartment' ? 'command' : 'transfer', intent.routeLength), tense: 'past',
        purpose: action('align', { object: count('mark', intent.markerCount), destination: { preposition: 'with', term: noun('reference', { modifier: 'fixed', plural: true }) } }) }));
    // Why states the prediction; Check asks whether this return exhibits it.
    expected = sentences(...(projected ? [check({ ...projected, tense: 'present' })] : []),
      check(action('follow', { subject: noun('mark', { modifier: 'moving', plural: true }), object: noun('fill', { modifier: 'changed' }) })),
      action('compare', { object: noun('mark', { modifier: 'moving', plural: true }), destination: { preposition: 'with', term: noun('reference', { modifier: 'fixed', plural: true }) } }),
      ...(intent.projectedCarried ? [check(action('stay', { subject: noun('mark', { modifier: 'moving', plural: true }),
        destination: { preposition: 'in', term: termList(...intent.projectedCarried.map(index => band(intent, index))) } }), 'that')] : []));
  }
  return choiceRationale('band-alignment.located-transfer-and-marker-return.v1', why, { ...intent }, evidence, { expected });
}

function simpleReading(model: BandRecord, start: readonly number[], rows: NativeRows): Reading | null {
  if (!raster(rows) || (model.axis !== 0 && model.axis !== 1) || !Array.isArray(model.probes)
    || model.probes.some((rays: unknown) => !Array.isArray(rays) || !rays.length || rays.some(cross => !Number.isSafeInteger(cross)
      || cross < 0 || cross >= (model.axis === 0 ? rows.length : rows[0]!.length)))
    || !Number.isSafeInteger(model.end) || model.end < 0 || model.end >= (model.axis === 0 ? rows[0]!.length : rows.length)) return null;
  const quantities = bandQuantities(rows, model);
  if (!quantities.length || quantities.length !== start.length) return null;
  const markers: Marker[] = (model.markers as { band: number; color: number; mobile: NativeBox; reference: NativeBox }[]).map(marker => {
    const box = [...marker.mobile] as [number, number, number, number];
    const delta = model.side * (quantities[marker.band]! - start[marker.band]!);
    box[model.axis as 0 | 1] += delta; box[(model.axis + 2) as 2 | 3] += delta;
    const seen = visible(rows, box, marker.color), fixed = visible(rows, marker.reference, marker.color);
    return { ink: marker.color, band: marker.band, at: center(box), reference: center(marker.reference), visible: seen,
      referenceVisible: fixed, aligned: seen && fixed && quantities[marker.band] === model.targets[marker.band] };
  });
  return { quantities, markers };
}
function passageReading(layout: PassageLayout, rows: NativeRows): Reading | null {
  if (!raster(rows) || !fits(rows, passageBox(layout.view, [0, 0, layout.view.breadth - 1, layout.view.depth - 1]))) return null;
  const returned = readPassage(rows, layout);
  if (!returned) return null;
  const allAligned = passageTargetsAligned(layout, returned);
  return { quantities: returned.quantities, markers: layout.markers.map((marker, index) => {
    const fixed = visible(rows, passageBox(layout.view, marker.target), marker.cap);
    return { ink: marker.accent, band: returned.carried[index]!, at: center(passageBox(layout.view, returned.markerBoxes[index]!)),
      reference: center(passageBox(layout.view, marker.target)), visible: true, referenceVisible: fixed,
      aligned: allAligned && fixed };
  }) };
}
export function measureBandAlignmentReturn(intent: BandAlignmentIntent, geometry: { model: BandRecord; start: readonly number[] } | { layout: PassageLayout },
  first: NativeRows, second: NativeRows | null, beforeRef: string, afterRef: string, completion?: BandAlignmentReturn['completion']): BandAlignmentReturn | undefined {
  const read = (rows: NativeRows) => 'model' in geometry ? simpleReading(geometry.model, geometry.start, rows) : passageReading(geometry.layout, rows);
  const before = read(first);
  if (!before) return;
  return { schema: 'sic.band-alignment.return.v1', beforeRef, afterRef, intent: structuredClone(intent), before,
    after: second ? read(second) : null, ...(completion ? { completion } : {}) };
}

/** Include the quantities and both moving/fixed marks named by the question.
 * The button alone cannot prove a transfer or unchanged marker positions. */
export function bandAlignmentReturnFocus(geometry: { model: BandRecord; start: readonly number[] } | { layout: PassageLayout },
  first: NativeRows, second: NativeRows): NativeBoardFocus[] {
  if (!raster(first) || !raster(second)) return [];
  const focus: NativeBoardFocus[] = [];
  if ('layout' in geometry) {
    const { layout } = geometry, before = readPassage(first, layout), after = readPassage(second, layout);
    if (!before || !after) return [];
    layout.bands.forEach(([left, right], index) => focus.push({ label: `Compartment ${index + 1} fill`, box: passageBox(layout.view,
      [left, layout.depths?.[index]?.top ?? 0, right, layout.depths?.[index]?.base ?? layout.view.depth - 1]) }));
    layout.markers.forEach((marker, index) => focus.push({ label: `Marker ${index + 1} before`, box: passageBox(layout.view, before.markerBoxes[index]!) },
      { label: `Marker ${index + 1} after`, box: passageBox(layout.view, after.markerBoxes[index]!) },
      { label: `Fixed reference ${index + 1}`, box: passageBox(layout.view, marker.target) }));
  } else {
    const { model, start } = geometry, before = simpleReading(model, start, first), after = simpleReading(model, start, second);
    if (!before || !after) return [];
    (model.probes as number[][]).forEach((probes, index) => {
      const low = Math.min(...probes), high = Math.max(...probes);
      focus.push({ label: `Band ${index + 1} fill`, box: model.axis === 0 ? [0, low, first[0]!.length - 1, high] : [low, 0, high, first.length - 1] });
    });
    (model.markers as { band: number; mobile: NativeBox; reference: NativeBox }[]).forEach((marker, index) => {
      for (const [label, reading] of [['before', before], ['after', after]] as const) {
        const box = [...marker.mobile] as [number, number, number, number], delta = model.side * (reading.quantities[marker.band]! - start[marker.band]!);
        box[model.axis as 0 | 1] += delta; box[(model.axis + 2) as 2 | 3] += delta;
        focus.push({ label: `Marker ${index + 1} ${label}`, box });
      }
      focus.push({ label: `Fixed reference ${index + 1}`, box: marker.reference });
    });
  }
  return focus.every(({ box }) => fits(first, box) && fits(second, box)) ? focus : [];
}

const object = (value: unknown): value is Record<string, any> => !!value && typeof value === 'object' && !Array.isArray(value);
const natural = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const point = (value: unknown): value is NativePoint => Array.isArray(value) && value.length === 2 && value.every(natural);
const numbers = (value: unknown): value is number[] => Array.isArray(value) && value.every(natural);
/** An absent, clipped, foreign or malformed receipt never becomes a causal result. */
export function readBandAlignmentReturn(value: unknown, beforeRef: string, afterRef: string): BandAlignmentReturn | undefined {
  if (!object(value) || value.schema !== 'sic.band-alignment.return.v1' || value.beforeRef !== beforeRef || value.afterRef !== afterRef || !object(value.intent)) return;
  const i = value.intent;
  if (!['probe', 'transfer', 'door'].includes(i.kind) || !['band', 'compartment'].includes(i.area) || ![0, 1].includes(i.axis)
    || !point(i.control) || !numbers(i.before) || i.before.length < 2 || !Array.isArray(i.centers) || i.centers.length !== i.before.length
    || !i.centers.every(point) || !numbers(i.connected) || i.connected.length !== 2 || new Set(i.connected).size !== 2
    || i.connected.some((n: number) => n >= i.before.length) || i.projected !== null && (!numbers(i.projected) || i.projected.length !== i.before.length)
    || !Array.isArray(i.targets) || !i.targets.length || i.targets.some((t: any) => !object(t) || !natural(t.band) || t.band >= i.before.length || !natural(t.amount))
    || !natural(i.routeLength) || !natural(i.markerCount) || !i.markerCount || typeof i.known !== 'boolean') return;
  for (const indices of [i.carried, i.projectedCarried]) if (indices !== undefined && (!numbers(indices)
    || indices.length !== i.markerCount || indices.some(index => index >= i.before.length))) return;
  if (i.targetPurpose !== undefined && !['passage', 'alignment'].includes(i.targetPurpose)
    || i.finalTargets !== undefined && (!Array.isArray(i.finalTargets) || !i.finalTargets.length
      || i.finalTargets.some((target: any) => !object(target) || !natural(target.band) || target.band >= i.before.length || !natural(target.amount)))
    || i.markerInks !== undefined && (!numbers(i.markerInks) || i.markerInks.length !== i.markerCount)
    || i.passageGoal !== undefined && (!object(i.passageGoal) || !point(i.passageGoal.control)
      || !numbers(i.passageGoal.before) || !numbers(i.passageGoal.after) || i.passageGoal.before.length !== i.markerCount
      || i.passageGoal.after.length !== i.markerCount || [...i.passageGoal.before, ...i.passageGoal.after].some((index: number) => index >= i.before.length))
    || i.followingUse !== undefined && (!object(i.followingUse) || !natural(i.followingUse.afterCommands) || i.followingUse.afterCommands < 1
      || !numbers(i.followingUse.before) || !numbers(i.followingUse.after) || i.followingUse.before.length !== i.before.length
      || i.followingUse.after.length !== i.before.length || !transfer(i.followingUse.before, i.followingUse.after)
      || !i.projected || transfer(i.before, i.projected)?.receiver !== transfer(i.followingUse.before, i.followingUse.after)?.donor)
    || i.recentRefusal !== undefined && (!object(i.recentRefusal) || !natural(i.recentRefusal.band) || i.recentRefusal.band >= i.before.length
      || !natural(i.recentRefusal.amount) || typeof i.recentRefusal.ref !== 'string' || !i.recentRefusal.ref)) return;
  const validReading = (r: unknown): boolean => object(r) && numbers(r.quantities) && r.quantities.length === i.before.length
    && Array.isArray(r.markers) && r.markers.length === i.markerCount && r.markers.every((m: unknown) => object(m)
      && natural(m.ink) && natural(m.band) && m.band < i.before.length && point(m.at) && point(m.reference)
      && typeof m.visible === 'boolean' && typeof m.referenceVisible === 'boolean' && typeof m.aligned === 'boolean'
      && (!m.aligned || m.visible && m.referenceVisible));
  if (!validReading(value.before) || !same(value.before.quantities, i.before) || value.after !== null && !validReading(value.after)) return;
  if (value.completion !== undefined && (!object(value.completion) || !natural(value.completion.level) || value.completion.level < 1
    || value.completion.animationFrame !== undefined && (!natural(value.completion.animationFrame) || value.completion.animationFrame < 1 || !value.after))) return;
  return structuredClone(value) as BandAlignmentReturn;
}

export function composeBandAlignmentReturn(value: BandAlignmentReturn): Clause {
  const { intent, before, after, completion } = value, clauses: Clause[] = [];
  if (completion?.animationFrame) clauses.push(action('compare', { object: reference('frame', completion.animationFrame),
    destination: { preposition: 'with', term: noun('board', { modifier: 'earlier' }) } }));
  if (!after) clauses.push(action('remain', { subject: noun('alignment', { modifier: 'predicted' }), state: 'unconfirmed' }));
  else {
    const moved = change(intent, before.quantities, after.quantities, 'past');
    if (moved) clauses.push(moved);
    else if (same(before.quantities, after.quantities)) clauses.push(action('stay', { subject: noun('length', { modifier: 'filled', plural: true }), state: 'unchanged', tense: 'past' }));
    else clauses.push(action('show', { subject: noun('return'), object: noun('transfer', { modifier: 'equal' }), negative: true, tense: 'past' }));
    for (let index = 0; index < after.quantities.length; index++) if (after.quantities[index] !== before.quantities[index]) {
      clauses.push(action('change', { subject: length(intent, index), origin: count('pixel', before.quantities[index]!),
        destination: { preposition: 'to', term: count('pixel', after.quantities[index]!) }, tense: 'past' }));
      const target = intent.targets.find(target => target.band === index);
      if (target) clauses.push(action(after.quantities[index] === target.amount ? 'reach' : 'require', {
        subject: band(intent, index), object: count('pixel', target.amount, undefined, 'filled'), ...(after.quantities[index] === target.amount ? { tense: 'past' as const } : {}),
        ...(intent.targetPurpose === 'passage' ? { purpose: action('prepare', { object: noun('passage', {
          ...(intent.passageGoal ? { location: at(intent.passageGoal.control) } : {}) }) }) } : {}) }));
    }
    const markerMoves = after.markers.flatMap((marker, index): Clause[] => {
      const prior = before.markers[index];
      if (!marker.visible || !prior?.visible) return [];
      if (marker.band !== prior.band) return [action('move', { subject: noun('mark', { ink: marker.ink }), origin: band(intent, prior.band),
        destination: { preposition: 'to', term: band(intent, marker.band) }, tense: 'past' })];
      if (!same(marker.at, prior.at)) return [action('move', { subject: noun('mark', { ink: marker.ink, of: band(intent, marker.band) }),
        origin: at(prior.at), destination: { preposition: 'to', term: at(marker.at) }, tense: 'past' })];
      return [];
    });
    clauses.push(...markerMoves);
    if (!markerMoves.length && after.markers.every((marker, index) => marker.visible && before.markers[index]?.visible
      && marker.band === before.markers[index]!.band && same(marker.at, before.markers[index]!.at))) clauses.push(action('stay', {
      subject: count('mark', after.markers.length, after.markers.length), destination: { preposition: 'in', term: noun('position', { modifier: 'same', plural: true }) }, tense: 'past' }));
    const visibleMarkers = after.markers.every(marker => marker.visible && marker.referenceVisible);
    const matched = !!intent.projected && same(after.quantities, intent.projected) && visibleMarkers
      && (!intent.projectedCarried || same(after.markers.map(marker => marker.band), intent.projectedCarried));
    if (after.markers.every(marker => marker.aligned)) clauses.push(action('align', { subject: count('mark', after.markers.length, after.markers.length),
      destination: { preposition: 'with', term: noun('reference', { modifier: 'fixed', plural: true }) }, tense: 'past' }));
    else if (completion) clauses.push(action('remain', { subject: noun('alignment', { modifier: 'complete' }), state: 'unconfirmed' }));
    if (!completion && intent.kind !== 'probe' && intent.projected) clauses.push(matched
      ? relate('so', action('match', { subject: noun('return'), object: noun('prediction'), tense: 'past' }), intent.routeLength > 1
        ? action('continue', { subject: such('SIC'), object: noun('route', { modifier: 'planned' }), tense: 'can' })
        : action('verify', { subject: such('SIC'), object: noun('completion', { modifier: 'official' }), tense: 'must' }))
      : relate('so', action('support', { subject: noun('return'), object: noun('prediction'), tense: 'past', negative: true }), action('verify', { subject: such('SIC'), object: noun('route'), tense: 'must' })));
    else if (!completion && moved && visibleMarkers) clauses.push(action('use', { subject: such('SIC'), object: noun('direction', { modifier: 'observed', of: noun('transfer') }), tense: 'can',
      purpose: action('prepare', { object: noun('alignment', { of: noun('mark', { plural: true }) }) }) }));
  }
  if (completion) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', completion.level), tense: 'past' }));
  return sentences(...clauses);
}
