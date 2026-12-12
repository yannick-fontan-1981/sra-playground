import type { NativeBox, NativePoint } from '../logos-engine/v6-native-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

const at = ([x, y]: readonly number[]) => site(x! + 1, y! + 1, 'pixel');
const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((value, i) => value === b[i]);
const size = ([l, t, r, b]: NativeBox) => [r - l + 1, b - t + 1] as const;
const topLeft = (box: NativeBox): NativePoint => [box[0], box[1]];
const length = (value: number) => count('pixel', value);
type GaugeFacts = { axis: 0 | 1; color: number; goal: NativePoint; button: NativePoint; origin: NativeBox;
  beforeLength: number; targetLength: number; expectedLength: number | null;
  old?: { delta: number; evidence: string }; untested: number; alternatives: { delta: number; evidence: string }[] };

/** The selected button, gauge and target come from the observed gauge; the
 * clamped next length is the value used by the producer's actual step. */
export function gaugeChoice(facts: GaugeFacts, evidence: readonly string[]) {
  const gauge = noun('gauge', { ink: facts.color, location: at(topLeft(facts.origin)) });
  const button = noun('control', { ink: facts.color, location: at(facts.button) });
  const target = noun('mark', { location: at(facts.goal) });
  const why: Clause[] = facts.old ? [
    action('increase', { subject: noun('press', { modifier: 'earlier', of: button }), object: noun('length', { of: gauge }),
      tense: 'past', destination: { preposition: 'by', term: length(facts.old.delta) } }),
    action('need', { subject: gauge, object: length(facts.targetLength - facts.beforeLength), purpose: action('reach', { object: target }) }),
  ] : [action('share', { subject: count('control', 2, undefined, facts.untested === 2 ? 'untested' : undefined), object: noun('color', { of: gauge }) }),
    facts.untested === 2 ? action('rank', { subject: button, state: 'first', instrument: noun('order', { modifier: 'positional' }),
      destination: { preposition: 'as', term: noun('control', { modifier: facts.axis === 0 ? 'rightmost' : 'lowest' }) } })
      : action('increase', { subject: noun('control', { modifier: 'other' }), object: noun('length', { of: gauge }), negative: true, tense: 'past' }),
    action('test', { subject: such('SIC'), object: button, purpose: action('identify', { object: noun('control', { of: gauge }) }) })];
  const expected = facts.expectedLength === null
    ? check(action('extend', { subject: button, object: gauge }))
    : check(action('increase', { subject: noun('length', { of: gauge }), origin: length(facts.beforeLength),
      destination: { preposition: 'to', term: length(facts.expectedLength) } }));
  return choiceRationale('gauge.' + (facts.old ? 'reuse_positive_increment' : facts.untested === 2 ? 'compare_matching_controls' : 'test_remaining_control'),
    sentences(...why), facts, [...evidence, ...facts.alternatives.map(item => item.evidence)], {
      goal: action('reach', { subject: gauge, object: target }),
      expected: sentences(expected, check(action('keep', { subject: noun('gauge', { modifier: 'other', plural: true }), object: noun('length', { modifier: 'same' }) }))),
    });
}

