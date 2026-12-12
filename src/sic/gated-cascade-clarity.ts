import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, compareTerms, count, input, noun, reference, relate, sentences, site, such, termList,
  type Clause, type Term } from './reasoning-english.ts';

type TargetState = 'covered' | 'standing' | 'activated' | 'changed' | 'unknown';
type GoalKind = 'guard' | 'relay' | 'clear_route' | 'expose_link' | 'focus' | 'contact';
type Kind = GoalKind | 'approach' | 'launch' | 'continue';
export type CascadeConnection = { kind: 'guard' | 'relay'; incoming: readonly NativePoint[];
  outgoing: NativePoint | null; junction: NativePoint | null };
export type CascadeRelay = { at: NativePoint; incoming: readonly NativePoint[]; outgoing: readonly NativePoint[]; shared: boolean };
export type CascadeIntent = {
  kind: Kind; command: number; start: NativePoint; next: NativePoint;
  goal: { kind: GoalKind; at: NativePoint } | null; junction: NativePoint;
  competingLength: number | null; routeLength: number; pitch: number; branch: readonly NativePoint[];
  guards: readonly NativePoint[]; forcedJunction: boolean;
  targets: readonly { at: NativePoint; state: TargetState }[];
  connection: CascadeConnection | null;
  covered: { at: NativePoint; next: NativePoint | null; incoming?: NativePoint | null; exitOutsideRoute?: boolean } | null;
  preparedRelay?: CascadeRelay | null;
  relayPiece?: { at: NativePoint; mark: number; guardMark: number } | null;
  shortestApproach?: boolean;
  contactGuard?: NativePoint | null;
  revealed?: { at: NativePoint; next: NativePoint; ref: string } | null;
  prior: { ref: string; branch: readonly NativePoint[]; other: readonly NativePoint[] } | null;
};
type Roles = { focus: number; source: number; target: number; tip: number };
type Layout = { cells: readonly NativePoint[]; cursorColor: number; roles?: Roles };
type Sample = { at: NativePoint; before: readonly number[]; after: readonly number[] };
export type CascadeReturn = Readonly<Record<string, unknown>> & {
  schema: 'sic.cascade-return.v1'; beforeRef: string; afterRef: string; intent: CascadeIntent;
  matched: boolean; cursorColor: number; roles: Roles | null; samples: readonly Sample[];
  completion: { level: number; frameIndex: number | null } | null;
};
const same = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const at = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const named = (head: Parameters<typeof noun>[0], point: NativePoint) => noun(head, { location: at(point) });
const list = (items: readonly Term[]) => items.length === 1 ? items[0]! : termList(...items);
const targets = (points: readonly { at: NativePoint }[]) => list(points.map(point => named('target', point.at)));
const goalName = (kind: GoalKind) => kind === 'guard' || kind === 'relay' ? kind : kind === 'clear_route' ? 'route' : 'piece';
const use = (intent: CascadeIntent, purpose: Clause) => action('use', { subject: such('SIC'), object: input(intent.command), purpose });
const activationCheck = (points: readonly { at: NativePoint }[]) => check(action('show', { subject: targets(points),
  object: noun('appearance', { modifier: 'active' }) }));
const approachLength = (intent: CascadeIntent): Clause[] => intent.routeLength ? [action('use', {
  subject: noun('approach', { modifier: intent.shortestApproach ? 'shortest' : 'planned' }), object: count('command', intent.routeLength),
  ...(intent.shortestApproach ? { destination: { preposition: 'on' as const, term: noun('grid', { modifier: 'measured' }) } } : {}) })] : [];
const coveredBasis = (intent: CascadeIntent): Clause[] => intent.covered ? [
  ...(intent.covered.incoming ? [action('point', { subject: named('connection', intent.covered.incoming),
    destination: { preposition: 'into', term: named('square', intent.covered.at) } })] : []),
  action('cover', { subject: named('piece', intent.covered.at), object: noun('connection', { article: 'a' }), tense: 'may' }),
  ...(intent.covered.next ? [action('point', { subject: noun('connection', { modifier: 'possible', location: at(intent.covered.at) }),
    tense: 'may', destination: { preposition: 'toward', term: intent.targets.some(target => same(target.at, intent.covered!.next!))
      ? named('target', intent.covered.next) : at(intent.covered.next) },
    ...(!intent.targets.some(target => same(target.at, intent.covered!.next!)) ? { purpose: action('continue', {
      object: noun('route'), destination: { preposition: 'toward', term: targets(intent.targets) } }) } : {}) })] : [])] : [];
