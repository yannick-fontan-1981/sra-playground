import { currentControl, fieldDirections, fieldStates } from '../logos-engine/v6-field-service-observation.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, check, compareTerms, count, input, noun, reference, relate, sentences, site, such, termList,
  type Clause, type Term } from './reasoning-english.ts';
import type { SupplyChoice, SupplyLayout } from './supply-distribution.ts';

type Phase = 'discover' | 'repeat' | 'reverse' | 'restore' | 'isolate' | 'serve';
type Target = { readonly bbox: NativeBox; readonly point: NativePoint; readonly orientation?: string };
type Field = Record<string, any>;
type State = { readonly phase: Phase; readonly forward: Target; readonly inverse: Target | null; readonly gate: Target | null;
  readonly fields: readonly Field[]; readonly history: readonly Record<string, any>[]; readonly other: string | null };
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const middle = ([l, t, r, b]: NativeBox): NativePoint => [Math.floor((l + r) / 2), Math.floor((t + b) / 2)];
const named = (head: Parameters<typeof noun>[0], box: NativeBox) => noun(head, { location: at(middle(box)) });
const sameBox = (a: NativeBox, b: NativeBox) => a.every((n, i) => n === b[i]);
const validRaster = (rows: NativeRows) => rows.length > 0 && (rows[0]?.length ?? 0) > 0
  && rows.every(row => row.length === rows[0]!.length && row.every(Number.isSafeInteger));
const containsBox = (rows: NativeRows, box: NativeBox) => Array.isArray(box) && box.length === 4
  && box.every(value => Number.isSafeInteger(value) && value >= 0)
  && box[0] <= box[2] && box[1] <= box[3] && box[3] < rows.length
  && rows.slice(box[1], box[3] + 1).every(row => box[2] < row.length);
const pixelValues = (rows: NativeRows, box: NativeBox) => containsBox(rows, box)
  ? rows.slice(box[1], box[3] + 1).flatMap(row => row.slice(box[0], box[2] + 1)) : [];
const pixels = (rows: NativeRows, box: NativeBox, ink: number) => pixelValues(rows, box).filter(value => value === ink).length;
const gateOpen = (rows: NativeRows, gate: Target, layout: SupplyLayout) => {
  const current = currentControl(rows, gate);
  return current ? current.orientation === layout.openOrientation : null;
};
const full = (rows: NativeRows, box: NativeBox, empty: number) => {
  const values = pixelValues(rows, box);
  return values.length > 0 && values[0] !== empty && values.every(value => value === values[0]);
};
const list = (items: readonly Term[]) => items.length === 1 ? items[0]! : termList(...items);
const clickFor = (target: Target, purpose: Clause) => action('use', { subject: such('SIC'), object: input(6, target.point), purpose });

/** The certificate consumes retained comparisons at selection time. It never
 * parses inherited English or consults this command's future return. */
