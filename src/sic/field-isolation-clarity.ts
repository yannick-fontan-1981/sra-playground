import { currentControl, fieldDirections, fieldStates } from '../logos-engine/v6-field-service-observation.ts';
import type { NativeBoardFocus, NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { firstSceneChange } from './completion-evidence.ts';
import { action, check, compareTerms, count, input, noun, reference, relate, sentences, site, such, termList,
  type Clause, type Term } from './reasoning-english.ts';
import type { SupplyChoice, SupplyLayout } from './supply-distribution.ts';

type Phase = 'discover' | 'repeat' | 'reverse' | 'restore' | 'isolate' | 'serve';
type Target = { readonly bbox: NativeBox; readonly point: NativePoint; readonly orientation?: string };
type Field = Record<string, any>;
type State = { readonly phase: Phase; readonly forward: Target; readonly inverse: Target | null; readonly gate: Target | null;
  readonly fields: readonly Field[]; readonly history: readonly Record<string, any>[]; readonly other: string | null;
  readonly previousServe?: FieldIsolationReturn };
export interface RelayBasis { readonly extent: readonly [number, number]; readonly calibrationRef: string }
export interface SupplyExplanationContext { readonly previousReturn?: FieldIsolationReturn; readonly relayBasis?: RelayBasis }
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
const distinctSites = (parts: readonly { box: NativeBox }[]) =>
  new Set(parts.map(part => middle(part.box).join(','))).size === parts.length;
const sitesOf = (parts: readonly { box: NativeBox }[]) => list(parts.map(part => at(middle(part.box))));
const clickFor = (target: Target, purpose: Clause) => action('use', { subject: such('SIC'), object: input(6, target.point), purpose });
const anyOf = (clauses: readonly Clause[]): Clause => clauses.reduce((left, right) => relate('or', left, right));
const material = () => noun('material', { article: undefined });
const receiveAt = (boxes: readonly NativeBox[]) => boxes.length
  ? anyOf(boxes.map(box => action('receive', { subject: named('receiver', box), object: material() })))
  : action('receive', { subject: noun('receiver', { article: 'a', modifier: 'prepared' }), object: material() });
const isolatedEffect = (value: FieldIsolationReturn | undefined) => !!value && value.kind === 'serve'
  && value.fields.some(field => field.isolated) && value.fields.filter(field => field.isolated).every(field => !field.changed)
  && value.fields.some(field => !field.isolated && field.changed);

/** The certificate consumes retained comparisons at selection time. It never
 * parses inherited English or consults this command's future return. */
export function fieldIsolationChoice(local: State, target: Target, evidence: readonly string[]) {
  const { phase, fields, history } = local;
  const control = noun('control', { location: at(target.point) });
  const tracked = fields.length ? list(fields.map(field => named('field', field.bbox))) : noun('field', { modifier: 'other', plural: true });
  const sites = fields.map(field => at(middle(field.bbox)));
  const compared = fields.length > 1 ? noun('field', { plural: true, location: list(sites) }) : tracked;
  const previousAppearance = (modifier: 'earlier' | 'initial' | 'recorded') => fields.length > 1
    ? noun('appearance', { article: 'their', modifier, plural: true })
    : noun('appearance', { article: 'its', modifier });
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
      clickFor(target, action('compare', { object: noun('change', { plural: true }), destination: { preposition: 'in', term: compared } })),
      check(action('repeat', { subject: noun('change', { plural: true }) })),
      check(action('depend', { subject: noun('change', { plural: true }),
        object: noun('appearance', { modifier: 'current', of: noun('field', { article: 'each' }) }) })));
    expected = sentences(action('compare', { object: noun('direction', { plural: true,
      of: noun('change', { plural: true, location: sites.length ? list(sites) : tracked }) }),
      destination: { preposition: 'with', term: noun('direction', { modifier: 'earlier', plural: true }) } }),
      action('compare', { object: noun('appearance', { of: noun('field', { article: 'each' }) }),
        destination: { preposition: 'with', term: noun('appearance', { article: 'its', modifier: 'earlier' }) } }));
  } else if (phase === 'reverse') {
    why = sentences(relate('but', action('match', { subject: noun('size', { of: control }),
      object: noun('size', { of: named('control', local.forward.bbox) }) }),
      action('differ', { subject: noun('pattern', { article: 'their', plural: true }) }), 'comma'),
      clickFor(target, check(action('restore', { subject: noun('control', { article: 'this' }),
        object: noun('appearance', { modifier: 'earlier', ...(fields.length > 1 ? { plural: true as const } : {}), of: compared }) }))));
    expected = check(action('match', { subject: compared, object: previousAppearance('recorded'),
      destination: { preposition: 'after', term: noun('click', { modifier: 'first' }) } }));
  } else if (phase === 'restore') {
    why = sentences(action('restore', { subject: control,
      object: noun('appearance', { modifier: 'earlier', ...(fields.length > 1 ? { plural: true as const } : {}), of: compared }), tense: 'past' }),
      clickFor(target, action('restore', { object: previousAppearance('initial') })),
      // The alignment is only sought after the initial appearances match.
      action('need', { subject: such('SIC'), object: noun('control', { article: 'a' }),
        purpose: action('keep', { object: noun('field', { article: 'a' }), state: 'unchanged',
          destination: { preposition: 'during', term: noun('trial', { modifier: 'next' }) } }) }));
    expected = check(action('match', { subject: compared, object: previousAppearance('initial') }));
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
    const retained = local.previousServe;
    const prior = retained && retained.afterRef === evidence[0] && isolatedEffect(retained)
      && isolated && retained.fields.some(field => field.isolated && sameBox(field.box, isolated.bbox))
      && retained.fields.every(field => fields.some(tracked => sameBox(field.box, tracked.bbox))) ? retained : undefined;
    const activeChange = active.length ? anyOf(active.map(field => action('change', { subject: named('field', field.bbox) })))
      : action('change', { subject: activeFields });
    why = sentences(...(prior ? [
      action('preserve', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: prior.afterRef }), object: isolatedField, tense: 'past' }),
      ...prior.fields.filter(field => !field.isolated && field.changed).map(field => action('change', { subject: named('field', field.box), tense: 'past' })),
    ] : [relate('while', action('rotate', { subject: local.gate ? named('control', local.gate.bbox) : noun('control', { modifier: 'aligned' }), tense: 'past' }),
      action('stay', { subject: tracked, state: 'unchanged', tense: 'past' }))]),
      clickFor(target, check(relate('while', activeChange,
        action('keep', { subject: isolatedField, object: noun('appearance', { article: 'its', modifier: 'earlier' }) })))));
    expected = sentences(check(activeChange),
      check(action('keep', { subject: isolatedField, object: noun('appearance', { article: 'its', modifier: 'earlier' }) }), 'that'));
  }
  return choiceRationale('field_isolation.' + phase, why, { phase, target, forward: local.forward, inverse: local.inverse,
    gate: local.gate, fields, history, other: local.other, ...(local.previousServe ? { previousServe: local.previousServe } : {}) }, evidence,
  { goal: action('test', { object: noun('effect', { of: input(6, target.point) }) }), expected });
}