const relayBasis = (relay: CascadeRelay): Clause[] => relay.shared ? [action('occupy', {
  subject: named('relay', relay.at), object: named('junction', relay.at), tense: 'would' }),
  action('reach', { subject: noun('arrival'), tense: 'may', object: noun('branch', { modifier: relay.outgoing.length === 2 ? 'both' : 'connected', plural: true }),
    ...(relay.outgoing.length ? { destination: { preposition: 'through', term: list(relay.outgoing.map(point => named('connection', point))) } } : {}) })]
  : relay.incoming.length === 1 && relay.outgoing.length === 1 ? [action('carry', {
    subject: named('relay', relay.at), object: noun('arrival'), origin: at(relay.incoming[0]!),
    destination: { preposition: 'to', term: at(relay.outgoing[0]!) }, tense: 'would' })]
  : [action('carry', { subject: named('relay', relay.at), object: noun('arrival'), tense: 'would',
    destination: { preposition: 'through', term: named('gap', relay.at) } })];

/** Called by the producer before execution, with the same plan and measured
 * squares that selected this command. Return pixels cannot enter this choice. */
export function gatedCascadeChoice(intent: CascadeIntent, facts: Readonly<Record<string, unknown>>, evidence: readonly string[]) {
  const { kind, goal, connection } = intent;
  const cursor = noun('cursor');
  let why: Clause, expected: Clause;
  if (kind === 'focus' || kind === 'contact') {
    const piece = goal ? noun('piece', { with: noun('outline', { article: 'a' }), location: at(goal.at) }) : noun('piece', { modifier: 'other' });
    const covered = intent.covered && goal && same(goal.at, intent.covered.at) ? intent.covered : null;
    const relay = intent.relayPiece && goal && same(goal.at, intent.relayPiece.at)
      && intent.relayPiece.mark !== intent.relayPiece.guardMark ? intent.preparedRelay : null;
    const control = covered ? action('need', { subject: such('SIC'), object: noun('control', { of: piece }),
      purpose: action('move', { object: such('it'), manner: 'away', purpose: action('test', {
        object: noun('direction', { of: noun('connection', { modifier: 'possible', location: at(covered.at) }) }) }) }) })
      : relay ? action('need', { subject: such('SIC'), object: noun('control', { of: piece }),
        purpose: action('move', { object: such('it'), destination: { preposition: 'to', term: named(relay.shared ? 'junction' : 'gap', relay.at) } }) })
      : action('need', { subject: noun('preparation', { modifier: 'planned' }), object: noun('control', { of: piece }) });
    why = sentences(...coveredBasis(intent), control, ...(relay ? relayBasis(relay) : []),
      ...(kind === 'contact' ? approachLength(intent) : []),
      use(intent, kind === 'focus' || goal && same(goal.at, intent.next)
        ? action('test', { object: noun('transfer', { of: noun('selection'), location: piece }) })
        : action('approach', { object: piece, purpose: action('prepare', { object: noun('transfer', { of: noun('selection') }) }) })),
      ...(intent.contactGuard ? [action('keep', { subject: noun('transfer'), tense: 'would', object: noun('piece', { modifier: 'current' }),
        location: named('guard', intent.contactGuard) })] : []));
    expected = kind === 'focus' || goal && same(goal.at, intent.next)
      ? sentences(check(action('transfer', { subject: noun('selection'), destination: { preposition: 'to', term: piece } })),
        check(action('stay', { subject: noun('piece', { plural: true }), manner: 'in place' }), 'that'))
      : check(action('reach', { subject: cursor, object: at(intent.next) }), 'that');
  } else if (kind === 'expose_link' && intent.covered) {
    const link = named('connection', intent.covered.at);
    why = sentences(...coveredBasis(intent), ...approachLength(intent), use(intent, action('move', { object: cursor,
      destination: { preposition: 'to', term: at(intent.next) }, purpose: action('test', { object: noun('direction', { of: link }) }) })),
      ...(intent.covered.exitOutsideRoute ? [action('be', { subject: noun('landing', { location: at(intent.next) }),
        destination: { preposition: 'outside', term: noun('route', { modifier: 'planned' }) } })] : []));
    expected = sentences(check(action('reach', { subject: cursor, object: at(intent.next) }), 'that'),
      intent.covered.next ? check(action('point', { subject: link, destination: { preposition: 'toward', term: at(intent.covered.next) } }))
        : check(action('reveal', { subject: noun('departure'), object: noun('direction', { of: link }) })));
  } else if ((kind === 'guard' || kind === 'approach') && goal) {
    const guard = named('guard', goal.at);
    const basis: Clause[] = [];
    if (connection?.incoming.length) basis.push(action('point', {
      subject: list(connection.incoming.map(point => named('connection', point))), destination: { preposition: 'into', term: guard } }));
    else if (connection?.outgoing) basis.push(action('point', { subject: named('connection', goal.at),
      destination: { preposition: 'toward', term: at(connection.outgoing) } }));
    else if (intent.competingLength !== null) basis.push(action('meet', { subject: count('branch', 2, undefined, 'incoming'),
      location: named('junction', intent.junction) }), compareTerms(count('connection', intent.competingLength, undefined, 'competing'),
      'is less than', count('connection', intent.branch.length, undefined, 'required')));
    why = sentences(...basis, ...approachLength(intent), use(intent, action('approach', { object: guard })),
      action('hold', { subject: noun('occupancy', { modifier: 'planned', location: guard }), tense: 'may',
        object: noun('arrival', { modifier: 'competing' }), ...(connection?.junction || intent.competingLength !== null
          ? { location: named('junction', connection?.junction ?? intent.junction) } : {}),
        purpose: action('preserve', { object: noun('route'), destination: { preposition: 'toward', term: targets(intent.targets) } }) }));
    expected = check(action('reach', { subject: cursor, object: at(intent.next) }), 'that');
  } else if (kind === 'relay' && goal) {
    const relay = named('relay', goal.at);
    why = sentences(...(intent.preparedRelay ? relayBasis(intent.preparedRelay) : [connection?.incoming[0] && connection.outgoing
      ? action('carry', { subject: relay, object: noun('arrival'), origin: at(connection.incoming[0]),
        destination: { preposition: 'to', term: at(connection.outgoing) }, tense: 'would' })
      : action('occupy', { subject: relay, object: named(intent.forcedJunction ? 'junction' : 'gap', goal.at), tense: 'would' })]), ...approachLength(intent),
      use(intent, action('move', { object: cursor, destination: { preposition: 'toward', term: at(goal.at) } })),
      action('test', { object: noun('route', { modifier: 'prepared' }), destination: { preposition: 'toward', term: targets(intent.targets) } }));
    expected = check(action('reach', { subject: cursor, object: at(intent.next) }), 'that');
  } else if (kind === 'clear_route' && goal) {
    why = sentences(action('occupy', { subject: cursor, object: noun('route', { modifier: 'required', location: at(intent.start) }) }),
      ...approachLength(intent), use(intent, action('move', { object: cursor, destination: { preposition: 'to', term: at(intent.next) },
        purpose: action('free', { object: noun('route', { modifier: 'planned' }), purpose: action('reach', { object: targets(intent.targets) }) }) })));
    expected = check(action('reach', { subject: cursor, object: at(intent.next) }), 'that');
  } else {
    const pending = intent.targets.filter(target => target.state !== 'activated');
    const current = intent.targets.filter(target => target.state === 'activated');
    const prior: Clause[] = [];
    if (intent.revealed && evidence.includes(intent.revealed.ref)) prior.push(action('reveal', { subject: noun('move', { modifier: 'earlier' }),
      object: named('connection', intent.revealed.at), tense: 'past' }), action('point', {
      subject: named('connection', intent.revealed.at), destination: { preposition: 'toward', term: at(intent.revealed.next) } }),
      action('reach', { subject: noun('route', { modifier: 'measured' }), object: targets(intent.targets) }));
    if (intent.prior?.branch.length) prior.push(action('change', { subject: noun('advance', { modifier: 'earlier' }),
      object: count('square', intent.prior.branch.length), destination: { preposition: 'on', term: noun('branch', { modifier: 'planned' }) }, tense: 'past' }),
      action('include', { subject: noun('square', { modifier: 'changed', plural: true }), object: list(intent.prior.branch.slice(0, 2).map(point => named('square', point))) }));
    if (intent.prior?.other.length) prior.push(action('change', { subject: noun('appearance', { of: count('square', intent.prior.other.length) }), tense: 'past',
      destination: { preposition: 'outside', term: noun('branch', { modifier: 'planned' }) } }),
      action('include', { subject: noun('square', { modifier: 'changed', plural: true }),
        object: list(intent.prior.other.slice(0, 3).map(point => named('square', point))) }));
    if (current.length) prior.push(action('show', { subject: targets(current), object: noun('appearance', { modifier: 'active' }) }));
    if (intent.competingLength !== null && intent.guards.some(guard => same(guard, intent.start))) prior.push(
      compareTerms(count('connection', intent.competingLength, undefined, 'competing'), 'is less than', count('connection', intent.branch.length, undefined, 'required')),
      action('occupy', { subject: cursor, object: named('guard', intent.start) }),
      check(action('hold', { subject: noun('occupancy'), object: noun('arrival', { modifier: 'earlier' }), location: named('junction', intent.junction) })));
    why = sentences(...prior, ...(intent.preparedRelay ? relayBasis(intent.preparedRelay) : []),
      ...(intent.guards.length ? [action('keep', { object: list(intent.guards.map(point => named('guard', point))), manner: 'in place' })] : []),
      use(intent, pending.length ? action('test', { object: noun('activation', { of: targets(pending) }),
        destination: { preposition: 'through', term: noun('route', { modifier: 'prepared' }) } })
        : action('test', { object: noun('completion'), destination: { preposition: 'after', term: noun('activation', { modifier: 'observed' }) } })));
    expected = pending.length ? sentences(...(intent.competingLength !== null ? [action('compare', { object: noun('arrival', {
      plural: true, location: named('junction', intent.junction) }) })] : []), activationCheck(pending),
      check(action('change', { subject: noun('square', { modifier: 'next' }), destination: { preposition: 'on', term: noun('route', { modifier: 'planned' }) } })))
      : check(action('confirm', { subject: noun('advance', { modifier: 'next' }), object: noun('completion') }));
  }
  return choiceRationale('gated-cascade.located-preparation.' + kind, why, { ...facts, cascadeIntent: intent }, evidence,
    { goal: action('test', { object: noun('route'), destination: { preposition: 'toward', term: targets(intent.targets) } }), expected });
}