export function fieldIsolationChoice(local: State, target: Target, evidence: readonly string[]) {
  const { phase, fields, history } = local;
  const control = noun('control', { location: at(target.point) });
  const tracked = fields.length ? list(fields.map(field => named('field', field.bbox))) : noun('field', { modifier: 'other', plural: true });
  const isolated = fields.find(field => field.id === local.other);
  const novel = fields.filter(field => history.some(sample => sample[field.id]?.opaque_replacement));
  let why: Clause, expected: Clause;
  if (phase === 'discover') {
    why = sentences(action('be', { subject: noun('square', { modifier: 'smallest', location: at(target.point) }),
      object: noun('control', { article: 'a', modifier: 'candidate' }) }),
      action('have', { subject: control, object: noun('border', { modifier: 'enclosing' }) }),
      clickFor(target, action('identify', { object: noun('effect', { modifier: 'unknown' }), manner: 'elsewhere' })));
    expected = check(action('change', { subject: noun('region', { modifier: 'other', plural: true }),
      destination: { preposition: 'outside', term: control } }));
  } else if (phase === 'repeat') {
    why = sentences(action('change', { subject: noun('click', { modifier: 'first' }), object: count('field', fields.length), tense: 'past' }),
      clickFor(target, action('compare', { object: noun('change', { plural: true }), destination: { preposition: 'in', term: tracked } })),
      check(action('repeat', { subject: noun('change', { plural: true }) })),
      check(action('depend', { subject: noun('change', { plural: true }), object: noun('appearance', { modifier: 'current', of: tracked }) })));
    expected = sentences(action('compare', { object: noun('direction', { of: noun('change', { plural: true, location: tracked }) }),
      destination: { preposition: 'with', term: noun('direction', { modifier: 'earlier', plural: true }) } }),
      action('compare', { object: noun('appearance', { of: tracked }), destination: { preposition: 'with', term: noun('appearance', { modifier: 'earlier', of: tracked }) } }));
  } else if (phase === 'reverse') {
    why = sentences(action('match', { subject: noun('size', { of: control }), object: noun('size', { of: named('control', local.forward.bbox) }) }),
      action('differ', { subject: noun('pattern', { of: control }), destination: { preposition: 'from', term: noun('pattern', { of: named('control', local.forward.bbox) }) } }),
      clickFor(target, check(action('restore', { subject: control, object: noun('appearance', { modifier: 'earlier', of: tracked }) }))));
    expected = check(action('match', { subject: noun('appearance', { of: tracked }),
      object: noun('appearance', { modifier: 'recorded', of: tracked }), destination: { preposition: 'after', term: noun('click', { modifier: 'first' }) } }));
  } else if (phase === 'restore') {
    why = sentences(action('restore', { subject: control, object: noun('appearance', { modifier: 'earlier', of: tracked }), tense: 'past' }),
      clickFor(target, action('restore', { object: noun('appearance', { modifier: 'initial', of: tracked }),
        destination: { preposition: 'before', term: noun('test', { of: noun('control', { modifier: 'aligned' }) }) } })));
    expected = check(action('match', { subject: noun('appearance', { of: tracked }), object: noun('appearance', { modifier: 'initial', of: tracked }) }));
  } else if (phase === 'isolate') {
    why = sentences(...novel.map(field => action('show', { subject: named('field', field.bbox), object: noun('color', { article: 'a', modifier: 'new' }), tense: 'past' })),
      action('align', { subject: control, destination: { preposition: 'with', term: isolated ? named('field', isolated.bbox) : noun('field', { modifier: 'other' }) } }),
      clickFor(target, action('test', { object: noun('control', { article: 'this' }), purpose: action('preserve', {
        object: isolated ? named('field', isolated.bbox) : noun('field', { modifier: 'other' }), destination: { preposition: 'during', term: noun('trial', { modifier: 'next' }) } }) })));
    expected = sentences(check(action('rotate', { subject: control })),
      check(action('stay', { subject: tracked, state: 'unchanged' }), 'that'));
  } else {
    const isolatedField = isolated ? named('field', isolated.bbox) : noun('field', { modifier: 'other' });
    const active = fields.filter(field => field.id !== local.other);
    const activeFields = active.length ? list(active.map(field => named('field', field.bbox))) : noun('field', { modifier: 'active' });
    why = sentences(relate('while', action('rotate', { subject: local.gate ? named('control', local.gate.bbox) : noun('control', { modifier: 'aligned' }), tense: 'past' }),
      action('stay', { subject: tracked, state: 'unchanged', tense: 'past' })),
      clickFor(target, check(relate('while', action('change', { subject: activeFields }),
        action('keep', { subject: isolatedField, object: noun('appearance', { article: 'its', modifier: 'earlier' }) })))));
    expected = sentences(check(action('change', { subject: activeFields })),
      check(action('keep', { subject: isolatedField, object: noun('appearance', { article: 'its', modifier: 'earlier' }) }), 'that'));
  }
  return choiceRationale('field_isolation.' + phase, why, { phase, target, forward: local.forward, inverse: local.inverse,
    gate: local.gate, fields, history, other: local.other }, evidence,
  { goal: action('test', { object: noun('effect', { of: input(6, target.point) }) }), expected });
}

/** Capture the exact predicates read by chooseSupplyCommand against the same
 * immutable board/layout. This is explanatory metadata, not another selector. */
