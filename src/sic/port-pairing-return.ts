import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { PointSet, pointKey, type Point } from '../logos-engine/v6-point-set.ts';
import { compatiblePorts, placedPorts, portAgreement, type PortModel, type PortPose } from '../logos-engine/v6-port-assembly.ts';
import { portPairingLandmarks } from './choice-port-pairing.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, pair, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };

// These are the shapes and connection points retained before the command.
// Do not re-learn them from the winning picture or from a later selection.
export function pairingObservation(model: PortModel, prior: readonly PortPose[], next: readonly PortPose[],
    beforeObservationRef: string, observationRef: string, frameIndex?: number) {
  const { width, height, background, marker, unit, phase } = model;
  return { schema: 'sic.port-pairing-return.v1', beforeObservationRef, observationRef,
    width, height, background, marker, unit, phase, prior, next,
    bodies: model.bodies.map(body => ({ known: body.known, material: body.material.sorted(), ports: body.ports.sorted() })),
    ...(frameIndex === undefined ? {} : { frameIndex }) };
}

const grid = ([x, y]: Point) => site(x + 1, y + 1);
const position = ([, x, y]: PortPose) => site(x + 1, y + 1);
const point = (v: unknown): v is Point => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger);
const pose = (v: unknown): v is PortPose => Array.isArray(v) && v.length === 3 && v.every(Number.isSafeInteger)
  && v[0] >= 0 && v[0] <= 3;