const object = (value: unknown): Record<string, any> | undefined => value !== null && typeof value === 'object' && !Array.isArray(value)
  ? value as Record<string, any> : undefined;
const natural = (value: unknown) => Number.isSafeInteger(value) && (value as number) >= 0;
const point = (value: unknown): value is NativePoint => Array.isArray(value) && value.length === 2 && value.every(natural);
const points = (value: unknown): value is readonly NativePoint[] => Array.isArray(value) && value.every(point);
const goalKinds: readonly string[] = ['guard', 'relay', 'clear_route', 'expose_link', 'focus', 'contact'];
const states: readonly string[] = ['covered', 'standing', 'activated', 'changed', 'unknown'];
function readIntent(value: unknown): CascadeIntent | undefined {
  const v = object(value);
  if (!v || ![...goalKinds, 'approach', 'launch', 'continue'].includes(v.kind) || !natural(v.command) || v.command < 1 || v.command > 6
    || !point(v.start) || !point(v.next) || !point(v.junction) || !natural(v.routeLength) || !natural(v.pitch) || !v.pitch
    || v.competingLength !== null && !natural(v.competingLength) || !points(v.branch) || !points(v.guards)
    || typeof v.forcedJunction !== 'boolean' || !Array.isArray(v.targets) || !v.targets.length
    || !v.targets.every((t: unknown) => { const r = object(t); return r && point(r.at) && states.includes(r.state); })) return undefined;
  if (v.goal !== null && (!object(v.goal) || !goalKinds.includes(v.goal.kind) || !point(v.goal.at))) return undefined;
  if (v.connection !== null && (!object(v.connection) || !['guard', 'relay'].includes(v.connection.kind)
    || !points(v.connection.incoming) || v.connection.outgoing !== null && !point(v.connection.outgoing)
    || v.connection.junction !== null && !point(v.connection.junction))) return undefined;
  if (v.covered !== null && (!object(v.covered) || !point(v.covered.at) || v.covered.next !== null && !point(v.covered.next)
    || v.covered.incoming !== undefined && v.covered.incoming !== null && !point(v.covered.incoming)
    || v.covered.exitOutsideRoute !== undefined && typeof v.covered.exitOutsideRoute !== 'boolean')) return undefined;
  if (v.preparedRelay !== undefined && v.preparedRelay !== null && (!object(v.preparedRelay) || !point(v.preparedRelay.at)
    || !points(v.preparedRelay.incoming) || !points(v.preparedRelay.outgoing) || typeof v.preparedRelay.shared !== 'boolean')) return undefined;
  if (v.relayPiece !== undefined && v.relayPiece !== null && (!object(v.relayPiece) || !point(v.relayPiece.at)
    || !natural(v.relayPiece.mark) || !natural(v.relayPiece.guardMark) || v.relayPiece.mark === v.relayPiece.guardMark
    || !v.preparedRelay || !v.goal || !['focus', 'contact'].includes(v.kind) || !same(v.goal.at, v.relayPiece.at))) return undefined;
  if (v.shortestApproach !== undefined && typeof v.shortestApproach !== 'boolean') return undefined;
  if (v.contactGuard !== undefined && v.contactGuard !== null && (!point(v.contactGuard)
    || !v.guards.some((guard: NativePoint) => same(guard, v.contactGuard)))) return undefined;
  if (v.revealed !== undefined && v.revealed !== null && (!object(v.revealed) || !point(v.revealed.at) || !point(v.revealed.next)
    || typeof v.revealed.ref !== 'string' || !v.revealed.ref)) return undefined;
  if (v.prior !== null && (!object(v.prior) || typeof v.prior.ref !== 'string' || !v.prior.ref
    || !points(v.prior.branch) || !points(v.prior.other))) return undefined;
  return v as CascadeIntent;
}
export function cascadeIntentFromStep(step: unknown): CascadeIntent | undefined {
  return readIntent(object(object(object(object(step)?.resolutionExplanation)?.choice)?.facts)?.cascadeIntent);
}
const raster = (rows: NativeRows) => rows.length > 0 && (rows[0]?.length ?? 0) > 0
  && rows.every(row => row.length === rows[0]!.length && row.every(natural));