export function supplyChoiceFacts(rows: NativeRows, layout: SupplyLayout, choice: SupplyChoice) {
  const receivers = layout.receivers.map(basin => ({ box: basin.box, gate: basin.gate, open: gateOpen(rows, basin.gate, layout),
    full: full(rows, basin.box, basin.empty), empty: pixels(rows, basin.box, basin.empty) }));
  const selectedReceiver = receivers.find(receiver => sameBox(receiver.gate.bbox, choice.target.bbox));
  const source = choice.kind === 'release_store' ? choice.store : !layout.stored ? layout.stock : undefined;
  return { kind: choice.kind, target: choice.target, receivers, selectedReceiver,
    ready: receivers.filter(receiver => receiver.open && !receiver.full).length,
    source: source ? { box: source.box, material: pixels(rows, source.box, source.palette) } : null,
    storage: !layout.stored && layout.buffered ? { box: layout.relay.box, empty: pixels(rows, layout.relay.box, layout.relay.empty),
      limit: layout.relay.box[2] - layout.relay.box[0] + 1 } : null,
    relay: !layout.stored ? { box: layout.relay.box, gate: layout.buffered ? layout.inlet?.gate : layout.relay.gate,
      inletBox: layout.buffered ? layout.inlet?.box : undefined } : null,
    peerBranches: !layout.stored && layout.buffered ? layout.inlet?.peers.map(gate => ({ box: gate.bbox, open: gateOpen(rows, gate, layout) })) ?? [] : [],
    loss: layout.lossOutlets?.map(outlet => ({ box: outlet.box, gate: outlet.gate, open: gateOpen(rows, outlet.gate, layout) })) ?? [],
    stored: layout.stored === true, buffered: !layout.stored && layout.buffered === true };
}
type SupplyFacts = ReturnType<typeof supplyChoiceFacts>;

