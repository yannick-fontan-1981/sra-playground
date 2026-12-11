import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';
import type { PortChoiceFacts } from './choice-route-rationales.ts';
import type { GeometryControl } from './port-geometry-control.ts';
import { placedPorts, type PortModel, type PortPose } from '../logos-engine/v6-port-assembly.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';

/** These are explanation facts from the selected assembly and the exact pose
 * used by its guard. They do not search for a new fit or choose a command. */
export interface PortPairingChoiceFacts extends PortChoiceFacts {
  point?: NativePoint;
  pieceCell?: NativePoint;
  comparisonCells?: readonly NativePoint[];
  piecePixel?: NativePoint;
  grid?: { unit: number; phase: NativePoint };
  pairingSites?: readonly NativePoint[];
  requiresOtherMoves?: boolean;
  control?: GeometryControl | null;
  rotationProofRef?: string;
  rotationStepsLeft?: number;
  lastMotion?: { input: string; delta: NativePoint; proofRef?: string };
}

export function portPairingLandmarks(model: PortModel, poses: readonly PortPose[], part: number | null,
  goal: readonly PortPose[] | null, measuredTurn?: number) {
  // Use the current step, not the target pose. A solid cell of this piece
  // can also be another piece's port during an overlap (CN04 A93).
  const views = poses.map((pose, index) => placedPorts(model, index, pose));
  const uniqueSolid = (index: number) => {
    const [material, ports] = views[index]!;
    return material.difference(ports).sorted().find(point =>
      !views.some(([other], j) => j !== index && other.has(point)));
  };
  if (part === null) {
    // Before identifying the responsive piece, locate every candidate or
    // omit the list. A partial list could bias the comparison.
    const comparisonCells: NativePoint[] = [];
    for (let index = 0; index < poses.length; index++) {
      const at = uniqueSolid(index);
      if (!at) return {};
      comparisonCells.push(at);
    }
    return comparisonCells.length ? { comparisonCells } : {};
  }
  // A bounding origin may be empty (CN04 A39), so use a separate visual cue.
  const pieceCell = uniqueSolid(part);
  const piecePixel: NativePoint | undefined = pieceCell && [
    model.phase[0] + pieceCell[0] * model.unit + Math.floor(model.unit / 2),
    model.phase[1] + pieceCell[1] * model.unit + Math.floor(model.unit / 2),
  ];
  return { ...(pieceCell && piecePixel ? { pieceCell, piecePixel } : {}), grid: { unit: model.unit, phase: model.phase }, ...(goal ? {
    pairingSites: placedPorts(model, part, goal[part]!)[1].sorted(),
    requiresOtherMoves: goal.some((pose, index) => index !== part
      && pose.some((value, axis) => value !== poses[index]![axis])),
    // This is the quarter-turn cost consumed by assemblePorts for its retained
    // fit. Do not apply that cost to an unmeasured turn or a half-turn control.
    ...((measuredTurn === 1 || measuredTurn === 3) ? {
      rotationStepsLeft: ((goal[part]![0] - poses[part]![0]) * measuredTurn % 4 + 4) % 4,
    } : {}),
  } : {}) };
}

const grid = ([x, y]: readonly number[]) => site(x! + 1, y! + 1);
const position = (pose: readonly number[]) => grid(pose.slice(1));
const command = (ref: string, point?: NativePoint) => input(Number(ref.replace(/^ACTION/, '')), point);
const terms = (items: readonly Term[]): Term => items.length === 1 ? items[0]! : termList(...items);
const both = (a: Clause, b: Clause): Clause => relate('and', a, b);
const otherPositions = () => action('keep', { subject: noun('piece', { modifier: 'other', plural: true }),
  object: noun('position', { article: 'their', plural: true }) });
const pieceTerm = (facts: PortPairingChoiceFacts): Term => noun('piece', {
  ...(facts.pieceCell ? { containing: noun('cell', { modifier: 'solid', location: grid(facts.pieceCell) }) } : {}),
});
// In portView the two coordinates are independent minima after rotation.
// Their intersection need not be a cell of the piece (e.g. the L in A39).
const bounds = (piece: Term): Term => pair(noun('row', { modifier: 'top', of: piece }),
  noun('column', { article: 'its', modifier: 'leftmost' }));