const patch = (rows: NativeRows, [x, y]: NativePoint) => y + 2 < rows.length && x + 2 < rows[0]!.length
  ? rows.slice(y, y + 3).flatMap(row => row.slice(x, x + 3)) : undefined;
const outlined = (pixels: readonly number[]) => pixels.length === 9 && pixels[0] !== pixels[4]
  && [1, 2, 3, 5, 6, 7, 8].every(i => pixels[i] === pixels[0]);
function targetState(pixels: readonly number[], roles: Roles | null): TargetState {
  if (outlined(pixels)) return 'covered';
  if (!roles) return 'unknown';
  const tip = pixels.indexOf(roles.tip);
  if (![1, 3, 5, 7].includes(tip) || pixels.lastIndexOf(roles.tip) !== tip || pixels.some((ink, i) => i !== tip && ink !== pixels[4])) return 'changed';
  return pixels[4] === roles.target ? 'standing' : pixels[4] === roles.source ? 'activated' : 'changed';
}

/** Retain the public 3x3 cells already used by the producer. A new scene is
 * never compared with old coordinates: boundary calls supply an old-level
 * witness frame, or null when the official score is the only evidence. */
export function measureCascadeReturn(intent: CascadeIntent | undefined, layout: Layout, first: NativeRows, second: NativeRows | null,
  beforeRef: string, afterRef: string, matched: boolean, completion: CascadeReturn['completion'] = null): CascadeReturn | undefined {
  if (!intent || !readIntent(intent) || !raster(first) || second !== null && (!raster(second)
    || second.length !== first.length || second[0]!.length !== first[0]!.length)) return undefined;
  const samples: Sample[] = [];
  if (second) for (const at of layout.cells) {
    if (!point(at)) return undefined;
    const before = patch(first, at), after = patch(second, at);
    if (!before || !after) return undefined;
    samples.push({ at, before, after });
  }
  return readCascadeReturn({ schema: 'sic.cascade-return.v1', beforeRef, afterRef, intent, matched,
    cursorColor: layout.cursorColor, roles: layout.roles ?? null, samples, completion }, beforeRef, afterRef);
}