export interface GaugeChoiceFacts {
  kind: 'measure' | 'reverse' | 'route' | 'clearance' | 'turning'; ineffective?: number | null; pending?: unknown;
  before: unknown; expected: unknown; measured?: unknown; controls?: unknown; lengths?: readonly number[];
  move?: unknown; route: unknown; remaining: number; retained?: boolean; blocked: readonly string[];
  operation?: string; directionKnown?: boolean; hypothesis?: number; opposite?: unknown; receivers?: readonly number[];
  reopensTarget?: boolean; restoresTarget?: boolean; target?: unknown; targets?: unknown; alternatives?: unknown;
  projectionModel?: unknown; projectionState?: unknown;
  selectedBody: number; selectedControl: NativePoint; companionControl?: NativePoint; colors: readonly number[];
  markerInk?: number;
  markerDependency?: {
    before: NativePoint; after: NativePoint; target: NativePoint; without: NativePoint;
    requiredShift: NativePoint; suppliedShift: NativePoint;
    omission: 'misaligned' | 'divider' | 'field' | 'length' | 'overlap' | 'obstacle' | 'marker_support'; blockedAfter?: number;
    conditional?: boolean; operation?: 'extend' | 'retract' | 'turn';
  };
}
type Projection = { boxes: NativeBox[]; markers: NativePoint[]; pivots: (NativePoint | null)[] };
const record = (value: unknown): Record<string, unknown> | undefined => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
function numbers(value: unknown, n: 2): value is NativePoint;
function numbers(value: unknown, n: 4): value is NativeBox;
function numbers(value: unknown, n: number): boolean { return Array.isArray(value) && value.length === n && value.every(Number.isFinite); }
function projection(value: unknown): Projection | undefined {
  const item = record(value);
  if (!item) return;
  const parts = Array.isArray(item.parts) ? item.parts.map(record) : undefined;
  const boxes = parts ? parts.map(part => part?.box) : item.boxes ?? item.bodies;
  if (!Array.isArray(boxes) || !boxes.length || !boxes.every(box => numbers(box, 4))) return;
  const markers = Array.isArray(item.markers) ? item.markers : [item.marker];
  return { boxes, markers: markers.filter(mark => numbers(mark, 2)),
    pivots: boxes.map((_, i) => { const pivot = parts?.[i]?.pivot; return numbers(pivot, 2) ? pivot : null; }) };
}
function selectedOperation(facts: GaugeChoiceFacts): 'extend' | 'retract' | 'turn' | undefined {
  const move = record(facts.move), operation = facts.operation ?? move?.operation;
  if (operation === 'extend' || operation === 'retract' || operation === 'turn') return operation;
  return move?.delta === 1 ? 'extend' : move?.delta === -1 || facts.kind === 'reverse' ? 'retract' : undefined;
}
const barAt = (facts: GaugeChoiceFacts, before: Projection, i: number) => noun('bar', { ink: facts.colors[i], location: at(topLeft(before.boxes[i]!)) });
const markerAt = (facts: GaugeChoiceFacts, point: NativePoint) => noun('mark', { ink: facts.markerInk, location: at(point) });
const targetAt = (point: NativePoint) => noun('target', { modifier: 'marked', location: at(point) });

// A positive quarter-turn sends (x, y) to (y, -x) on the screen. For a
// skipped orientation, check the retained direction and the parent pivot
// before naming that bar. A folded direction need not be a pixel overlap.
function foldedParent(facts: GaugeChoiceFacts, before: Projection): Term | undefined {
  const segments = record(facts.projectionModel)?.segments, i = facts.selectedBody;
  const parts = record(facts.before)?.parts;
  if (!Array.isArray(segments) || !Array.isArray(parts)) return;
  const part = record(segments[i]), parent = part?.parent, direction = part?.direction;
  const turns = record(parts[i])?.turns, sign = facts.hypothesis;
  if (typeof parent !== 'number' || !Number.isInteger(parent) || !numbers(direction, 2)
    || typeof turns !== 'number' || !Number.isInteger(turns) || (sign !== 1 && sign !== -1)) return;
  const pivot = before.pivots[i], other = before.pivots[parent];
  if (!pivot || !other) return;
  let [x, y] = direction;
  for (let turn = 0; turn < ((turns + sign) & 3); turn++) [x, y] = [y, -x];
  const dx = other[0] - pivot[0], dy = other[1] - pivot[1];
  return x * dy === y * dx && x * dx + y * dy > 0 ? barAt(facts, before, parent) : undefined;
}

function targetPoints(facts: GaugeChoiceFacts): NativePoint[] {
  const values = [facts.target, ...(Array.isArray(facts.targets) ? facts.targets : [])];
  return values.flatMap(value => {
    const item = record(value), point = item?.at ?? item?.target ?? value;
    return numbers(point, 2) ? [point] : [];
  });
}