const measuredReturn = (ref: string) => noun('return', { of: noun('action', { modifier: 'earlier', evidenceActionRef: ref }) });
const rotation = (turn: number): Term => noun('turn', { article: 'a', modifier: turn === 2 ? 'half' : 'quarter' });
const turnClause = (piece: Term, turn: number, control?: string): Clause => action('rotate', { subject: piece,
  extent: rotation(turn), ...(turn === 2 ? {} : { destination: { preposition: 'in',
    term: noun('direction', { modifier: turn === 3 ? 'counterclockwise' : 'clockwise' }) } }),
  ...(control ? { instrument: command(control) } : {}) });

function pairingPlan(facts: PortPairingChoiceFacts, piece: Term): Clause | undefined {
  const target = facts.part === null ? undefined : facts.goal?.[facts.part];
  if (!target || !facts.pairingSites?.length) return undefined;
  const fit = action('align', { subject: noun('fit', { modifier: 'projected' }),
    object: noun('connection', { plural: true, of: piece }),
    destination: { preposition: 'with', term: noun('connection', { modifier: 'matching', plural: true }) },
    location: terms(facts.pairingSites.map(grid)) });
  // Do not describe an assembly of several displaced pieces as a fit already
  // available at the end of this single piece's route.
  const conditional = facts.requiresOtherMoves ? relate('when', fit,
    action('reach', { subject: noun('piece', { modifier: 'other', plural: true }),
      object: noun('position', { modifier: 'planned', plural: true }) })) : fit;
  return sentences(conditional, action('meet', { subject: bounds(noun('piece', { article: 'this' })),
    tense: 'must', location: position(target) }));
}

function motionWitness(facts: PortPairingChoiceFacts): Clause | undefined {
  const previous = facts.lastMotion;
  if (!previous?.proofRef) return undefined;
  const [dx, dy] = previous.delta;
  const direction = dx < 0 ? 'leftward' : dx > 0 ? 'rightward' : dy < 0 ? 'upward' : 'downward';
  return action('show', { subject: measuredReturn(previous.proofRef), tense: 'past',
    object: noun('movement', { modifier: direction, of: count('cell', Math.abs(dx) + Math.abs(dy)) }),
    instrument: command(previous.input) });
}