export function readCascadeReturn(value: unknown, beforeRef: string, afterRef: string): CascadeReturn | undefined {
  const v = object(value), intent = readIntent(v?.intent);
  if (!v || v.schema !== 'sic.cascade-return.v1' || !beforeRef || !afterRef || v.beforeRef !== beforeRef || v.afterRef !== afterRef
    || !intent || typeof v.matched !== 'boolean' || !natural(v.cursorColor) || !Array.isArray(v.samples)) return undefined;
  if (v.roles !== null && (!object(v.roles) || !['focus', 'source', 'target', 'tip'].every(key => natural(v.roles[key])))) return undefined;
  if (v.completion !== null && (!object(v.completion) || !natural(v.completion.level) || !v.completion.level
    || v.completion.frameIndex !== null && !natural(v.completion.frameIndex))) return undefined;
  // A score without an old-board frame cannot support a physical
  // observation, even if somebody appends a plausible sample later.
  if (!v.samples.length && (!v.completion || v.completion.frameIndex !== null)
    || v.samples.length && v.completion && v.completion.frameIndex === null) return undefined;
  const seen = new Set<string>();
  for (const sample of v.samples) {
    const cell = object(sample);
    if (!cell || !point(cell.at) || seen.has(cell.at.join(',')) || !['before', 'after'].every(key =>
      Array.isArray(cell[key]) && cell[key].length === 9 && cell[key].every(natural))) return undefined;
    seen.add(cell.at.join(','));
  }
  if (v.samples.length && [...intent.branch, ...intent.targets.map(target => target.at), intent.start, intent.next]
    .some(at => !seen.has(at.join(',')))) return undefined;
  if (v.samples.length && intent.targets.some(target => target.state !== targetState(
    v.samples.find((sample: Sample) => same(sample.at, target.at)).before, v.roles))) return undefined;
  if (v.samples.length && intent.relayPiece) {
    const piece = v.samples.find((sample: Sample) => same(sample.at, intent.relayPiece!.at)) as Sample | undefined;
    if (!piece || !outlined(piece.before) || piece.before[4] !== intent.relayPiece.mark) return undefined;
  }
  return v as CascadeReturn;
}