// A square axle can rotate without changing any of its own pixels. Identify
// an attached bar that moves. For a probe it must also distinguish the signs.
function visibleArm(facts: GaugeChoiceFacts, before: Projection, after?: Projection) {
  const i = facts.selectedBody, segments = record(facts.projectionModel)?.segments;
  const pivot = before.pivots[i], end = after?.boxes[i];
  if (!after || !pivot || !end || !Array.isArray(segments) || !numbers(record(segments[i])?.fixedBox, 4)
    || !same(before.boxes[i]!, end)) return;
  const opposite = facts.directionKnown ? undefined : projection(facts.opposite);
  for (const [j, start] of before.boxes.entries()) {
    const next = after.boxes[j], other = opposite?.boxes[j];
    if (record(segments[j])?.parent !== i || !next || same(topLeft(start), topLeft(next))) continue;
    if (!facts.directionKnown && (!other || same(next, other) || same(start, other))) continue;
    return { bar: barAt(facts, before, j), next: topLeft(next),
      center: noun('center', { ink: facts.colors[i], location: at(pivot) }) };
  }
}

// A marker can leave its own goal to give a different marker room. Clearance
// markers are indexed by body (including gaps), turning markers by alignment.
function displacedMark(facts: GaugeChoiceFacts): Clause | undefined {
  const dependency = facts.markerDependency;
  if ((!facts.reopensTarget && !facts.restoresTarget && (!dependency || !same(dependency.before, dependency.after)))
    || !Array.isArray(facts.targets)) return;
  const targets = facts.targets.map(record), j = targets.findIndex(entry => entry?.body === facts.selectedBody);
  const target = targets[j]?.at ?? targets[j]?.target;
  if (!numbers(target, 2) || (dependency && same(target, dependency.target))) return;
  const slot = facts.kind === 'clearance' ? facts.selectedBody : j;
  const starts = record(facts.before)?.markers, ends = record(facts.expected)?.markers;
  if (!Array.isArray(starts) || !Array.isArray(ends)) return;
  const start = starts[slot], end = ends[slot];
  if (!numbers(start, 2) || !numbers(end, 2) || same(start, end)) return;
  const subject = noun('press', { modifier: 'current' }), object = markerAt(facts, start);
  if (same(start, target)) return action('move', { subject, object: noun('mark', { ink: facts.markerInk }),
    tense: 'can', origin: targetAt(target), destination: { preposition: 'to', term: at(end) } });
  if (same(end, target)) return action('move', { subject, object, tense: 'can',
    destination: { preposition: 'to', term: targetAt(target) } });
  const distance = ([x,y]: NativePoint) => Math.abs(x - target[0]) + Math.abs(y - target[1]);
  if (distance(end) > distance(start)) return action('move', { subject, object, tense: 'can',
    manner: 'away', origin: targetAt(target), destination: { preposition: 'to', term: at(end) } });
}

function comparedControls(facts: GaugeChoiceFacts): Clause[] {
  if (!Array.isArray(facts.alternatives) || !facts.alternatives.length) return [];
  const alternatives = facts.alternatives.map(record), clauses: Clause[] = [];
  const fits = alternatives.filter(item => item?.kind === 'fits').length;
  const overlap = alternatives.filter(item => item?.kind === 'overlap').length;
  const limits = alternatives.filter(item => item?.kind === 'outside_model').length;
  if (fits) clauses.push(action('give', { subject: count('control', fits, alternatives.length, 'other'),
    object: noun('move', { modifier: 'clear', article: 'a' }) }));
  if (overlap) clauses.push(action('produce', { subject: count('control', overlap, undefined, 'other'),
    object: noun('overlap', { of: noun('bar', { plural: true }) }), tense: 'would' }));
  if (limits) clauses.push(action('move', { subject: count('control', limits, undefined, 'other'),
    object: noun('bar', { article: 'a' }), destination: { preposition: 'outside', term: noun('limit', { modifier: 'measured', plural: true }) }, tense: 'would' }));
  return clauses;
}

