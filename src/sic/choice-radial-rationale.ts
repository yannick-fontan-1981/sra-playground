import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { rotateRadialPorts } from '../logos-engine/v6-radial-port-observation.ts';

/** Values retained from the port assembly and the actual first-mismatch scan.
 * No legacy wording or result of the pending click is used here. */
export interface RadialTurnChoiceFacts {
  point: NativePoint;
  grid: NativePoint;
  before: readonly number[];
  target: readonly number[];
  turn: number | null;
  rotationProofRef?: string;
  witness?: { ref: string; point: NativePoint };
  predicted?: readonly number[];
  completesLayout: boolean;
  projected?: boolean;
  tileCount: number;
  selectedCell: number;
  unmatchedCells: readonly number[];
  scanOrder: 'rows_then_columns';
}

const equalPorts = (left: readonly number[], right: readonly number[]) =>
  left.length === right.length && left.every((port, index) => port === right[index]);
export const radialOpenings = (values: readonly number[]): Term => termList(...values.map(value =>
  noun('opening', { article: 'a', modifier: (['upward', 'rightward', 'downward', 'leftward'] as const)[value]! })));
const thisTile = () => noun('tile', { article: 'this' });

function clicksToTarget(facts: RadialTurnChoiceFacts): number | undefined {
  if (facts.turn === null) return;
  for (let clicks = 1; clicks <= 3; clicks++) {
    if (equalPorts(rotateRadialPorts(facts.before, facts.turn * clicks), facts.target)) return clicks;
  }
}

/** Keeps the two possible first returns separate, including a symmetric tile
 * whose openings cannot identify the direction of rotation. */
function rotationCheck(facts: RadialTurnChoiceFacts): Clause {
  const tile = noun('tile', { location: site(facts.grid[0] + 1, facts.grid[1] + 1) });
  const unchanged = check(action('keep', { subject: noun('tile', { modifier: 'other', plural: true }),
    object: noun('opening', { article: 'their', plural: true }) }), 'that');
  if (facts.turn !== null && facts.predicted) {
    return sentences(check(action('have', { subject: tile, object: radialOpenings(facts.predicted) }), 'that'), unchanged);
  }
  const clockwise = rotateRadialPorts(facts.before, 1);
  const counterclockwise = rotateRadialPorts(facts.before, 3);
  const prediction = (direction: 'clockwise' | 'counterclockwise', expected: readonly number[]) =>
    relate('if', action('have', { subject: tile, object: radialOpenings(expected), tense: 'would' }),
      action('rotate', { subject: such('it'), object: count('turn', 1, undefined, 'quarter'),
        destination: { preposition: 'in', term: noun('direction', { modifier: direction }) } }));
  return sentences(
    prediction('clockwise', clockwise),
    prediction('counterclockwise', counterclockwise),
    ...(equalPorts(clockwise, counterclockwise)
      ? [action('stay', { subject: noun('direction', { of: noun('rotation') }), state: 'unclear', tense: 'would' })]
      : [action('compare', { object: noun('opening', { modifier: 'returned', plural: true }),
        destination: { preposition: 'with', term: noun('prediction', { article: 'these', plural: true }) } })]),
    unchanged,
  );
}