/** Both stationary pieces must be visible in the same before/after comparison. */
export function cascadeSelectionTransfer(facts: CascadeReturn): { from: NativePoint; to: NativePoint } | undefined {
  const { intent, samples } = facts;
  if (facts.completion || !facts.matched || !(intent.kind === 'focus'
    || intent.kind === 'contact' && intent.goal && same(intent.goal.at, intent.next))) return undefined;
  const before = samples.filter(sample => outlined(sample.before) && sample.before[0] === facts.cursorColor);
  const after = samples.filter(sample => outlined(sample.after) && sample.after[0] === facts.cursorColor);
  if (before.length !== 1 || after.length !== 1 || !same(before[0]!.at, intent.start) || same(before[0]!.at, after[0]!.at)) return undefined;
  const stationary = samples.every(sample => sample.before.every((ink, index) => ink === sample.after[index])
    || outlined(sample.before) && outlined(sample.after) && sample.before[4] === sample.after[4]);
  return stationary ? { from: before[0]!.at, to: after[0]!.at } : undefined;
}

export function composeCascadeReturn(facts: CascadeReturn): Clause {
  const { intent, samples, roles, completion } = facts;
  const sampleAt = (point: NativePoint) => samples.find(sample => same(point, sample.at));
  const changed = (sample: Sample) => sample.before.some((ink, index) => ink !== sample.after[index]);
  const cursors = samples.filter(sample => outlined(sample.after) && sample.after[0] === facts.cursorColor);
  const cursor = cursors.length === 1 ? cursors[0]!.at : null;
  const clauses: Clause[] = [];
  if (completion) clauses.push(action('complete', { subject: such('SIC'), object: reference('level', completion.level), tense: 'past' }));
  if (!samples.length) return sentences(...clauses, action('remain', { subject: noun('response', { of: targets(intent.targets) }), state: 'unconfirmed' }));
  if (!completion && !['launch', 'continue'].includes(intent.kind)) {
    if (intent.kind === 'focus' || intent.kind === 'contact' && intent.goal && same(intent.goal.at, intent.next)) {
      const transfer = cascadeSelectionTransfer(facts);
      if (!transfer) return action('remain', {
        subject: noun('transfer', { of: noun('selection') }), state: 'unconfirmed' });
      return sentences(action('transfer', { subject: noun('selection'), destination: { preposition: 'to', term: named('piece', transfer.to) }, tense: 'past' }),
        action('stay', { subject: noun('piece', { plural: true }), manner: 'in place', tense: 'past' }),
        ...(intent.contactGuard && same(intent.start, intent.contactGuard) ? [action('stay', { subject: noun('piece', { modifier: 'earlier' }),
          location: named('guard', intent.contactGuard), tense: 'past' })] : []),
        intent.goal && !same(transfer.to, intent.goal.at) ? action('remain', { subject: noun('control', { of: named('piece', intent.goal.at) }), state: 'unconfirmed' })
          : action('test', { object: noun('movement', { of: named('piece', transfer.to) }) }));
    }
    if (!facts.matched || !cursor || !same(cursor, intent.next)) return sentences(
      ...(cursor ? [action('be', { subject: noun('cursor'), location: at(cursor) })] : []),
      action('remain', { subject: noun('landing', { modifier: 'planned', location: at(intent.next) }), state: 'unconfirmed' }));
    clauses.push(action('reach', { subject: noun('cursor'), object: at(cursor), tense: 'past' }));
    if (intent.covered && same(intent.start, intent.covered.at)) {
      const exposed = sampleAt(intent.covered.at), tip = exposed && roles ? exposed.after.indexOf(roles.tip) : -1;
      const visible = exposed && targetState(exposed.after, roles) !== 'covered' && roles && [1, 3, 5, 7].includes(tip)
        && exposed.after.lastIndexOf(roles.tip) === tip && exposed.after.every((ink, i) => i === tip || ink === exposed.after[4]);
      if (!visible) clauses.push(action('remain', { subject: noun('direction', { of: named('connection', intent.covered.at) }), state: 'unconfirmed' }));
      else {
        const direction: NativePoint = [tip % 3 - 1, Math.floor(tip / 3) - 1];
        const predicted = intent.covered.next;
        const next: NativePoint = [intent.covered.at[0] + direction[0] * intent.pitch, intent.covered.at[1] + direction[1] * intent.pitch];
        clauses.push(action('point', { subject: named('connection', intent.covered.at), destination: { preposition: 'toward', term: at(next) } }));
        clauses.push(predicted ? action(same(predicted, next) ? 'support' : 'contradict', {
          subject: noun('direction', { modifier: 'exposed', location: at(intent.covered.at) }), object: noun('connection', { modifier: 'planned' }), tense: 'past' })
          : action('remain', { subject: noun('connection', { modifier: 'planned' }), state: 'unconfirmed' }));
      }
    } else if (intent.kind === 'clear_route') {
      const old = sampleAt(intent.start);
      if (intent.branch.some(point => same(point, intent.start)) && !intent.branch.some(point => same(point, cursor))
        && old && !outlined(old.after)) clauses.push(action('leave', { subject: noun('cursor'),
        object: noun('route', { modifier: 'planned', location: at(intent.start) }), tense: 'past' }),
        action('remain', { subject: noun('effect', { of: noun('clearance') }), state: 'unconfirmed' }));
      else clauses.push(action('remain', { subject: noun('clearance', { of: noun('route', { modifier: 'planned' }) }), state: 'unconfirmed' }));
    } else if (intent.goal) {
      if (same(cursor, intent.goal.at)) clauses.push(action('occupy', { subject: noun('cursor'), object: named(goalName(intent.goal.kind), intent.goal.at) }),
        action('remain', { subject: noun('effect', { of: noun('occupancy') }), state: 'unconfirmed' }));
      else clauses.push(action('continue', { subject: such('SIC'), object: noun('approach'),
        destination: { preposition: 'toward', term: named(goalName(intent.goal.kind), intent.goal.at) }, tense: 'can' }));
    }
    return sentences(...clauses);
  }
  const branchChanges = intent.branch.map(sampleAt).filter((sample): sample is Sample => !!sample && changed(sample));
  if (branchChanges.length) clauses.push(action('change', { subject: count('square', branchChanges.length),
    destination: { preposition: 'on', term: noun('branch', { modifier: 'planned' }) }, tense: 'past' }),
    action('include', { subject: noun('square', { modifier: 'changed', plural: true }), object: list(branchChanges.slice(0, 2).map(sample => named('square', sample.at))) }));
  const junction = sampleAt(intent.junction);
  const otherChanges = branchChanges.length ? [] : junction && changed(junction) ? [junction] : samples.filter(sample =>
    sample.before[4] !== sample.after[4] && !intent.targets.some(target => same(sample.at, target.at)));
  if (otherChanges.length) clauses.push(action('change', {
    subject: junction && otherChanges[0] === junction ? noun('appearance', { of: named('junction', junction.at) })
      : count('center', otherChanges.length), tense: 'past', destination: { preposition: 'outside', term: noun('branch', { modifier: 'planned' }) } }),
    ...(junction && otherChanges[0] === junction ? [] : [action('include', { subject: noun('square', { modifier: 'changed', plural: true }),
      object: list(otherChanges.slice(0, 3).map(sample => named('square', sample.at))) })]),
    action('stay', { subject: noun('branch', { modifier: 'planned' }), state: 'unchanged', tense: 'past' }));
  const pending: { at: NativePoint }[] = [];
  for (const target of intent.targets) {
    const sample = sampleAt(target.at);
    if (!sample) continue;
    const before = targetState(sample.before, roles), after = targetState(sample.after, roles);
    if (after === 'activated') clauses.push(action(before === 'activated' ? 'keep' : 'show', { subject: named('target', target.at),
      object: noun('appearance', { modifier: 'active' }), tense: 'past' }));
    else {
      pending.push(target);
      if (before === 'activated' && sample.after.every(ink => ink === sample.after[0])) clauses.push(
        action('show', { subject: named('target', target.at), object: noun('appearance', { modifier: 'active' }), tense: 'past',
          destination: { preposition: 'before', term: noun('command') } }),
        action('lose', { subject: named('target', target.at), object: noun('outline', { article: 'its' }), tense: 'past' }));
      else {
        if (changed(sample)) clauses.push(action('change', { subject: noun('appearance', { of: named('target', target.at) }), tense: 'past' }));
        clauses.push(action('remain', { subject: noun('activation', { of: named('target', target.at) }), state: 'unconfirmed' }));
      }
    }
  }
  if (completion && intent.targets.length > 1 && pending.length) clauses.push(action('remain', {
    subject: noun('condition', { modifier: 'exact', of: noun('completion', { of: noun('group') }) }), state: 'unconfirmed' }));
  if (!completion) {
    if (facts.matched && (branchChanges.length || otherChanges.length) && pending.length) clauses.push(action('test', { subject: such('SIC'), tense: 'can',
      object: noun('activation', { of: targets(pending) }), instrument: noun('advance', { modifier: 'next' }) }));
    else if (!facts.matched) clauses.push(action('remain', { subject: noun('continuation', { of: noun('route', { modifier: 'planned' }) }), state: 'unconfirmed' }));
    else if (!pending.length) clauses.push(check(action('confirm', { subject: noun('activation', { modifier: 'observed' }), object: noun('completion') })));
  }
  return sentences(...clauses);
}