/** Capture the exact predicates read by chooseSupplyCommand against the same
 * immutable board/layout. This is explanatory metadata, not another selector. */
export function supplyChoiceFacts(rows: NativeRows, layout: SupplyLayout, choice: SupplyChoice, context: SupplyExplanationContext = {}) {
  const receivers = layout.receivers.map(basin => ({ box: basin.box, gate: basin.gate, open: gateOpen(rows, basin.gate, layout),
    full: full(rows, basin.box, basin.empty), empty: pixels(rows, basin.box, basin.empty) }));
  const selectedReceiver = receivers.find(receiver => sameBox(receiver.gate.bbox, choice.target.bbox));
  const source = choice.kind === 'release_store' ? choice.store : !layout.stored ? layout.stock : undefined;
  return { kind: choice.kind, target: choice.target, receivers, selectedReceiver,
    ready: receivers.filter(receiver => receiver.open && !receiver.full).length,
    source: source ? { box: source.box, material: pixels(rows, source.box, source.palette) } : null,
    storage: !layout.stored && layout.buffered ? { box: layout.relay.box, empty: pixels(rows, layout.relay.box, layout.relay.empty),
      limit: layout.relay.box[2] - layout.relay.box[0] + 1 } : null,
    relay: !layout.stored ? { box: layout.relay.box, empty: pixels(rows, layout.relay.box, layout.relay.empty), gate: layout.buffered ? layout.inlet?.gate : layout.relay.gate,
      inletBox: layout.buffered ? layout.inlet?.box : undefined } : null,
    peerBranches: !layout.stored && layout.buffered ? layout.inlet?.peers.map(gate => ({ box: gate.bbox, open: gateOpen(rows, gate, layout) })) ?? [] : [],
    loss: layout.lossOutlets?.map(outlet => ({ box: outlet.box, gate: outlet.gate, open: gateOpen(rows, outlet.gate, layout), patterned: true as const })) ?? [],
    stored: layout.stored === true, buffered: !layout.stored && layout.buffered === true,
    ...(context.previousReturn ? { previousReturn: context.previousReturn } : {}), ...(context.relayBasis ? { relayBasis: context.relayBasis } : {}) };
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
  const supply = material();
  const prepared = facts.receivers.filter(item => item.open && !item.full);
  const receiverNames = prepared.map(item => named('receiver', item.box));
  const destinations = receiverNames.length ? list(receiverNames) : noun('receiver', { modifier: 'prepared', plural: true });
  const preparedFacts = prepared.map(item => sentences(action('be', { subject: named('receiver', item.box), state: 'open' }),
    action('have', { subject: named('receiver', item.box), object: count('pixel', item.empty, undefined, 'empty') })));
  const receiverGain = receiveAt(prepared.map(item => item.box));
  const originLoss = (origin: Term) => check(action('reduce', { subject: noun('command'), object: noun('material', { modifier: 'visible', of: origin }) }));
  const readyClause = action('have', { subject: count('receiver', ready, undefined, 'open'), object: noun('room', { article: undefined }) });
  const preserve = check(action('stay', { subject: noun('material', { modifier: 'visible' }), state: 'unchanged' }), 'that');
  let why: Clause, expected: Clause;
  if (kind === 'close_loss') {
    const outlet = facts.loss.find(outlet => sameBox(outlet.gate.bbox, target.bbox));
    const branch = noun('branch', { with: outlet ? noun('outlet', { modifier: 'patterned', location: at(middle(outlet.box)) }) : noun('outlet', { modifier: 'patterned' }) });
    why = sentences(action('be', { subject: branch, state: 'open' }), clickFor(target, action('close', { object: branch,
      destination: { preposition: 'before', term: noun('transfer', { of: supply }) } })));
    expected = sentences(check(action('close', { subject: control }), 'that'), preserve);
  } else if (kind === 'open_relay') {
    const basis = !facts.buffered && facts.relayBasis && facts.relay && facts.relayBasis.calibrationRef
      && facts.relayBasis.calibrationRef !== evidence[0] && evidence.includes(facts.relayBasis.calibrationRef)
      && facts.relay.box[2] - facts.relay.box[0] + 1 === facts.relayBasis.extent[0]
      && facts.relay.box[3] - facts.relay.box[1] + 1 === facts.relayBasis.extent[1] ? facts.relayBasis : undefined;
    why = sentences(...(basis ? [action('match', { subject: noun('size', { of: named('relay', facts.relay!.box) }),
      object: noun('size', { of: noun('relay', { modifier: 'measured' }) }) }),
      action('support', { subject: noun('return', { modifier: 'earlier', evidenceActionRef: basis.calibrationRef }),
        object: noun('role', { of: noun('relay') }), tense: 'past' })] : []),
      action('be', { subject: control, state: 'closed' }), clickFor(target, action('prepare', {
        object: noun('transfer', { of: supply }), destination: { preposition: 'into', term: facts.relay ? named(facts.buffered ? 'compartment' : 'relay', facts.relay.box) : noun('relay') } })),
      ...facts.peerBranches.map(peer => action('be', { subject: named('control', peer.box), state: peer.open === false ? 'closed' : 'unknown' })));
    expected = sentences(check(action('open', { subject: control }), 'that'), preserve,
      ...facts.peerBranches.map(peer => check(action('stay', { subject: named('control', peer.box), state: 'closed' }), 'that')));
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
    why = sentences(readyClause, ...preparedFacts, action('hold', { subject: sourceTerm, object: count('pixel', source!.material, undefined, 'material') }),
      action('be', { subject: control, state: 'closed' }), clickFor(target, action('release', { object: supply,
        origin: sourceTerm, destination: { preposition: 'toward', term: destinations } })));
    expected = sentences(originLoss(sourceTerm), check(receiverGain));
  } else if (kind === 'deliver') {
    const relay = facts.relay && named('relay', facts.relay.box);
    why = sentences(readyClause, ...preparedFacts, action('hold', { subject: sourceTerm, object: count('pixel', source!.material, undefined, 'material') }),
      ...(relay ? [action('have', { subject: relay, object: count('pixel', facts.relay!.empty, undefined, 'empty') }),
        action(facts.relay!.empty > 0 ? 'fill' : 'prepare', { subject: such('SIC'), object: facts.relay!.empty > 0 ? relay : noun('delivery', { of: supply }),
          tense: 'can', destination: { preposition: facts.relay!.empty > 0 ? 'before' : 'to', term: facts.relay!.empty > 0 ? noun('delivery', { of: supply }) : destinations } })] : []),
      action('be', { subject: noun('access', { of: sourceTerm }), state: 'open' }), clickFor(target, action('deliver', {
        object: supply, destination: { preposition: 'toward', term: destinations } })));
    expected = sentences(originLoss(sourceTerm), check(relay && facts.relay!.empty > 0
      ? relate('or', action('fill', { subject: supply, object: relay }), receiverGain) : receiverGain));
  } else {
    const empty = count('pixel', storage!.empty, undefined, 'empty');
    const retained = facts.previousReturn;
    const linked = retained && !retained.completion && retained.controlsReady && retained.afterRef === evidence[0]
      && retained.releaseLimit === storage!.limit && retained.control.every((n, i) => n === target.point[i])
      && retained.contents.some(part => part.role === 'source' && part.unit === 'material' && source
        && sameBox(part.box, source.box) && part.changed && part.to < part.from && part.to === source.material)
      && facts.receivers.length > 0 && facts.receivers.every(item => retained.contents.some(part =>
        part.role === 'receiver' && sameBox(part.box, item.box) && part.unit === 'empty'
        && !part.changed && part.from === part.to && part.to === item.empty)) ? retained : undefined;
    const chamber = linked?.contents.find(part => part.role === 'compartment' && part.unit === 'empty'
      && sameBox(part.box, storage!.box) && part.to === storage!.empty);
    const sameFill = chamber && !chamber.changed && chamber.to === chamber.from;
    const prior = linked?.kind === 'test_release' && sameFill
      && linked.outcome === 'stock_decreased_without_resolved_storage_rise' ? linked : undefined;
    const charged = linked?.kind === 'charge_storage' && chamber?.changed && chamber.to < chamber.from
      && linked.outcome === 'storage_charge_observed_without_outlet_transfer' ? linked : undefined;
    const stalled = linked?.kind === 'charge_storage' && sameFill
      && linked.outcome === 'stock_decreased_without_resolved_storage_rise' ? linked : undefined;
    const inlet = linked?.kind === 'charge_storage' && sameFill && linked.inlet?.changed && facts.relay?.inletBox
      && sameBox(linked.inlet.box, facts.relay.inletBox)
      && linked.outcome === 'upstream_relay_primed_before_storage' ? linked : undefined;
    const earlier = (witness: FieldIsolationReturn) => noun('return', { modifier: 'earlier', evidenceActionRef: witness.afterRef });
    // Receiver readiness is a premise, not a separate subgoal per site.
    // A single capacity is justified only for the complete prepared set.
    const uniform = ready > 1 && ready === prepared.length && ready === facts.receivers.length
      && distinctSites(prepared) && prepared.every(item => item.empty === prepared[0]!.empty);
    const readiness = uniform ? [
      action('be', { subject: count('receiver', ready, ready), state: 'open', location: sitesOf(prepared) }),
      action('have', { subject: noun('receiver', { article: 'each' }), object: count('pixel', prepared[0]!.empty, undefined, 'empty') }),
    ] : [readyClause, ...preparedFacts];
    const testing = kind === 'test_release';
    const room = charged ? action('leave', { subject: earlier(charged), object: empty,
      destination: { preposition: 'in', term: storeTerm }, tense: 'past' })
      : ((prior && testing) || stalled || inlet) ? action('keep', { subject: storeTerm, object: empty, tense: 'past' })
      : action('have', { subject: storeTerm, object: empty });
    const threshold = action('need', { subject: such('SIC'),
      object: { ...count('pixel', storage!.limit, undefined, 'empty'), quantity: 'at most' },
      purpose: action('test', { object: noun('release') }) });
    const rowLimit = action('be', { subject: noun('limit'), object: noun('width', { of: noun('row', { article: 'a' }) }) });
    const use = clickFor(target, testing ? action('test', { object: noun('release', { of: supply }) })
      : action('increase', { object: noun('fill', { of: noun('compartment') }) }));
    const previous = testing && prior ? action('confirm', { subject: earlier(prior),
      object: noun('release', { of: supply }), tense: 'past', negative: true })
      : stalled ? action('confirm', { subject: earlier(stalled), object: noun('destination', { of: supply }),
        tense: 'past', negative: true })
      : inlet ? action('change', { subject: earlier(inlet),
        object: noun('appearance', { of: named('relay', inlet.inlet!.box) }), tense: 'past' }) : undefined;
    why = sentences(...(previous ? [previous] : []),
      ...(testing ? [threshold, rowLimit, ...readiness, relate('so', room, use, 'comma')]
        : [relate('but', room, threshold, 'comma'), ...readiness,
          relate('so', action('hold', { subject: sourceTerm, object: count('pixel', source!.material, undefined, 'material') }),
            use, 'comma')]));
    expected = kind === 'test_release' ? sentences(originLoss(storeTerm), check(receiverGain))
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
  readonly releaseLimit?: number;
  readonly inlet?: { readonly box: NativeBox; readonly before: readonly number[]; readonly after: readonly number[]; readonly changed: boolean };
  readonly peerBranches?: readonly { readonly box: NativeBox; readonly before: boolean | null; readonly after: boolean | null }[];
  readonly receiverGates?: readonly { readonly box: NativeBox; readonly receiver: NativeBox; readonly open: boolean | null; readonly full: boolean }[];
  readonly controlsReady?: boolean;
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
  const inlet = !layout.stored && layout.buffered ? layout.inlet : undefined;
  const boxes = [choice.target.bbox, ...layout.receivers.flatMap(receiver => [receiver.box, receiver.gate.bbox]),
    ...(layout.lossOutlets ?? []).map(outlet => outlet.gate.bbox),
    ...(layout.stored ? layout.stores.map(store => store.box) : [layout.stock.box, layout.relay.box]),
    ...(inlet ? [inlet.box, inlet.gate.bbox, ...inlet.peers.map(peer => peer.bbox)] : [])];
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
  const inletBefore = inlet && pixelValues(before, inlet.box), inletAfter = inlet && pixelValues(after, inlet.box);
  const peerBranches = inlet?.peers.map(peer => ({ box: peer.bbox, before: gateOpen(before, peer, layout), after: gateOpen(after, peer, layout) }));
  const receiverGates = layout.receivers.map(receiver => ({ box: receiver.gate.bbox, receiver: receiver.box,
    open: gateOpen(after, receiver.gate, layout), full: full(after, receiver.box, receiver.empty) }));
  const controlsReady = receiverGates.some(gate => gate.open === true && !gate.full)
    && receiverGates.every(gate => gate.open === !gate.full)
    && (layout.lossOutlets ?? []).every(outlet => gateOpen(after, outlet.gate, layout) === false)
    && (!inlet || gateOpen(after, inlet.gate, layout) === true && peerBranches!.every(peer => peer.after === false))
    && (layout.stored || layout.buffered || gateOpen(after, layout.relay.gate, layout) === true);
  return { schema: 'sic.field-isolation-return.v1', beforeRef, afterRef, kind: choice.kind, control: choice.target.point,
    fields: [], contents, ...(opened === null || opened === wasOpen ? {} : { controlState: opened ? 'open' as const : 'closed' as const }), outcome,
    receiverGates, controlsReady,
    ...(!layout.stored && layout.buffered ? { releaseLimit: layout.relay.box[2] - layout.relay.box[0] + 1 } : {}),
    ...(inlet && inletBefore && inletAfter ? { inlet: { box: inlet.box, before: inletBefore, after: inletAfter,
      changed: inletBefore.some((value, index) => value !== inletAfter[index]) }, peerBranches } : {}),
    ...(completion ? { completion } : {}) };
}

/** Every measured region named by the result belongs in the native comparison.
 * Shared renderers may limit highlight labels, but this supplies the full crop. */
export function fieldSupplyReturnFocus(value: FieldIsolationReturn, target: NativeBox): NativeBoardFocus[] {
  return [{ label: 'Tested control', box: target },
    ...value.contents.map(part => ({ label: part.role === 'source' ? 'Source contents' : part.role === 'compartment' ? 'Storage contents'
      : part.role === 'relay' ? 'Relay contents' : 'Receiver contents', box: part.box })),
    ...(value.receiverGates ?? []).map(gate => ({ label: 'Receiver control', box: gate.box })),
    ...(value.inlet ? [{ label: 'Incoming relay appearance', box: value.inlet.box }] : []),
    ...(value.peerBranches ?? []).map(peer => ({ label: 'Paired inlet control', box: peer.box }))];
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
  if (!beforeRef || !afterRef || beforeRef === afterRef || f.schema !== 'sic.field-isolation-return.v1' || f.beforeRef !== beforeRef || f.afterRef !== afterRef || !kinds.includes(f.kind)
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
  if (f.releaseLimit !== undefined && (!integer(f.releaseLimit) || f.releaseLimit < 1)) return;
  if (f.controlsReady !== undefined && typeof f.controlsReady !== 'boolean') return;
  const orientation = (value: unknown) => value === true || value === false || value === null;
  if (f.peerBranches !== undefined && (!Array.isArray(f.peerBranches) || f.peerBranches.some(peer => !peer || !box(peer.box)
    || !orientation(peer.before) || !orientation(peer.after)))) return;
  if (f.receiverGates !== undefined && (!Array.isArray(f.receiverGates) || f.receiverGates.some(gate => !gate || !box(gate.box)
    || !box(gate.receiver) || !orientation(gate.open) || typeof gate.full !== 'boolean'))) return;
  if (f.inlet !== undefined && (!f.inlet || !box(f.inlet.box) || !Array.isArray(f.inlet.before) || !Array.isArray(f.inlet.after)
    || ![...f.inlet.before, ...f.inlet.after].every(integer)
    || f.inlet.before.length !== (f.inlet.box[2] - f.inlet.box[0] + 1) * (f.inlet.box[3] - f.inlet.box[1] + 1)
    || f.inlet.after.length !== f.inlet.before.length || typeof f.inlet.changed !== 'boolean'
    || f.inlet.changed !== f.inlet.before.some((value, index) => value !== f.inlet!.after[index]))) return;
  if (f.continuation !== undefined && !['discover', 'repeat', 'reverse', 'restore', 'isolate', 'serve'].includes(f.continuation)) return;
  if (f.alignedControl && (!Array.isArray(f.alignedControl.point) || f.alignedControl.point.length !== 2
    || !f.alignedControl.point.every(integer) || !box(f.alignedControl.field))) return;
  if (f.completion && (!integer(f.completion.level) || !f.completion.level || !integer(f.completion.animationFrame) || !f.completion.animationFrame
    || f.completion.beforeAnimationFrame !== undefined && (!integer(f.completion.beforeAnimationFrame) || !f.completion.beforeAnimationFrame
      || f.completion.beforeAnimationFrame >= f.completion.animationFrame)
    || f.completion.effectOnly !== undefined && f.completion.effectOnly !== true)) return;
  // The earlier animation anchor is reserved for a filled chamber
  // followed by a receiver gain. An empty source alone cannot certify it.
  if (f.completion?.beforeAnimationFrame !== undefined &&
    (!f.contents.some(part => part.role === 'compartment' && part.unit === 'empty'
      && part.changed && part.from === 0 && part.to > 0)
      || !f.contents.some(part => part.role === 'receiver' && part.unit === 'empty'
        && part.changed && part.to < part.from))) return;
  return f;
}

const intervalTerm = ([low, high]: readonly [number, number]) => low === high ? count('pixel', low)
  : noun('range', { of: termList(count('pixel', low), count('pixel', high)) });

/** Candidate Observed composer. The shared resolution-reasoning adapter is
 * reserved for the five-lot integration; the live inherited result stays orange. */
export function composeFieldIsolationReturn(f: FieldIsolationReturn): Clause {
  const clauses: Clause[] = [];
  // These are the positive results returned by supplyOutcome. A measured crop
  // alone does not authorize another action when the producer stopped.
  const acceptedSupply = ['grated_outlet_isolated_preserving_supply', 'gate_changed_preserving_visible_stock_and_contents',
    'stored_supply_released_by_its_gate', 'upstream_relay_primed_before_storage',
    'storage_charge_observed_without_outlet_transfer', 'stock_decreased_without_resolved_storage_rise',
    'stored_supply_released_to_receivers', 'receiver_saturation_observed', 'observed_stock_delivered_to_a_basin'].includes(f.outcome);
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
  const matchesReference = references.length > 0 && references.every(ref => ref && ref.kind === references[0]?.kind
    && ref.expectedDigest === ref.observedDigest);
  if (matchesReference) {
    // The individual measurements above already locate every compared field.
    clauses.push(action('match', { subject: noun('field', { article: 'each' }),
      object: noun('appearance', { article: f.fields.length > 1 ? 'its' : 'the',
        modifier: references[0]!.kind === 'initial' ? 'initial' : 'recorded' }),
      ...(references[0]!.kind === 'after_first_click' ? { destination: { preposition: 'after' as const, term: noun('click', { modifier: 'first' }) } } : {}), tense: 'past' }));
  }
  const alignment = f.alignedControl;
  const aligned = alignment && f.fields.some(field => sameBox(field.box, alignment.field)) ? alignment : undefined;
  if (aligned) clauses.push(action('align', { subject: noun('control', { location: at(aligned.point) }),
    destination: { preposition: 'with', term: named('field', aligned.field) } }));
  const observedReceivers = f.contents.filter(part => part.role === 'receiver');
  const bufferedTrial = f.kind === 'charge_storage' || f.kind === 'test_release';
  const gateOnly = (f.kind === 'open_receiver' && f.controlState === 'open'
    || f.kind === 'close_loss' && f.controlState === 'closed') && acceptedSupply
    && f.contents.length > 0 && f.contents.every(part => !part.changed && part.from === part.to);
  // The opening of the inlet itself still has to prove that its peer stayed
  // closed. For unrelated gates, keep unexpected and uncertain changes visible.
  const quietInlet = gateOnly && f.inlet?.changed === false
    && f.peerBranches?.every(peer => peer.before === false && peer.after === false);
  if (!quietInlet && f.inlet) clauses.push(action(f.inlet.changed ? 'change' : 'keep', {
    subject: noun('appearance', { of: noun('relay', { modifier: 'incoming', location: at(middle(f.inlet.box)) }) }),
    ...(f.inlet.changed ? {} : { object: noun('pattern', { article: 'its', modifier: 'earlier' }) }), tense: 'past' }));
  for (const peer of quietInlet ? [] : f.peerBranches ?? []) clauses.push(peer.before === false && peer.after === false
    ? action('stay', { subject: named('control', peer.box), state: 'closed', tense: 'past' })
    : peer.before === false && peer.after === true ? action('open', { subject: named('control', peer.box), tense: 'past' })
      : peer.before === true && peer.after === true ? action('stay', { subject: named('control', peer.box), state: 'open', tense: 'past' })
      : action('remain', { subject: noun('orientation', { of: named('control', peer.box) }), state: 'unconfirmed' }));
  // The contents establish no gate orientation. Equal endpoints alone cannot
  // prove either preservation or a gain on the same animation frames.
  const equalMeasures = (bufferedTrial || gateOnly) && observedReceivers.length > 1
    && distinctSites(observedReceivers) && observedReceivers.every(part => part.unit === 'empty'
      && part.from === observedReceivers[0]!.from && part.to === observedReceivers[0]!.to)
    && f.receiverGates?.length === observedReceivers.length
    && observedReceivers.every(part => f.receiverGates?.some(gate => sameBox(gate.receiver, part.box)));
  const uniformReceivers = equalMeasures && observedReceivers.every(part => !part.changed && part.from === part.to);
  const simultaneousGain = equalMeasures && f.kind === 'test_release' && f.outcome === 'stored_supply_released_to_receivers'
    && f.completion?.beforeAnimationFrame !== undefined
    && f.contents.some(part => part.role === 'compartment' && part.changed && part.unit === 'empty' && part.to > part.from)
    && observedReceivers.every(part => part.changed && part.to < part.from);
  for (const part of f.contents) {
    if ((uniformReceivers || simultaneousGain) && part.role === 'receiver') continue;
    const subject = named(part.role, part.box);
    if (bufferedTrial && part.from !== part.to) clauses.push(action('change', {
      subject, origin: count('pixel', part.from, undefined, part.unit),
      destination: { preposition: 'to', term: count('pixel', part.to, undefined, part.unit) }, tense: 'past' }));
    else if (part.from !== part.to) clauses.push(action('change', { subject: noun('count', { of: noun('pixel', { modifier: part.unit, plural: true, location: subject }) }),
      origin: count('pixel', part.from, undefined, part.unit), destination: { preposition: 'to', term: count('pixel', part.to, undefined, part.unit) }, tense: 'past' }));
    else clauses.push(action('keep', { subject, object: count('pixel', part.to, undefined, part.unit), tense: 'past' }));
    if (part.unit === 'empty' && part.to < part.from) clauses.push(action('increase', {
      subject: noun('fill', { of: bufferedTrial ? noun(part.role) : subject }), tense: 'past' }));
  }
  if (uniformReceivers) {
    const group = noun('receiver', { plural: true, location: sitesOf(observedReceivers) });
    clauses.push(bufferedTrial
      ? action('receive', { subject: group, object: material(), tense: 'past', negative: true })
      : action('stay', { subject: group, state: 'unchanged', tense: 'past' }),
      action('keep', { subject: noun('receiver', { article: 'each' }),
        object: count('pixel', observedReceivers[0]!.to, undefined, 'empty'), tense: 'past' }));
  }
  if (simultaneousGain) {
    const shared = observedReceivers[0]!;
    clauses.push(action('change', { subject: noun('receiver', { article: 'each' }),
      origin: count('pixel', shared.from, undefined, 'empty'),
      destination: { preposition: 'to', term: count('pixel', shared.to, undefined, 'empty') }, tense: 'past' }));
  }
  const receivers = f.contents.filter(part => part.role === 'receiver' && part.unit === 'empty' && part.to < part.from);
  const stores = f.contents.filter(part => part.role === 'compartment' && part.unit === 'empty' && part.to > part.from);
  const sources = f.contents.filter(part => part.role === 'source' && part.unit === 'material' && part.to < part.from);
  const release = f.outcome === 'stored_supply_released_to_receivers' || f.outcome === 'stored_supply_released_by_its_gate';
  const delivery = f.outcome === 'observed_stock_delivered_to_a_basin' || f.outcome === 'receiver_saturation_observed';
  const origins = release ? stores.length ? stores : f.kind === 'release_store' ? sources : [] : sources;
  if ((release || delivery) && origins.length && receivers.length) clauses.push(action('move', { subject: noun('material', { article: undefined }),
    origin: list(origins.map(part => named(part.role, part.box))),
    destination: { preposition: 'into', term: simultaneousGain ? noun('receiver', { plural: true, location: sitesOf(receivers) })
      : list(receivers.map(part => named('receiver', part.box))) }, tense: 'past' }));
  if (release && f.kind !== 'release_store' && f.kind !== 'test_release' && !stores.length) clauses.push(action('remain', {
    subject: noun('release', { of: noun('material', { article: undefined }), location: noun('compartment') }), state: 'unconfirmed' }));
  if (f.outcome === 'stock_decreased_without_resolved_storage_rise') clauses.push(action('remain', {
    subject: noun('destination', { of: noun('material', { modifier: 'transferred' }) }), state: 'unconfirmed' }));
  const compartments = f.contents.filter(part => part.role === 'compartment' && part.unit === 'empty');
  const relays = f.contents.filter(part => part.role === 'relay' && part.unit === 'empty');
  const relayFilled = relays.filter(part => part.to < part.from);
  if (relayFilled.length && !receivers.length && sources.length) clauses.push(action('move', { subject: material(),
    origin: list(sources.map(part => named('source', part.box))), destination: { preposition: 'into', term: list(relayFilled.map(part => named('relay', part.box))) }, tense: 'past' }));
  if (!uniformReceivers && ['deliver', 'charge_storage', 'test_release'].includes(f.kind)
    && observedReceivers.length && observedReceivers.every(part => part.unit === 'empty' && !part.changed && part.from === part.to)) clauses.push(action('receive', {
    subject: list(observedReceivers.map(part => named('receiver', part.box))), object: material(), tense: 'past', negative: true }));
  if (f.kind === 'test_release' && !stores.length) clauses.push(action('remain', {
    subject: noun('release', { of: material(), location: compartments.length ? list(compartments.map(part => named('compartment', part.box))) : noun('compartment') }), state: 'unconfirmed' }));
  if (!f.completion && acceptedSupply && f.controlsReady && f.contents.some(part => part.role === 'source' && part.to > 0)) {
    if (f.kind === 'deliver' && relayFilled.length && !receivers.length) clauses.push(action('use', { subject: such('SIC'), object: input(6, f.control), tense: 'can',
      purpose: action(relays.some(part => part.to > 0) ? 'fill' : 'test', { object: relays.some(part => part.to > 0)
        ? list(relays.filter(part => part.to > 0).map(part => named('relay', part.box))) : noun('delivery', { of: material() }) }) }));
    if (['charge_storage', 'test_release'].includes(f.kind) && f.releaseLimit !== undefined && compartments.length === 1) {
      const store = compartments[0]!, within = store.to <= f.releaseLimit;
      const limit = noun('limit', { of: count('pixel', f.releaseLimit, undefined, 'empty') });
      clauses.push(relate('so', within ? action('meet', { subject: noun('compartment'), object: limit })
        : compareTerms(count('pixel', store.to, undefined, 'empty'), 'exceeds', limit),
        action('use', { subject: such('SIC'), object: input(6, f.control), tense: 'can', purpose: within
          ? action('test', { object: noun('release', { of: material() }) })
          : check(action('increase', { subject: noun('fill', { of: noun('compartment') }) })) }), 'comma'));
    }
  }
  if (!f.completion && acceptedSupply && ['deliver', 'release_store'].includes(f.kind)) {
    for (const gate of f.receiverGates ?? []) if (gate.open === true && gate.full) clauses.push(action('close', {
      subject: such('SIC'), object: named('control', gate.box), tense: 'can', purpose: action('protect', {
        object: noun('material', { of: named('receiver', gate.receiver) }) }) }));
  }
  if (f.kind === 'serve' && !f.completion) clauses.push(isolatedEffect(f)
    ? action('repeat', { subject: such('SIC'), object: input(6, f.control), tense: 'can',
      purpose: action('preserve', { object: list(f.fields.filter(field => field.isolated).map(field => named('field', field.box))) }) })
    : action('stop', { subject: such('SIC'), object: noun('test'), tense: 'must' }));
  if (f.continuation === 'repeat') clauses.push(action('repeat', { subject: such('SIC'), object: input(6, f.control), tense: 'can',
    purpose: action('compare', { object: noun('change', { plural: true }) }) }));
  else if (f.continuation === 'reverse') clauses.push(action('test', { subject: such('SIC'), object: noun('control', { modifier: 'other' }), tense: 'can',
    purpose: action('restore', { object: noun('appearance', { modifier: 'earlier', plural: true }) }) }));
  else if (f.continuation === 'restore') clauses.push(action('repeat', { subject: such('SIC'), object: input(6, f.control), tense: 'can',
    purpose: action('restore', { object: noun('appearance', { modifier: 'initial', plural: true }) }) }));
  else if (f.continuation === 'isolate' && f.kind === 'restore' && !f.completion && aligned
    && matchesReference && references[0]?.kind === 'initial' && f.outcome === 'field_comparison_supported') {
    clauses.push(action('test', { subject: such('SIC'), object: noun('control', { modifier: 'aligned' }), tense: 'can',
      purpose: action('preserve', { object: named('field', aligned.field) }) }));
  }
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