// The planner retains the whole bar, including a possible overhang. The
// public check uses the same field intersection as turningObserved.
function visibleBar(facts: GaugeChoiceFacts, box: NativeBox, i: number): NativeBox | null {
  const model = record(facts.projectionModel), field = model?.field, segments = model?.segments;
  if (facts.kind !== 'turning' || !numbers(field, 4) || !Array.isArray(segments)
    || record(segments[i])?.mayClip !== true) return box;
  const l = Math.max(box[0], field[0]), t = Math.max(box[1], field[1]);
  const r = Math.min(box[2], field[2]), b = Math.min(box[3], field[3]);
  return l <= r && t <= b ? [l, t, r, b] : null;
}

function projectedChanges(facts: GaugeChoiceFacts, before: Projection, after: Projection): Clause[] {
  const clauses: Clause[] = [];
  const targets = targetPoints(facts);
  for (const [i, previous] of before.boxes.entries()) {
    const next = after.boxes[i];
    if (!next || same(previous, next)) continue;
    const start = visibleBar(facts, previous, i), end = visibleBar(facts, next, i);
    if (!start || !end) continue;
    const priorSize = size(previous), nextSize = size(next), visibleSize = size(end);
    const clipped = !same(start, previous) || !same(end, next);
    const axis = priorSize[0] === nextSize[0] ? 1 : priorSize[1] === nextSize[1] ? 0 : null;
    const rotates = axis === null && selectedOperation(facts) === 'turn' && priorSize[0] !== priorSize[1]
      && priorSize[0] === nextSize[1] && priorSize[1] === nextSize[0];
    const bar = noun('bar', { ink: facts.colors[i], location: at(topLeft(start)),
      ...(rotates ? { modifier: priorSize[0] > priorSize[1] ? 'horizontal' as const : 'vertical' as const } : {}) });
    if (axis !== null && priorSize[axis] !== nextSize[axis]) {
      const change = action('change', { subject: noun(axis === 0 ? 'width' : 'height', { of: bar,
        ...(clipped ? { modifier: 'modeled' as const } : {}) }), origin: length(priorSize[axis]),
        destination: { preposition: 'to', term: length(nextSize[axis]) },
        ...(!clipped && !same(topLeft(start), topLeft(end)) ? { location: at(topLeft(end)) } : {}) });
      if (!clipped) { clauses.push(check(change)); continue; }
      clauses.push(change);
    }
    if (clipped || !same(priorSize, nextSize)) clauses.push(check(action('have', {
      subject: clipped ? noun('region', { modifier: 'visible', of: bar }) : bar,
      object: pair(noun('width', { of: length(visibleSize[0]) }), noun('height', { of: length(visibleSize[1]) })),
      location: at(topLeft(end)) })));
    else clauses.push(check(action('move', { subject: bar, destination: { preposition: 'to', term: at(topLeft(end)) } })));
  }
  before.markers.forEach((mark, i) => {
    const next = after.markers[i];
    if (next) clauses.push(check(same(mark, next) ? action('stay', { subject: markerAt(facts, mark), manner: 'in place' })
      : action('move', { subject: markerAt(facts, mark), destination: { preposition: 'to', term: targets.some(point => same(point, next)) ? targetAt(next) : at(next) } })));
  });
  const fixed = before.boxes.filter((box, i) => after.boxes[i] && same(box, after.boxes[i]!)).length;
  if (fixed) clauses.push(check(action('remain', { subject: count('bar', fixed, undefined, 'other'), state: 'unchanged' })));
  return clauses;
}

/** Dedicated to the measured and projected gauge producers. It names the
 * controlled bars and preserves uncertainty about an unmeasured rotation. */
