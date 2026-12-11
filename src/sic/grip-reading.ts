// Closing the tool and carrying a support are different observations.
// Intent uses only the decision board. No command label enters the grammar.
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import { nextCarriedStep, type CarriedStep, type CarriedSupport } from './carried-support-route.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Command = { id: number; data?: { x?: number; y?: number } };
type Reading = { reason?: Clause; expectation?: Clause; result?: Clause };
type Probe = Extract<CarriedStep, { kind: 'grip' | 'button' }>;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const pixel = ([x, y]: NativeBox | NativePoint) => site(x + 1, y + 1, 'pixel');
const tool = noun('tool'), handle = noun('handle'), support = noun('piece', { modifier: 'movable' }), cursor = noun('cursor'), grip = noun('grip');

function locate(rows: NativeRows, layout: CarriedSupport['layout']) {
  const { field: [left, top, right, bottom], pitch } = layout;
  const parts = geometricComponents(rows).filter(({ bbox: [x, y, u, v] }) =>
    x >= left && y >= top && u <= right && v <= bottom);
  const tools = parts.filter(p => p.color === layout.toolInk && !p.rectangular && p.area >= 12);
  const supports = parts.filter(p => p.color === layout.handleInk && p.area === layout.handleArea);
  const cursors = parts.filter(p => p.color === layout.actorInk && p.rectangular && p.area === pitch * pitch
    && p.bbox[2] - p.bbox[0] + 1 === pitch);
  if (tools.length !== 1 || supports.length !== 1 || cursors.length !== 1
    || !same(supports[0]!.mask, layout.supportMask)) return;
  return { tool: tools[0]!, support: supports[0]!, cursor: cursors[0]! };
}
type Pose = NonNullable<ReturnType<typeof locate>>;

function intent(step: Probe, start: Pose): Reading {
  const key = noun('control', { location: pixel(step.point) });
  const toolAt = noun('tool', { location: pixel(start.tool.bbox) });
  const supportAt = noun('piece', { location: pixel(start.support.bbox) });
  const still = action('stay', { subject: cursor, location: pixel(start.cursor.bbox) });
  if (step.kind === 'grip') {
    return {
      reason: sentences(
        action('align', { subject: noun('opening', { of: tool }), destination: { preposition: 'with', term: handle } }),
        action('use', { object: key, purpose: check(action('grip', { subject: tool, object: support, tense: 'can' })) })),
      expectation: sentences(
        check(action('close', { subject: noun('opening', { of: toolAt }), destination: { preposition: 'around', term: handle } })),
        action('share', { subject: pair(tool, support), tense: 'must', object: noun('shift', { modifier: 'same' }),
          purpose: action('confirm', { object: grip }) })),
    };
  }
  return {
    reason: sentences(
      action('have', { subject: key, object: noun('effect', { article: 'no', modifier: 'recorded' }),
        destination: { preposition: 'with', term: toolAt } }),
      relate('while', action('use', { object: such('it'), purpose: check(action('follow', { subject: support, object: tool })) }), still)),
    expectation: sentences(
      check(action('share', { subject: pair(toolAt, supportAt), object: noun('shift', { modifier: 'same' }) })),
      check(still, 'that'),
      relate('if', action('remain', { subject: grip, state: 'unconfirmed' }),
        action('stay', { subject: noun('tool'), manner: 'in place' }))),
  };
}

function observation(start: Pose, end: Pose, step: Probe, model: CarriedSupport): Clause | undefined {
  if (!same(start.cursor.bbox, end.cursor.bbox)) return;
  const a = start.tool.bbox, b = end.tool.bbox, c = start.support.bbox, d = end.support.bbox;
  if (step.kind === 'grip') {
    if (!same(c, d) || (start.tool.area === end.tool.area && a[2] - a[0] === b[2] - b[0] && a[3] - a[1] === b[3] - b[1])) return;
    return sentences(
      action('change', { subject: noun('tool', { location: pixel(a) }), tense: 'past', object: noun('shape', { article: 'its' }) }),
      action('stay', { subject: pair(support, noun('cursor', { location: pixel(start.cursor.bbox) })), tense: 'past', manner: 'in place' }),
      action('remain', { subject: grip, state: 'unconfirmed' }));
  }
  const dx = b[0] - a[0], dy = b[1] - a[1], learned = model.vectors[step.index];
  if ((dx === 0) === (dy === 0) || dx !== d[0] - c[0] || dy !== d[1] - c[1]
    || !same(start.tool.mask, end.tool.mask) || (learned && !same(learned, [dx, dy]))) return;
  const shift = noun('shift', { article: 'a', modifier: dx ? dx > 0 ? 'rightward' : 'leftward' : dy > 0 ? 'downward' : 'upward',
    of: count('pixel', Math.abs(dx || dy)) });
  return sentences(
    action('share', { subject: pair(noun('tool', { location: pixel(a) }), noun('piece', { location: pixel(c) })),
      object: shift, tense: 'past' }),
    action('stay', { subject: cursor, location: pixel(start.cursor.bbox), tense: 'past' }),
    action('confirm', { subject: noun('movement', { article: 'this', modifier: 'shared' }), object: grip }));
}

/** Call with no return for Why/Check. A second call with the settled return
 * can supply only Observed. Evidence resolution and attestation remain external. */
export function gripReading(choice: CapturedChoiceRationale, command: Command, before: NativeRows,
  after?: NativeRows): Reading | undefined {
  if (command.id !== 6 || !['remote.test_aligned_grip', 'remote.measure_tool_control'].includes(choice.criterion)
    || !choice.capturedAt || !choice.evidence?.includes(choice.capturedAt.observationRef)) return;
  try {
    const { kind, operation, model, step } = choice.facts as unknown as
      { kind: string; operation: string; model: CarriedSupport; step: CarriedStep };
    if (kind !== 'carried' || operation !== step.kind || (step.kind !== 'grip' && step.kind !== 'button')
      || !same(step.point, [command.data?.x, command.data?.y])) return;
    if (step.kind === 'grip') {
      if (model.grip !== 'open' || choice.criterion !== 'remote.test_aligned_grip') return;
    } else if (model.grip !== 'pending' || choice.criterion !== 'remote.measure_tool_control'
      || !model.stableActor || !step.probe || step.expectedTool || !model.gripTests.length) return;

    // Only the docking test or an untried command at the current pose.
    // This never invokes route planning for a held piece.
    const proposed = nextCarriedStep(model, before, 1);
    if (!proposed || proposed.kind !== step.kind || !same(proposed.point, step.point)
      || step.kind === 'button' && (proposed.kind !== 'button' || !proposed.probe || proposed.index !== step.index)) return;
    const start = locate(before, model.layout);
    if (!start || step.kind === 'button' && !same(start.tool.bbox.slice(0, 2), model.heldOrigin)) return;
    if (!after) return intent(step, start);
    if (after.length !== before.length || after.some((row, i) => row.length !== before[i]?.length)) return;
    const end = locate(after, model.layout);
    const result = end && observation(start, end, step, model);
    return result ? { result } : undefined;
  } catch (error) {
    if (!(error instanceof TypeError || error instanceof RangeError)) throw error;
  }
}