export function fieldSupplyChoice(facts: SupplyFacts, evidence: readonly string[]) {
  const { kind, target, selectedReceiver: receiver, ready, source, storage } = facts;
  if ((kind === 'open_receiver' || kind === 'protect_receiver') && !receiver
    || ['deliver', 'charge_storage', 'test_release', 'release_store'].includes(kind) && !source
    || (kind === 'charge_storage' || kind === 'test_release') && !storage
    || kind === 'open_relay' && !facts.relay) return undefined;
  const control = noun('control', { location: at(target.point) });
  const receiverTerm = receiver ? named('receiver', receiver.box) : noun('receiver', { modifier: 'selected' });
  const sourceTerm = source ? named('source', source.box) : noun('source');
  const storeTerm = storage ? named('compartment', storage.box) : noun('compartment', { modifier: 'enclosed' });
  const supply = noun('material', { article: undefined });
  const readyClause = action('have', { subject: count('receiver', ready, undefined, 'open'), object: noun('room', { article: undefined }) });
  const preserve = check(action('stay', { subject: noun('material', { modifier: 'visible' }), state: 'unchanged' }), 'that');
  let why: Clause, expected: Clause;
  if (kind === 'close_loss') {
    const outlet = facts.loss.find(outlet => sameBox(outlet.gate.bbox, target.bbox));
    const branch = noun('branch', { with: outlet ? named('outlet', outlet.box) : noun('outlet', { modifier: 'patterned' }) });
    why = sentences(action('be', { subject: branch, state: 'open' }), clickFor(target, action('close', { object: branch,
      destination: { preposition: 'before', term: noun('transfer', { of: supply }) } })));
    expected = sentences(check(action('close', { subject: control }), 'that'), preserve);
  } else if (kind === 'open_relay') {
    why = sentences(action('be', { subject: control, state: 'closed' }), clickFor(target, action('prepare', {
      object: noun('transfer', { of: supply }), destination: { preposition: 'into', term: facts.relay ? named(facts.buffered ? 'compartment' : 'relay', facts.relay.box) : noun('relay') } })),
      ...(facts.peerBranches.length ? [action('be', { subject: count('branch', facts.peerBranches.length, undefined, 'other'), state: 'closed' })] : []));
    expected = sentences(check(action('open', { subject: control }), 'that'), preserve,
      ...(facts.peerBranches.length ? [check(action('stay', { subject: count('branch', facts.peerBranches.length, undefined, 'other'), state: 'closed' }), 'that')] : []));
  } else if (kind === 'protect_receiver') {
    why = sentences(action('be', { subject: receiverTerm, state: 'filled' }), action('be', { subject: control, state: 'open' }),
      clickFor(target, action('protect', { object: noun('material', { modifier: 'transferred', of: receiverTerm }) })));
    expected = sentences(check(action('close', { subject: control }), 'that'), check(action('keep', { subject: receiverTerm,
      object: noun('material', { article: 'its' }) }), 'that'));
  } else if (kind === 'open_receiver') {
    why = sentences(action('have', { subject: receiverTerm, object: count('pixel', receiver!.empty, undefined, 'empty') }),
      action('be', { subject: control, state: 'closed' }), clickFor(target, action('open', { object: noun('access', { of: receiverTerm }),
        destination: { preposition: 'before', term: noun('delivery', { of: supply }) } })));
    expected = sentences(check(action('open', { subject: control }), 'that'), preserve);
  } else if (kind === 'release_store') {
    why = sentences(readyClause, action('hold', { subject: sourceTerm, object: count('pixel', source!.material, undefined, 'material') }),
      action('be', { subject: control, state: 'closed' }), clickFor(target, action('release', { object: supply,
        origin: sourceTerm, destination: { preposition: 'toward', term: noun('receiver', { modifier: 'prepared', plural: true }) } })));
    expected = check(action('move', { subject: supply, origin: sourceTerm,
      destination: { preposition: 'into', term: noun('receiver', { modifier: 'prepared', plural: true }) } }));
  } else if (kind === 'deliver') {
    why = sentences(readyClause, action('hold', { subject: sourceTerm, object: count('pixel', source!.material, undefined, 'material') }),
      action('be', { subject: noun('access', { of: sourceTerm }), state: 'open' }), clickFor(target, action('deliver', {
        object: supply, destination: { preposition: 'to', term: noun('receiver', { modifier: 'prepared', plural: true }) } })));
    expected = check(action('move', { subject: supply, origin: sourceTerm,
      destination: { preposition: 'toward', term: noun('receiver', { modifier: 'prepared', plural: true }) } }));
  } else {
    const empty = count('pixel', storage!.empty, undefined, 'empty');
    why = sentences(readyClause, action('have', { subject: storeTerm, object: empty }),
      compareTerms(empty, kind === 'test_release' ? 'is at most' : 'exceeds', count('pixel', storage!.limit)),
      action('be', { subject: noun('limit', { of: noun('test', { of: noun('release') }) }),
        object: noun('width', { of: noun('row', { article: 'a', of: storeTerm }) }) }),
      ...(kind === 'charge_storage' ? [action('hold', { subject: sourceTerm, object: count('pixel', source!.material, undefined, 'material') })] : []),
      clickFor(target, action(kind === 'test_release' ? 'test' : 'increase', { object: kind === 'test_release' ? noun('release', { of: supply }) : noun('fill', { of: storeTerm }) })));
    expected = kind === 'test_release' ? check(action('move', { subject: supply, origin: storeTerm,
      destination: { preposition: 'into', term: noun('receiver', { modifier: 'prepared', plural: true }) } }))
      : sentences(check(action('reduce', { subject: noun('command'), object: noun('material', { modifier: 'visible', of: sourceTerm }) })),
        check(facts.relay?.inletBox ? relate('or', action('enter', { subject: supply, object: named('relay', facts.relay.inletBox) }),
          action('fill', { subject: supply, object: storeTerm })) : action('fill', { subject: supply, object: storeTerm })));
  }
  return choiceRationale('field_supply.' + kind, why, facts, evidence, { expected,
    goal: action('prepare', { object: noun('delivery', { of: supply }), destination: { preposition: 'to', term: count('receiver', facts.receivers.length) } }) });
}

export interface FieldMeasure {
  readonly box: NativeBox;
  readonly from: readonly [number, number] | null;
  readonly to: readonly [number, number] | null;
  readonly changed: boolean;
  readonly opaqueBefore: boolean;
  readonly opaqueAfter: boolean;
  readonly isolated: boolean;
  readonly repeatedDirection?: -1 | 1;
  readonly reference?: { readonly kind: 'after_first_click' | 'initial'; readonly expectedDigest: string; readonly observedDigest: string };
}
export interface ContentsMeasure {
  readonly role: 'source' | 'compartment' | 'receiver' | 'relay';
  readonly box: NativeBox;
  readonly unit: 'empty' | 'material';
  readonly from: number;
  readonly to: number;
  readonly changed: boolean;
}
export interface FieldIsolationReturn {
  readonly [key: string]: unknown;
  readonly schema: 'sic.field-isolation-return.v1';
  readonly beforeRef: string;
  readonly afterRef: string;
  readonly kind: Phase | SupplyChoice['kind'];
  readonly control: NativePoint;
  readonly fields: readonly FieldMeasure[];
  readonly contents: readonly ContentsMeasure[];
  readonly controlState?: 'open' | 'closed' | 'turned';
  readonly outcome: string;
  readonly continuation?: Phase;
  readonly alignedControl?: { readonly point: NativePoint; readonly field: NativeBox };
  readonly completion?: { readonly level: number; readonly animationFrame: number; readonly beforeAnimationFrame?: number; readonly effectOnly?: true };
}
const span = (value: any): readonly [number, number] | null => value?.pixel_extent_interval?.length === 2
  && value.pixel_extent_interval.every(Number.isFinite) ? [value.pixel_extent_interval[0], value.pixel_extent_interval[1]] : null;