export function gaugeChoiceRationale(facts: GaugeChoiceFacts, evidence: readonly string[]) {
  const before = projection(facts.before), after = projection(facts.expected);
  if (!before || !before.boxes[facts.selectedBody]) return undefined;
  const bar = barAt(facts, before, facts.selectedBody);
  const button = noun('control', { ink: facts.colors[facts.selectedBody], location: at(facts.selectedControl) });
  const operation = selectedOperation(facts);
  const arm = operation === 'turn' ? visibleArm(facts, before, after) : undefined;
  const why: Clause[] = [], expected: Clause[] = [];
  let criterion: string;
  if (facts.kind === 'measure') {
    criterion = facts.ineffective === null ? 'gauges.first_color_matched_control' : 'gauges.other_control_after_no_effect';
    why.push(action('match', { subject: count('control', 2), object: noun('color', { of: bar }) }));
    if (facts.ineffective === null) why.push(action('rank', { subject: button, state: 'first', instrument: noun('order', { of: noun('observation') }) }));
    else why.push(action('change', { subject: noun('press', { modifier: 'earlier' }), object: pair(noun('bar', { plural: true }), noun('mark')), tense: 'past', negative: true }));
    why.push(action('test', { subject: such('SIC'), object: button, purpose: action('identify', { object: noun('bar', { modifier: 'affected', plural: true }) }) }));
    expected.push(check(action('extend', { subject: button, object: bar })), action('compare', { object: noun('position', { of: noun('bar', { modifier: 'other', plural: true }), plural: true }) }));
    for (const mark of before.markers) expected.push(check(action('move', { subject: markerAt(facts, mark) })));
  } else if (facts.kind === 'reverse') {
    criterion = 'gauges.verify_reverse_effect';
    why.push(action('extend', { subject: noun('press', { modifier: 'earlier' }), object: bar, tense: 'past' }));
    const shift = record(facts.pending)?.shift, mark = before.markers[0];
    if (before.markers.length === 1 && mark && numbers(shift, 2) && (shift[0] || shift[1])) why.push(action('move', {
      subject: noun('press', { modifier: 'earlier' }), object: markerAt(facts, [mark[0] - shift[0], mark[1] - shift[1]]),
      destination: { preposition: 'to', term: at(mark) }, tense: 'past' }));
    why.push(action('test', { subject: such('SIC'), object: button, purpose: action('verify', { object: noun('movement', { modifier: 'reverse' }),
      destination: { preposition: 'for', term: noun('route', { modifier: 'later', article: 'a' }) } }) }));
    if (after) expected.push(...projectedChanges(facts, before, after));
  } else if (facts.kind === 'turning' && !facts.directionKnown && operation === 'turn') {
    criterion = 'gauges.distinguish_required_turn';
    const pivot = before.pivots[facts.selectedBody];
    why.push(action('require', { subject: noun('route', { modifier: 'modeled' }), object: noun('rotation', { of: arm?.bar ?? bar }),
      ...(pivot ? { destination: { preposition: 'around', term: arm?.center ?? at(pivot) } } : {}) }),
      action('be', { subject: noun('direction', { of: noun('rotation') }), state: 'unknown' }),
      action('distinguish', { subject: noun('press', { of: button }), object: pair(noun('rotation', { modifier: 'clockwise' }), noun('rotation', { modifier: 'counterclockwise' })) }));
    const opposite = projection(facts.opposite);
    if (after && opposite) {
      expected.push(action('compare', { object: noun('bar', { plural: true }),
        ...(pivot ? { destination: { preposition: 'around' as const, term: noun('center', { of: noun('rotation'), location: at(pivot) }) } } : {}) }));
      const marker = before.markers.findIndex((_, i) => after.markers[i] && opposite.markers[i] && !same(after.markers[i]!, opposite.markers[i]!));
      if (marker >= 0) {
        const mark = markerAt(facts, before.markers[marker]!);
        expected.push(check(relate('or', action('reach', { subject: mark, object: at(after.markers[marker]!) }),
          action('reach', { subject: mark, object: at(opposite.markers[marker]!) }))));
      } else {
        const i = before.boxes.findIndex((_, i) => after.boxes[i] && opposite.boxes[i] && !same(after.boxes[i]!, opposite.boxes[i]!));
        if (i >= 0) {
          const occupies = (box: NativeBox) => action('have', { subject: barAt(facts, before, i),
            object: pair(noun('width', { of: length(size(box)[0]) }), noun('height', { of: length(size(box)[1]) })), location: at(topLeft(box)) });
          expected.push(check(relate('or', occupies(after.boxes[i]!), occupies(opposite.boxes[i]!))));
        }
      }
    }
  } else {
    criterion = facts.reopensTarget ? 'gauges.release_alignment_for_clearance' : facts.restoresTarget ? 'gauges.restore_released_alignment'
      : facts.receivers?.length ? 'gauges.preserve_shared_clearance' : facts.target ? 'gauges.advance_marker_on_clear_route' : 'gauges.clear_obstructing_bars';
    const receivers = facts.receivers?.length ? facts.receivers : [facts.selectedBody];
    const bars = receivers.filter(i => before.boxes[i]).map(i => barAt(facts, before, i));
    const span = record(facts.move)?.quarterTurns ?? 1;
    const knownTurn = facts.kind === 'turning' && operation === 'turn' && facts.directionKnown
      && (facts.hypothesis === 1 || facts.hypothesis === -1) && (span === 1 || span === 2);
    if (knownTurn) {
      const pivot = before.pivots[facts.selectedBody];
      const rotation = span === 2 ? noun('turn', { article: 'a', modifier: 'half', of: arm?.bar ?? bar })
        : noun('rotation', { article: 'a', modifier: facts.hypothesis === 1 ? 'counterclockwise' : 'clockwise', of: arm?.bar ?? bar });
      why.push(action('produce', { subject: button, object: rotation, tense: 'can',
        ...(pivot ? { destination: { preposition: 'around', term: arm?.center ?? at(pivot) } } : {}) }));
      const parent = span === 2 ? foldedParent(facts, before) : undefined;
      if (parent) why.push(action('point', { subject: noun('turn', { article: 'a', modifier: 'quarter' }), object: noun('bar',{ink:facts.colors[facts.selectedBody]}),
        destination: { preposition: 'toward', term: parent }, tense: 'would' }));
    } else if (operation) why.push(action(operation === 'turn' ? 'rotate' : operation === 'extend' ? 'extend' : 'shorten', {
      subject: button, object: bars.length === 1 ? bars[0]! : termList(...bars), tense: 'can',
      ...(operation === 'turn' && before.pivots[facts.selectedBody] ? { destination: { preposition: 'around' as const, term: at(before.pivots[facts.selectedBody]!) } } : {}) }));
    const displaced = displacedMark(facts);
    if (displaced) why.push(displaced);
    if (facts.reopensTarget) why.push(action('release', { subject: noun('press', { modifier: 'current' }), object: noun('alignment', { modifier: 'earlier' }), manner: 'temporarily',
      purpose: action('give', { object: noun('clearance'), destination: { preposition: 'to', term: noun('assembly', { modifier: 'other' }) } }) }));
    else if (facts.restoresTarget) why.push(action('restore', { subject: noun('press', { modifier: 'current' }), object: noun('alignment', { modifier: 'earlier' }),
      destination: { preposition: 'after', term: noun('clearance', { of: noun('assembly', { modifier: 'other' }) }) } }));
    else if (facts.receivers?.length) why.push(action('preserve', { subject: noun('movement', { modifier: 'projected' }), object: noun('clearance', { of: count('bar', facts.receivers.length) }) }));
    const dependency = facts.markerDependency;
    if (dependency) {
      const startOfGoal = why.length;
      const mark = markerAt(facts, dependency.before);
      why.push(action('require', { subject: noun('alignment'), object: mark, purpose: action('reach', { object: targetAt(dependency.target) }) }));
      if (!same(dependency.before, dependency.after)) why.push(action('move', { subject: noun('press', { modifier: 'current' }),
        object: noun('mark', { article: 'this' }),
        destination: { preposition: 'to', term: at(dependency.after) }, tense: dependency.conditional ? 'may' : 'can' }));
      if (dependency.operation === 'turn') {
        // A retained route can include a prefix that has already run. A turn
        // can clear another assembly without ever extending this bar again.
        const next = Array.isArray(facts.route) && facts.remaining > 1 && facts.remaining <= facts.route.length
          ? record(facts.route[facts.route.length - facts.remaining + 1]) : undefined;
        const extendsBar = next?.operation === 'extend' && (Array.isArray(next.receivers)
          ? next.receivers.includes(facts.selectedBody) : next.body === facts.selectedBody);
        const subject = knownTurn ? noun('turn', { modifier: span === 2 ? 'half' : 'quarter' }) : noun('rotation');
        why.push(arm ? action('move', { subject, object: arm.bar, destination: { preposition: 'to', term: at(arm.next) }, tense: 'can' })
          : action('change', { subject, object: extendsBar ? noun('direction', { of: noun('extension', { modifier: 'next' }) }) : noun('orientation', { of: bar }) }));
      }
      const omitted = dependency.operation === 'turn'
        ? action('skip', { subject: such('SIC'), object: noun('press', { article: 'this' }) })
        : action('issue', { subject: such('SIC'), object: noun('press', { modifier: 'current' }), negative: true });
      // The alignment clause identifies this mark by its measured position.
      // The counterfactual has only one location, the projected end of the route.
      if (dependency.omission === 'misaligned') why.push(relate('if', action('leave', { subject: noun('route', { modifier: 'retained' }),
        object: noun('mark', { article: 'this', ink: facts.markerInk }), location: at(dependency.without),
        tense: dependency.conditional ? 'may' : 'would' }), omitted));
      else {
        const obstruction = dependency.omission === 'divider' ? noun('separator') : dependency.omission === 'length' ? noun('limit', { of: noun('length') })
          : dependency.omission === 'field' ? noun('border', { of: noun('field') }) : dependency.omission === 'overlap' ? noun('overlap', { of: noun('bar', { plural: true }) })
            : dependency.omission === 'marker_support' ? noun('support', { modifier: 'missing', of: mark }) : noun('obstacle');
        why.push(relate('if', action('block', { subject: obstruction, object: noun('route', { modifier: 'modeled' }), tense: dependency.conditional ? 'may' : 'would',
          destination: { preposition: 'after', term: count('press', dependency.blockedAfter ?? 0) } }), omitted));
      }
      // Explain the imminent orientation constraint before the distant
      // alignment goal. Keep the mark and its predicted location together.
      if (dependency.operation==='turn' && dependency.omission!=='misaligned') {
        const goalSize = same(dependency.before,dependency.after) ? 1 : 2;
        why.push(...why.splice(startOfGoal,goalSize));
      }
    } else if (!facts.reopensTarget && !facts.restoresTarget && !facts.receivers?.length) why.push(action('give', { subject: noun('movement', { modifier: 'projected' }),
      object: noun('clearance'), destination: { preposition: 'to', term: noun('route', { of: noun('bar', { modifier: 'marked', plural: true }) }) } }));
    if (facts.kind === 'route') why.push(action('avoid', { subject: noun('route', { modifier: 'shortest' }), object: noun('separator') }));
    why.push(dependency && facts.retained ?
      action('remain',{subject:count('press',facts.remaining),destination:{preposition:'on',term:noun('route',{modifier:'retained'})}})
      : action('require', { subject: noun('route', { modifier: facts.retained ? 'retained' : 'selected' }), object: count('press', facts.remaining, undefined, 'remaining') }));
    if (facts.kind === 'clearance' && !facts.retained) why.push(
      action('rank', { subject: noun('search'), object: noun('route', { plural: true }), destination: { preposition: 'by', term: noun('count', { of: noun('press', { plural: true }) }) } }),
      action('find', { subject: noun('search'), object: noun('route', { modifier: 'complete' }), state: 'first', tense: 'past' }));
    why.push(...comparedControls(facts));
    if (after) expected.push(...projectedChanges(facts, before, after));
  }
  if (!expected.length) return undefined;
  return choiceRationale(criterion, sentences(...why), { ...facts }, evidence, { expected: sentences(...expected) });
}
