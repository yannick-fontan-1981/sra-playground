import type { ReachTest } from './inner-voice-control-reach.ts';
import type { FramedOffer, FramedRecord } from '../logos-engine/v6-framed-transfer-observation.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { choiceRationale, type CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, check, count, noun, pair, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Strategy = 'test_reception_by_analogy' | 'test_matching_reception' | 'prepare_uniform_reception'
  | 'reuse_measured_offset' | 'test_banded_control';
type Boards = { readonly before: NativeRows; readonly after: NativeRows; readonly frames?: readonly NativeRows[] };
const pixel = (x: number, y: number) => site(x + 1, y + 1, 'pixel');
const corner = (box: NativeBox) => pixel(box[0], box[1]);
const validBox = (b: unknown): b is NativeBox => Array.isArray(b) && b.length === 4
  && b.every(n => Number.isSafeInteger(n) && n >= 0) && b[2] >= b[0] && b[3] >= b[1];
const shift = (axis: string, delta: number) => noun('shift', { article: 'a', of: count('pixel', Math.abs(delta)),
  modifier: axis === 'column' ? delta < 0 ? 'leftward' : 'rightward' : delta < 0 ? 'upward' : 'downward' });

/** The graph has chosen one of these strategies already. Resolve its actual
 * premise IDs at that instant, including the observed support of an analogy.
 * A hypothesis ID is never substituted for an observation. */
