import type { SelectedRigidCell, SelectedRigidPoses, SelectedRigidRouteStep, SelectedRigidScene } from '../logos-engine/v6-selected-rigid-types.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, relate, sentences, site, termList, type Clause, type Term } from './reasoning-english.ts';

export interface MaskedPiecesChoice {
  kind: 'select' | 'probe' | 'move';
  scene: SelectedRigidScene;
  route: readonly SelectedRigidRouteStep[];
  stepIndex: number;
  command: string;
  models: number;
  variants: readonly SelectedRigidPoses[];
}

const cell = ([x, y]: SelectedRigidCell) => site(x + 1, y + 1);
const equal = (a: SelectedRigidCell, b: SelectedRigidCell) => a[0] === b[0] && a[1] === b[1];
const key = ([x, y]: SelectedRigidCell) => x + ',' + y;
const occupied = (position: SelectedRigidCell, mask: readonly SelectedRigidCell[]): SelectedRigidCell[] =>
  mask.map(([x, y]) => [position[0] + x, position[1] + y]);
const direction = ([dx, dy]: SelectedRigidCell) => dx < 0 ? 'leftward' : dx > 0 ? 'rightward' : dy < 0 ? 'upward' : 'downward';

/** Explain the route that the family has already chosen. No search, ranking,
 * control update or command is performed by this projection. A future route
 * position is a prediction, never an observed arrival or an action number. */