export function completesPortPairing(model: PortModel, poses: readonly PortPose[]) {
  if (model.bodies.some(body => !body.known)) return 0;
  const placements = new Map<number, PortPose>();
  const counts = new Map<string, number>();
  for (const [index, pose] of poses.entries()) {
    if (!compatiblePorts(model, index, pose, placements)) return 0;
    placements.set(index, pose);
    for (const point of placedPorts(model, index, pose)[1]) {
      const key = pointKey(point);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.values()].every(count => count === 2) ? counts.size : 0;
}

/** Require a single moving piece. Re-read its pose on exactly the two
 * public boards bound by the check, including the designated winning frame. */
export function portPairingFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean,
    boards: Boards): Clause | undefined {
  const check = r.nativeCheck, q = choice.facts;
  const f = check?.observationFacts as ReturnType<typeof pairingObservation> | undefined;
  if (!check?.observationRef || check.matched === false || !f || f.schema !== 'sic.port-pairing-return.v1'
      || f.beforeObservationRef !== choice.capturedAt.observationRef || f.observationRef !== check.observationRef
      || q.input !== 'ACTION' + r.command || !Number.isSafeInteger(f.unit) || f.unit < 1 || !point(f.phase)
      || f.phase.some(n => n < 0) || f.width !== boards.before[0]?.length || f.height !== boards.before.length
      || f.unit > Math.min(f.width, f.height) || !Number.isSafeInteger(f.marker) || !Number.isSafeInteger(f.background)
      || !Array.isArray(f.bodies) || f.bodies.length < 2 || !Array.isArray(f.prior) || !Array.isArray(f.next)
      || f.prior.length !== f.bodies.length || f.next.length !== f.prior.length
      || !f.prior.every(pose) || !f.next.every(pose) || !same(q.poses, f.prior)
      || f.bodies.some(b => typeof b.known !== 'boolean' || !Array.isArray(b.material) || !b.material.length
        || !b.material.every(point) || !Array.isArray(b.ports) || !b.ports.every(point))
      || !same(q.knownBodies, f.bodies.map(b => b.known)) || !same(q.connectionCounts, f.bodies.map(b => b.ports.length))) return;
  const index = f.frameIndex;
  if (won ? index === undefined || !Number.isSafeInteger(index) || index < 0 : index !== undefined) return;
  const after = index === undefined ? boards.after : boards.frames?.[index];
  const { width, height, background, marker, unit, phase, prior, next } = f;
  const model: PortModel = { width, height, background, marker, unit, phase, poses: prior,
    bodies: f.bodies.map(b => ({ known: b.known, material: new PointSet(b.material), ports: new PointSet(b.ports) })) };
  if (!after || after.length !== height || after[0]?.length !== width || !portAgreement(boards.before, model, prior)
      || !portAgreement(after, model, next) || portAgreement(after, model, prior)
      || model.bodies.some(b => !b.ports.isSubset(b.material))) return;
  const changed = next.flatMap((p, i) => same(p, prior[i]) ? [] : [i]);
  const part = changed[0];
  if (changed.length !== 1 || part === undefined || (q.part !== null && part !== q.part)) return;
  const from = prior[part]!, to = next[part]!;
  const landmarks = portPairingLandmarks(model, prior, part, null);
  const cell = 'pieceCell' in landmarks ? landmarks.pieceCell : undefined;
  const cue = q.part === null && Array.isArray(q.comparisonCells) ? q.comparisonCells[part] : q.pieceCell;
  if (!cell || !same(cell, cue)) return;
  const solid = noun('cell', { modifier: 'solid', location: grid(cell) });
  const piece = noun('piece', { containing: solid });
  const statements: Clause[] = [];
  const rotation = (to[0] - from[0] + 4) % 4;
  if (rotation) {
    if (won || q.strategy !== 'orient_piece_for_matching' || from[1] !== to[1] || from[2] !== to[2]
        || (choice.criterion !== 'ports.test_required_rotation' && choice.criterion !== 'ports.reuse_measured_rotation')
        || (choice.criterion === 'ports.reuse_measured_rotation' && (rotation !== q.measuredTurn
          || typeof q.rotationProofRef !== 'string' || !choice.evidence.includes(q.rotationProofRef)))) return;
    // A symmetric body cannot distinguish both directions.
    for (let k = 0; k < 4; k++) {
      if (k === to[0]) continue;
      const alternative = [...prior];
      alternative[part] = [k, from[1], from[2]];
      if (portAgreement(after, model, alternative)) return;
    }
    statements.push(action('rotate', { subject: piece, tense: 'past',
      object: noun('turn', { article: 'a', modifier: rotation === 2 ? 'half' : 'quarter' }),
      ...(rotation === 2 ? {} : { destination: { preposition: 'in' as const,
        term: noun('direction', { modifier: rotation === 1 ? 'clockwise' : 'counterclockwise' }) } }) }));
    if (Array.isArray(q.goal) && pose(q.goal[part]) && q.goal[part][0] === to[0]) {
      statements.push(action('reach', { subject: such('it'), object: noun('orientation', { article: 'its', modifier: 'planned' }), tense: 'past' }));
    }
  } else {
    const probe = q.strategy === 'learn_piece_motion'
      && ['ports.identify_responsive_piece', 'ports.measure_unused_control'].includes(choice.criterion);
    const route = q.strategy === 'translate_piece_for_matching' && same(q.expected, next)
      && ['ports.shortest_separated_route', 'ports.approach_temporary_overlap', 'ports.test_temporary_overlap'].includes(choice.criterion);
    if ((!probe && !route) || (won && !route) || (from[1] === to[1]) === (from[2] === to[2])) return;
    if (probe) {
      const dx = to[1] - from[1], dy = to[2] - from[2];
      statements.push(action('move', { subject: piece, tense: 'past', object: count('cell', Math.abs(dx || dy)),
        destination: { preposition: 'in', term: noun('direction', {
          modifier: dx ? dx < 0 ? 'leftward' : 'rightward' : dy < 0 ? 'upward' : 'downward' }) } }));
    } else {
      statements.push(action('identify', { subject: solid, object: noun('piece', { modifier: 'moving' }), tense: 'past' }));
    }
    statements.push(action('meet', { subject: pair(noun('row', { modifier: 'top', article: 'its' }),
      noun('column', { article: 'its', modifier: 'leftmost' })), location: position(from), tense: 'past' }),
    action('move', { subject: noun('point', { article: 'this' }), destination: { preposition: 'to', term: position(to) }, tense: 'past' }));
    if (q.overlapping === true) {
      const [full, ports] = placedPorts(model, part, to);
      if (!next.some((p, i) => {
        if (i === part) return false;
        const [other, connectors] = placedPorts(model, i, p);
        return !full.difference(ports).disjoint(other) || !other.difference(connectors).disjoint(full);
      })) return;
      statements.push(action('match', { subject: noun('arrangement', { modifier: 'visible' }),
        object: noun('overlap', { modifier: 'predicted' }), tense: 'past' }));
    }
  }
  statements.push(action('keep', { subject: noun('piece', { modifier: 'other', plural: true }),
    object: pair(noun('position', { article: 'their', plural: true }), noun('orientation', { article: 'their', plural: true })), tense: 'past' }));
  if (!won) return sentences(...statements);
  const pairs = completesPortPairing(model, next);
  if (!pairs || index === undefined) return;
  return sentences(...statements,
    action('show', { subject: reference('frame', index + 1), object: noun('arrangement', { modifier: 'predicted' }), tense: 'past' }),
    action('form', { subject: noun('point', { modifier: 'measured', plural: true, of: noun('connection', { article: undefined }) }), object: count('pair', pairs), tense: 'past' }),
    action('overlap', { subject: noun('cell', { modifier: 'solid', plural: true }), negative: true, tense: 'past' }),
    action('complete', { subject: such('SIC'), object: reference('level', r.fromLevel), tense: 'past' }));
}