export function framedChoice(strategy: Strategy, offer: FramedOffer, ref: string,
  spans: readonly FramedRecord[], receipts: readonly FramedRecord[], source: NativeBox | null, marker: NativeBox | null, reach?: ReachTest) {
  const { facts: f, point_x: x, point_y: y, patches } = offer;
  if (f.parallel_solid_band_mutually_unique !== true || f.candidate_execution_count !== 0
    || patches.length !== 2 || !validBox(patches[0]?.bbox) || !validBox(patches[1]?.bbox)) return;
  const probe = strategy === 'test_banded_control', offset = strategy === 'reuse_measured_offset';
  const analogy = strategy === 'test_reception_by_analogy';
  const claims: unknown = probe ? [] : offset ? f.point_span_locus_support_claim_refs
    : analogy ? f.analogy_support_refs : f.framed_reception_locus_premise_refs;
  if (!Array.isArray(claims) || (!probe && claims.length === 0)) return;
  const support: { claim: string; ref: string; kind: 'motion' | 'reception' }[] = [];
  for (const claim of claims) {
    const motion = spans.find(s => s.source_claim_ref === claim);
    const record = motion ?? receipts.find(s => s.source_claim_ref === claim);
    if (typeof claim !== 'string' || typeof record?.current_frame_ref !== 'string') return;
    support.push({ claim, ref: record.current_frame_ref, kind: motion ? 'motion' : 'reception' });
  }
  if (!probe && !support.some(s => s.kind === 'motion')) return;
  const at = pixel(x, y);
  const axis = offset ? f.point_span_locus_axis : f.framed_reception_locus_axis;
  const delta = offset ? f.point_span_locus_expected_delta : f.framed_reception_locus_expected_delta;
  if (!probe && ((axis !== 'column' && axis !== 'row') || !Number.isSafeInteger(delta) || !delta)) return;
  let why: Clause, expected: Clause;
  if (probe) {
    const a = patches[0]!.bbox, b = patches[1]!.bbox;
    const bands = noun('band', { plural: true, location: pair(corner(a), corner(b)),
      modifier: a[0] === b[0] && a[2] === b[2] ? 'horizontal' : a[1] === b[1] && a[3] === b[3] ? 'vertical' : undefined });
    why = sentences(action('form', { subject: bands, object: noun('pair', { article: 'a', modifier: 'unique' }) }),
      action('test', { object: noun('point', { modifier: 'untried', location: at }),
        destination: { preposition: 'between', term: such('them') }, purpose: action('identify', { object: noun('movement', { modifier: 'possible' }) }) }));
    if (reach) {
      const probe = noun('point', { modifier: 'untested', location: at });
      const span = count('pixel', reach.probe.reach);
      why = sentences(why, action('have', { subject: bands, object: noun('length', { article: 'a', of: span }) }),
        action('distinguish', { subject: noun('test', { of: probe }), object: count('model', reach.prediction.models.length),
          tense: 'may' }));
    }
    expected = check(relate('or', action('move', { subject: noun('band', { plural: true }) }),
      action('move', { subject: noun('piece', { modifier: 'nearby', plural: true }) })));
  } else if (offset) {
    if (!f.point_span_current_support_exact || f.point_span_locus_binding_count !== 1) return;
    why = sentences(action('match', { subject: noun('endpoint', { plural: true, modifier: 'current' }),
      object: noun('endpoint', { plural: true, of: noun('support', { modifier: 'measured' }) }) }),
    action('test', { object: noun('offset', { modifier: 'earlier', of: noun('click') }), location: at }));
    expected = check(action('complete', { subject: noun('support', { modifier: 'same' }), object: shift(axis, delta) }));
  } else {
    if (!validBox(source) || !validBox(marker) || !support.some(s => s.kind === 'reception')
      || f.framed_reception_locus_binding_count !== 1 || f.framed_reception_analogy !== analogy) return;
    const shape = noun('shape', { location: corner(source) }), frame = noun('frame', { location: corner(marker) });
    const test = action('use', { object: noun('offset', { modifier: 'measured' }), location: at,
      purpose: action('test', { object: noun('alignment') }) });
    why = analogy ? sentences(
      action('match', { subject: noun('outline', { of: shape }),
        object: noun('outline', { of: noun('shape', { modifier: 'earlier' }) }) }),
      relate('so', action('have', { subject: frame, object: noun('interior', { modifier: 'different', article: 'a' }) }),
        action('remain', { subject: noun('reception', { article: 'this' }), object: noun('hypothesis', { article: 'a' }) }), 'comma'), test)
      : sentences(strategy === 'test_matching_reception'
        ? action('share', { subject: pair(shape, frame), object: noun('outline', { modifier: 'same' }) })
        : action('match', { subject: noun('interior', { of: frame }), object: shape, negative: true }),
        test);
    expected = sentences(check(action('align', { subject: shift(axis, delta), object: frame,
      destination: { preposition: 'with', term: shape } })),
      check(action('enter', { subject: noun('shape'), object: noun('frame') })));
  }
  return choiceRationale('framed.' + strategy, why, {
    strategy, point: [x, y], bands: patches, support, source, marker,
    ...(reach ? { alternatives: reach.alternatives.map(t => ({ reach: t.probe.reach, channel: t.probe.channel,
      action: t.probe.command, predictions: t.prediction.readings })), responseRefs: reach.refs, extent: reach.probe.reach } : {}),
    ...(probe ? {} : { axis, delta }), unique: f.parallel_solid_band_mutually_unique,
    attempts: f.candidate_execution_count, ...(analogy ? { hypotheses: f.analogy_hypotheses } : {}),
  }, [ref, ...(reach?.refs ?? []), ...support.map(s => s.ref), ...(analogy && Array.isArray(f.analogy_proof) ? f.analogy_proof : [])], { expected,
    goal: action('test', { object: noun('control', { location: at }),
      purpose: action('identify', { object: noun(probe || offset ? 'movement' : 'reception') }) }) });
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
function crop(rows: NativeRows, [x, y, r, b]: NativeBox) {
  if (b >= rows.length || r >= (rows[0]?.length ?? 0)) return;
  return rows.slice(y, b + 1).map(line => line.slice(x, r + 1));
}

/** Only compare the target that actually received the pattern. On official
 * completion the returned level has already changed, so inspect the cited
 * animation frame and recheck the two possible sites of the moving frame. */
export function framedFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean, boards: Boards): Clause | undefined {
  const c = r.nativeCheck, f = c?.observationFacts;
  if (!c || !f || !['sic_framed_reception', 'sic_follow_observed_framed_transfer'].includes(c.family)
    || choice.criterion !== 'framed.' + choice.facts.strategy || r.command !== 6 || !same(choice.facts.point, r.clickPosition)
    || f.schema !== 'sic.framed-return.v1' || f.beforeRef !== choice.capturedAt.observationRef
    || f.afterRef !== c.observationRef || f.completed !== won) return;
  const source = f.source, target = f.target;
  if (!validBox(source) || !validBox(target)) return;
  const pattern = crop(boards.before, source);
  if (!pattern) return;
  if (won) {
    const k = f.frameIndex, frame = typeof k === 'number' && Number.isSafeInteger(k) && k >= 0 && boards.frames?.[k];
    const { axis, delta } = choice.facts;
    if (f.kind !== 'animation' || !frame || typeof k !== 'number' || !same(source, choice.facts.source) || !same(target, choice.facts.marker)
      || typeof delta !== 'number' || !Number.isSafeInteger(delta) || !delta || (axis !== 'column' && axis !== 'row')) return;
    const dx = axis === 'column' ? delta : 0, dy = axis === 'row' ? delta : 0;
    const shifted: NativeBox = [target[0] + dx, target[1] + dy, target[2] + dx, target[3] + dy];
    const sites = [target, shifted].filter(b => validBox(b) && crop(boards.before, b)
      && (b[2] < source[0] || b[0] > source[2] || b[3] < source[1] || b[1] > source[3]));
    const shown = sites.filter(b => same(pattern, crop(frame, b)));
    if (shown.length !== 1 || same(pattern, crop(frame, source))
      || sites.some(b => same(pattern, crop(boards.before, b)))) return;
    return sentences(action('show', { subject: reference('frame', k + 1), tense: 'past',
      object: noun('shape', { modifier: 'same' }), location: corner(shown[0]!) }),
      action('disappear', { subject: noun('pattern'), origin: corner(source), tense: 'past' }),
      action('complete', { subject: such('SIC'), object: reference('level', r.fromLevel), tense: 'past' }));
  }
  if (f.frameIndex !== null || typeof f.claim !== 'string' || !same(pattern, crop(boards.after, target))
    || same(pattern, crop(boards.before, target)) || same(pattern, crop(boards.after, source))) return;
  if (f.kind === 'reception') return action('appear', { subject: noun('pattern', { location: corner(source) }),
    destination: { preposition: 'in', term: noun('frame', { location: corner(target) }) }, tense: 'past' });
  if (f.kind !== 'motion' || (f.axis !== 'column' && f.axis !== 'row')) return;
  const dx = target[0] - source[0], dy = target[1] - source[1], delta = f.axis === 'column' ? dx : dy;
  if (!delta || !same(f.delta, [dy, dx]) || (f.axis === 'column' ? dy : dx)) return;
  return sentences(action('complete', { subject: noun('support', { of: noun('band', { plural: true }) }),
    object: shift(f.axis, delta), tense: 'past' }),
    action('move', { subject: noun('corner', { modifier: 'upper left', article: 'its' }), origin: corner(source),
      destination: { preposition: 'to', term: corner(target) }, tense: 'past' }),
    action('keep', { subject: such('SIC'), object: noun('offset', { of: noun('click') }), tense: 'past',
      destination: { preposition: 'for', term: noun('test', { article: 'a', modifier: 'later' }) } }));
}