/** Specific caller: port-pairing. Other route producers keep their own facts. */
export function portPairingChoiceRationale(facts: PortPairingChoiceFacts, evidence: readonly string[]) {
  const piece = pieceTerm(facts), plan = pairingPlan(facts, piece);
  const current = facts.part === null ? undefined : facts.poses[facts.part];
  const cited = [...evidence];
  let clause: Clause, expected: Clause, criterion: string;

  if (facts.strategy === 'learn_piece_motion') {
    criterion = facts.active === null ? 'ports.identify_responsive_piece' : 'ports.measure_unused_control';
    const order = relate('so', action('be', { subject: noun('testOrder', { of: noun('command', { modifier: 'unmeasured', plural: true }) }),
      object: terms(facts.unknown.map(ref => command(ref))) }),
    action('rank', { subject: command(facts.input), state: 'first' }));
    const purpose = facts.active === null ? action('identify', {
      subject: such('SIC'), tense: 'must', object: noun('piece', { modifier: 'controlled' }),
      destination: { preposition: 'among', term: count('piece', facts.poses.length) },
      purpose: action('align', { object: noun('connection', { plural: true }) }),
    }) : action('measure', {
      subject: noun('test'), tense: 'can',
      object: noun('effect', { of: command(facts.input), location: facts.piecePixel ? site(facts.piecePixel[0] + 1, facts.piecePixel[1] + 1, 'pixel') : undefined }),
      purpose: action('prepare', { object: noun('pairing', { of: noun('connection', { plural: true }) }) }) });
    // A restored old snapshot may retain a measurement without its witness.
    // Never replace the missing historical return by the current observation.
    if (facts.lastMotion && !facts.lastMotion.proofRef) return undefined;
    const prior = motionWitness(facts);
    if (facts.lastMotion?.proofRef) cited.push(facts.lastMotion.proofRef);
    clause = prior ? sentences(prior, order, purpose) : sentences(order, purpose);
    if (facts.active === null) {
      const cells = facts.comparisonCells;
      const compare = action('compare', {
        object: pair(noun('position', { of: noun('piece', { article: 'each' }) }),
          noun('orientation', { of: noun('piece', { article: 'each' }) })) });
      expected = cells?.length && cells.length === facts.poses.length ? sentences(
        action('identify', { object: noun('piece', { plural: true, location: terms(cells.map(grid)) }) }), compare) : compare;
    } else {
      const direction = ({ ACTION1: 'upward', ACTION2: 'downward', ACTION3: 'leftward', ACTION4: 'rightward' } as const)[facts.input as 'ACTION1'];
      const movement = check(action('move', { subject: piece,
        ...(direction ? { destination: { preposition: 'in', term: noun('direction', { modifier: direction }) } } : {}) }));
      expected = sentences(direction ? movement : check(relate('or', action('move', { subject: piece }), action('rotate', { subject: piece }))),
        action('measure', { object: noun('displacement', { of: piece }) }),
        action('compare', { object: pair(noun('position', { of: noun('piece', { modifier: 'other', plural: true }), plural: true }),
          noun('orientation', { of: noun('piece', { modifier: 'other', plural: true }), plural: true })) }));
    }
  } else if (facts.strategy === 'test_piece_geometry') {
    if (!facts.control || !facts.point) return undefined;
    criterion = 'ports.test_local_shape_control';
    const cell = noun('cell', { ink: facts.control.ink, location: grid(facts.control.cell) });
    // revealedBySelection describes how this control was first recognized.
    // Its cell can move after a geometry change (A202 -> A203), so that flag
    // does not prove that selection revealed the control at its current site.
    const seen = facts.part === null || !facts.knownBodies?.[facts.part] ? 0 : facts.connectionCounts?.[facts.part];
    clause = sentences(...(facts.control.revealedBySelection ? [] : [action('border', { subject: cell, object: piece })]),
      action('test', { subject: command(facts.input, facts.point), object: cell }),
      check(action('change', { subject: noun('cell', { article: 'this' }),
        object: noun('shape', { of: piece }) })),
      seen && seen > 0 ? relate('so',
        action('have', {subject: noun('piece', {article:'this'}), object:count('connection',seen)}),
        action('allow', {subject:noun('change', {article:'this'}), tense:'may', object:noun('pairing',{article:'a', modifier:'different'}),
          destination:{preposition:'with',term:noun('piece',{modifier:'other',plural:true})}}), 'comma')
      : action('allow', { subject: noun('shape', { modifier: 'different', article: 'a' }),
        object: noun('pairing', { article: 'a', modifier: 'new', of: noun('connection', { plural: true }) }), tense: 'may',
        destination: { preposition: 'between', term: noun('piece', { plural: true }) } }));
    expected = sentences(action('compare', { object: pair(noun('shape', { of: piece }),
      noun('connection', { plural: true, article: 'its' })) }), check(otherPositions()));
  } else if (facts.strategy === 'reveal_piece_connectors') {
    criterion = facts.goal ? 'ports.select_displaced_piece' : 'ports.reveal_unmeasured_connections';
    if (!current || !facts.point) return undefined;
    if (facts.goal) {
      if (!plan) return undefined;
      clause = sentences(action('select', { instrument: command(facts.input, facts.point), object: piece,
        purpose: action('move', { object: noun('piece', { article: 'this' }), destination: { preposition: 'toward', term: noun('fit', { modifier: 'projected' }) } }) }), plan);
      expected = check(both(action('change', { subject: noun('appearance', { of: piece }) }),
        action('keep', { subject: noun('piece', { modifier: 'all', plural: true }), object: noun('position', { article: 'their', plural: true }) })), 'that');
    } else {
      clause = sentences(action('rank', { subject: piece, state: 'first', destination: { preposition: 'among',
        term: count('piece', facts.knownBodies.filter(known => !known).length, undefined, 'unmeasured') } }),
      action('reveal', { subject: command(facts.input, facts.point), object: noun('mark', { of: noun('connection', { plural: true }), plural: true }), tense: 'may',
        purpose: action('compare', { object: noun('pairing', { modifier: 'possible', plural: true }) }) }));
      expected = check(both(action('appear', { subject: noun('mark', { of: noun('connection', { plural: true }), plural: true }),
        destination: { preposition: 'on', term: piece } }), action('keep', { subject: noun('piece', { modifier: 'all', plural: true }),
        object: noun('position', { article: 'their', plural: true }) })));
    }
  } else if (facts.strategy === 'orient_piece_for_matching') {
    if (!plan || !current) return undefined;
    criterion = facts.measuredTurn === undefined ? 'ports.test_required_rotation' : 'ports.reuse_measured_rotation';
    const orientationNeeded = action('match', { subject: noun('orientation', { modifier: 'current', of: noun('piece', { article: 'this' }) }),
      object: noun('orientation', { modifier: 'required' }), negative: true });
    if (facts.measuredTurn === undefined) {
      if (facts.unknown.length !== 1 || facts.unknown[0] !== facts.input) return undefined;
      clause = sentences(plan, orientationNeeded, action('be', { subject: command(facts.input), object: noun('command', { modifier: 'remaining', with: noun('effect', { modifier: 'unmeasured' }) }) }),
        action('test', { subject: command(facts.input), object: noun('rotation', { of: piece }),
          purpose: action('reach', { object: noun('orientation', { modifier: 'required' }) }) }));
      expected = check(both(action('rotate', { subject: piece }), otherPositions()));
    } else {
      if (!facts.rotationProofRef || ![1, 2, 3].includes(facts.measuredTurn)) return undefined;
      cited.push(facts.rotationProofRef);
      const measured = action('show', { subject: measuredReturn(facts.rotationProofRef), tense: 'past',
        content: turnClause(noun('piece', { modifier: 'selected' }), facts.measuredTurn, facts.input) });
      // The remaining press count already captures the orientation mismatch.
      // Keep the witness and the dependency on any other moving pieces.
      clause = facts.rotationStepsLeft ? sentences(
        action('require', { subject: noun('orientation', { modifier:'planned' }),
          object: count('press', facts.rotationStepsLeft, undefined, 'remaining'), instrument: command(facts.input) }), measured, plan)
        : sentences(plan, orientationNeeded, measured,
          action('repeat', { object: command(facts.input), purpose: action('reach', { object: noun('orientation', { modifier: 'required' }) }) }));
      expected = check(both(turnClause(piece, facts.measuredTurn), otherPositions()));
    }
  } else if (facts.strategy === 'translate_piece_for_matching') {
    const to = facts.part === null ? undefined : facts.expected?.[facts.part];
    if (!plan || !current || !to) return undefined;
    criterion = facts.overlapping ? 'ports.test_temporary_overlap' : facts.allowsOverlap ? 'ports.approach_temporary_overlap' : 'ports.shortest_separated_route';
    const solidOverlap = noun('overlap', { article: undefined,
      of: noun('material', { modifier: 'solid', of: noun('piece', { plural: true }) }) });
    const route = facts.allowsOverlap ? sentences(
      action('find', { subject: noun('search'), object: noun('route', { article: 'a' }), negative: true, tense: 'past',
        destination: { preposition: 'without', term: solidOverlap } }),
      action(facts.overlapping ? 'test' : 'approach', { subject: command(facts.input), object: noun('overlap', { modifier: 'temporary' }) }))
      : sentences(action('find', { subject: noun('search'), tense: 'past',
        object: noun('route', { article: 'a', modifier: 'shortest' }), destination: { preposition: 'without', term: solidOverlap } }),
      facts.movesLeft === 1 ? action('be', { subject: noun('move', { article: 'this' }), object: noun('move', { modifier: 'last', of: noun('route') }) })
        : action('be', { subject: noun('move', { article: 'this' }), destination: { preposition: 'among', term: count('move', facts.movesLeft, undefined, 'remaining') } }));
    clause = sentences(plan, route);
    expected = sentences(...(facts.pieceCell ? [action('find', { object: piece })] : []),
      action('meet', { subject: facts.pieceCell
        ? pair(noun('row', { modifier: 'top', article: 'its' }), noun('column', { modifier: 'leftmost', article: 'its' }))
        : bounds(noun('piece', { modifier: 'selected' })), location: position(current) }),
      check(both(action('move', { subject: noun('point', { article: 'this' }),
        destination: { preposition: 'to', term: position(to) } }), otherPositions()), 'that'));
  } else return undefined;
  return choiceRationale(criterion, clause, { ...facts }, cited, { expected });
}