export function measureIsolationReturn(local: State, target: Target, before: NativeRows, after: NativeRows,
  fields: readonly Field[], beforeRef: string, afterRef: string, outcome: string, continuation?: Phase,
  completion?: FieldIsolationReturn['completion'], acquired?: { readonly gate: Target | null; readonly other: string | null }): FieldIsolationReturn | undefined {
  if (!validRaster(before) || !validRaster(after) || before.length !== after.length || before[0]!.length !== after[0]!.length
    || ![target.bbox, ...fields.map(field => field.bbox)].every(box => containsBox(before, box) && containsBox(after, box))) return;
  const first = fieldStates(before, fields), last = fieldStates(after, fields);
  const oldControl = currentControl(before, target), newControl = currentControl(after, target);
  const initialDirection = local.phase === 'repeat' && local.history.length >= 2 ? fieldDirections(local.history[0]!, local.history[1]!) : null;
  const direction = initialDirection ? fieldDirections(first, last) : null;
  const referenceKind = local.phase === 'reverse' ? 'after_first_click' : local.phase === 'restore' ? 'initial' : null;
  const referenceState = referenceKind ? local.history[referenceKind === 'initial' ? 0 : 1] : undefined;
  const isolated = acquired?.other && fields.find(field => field.id === acquired.other);
  return { schema: 'sic.field-isolation-return.v1', beforeRef, afterRef, kind: local.phase, control: target.point,
    fields: fields.map(field => ({ box: field.bbox, from: span(first[field.id]), to: span(last[field.id]),
      changed: first[field.id].appearance_digest !== last[field.id].appearance_digest,
      opaqueBefore: !!first[field.id].opaque_replacement, opaqueAfter: !!last[field.id].opaque_replacement, isolated: field.id === local.other,
      ...(!first[field.id].opaque_replacement && !last[field.id].opaque_replacement && direction && initialDirection
        && (direction[field.id] === 1 || direction[field.id] === -1) && direction[field.id] === initialDirection[field.id]
        ? { repeatedDirection: direction[field.id] as -1 | 1 } : {}),
      ...(referenceKind && typeof referenceState?.[field.id]?.appearance_digest === 'string'
        ? { reference: { kind: referenceKind, expectedDigest: referenceState[field.id].appearance_digest,
          observedDigest: last[field.id].appearance_digest } } : {}) })),
    contents: [], ...(oldControl && newControl && oldControl.orientation !== newControl.orientation ? { controlState: 'turned' as const } : {}),
    ...(local.phase === 'restore' && continuation === 'isolate' && acquired?.gate && isolated
      ? { alignedControl: { point: acquired.gate.point, field: isolated.bbox } } : {}),
    outcome, ...(continuation ? { continuation } : {}), ...(completion ? { completion } : {}) };
}