export function maskedPiecesChoice(facts: MaskedPiecesChoice, evidence: readonly string[]) {
  const { scene, route, stepIndex, kind } = facts;
  const step = route[stepIndex];
  if (!step) return undefined;
  const [movingIndex, movement, projected] = step;
  const body = scene.bodies[movingIndex];
  const before = stepIndex > 0 ? route[stepIndex - 1]![2] : scene.bodies.map(piece => piece.position);
  const from = before[movingIndex], to = projected[movingIndex];
  if (!body || !from || !to) return undefined;
  const targetIndex = scene.bodies.findIndex(piece => piece.key === scene.receptacle.key);
  const isTarget = movingIndex === targetIndex;
  const pieceAt = (index: number, positions = before): Term => noun('piece', {
    ink: scene.bodies[index]!.color, location: cell(positions[index]!),
  });
  const piece = pieceAt(movingIndex);
  const opening = noun('opening', { modifier: 'marked', location: cell(scene.receptacle.position) });
  const footprint = noun('outline', { modifier: 'complete', of: noun('piece', { ink: body.color }),
    with: count('cell', body.mask.length) });
  const afterCells = new Set(occupied(to, body.mask).map(key));
  const vacated = occupied(from, body.mask).filter(position => !afterCells.has(key(position)));
  const stillFreed = new Set(vacated.map(key));
  let dependency: { pieceIndex: number; routeStep: number; cell: SelectedRigidCell; projected: SelectedRigidCell } | null = null;
  for (let later = stepIndex + 1; later < route.length && !dependency; later++) {
    const [index, , positions] = route[later]!;
    if (!scene.bodies[index] || !positions[index]) continue;
    if (index === movingIndex) {
      // A later release of a reoccupied cell, not this release, prepares its use.
      for (const position of occupied(positions[index]!, body.mask)) stillFreed.delete(key(position));
      continue;
    }
    const destination = new Set(occupied(positions[index]!, scene.bodies[index]!.mask).map(key));
    const needed = vacated.find(position => stillFreed.has(key(position)) && destination.has(key(position)));
    if (needed) dependency = { pieceIndex: index, routeStep: later + 1, cell: needed, projected: positions[index]! };
  }
  const remaining = route.length - stepIndex;
  const routeCount = targetIndex < 0
    ? action('have', { subject: noun('route', { modifier: 'planned' }),
      object: count('move', remaining, undefined, 'remaining') })
    : action('fit', { subject: noun('route', { modifier: 'planned' }),
      object: noun('outline', { modifier: 'complete', of: pieceAt(targetIndex) }),
      destination: { preposition: 'into', term: opening },
      extent: count('move', remaining, undefined, 'remaining'), tense: 'may' });
  const preparation: Clause = dependency
    ? action('need', { subject: noun('move', { modifier: 'later', of: pieceAt(dependency.pieceIndex) }),
      object: noun('space', { location: cell(dependency.cell) }) })
    : isTarget
      ? action('match', { subject: footprint, object: noun('outline', { of: opening }) })
      : action('reach', { subject: noun('route', { modifier: 'planned' }), object: opening, tense: 'may' });
  const destination = cell(to);
  const finalFit = isTarget && equal(to, scene.receptacle.position);
  let why: Clause, expected: Clause;
  if (kind === 'select') {
    why = sentences(dependency ? relate('but', preparation,
      action('occupy', { subject: piece, object: noun('space', { article: 'this' }) })) : preparation,
      action('select', { object: piece, purpose: action('prepare', { object: noun('move', { modifier: 'next' }),
        destination: { preposition: 'to', term: destination },
        ...(dependency ? { purpose: action('free', { object: noun('space', { article: 'this' }) }) } : {}) }) }),
      routeCount);
    expected = sentences(
      check(action('mark', { subject: noun('highlight'), object: piece })),
      check(action('move', { subject: noun('test', { modifier: 'directional' }), object: piece })),
      relate('if', action('remain', { subject: noun('receiver'), state: 'unconfirmed' }),
        action('stay', { subject: noun('piece', { modifier: 'all' }), manner: 'in place' })) );
  } else if (kind === 'probe') {
    const positions = [...new Map(facts.variants.map(poses => {
      const position = poses[movingIndex]!;
      return [key(position), position] as const;
    })).values()];
    const command = input(Number(facts.command.replace('ACTION', '')));
    why = sentences(
      action('need', { subject: noun('move', { modifier: 'next', of: piece }),
        object: noun('movement', { modifier: direction(movement) }),
        purpose: dependency
          ? action('free', { object: noun('space', { location: cell(dependency.cell) }),
            destination: { preposition: 'for', term: noun('move', { modifier: 'later', of: pieceAt(dependency.pieceIndex) }) } })
          : action('follow', { object: noun('route', { modifier: 'planned' }) }) }),
      action('predict', { subject: count('hypothesis', facts.models, undefined, 'compatible'),
        object: count('position', positions.length, undefined, 'different'),
        destination: { preposition: 'after', term: command } }),
      action('test', { object: command, purpose: action('identify', { object: noun('control'),
        destination: { preposition: 'for', term: noun('move', { modifier: 'next' }) } }) }));
    expected = sentences(
      action('compare', { object: noun('position', { modifier: 'returned', of: piece }),
        destination: { preposition: 'with', term: termList(...positions.map(cell)) } }),
      action('compare', { object: noun('position', { modifier: 'returned', plural: true, of: noun('piece', { modifier: 'all' }) }),
        destination: { preposition: 'with', term: noun('position', { modifier: 'projected', plural: true }) },
        purpose: action('keep', { object: noun('hypothesis', { modifier: 'compatible', plural: true }) }) }));
  } else {
    why = sentences(preparation,
      action(finalFit ? 'fit' : 'move', { object: finalFit ? footprint : piece,
        destination: { preposition: finalFit ? 'into' : 'to', term: finalFit ? opening : destination },
        ...(dependency ? { purpose: action('free', { object: noun('space', { location: cell(dependency.cell) }),
          destination: { preposition: 'for', term: noun('move', { modifier: 'later', of: pieceAt(dependency.pieceIndex) }) } }) } : {}) }),
      routeCount);
    expected = sentences(
      check(action('occupy', { subject: footprint,
        object: finalFit ? opening : noun('placement', { modifier: 'projected', location: destination }) })),
      check(action('stay', { subject: noun('piece', { modifier: 'other', plural: true }),
        destination: { preposition: 'at', term: noun('position', { modifier: 'earlier', plural: true }) } })),
      ...(finalFit ? [check(action('advance', { subject: noun('game'), object: noun('level') }))] : []));
  }
  return choiceRationale('masked-pieces.route-vacancy-and-control-test.v1', why,
    { ...facts, before, movingIndex, targetIndex, isTarget, from, to, vacated, dependency,
      remainingMoves: remaining, finalFit, routeStepIsNotActionNumber: true },
    evidence, { expected });
}