export function radialTurnChoiceRationale(facts: RadialTurnChoiceFacts, evidence: readonly string[]) {
  // The current observation can follow another family; only the return retained
  // by this family's measured-turn state may be called the rotation witness.
  if (facts.turn !== null && (!facts.rotationProofRef || !evidence.includes(facts.rotationProofRef))) return;
  const tile = noun('tile', { location: site(facts.grid[0] + 1, facts.grid[1] + 1) });
  const command = input(6, facts.point);
  const observed = action('have', { subject: thisTile(), object: radialOpenings(facts.before) });
  const clauses: Clause[] = [
    facts.turn === null
      ? action('test', { object: noun('turn', { article: 'a', modifier: 'quarter', of: tile }), instrument: command })
      : action('rotate', { object: tile, instrument: command }),
    facts.projected
      ? action('predict', { subject: noun('plan', { modifier: 'retained' }), content: observed })
      : observed,
  ];
  if (facts.turn === null) {
    const clockwise = rotateRadialPorts(facts.before, 1), counterclockwise = rotateRadialPorts(facts.before, 3);
    const unknown = action('be', { subject: noun('direction', { of: noun('rotation') }), state: 'unknown' });
    clauses.push(equalPorts(clockwise, counterclockwise) ? unknown : relate('so', unknown,
      action('compare', { object: noun('opening', { modifier: 'returned', plural: true }),
        destination: { preposition: 'with', term: noun('prediction', { modifier: 'both', plural: true }) },
        purpose: action('identify', { object: noun('direction') }) }), 'comma'));
    clauses.push(action('need', { subject: noun('layout', { modifier: 'connected' }), object: radialOpenings(facts.target),
      destination: { preposition: 'on', term: thisTile() } }));
    const right = equalPorts(clockwise,facts.target), left = equalPorts(counterclockwise,facts.target);
    if (right !== left)
      clauses.push(action('match', { subject: noun('turn',{article:'a',modifier:right?'clockwise':'counterclockwise'}),
        object: noun('target'), tense:'would' }));
    else if (equalPorts(clockwise,counterclockwise))
      clauses.push(action('produce', {subject:noun('direction',{modifier:'both',plural:true}),
        object:noun('opening',{modifier:'same',plural:true}),tense:'would'}));
  } else {
    const locatedWitness = facts.witness && facts.witness.ref === facts.rotationProofRef && facts.witness.point.every(Number.isSafeInteger);
    clauses.push(relate('so', action('confirm', {
      subject: facts.witness && locatedWitness
        ? noun('click', {modifier:'earlier',location:site(facts.witness.point[0]+1,facts.witness.point[1]+1,'pixel')})
        : noun('return', { of: noun('action', { modifier: 'earlier', evidenceActionRef: facts.rotationProofRef }) }),
      object: noun('rotation', { article: 'a', modifier: facts.turn === 1 ? 'clockwise' : 'counterclockwise' }), tense: 'past',
    }), action('supply', { subject: noun('turn', { article: 'this' }),
      object: radialOpenings(facts.predicted ?? []), destination: { preposition: 'to', term: thisTile() }, tense: 'should' }), 'comma'));
    if (facts.completesLayout) {
      clauses.push(action('connect', { subject: noun('turn', { article: 'this' }),
        object: count('tile', facts.tileCount, facts.tileCount), tense: 'should' }));
    } else if (facts.predicted && equalPorts(facts.predicted, facts.target)) {
      clauses.push(action('match', { subject: noun('orientation', { modifier: 'predicted' }),
        object: noun('orientation', { modifier: 'planned', of: thisTile() }) }));
    } else {
      clauses.push(action('need', { subject: noun('layout', { modifier: 'planned' }), object: radialOpenings(facts.target),
        destination: { preposition: 'on', term: thisTile() } }));
      const clicks = clicksToTarget(facts);
      // A located witness plus a consistent one-turn projection lets us
      // identify this click within the run without including it twice.
      if (locatedWitness && clicks && clicks > 1 && facts.predicted &&
          equalPorts(rotateRadialPorts(facts.before,facts.turn),facts.predicted))
        clauses.push(action('be', {subject:noun('click',{article:'this'}),
          object:noun('click',{modifier:'first',of:count('click',clicks,undefined,'required')})}));
      else if (clicks !== undefined) clauses.push(action('require', {
        subject: noun('orientation', { modifier: 'planned', of: thisTile() }), object: count('click', clicks),
        origin: noun('orientation', { modifier: 'current', of: thisTile() }) }));
    }
  }
  // Only the first mismatch found by the source scan may claim this priority.
  if (!facts.completesLayout && facts.unmatchedCells[0] === facts.selectedCell) {
    clauses.push(facts.unmatchedCells.length === 1
      ? action('remain', { subject: count('tile', 1), state: 'unmatched' })
      : action('rank', { subject: noun('scan'), object: thisTile(), state: 'first',
        destination: { preposition: 'among', term: count('tile', facts.unmatchedCells.length, undefined, 'unmatched') } }));
    // radialAtGeometry enumerates a square in row-major order. Locate the
    // next discrepancy on this image, never a promise about the next click.
    const side = Math.sqrt(facts.tileCount), next = facts.unmatchedCells[1];
    if (facts.turn === null && facts.projected === false && evidence.length && facts.scanOrder === 'rows_then_columns'
      && Number.isSafeInteger(side) && side > 0 && next !== undefined
      && facts.grid[0] === facts.selectedCell % side && facts.grid[1] === Math.floor(facts.selectedCell / side)
      && facts.unmatchedCells.every((index, i) => Number.isSafeInteger(index) && index >= 0 && index < facts.tileCount
        && (!i || index > facts.unmatchedCells[i - 1]!))) {
      clauses.push(action('be', { subject: noun('mismatch', { modifier: 'next' }),
        destination: { preposition: 'at', term: site(next % side + 1, Math.floor(next / side) + 1) } }));
    }
  }
  return choiceRationale(facts.turn === null ? 'ports.measure_rotation' : 'ports.reuse_rotation',
    sentences(...clauses), { ...facts, clicksToTarget: clicksToTarget(facts) }, evidence,
    { goal: action('test', { object: noun('orientation', { of: tile }), instrument: command }),
      expected: rotationCheck(facts) });
}