export function measureSupplyReturn(choice: SupplyChoice, layout: SupplyLayout, before: NativeRows, after: NativeRows,
  beforeRef: string, afterRef: string, outcome: string, completion?: FieldIsolationReturn['completion']): FieldIsolationReturn | undefined {
  const boxes = [choice.target.bbox, ...layout.receivers.map(receiver => receiver.box),
    ...(layout.stored ? layout.stores.map(store => store.box) : [layout.stock.box, layout.relay.box])];
  if (!validRaster(before) || !validRaster(after) || before.length !== after.length || before[0]!.length !== after[0]!.length
    || !boxes.every(box => containsBox(before, box) && containsBox(after, box))) return;
  const contents: ContentsMeasure[] = [];
  const add = (role: ContentsMeasure['role'], box: NativeBox, ink: number, unit: ContentsMeasure['unit']) => {
    const from = pixelValues(before, box), to = pixelValues(after, box);
    contents.push({ role, box, unit, from: from.filter(value => value === ink).length, to: to.filter(value => value === ink).length,
      changed: from.some((value, i) => value !== to[i]) });
  };
  if (layout.stored) for (const store of layout.stores) add('source', store.box, store.palette, 'material');
  else {
    add('source', layout.stock.box, layout.stock.palette, 'material');
    add(layout.buffered ? 'compartment' : 'relay', layout.relay.box, layout.relay.empty, 'empty');
  }
  for (const receiver of layout.receivers) add('receiver', receiver.box, receiver.empty, 'empty');
  const wasOpen = gateOpen(before, choice.target, layout), opened = gateOpen(after, choice.target, layout);
  return { schema: 'sic.field-isolation-return.v1', beforeRef, afterRef, kind: choice.kind, control: choice.target.point,
    fields: [], contents, ...(opened === null || opened === wasOpen ? {} : { controlState: opened ? 'open' as const : 'closed' as const }), outcome,
    ...(completion ? { completion } : {}) };
}

/** The buffered chamber can fill and release during one command. Comparing
 * only the command's first board with the release frame hides that event when
 * both have the same empty area. Use a measured full chamber in this same
 * old-level animation as the comparison anchor; never infer it from a score. */
export function measureSupplyCompletionReturn(choice: SupplyChoice, layout: SupplyLayout, before: NativeRows, frames: readonly NativeRows[],
  beforeRef: string, afterRef: string, outcome: string, completion: NonNullable<FieldIsolationReturn['completion']>): FieldIsolationReturn | undefined {
  const index = completion.animationFrame - 1;
  if (!Number.isSafeInteger(index) || index < 0 || !frames[index]) return;
  const transition = firstSceneChange(before, frames);
  if (transition >= 0 && index >= transition) return;
  const after = frames[index]!;
  if (!layout.stored && layout.buffered && validRaster(after) && containsBox(after, layout.relay.box)
    && pixels(after, layout.relay.box, layout.relay.empty) > 0) {
    for (let earlier = index - 1; earlier >= 0; earlier--) {
      const frame = frames[earlier]!;
      if (!validRaster(frame) || ![layout.relay.box, ...layout.receivers.map(receiver => receiver.box)]
        .every(box => containsBox(frame, box) && containsBox(after, box))) return;
      if (pixels(frame, layout.relay.box, layout.relay.empty) !== 0) continue;
      const gain = layout.receivers.some(receiver => pixels(after, receiver.box, receiver.empty) < pixels(frame, receiver.box, receiver.empty));
      if (!gain) continue;
      return measureSupplyReturn(choice, layout, frame, after, beforeRef, afterRef, outcome,
        { ...completion, beforeAnimationFrame: earlier + 1 });
    }
  }
  return measureSupplyReturn(choice, layout, before, after, beforeRef, afterRef, outcome, completion);
}

export function readFieldIsolationReturn(value: unknown, beforeRef: string, afterRef: string): FieldIsolationReturn | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const f = value as FieldIsolationReturn;
  const integer = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
  const box = (v: unknown): v is NativeBox => Array.isArray(v) && v.length === 4 && v.every(integer) && v[0]! <= v[2]! && v[1]! <= v[3]!;
  const interval = (v: unknown) => v === null || Array.isArray(v) && v.length === 2 && v.every(integer) && v[0]! <= v[1]!;
  const kinds = ['discover', 'repeat', 'reverse', 'restore', 'isolate', 'serve', 'close_loss', 'open_relay', 'open_receiver',
    'protect_receiver', 'deliver', 'charge_storage', 'test_release', 'release_store'];
  if (f.schema !== 'sic.field-isolation-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef || !kinds.includes(f.kind)
    || !Array.isArray(f.control) || f.control.length !== 2 || !f.control.every(integer) || typeof f.outcome !== 'string'
    || !Array.isArray(f.fields) || !Array.isArray(f.contents) || f.fields.length > 6 || f.contents.length > 10) return;
  if (!f.fields.every(m => m && box(m.box) && interval(m.from) && interval(m.to)
    && [m.changed, m.opaqueBefore, m.opaqueAfter, m.isolated].every(value => typeof value === 'boolean')
    && (m.repeatedDirection === undefined || [-1, 1].includes(m.repeatedDirection) && !m.opaqueBefore && !m.opaqueAfter)
    && (m.reference === undefined || m.reference && ['after_first_click', 'initial'].includes(m.reference.kind)
      && typeof m.reference.expectedDigest === 'string' && !!m.reference.expectedDigest
      && typeof m.reference.observedDigest === 'string' && !!m.reference.observedDigest))) return;
  if (!f.contents.every(m => m && box(m.box) && ['source', 'compartment', 'receiver', 'relay'].includes(m.role)
    && ['empty', 'material'].includes(m.unit) && integer(m.from) && integer(m.to) && typeof m.changed === 'boolean'
    && Math.max(m.from, m.to) <= (m.box[2] - m.box[0] + 1) * (m.box[3] - m.box[1] + 1))) return;
  if (f.controlState !== undefined && !['open', 'closed', 'turned'].includes(f.controlState)) return;
  if (f.continuation !== undefined && !['discover', 'repeat', 'reverse', 'restore', 'isolate', 'serve'].includes(f.continuation)) return;
  if (f.alignedControl && (!Array.isArray(f.alignedControl.point) || f.alignedControl.point.length !== 2
    || !f.alignedControl.point.every(integer) || !box(f.alignedControl.field))) return;
  if (f.completion && (!integer(f.completion.level) || !f.completion.level || !integer(f.completion.animationFrame) || !f.completion.animationFrame
    || f.completion.beforeAnimationFrame !== undefined && (!integer(f.completion.beforeAnimationFrame) || !f.completion.beforeAnimationFrame
      || f.completion.beforeAnimationFrame >= f.completion.animationFrame)
    || f.completion.effectOnly !== undefined && f.completion.effectOnly !== true)) return;
  return f;
}

const intervalTerm = ([low, high]: readonly [number, number]) => low === high ? count('pixel', low)
  : noun('range', { of: termList(count('pixel', low), count('pixel', high)) });

/** Candidate Observed composer. The shared resolution-reasoning adapter is
 * reserved for the five-lot integration; the live inherited result stays orange. */
export function composeFieldIsolationReturn(f: FieldIsolationReturn): Clause {
  const clauses: Clause[] = [];
  if (f.completion?.beforeAnimationFrame !== undefined) clauses.push(action('compare', {
    object: reference('frame', f.completion.beforeAnimationFrame), destination: { preposition: 'with', term: reference('frame', f.completion.animationFrame) } }));
  if (f.controlState) clauses.push(action(f.controlState === 'turned' ? 'rotate' : f.controlState === 'open' ? 'open' : 'close', {
    subject: noun('control', { location: at(f.control) }), tense: 'past' }));
  for (const field of f.fields) {
    const subject = named('field', field.box);
    if (!field.changed) clauses.push(action('keep', { subject, object: noun('appearance', { article: 'its', modifier: 'earlier' }), tense: 'past' }));
    else if (field.opaqueAfter) clauses.push(action('show', { subject, object: noun('color', { article: 'a', modifier: 'new' }), tense: 'past' }),
      action('remain', { subject: noun('span', { modifier: 'filled', of: subject }), state: 'unconfirmed' }));
    else if (field.from && field.to && !field.opaqueBefore) clauses.push(action('change', { subject: noun('span', { modifier: 'filled', of: subject }),
      origin: intervalTerm(field.from), destination: { preposition: 'to', term: intervalTerm(field.to) }, tense: 'past' }));
    else if (field.to) clauses.push(action('have', { subject, object: noun('span', { modifier: 'measured', of: intervalTerm(field.to) }) }));
    if (field.repeatedDirection) clauses.push(action('repeat', { subject: noun('change', { location: subject }),
      object: noun('direction', { of: noun('change', { modifier: 'first' }) }), tense: 'past' }));
  }
  const references = f.fields.map(field => field.reference);
  if (references.length && references.every(ref => ref && ref.kind === references[0]!.kind && ref.expectedDigest === ref.observedDigest)) {
    const tracked = list(f.fields.map(field => named('field', field.box)));
    clauses.push(action('match', { subject: noun('appearance', { of: tracked }),
      object: noun('appearance', { modifier: references[0]!.kind === 'initial' ? 'initial' : 'recorded', of: tracked }),
      ...(references[0]!.kind === 'after_first_click' ? { destination: { preposition: 'after' as const, term: noun('click', { modifier: 'first' }) } } : {}), tense: 'past' }));
  }
  if (f.alignedControl) clauses.push(action('align', { subject: noun('control', { location: at(f.alignedControl.point) }),
    destination: { preposition: 'with', term: named('field', f.alignedControl.field) } }));
  for (const part of f.contents) {
    const subject = named(part.role, part.box);
    if (part.from !== part.to) clauses.push(action('change', { subject: noun('count', { of: noun('pixel', { modifier: part.unit, plural: true, location: subject }) }),
      origin: count('pixel', part.from, undefined, part.unit), destination: { preposition: 'to', term: count('pixel', part.to, undefined, part.unit) }, tense: 'past' }));
    else clauses.push(action('keep', { subject, object: count('pixel', part.to, undefined, part.unit), tense: 'past' }));
  }
  const receivers = f.contents.filter(part => part.role === 'receiver' && part.unit === 'empty' && part.to < part.from);
  const stores = f.contents.filter(part => part.role === 'compartment' && part.unit === 'empty' && part.to > part.from);
  const sources = f.contents.filter(part => part.role === 'source' && part.unit === 'material' && part.to < part.from);
  const release = f.outcome === 'stored_supply_released_to_receivers' || f.outcome === 'stored_supply_released_by_its_gate';
  const delivery = f.outcome === 'observed_stock_delivered_to_a_basin' || f.outcome === 'receiver_saturation_observed';
  const origins = release ? stores.length ? stores : f.kind === 'release_store' ? sources : [] : sources;
  if ((release || delivery) && origins.length && receivers.length) clauses.push(action('move', { subject: noun('material', { article: undefined }),
    origin: list(origins.map(part => named(part.role, part.box))),
    destination: { preposition: 'into', term: list(receivers.map(part => named('receiver', part.box))) }, tense: 'past' }));
  if (release && f.kind !== 'release_store' && !stores.length) clauses.push(action('remain', {
    subject: noun('release', { of: noun('material', { article: undefined }), location: noun('compartment') }), state: 'unconfirmed' }));
  if (f.outcome === 'stock_decreased_without_resolved_storage_rise') clauses.push(action('remain', {
    subject: noun('destination', { of: noun('material', { modifier: 'transferred' }) }), state: 'unconfirmed' }));
  else if (f.outcome === 'upstream_relay_primed_before_storage') clauses.push(action('change', {
    subject: noun('relay', { modifier: 'incoming' }), tense: 'past' }));
  if (f.continuation === 'repeat') clauses.push(action('repeat', { subject: such('SIC'), object: input(6, f.control), tense: 'can',
    purpose: action('compare', { object: noun('change', { plural: true }) }) }));
  else if (f.continuation === 'reverse') clauses.push(action('test', { subject: such('SIC'), object: noun('control', { modifier: 'other' }), tense: 'can',
    purpose: action('restore', { object: noun('appearance', { modifier: 'earlier', plural: true }) }) }));
  else if (f.continuation === 'restore') clauses.push(action('repeat', { subject: such('SIC'), object: input(6, f.control), tense: 'can',
    purpose: action('restore', { object: noun('appearance', { modifier: 'initial', plural: true }) }) }));
  else if (f.continuation === 'isolate') clauses.push(action('test', { subject: such('SIC'), object: noun('control', { modifier: 'aligned' }), tense: 'can',
    purpose: action('preserve', { object: noun('field', { modifier: 'other' }) }) }));
  if (f.outcome === 'field_prediction_refuted' || f.outcome === 'supply_return_contradicted') clauses.push(action('support', {
    subject: noun('return'), object: noun('prediction'), tense: 'past', negative: true }));
  if (f.completion) {
    if (f.completion.beforeAnimationFrame === undefined && (f.controlState || f.fields.some(field => field.changed) || f.contents.some(part => part.changed))) clauses.push(action('show', {
      subject: reference('frame', f.completion.animationFrame), object: noun('change', { modifier: 'measured', plural: true }), tense: 'past' }));
    clauses.push(action('complete', { subject: such('SIC'), object: reference('level', f.completion.level), tense: 'past' }));
    if (f.completion.effectOnly) clauses.push(action('remain', { subject: noun('condition', { modifier: 'exact', of: noun('completion') }), state: 'unconfirmed' }));
  }
  if (!clauses.length) clauses.push(action('remain', { subject: noun('effect', { of: input(6, f.control) }), state: 'unconfirmed' }));
  return sentences(...clauses);
}
