import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, type Clause, type Term } from './reasoning-english.ts';

type Point = readonly [number, number];
type Box = readonly [number, number, number, number];
export interface PassageRoom {
  index: number;
  width: number;
  height: number;
  before: Box;
  after: Box;
}

export interface NestedPassageChoiceFacts {
  kind: 'select' | 'test' | 'opening' | 'clear_wall' | 'prepare_wall' | 'clear_room' | 'move';
  command: string;
  shortest: boolean;
  routeLength: number;
  carried: number;
  carriedRooms: readonly number[];
  onlyShift: boolean;
  rejected: readonly string[];
  room: PassageRoom;
  parent: PassageRoom | null;
  openingRoom: PassageRoom | null;
  opening: { before: Point; after: Point; projected: Point } | null;
  clearedRouteCell: Point | null;
  movedRouteWall: { before: Point; after: Point } | null;
  clearance: { room: number; footprint: Box; conflict: Box } | null;
  laterRoom: (PassageRoom & { opening: Point | null }) | null;
  source: { before: Point; after: Point };
  exit: Point;
  connection: unknown;
  before: unknown;
  projected: unknown;
  route: unknown;
}

const at = ([x, y]: readonly number[]) => site(x! + 1, y! + 1, 'pixel');
const same = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];
const roomAt = (room: PassageRoom): Term => noun('room', {
  with: pair(count('column', room.width), count('row', room.height)), location: at(room.before),
});

/** Project only the room placement and passage already chosen by the owner.
 * Pixel sites are one-based in prose; room dimensions remain modeled cells.
 * A current opening, this command's prediction and the final route opening
 * are deliberately separate facts. No route or control is changed here. */
export function nestedPassageRouteChoice(facts: NestedPassageChoiceFacts, evidence: readonly string[]) {
  const room = roomAt(facts.room), command = input(Number(facts.command.replace('ACTION', '')));
  const source = noun('source', { location: at(facts.source.before) });
  const exit = noun('exit', { location: at(facts.exit) });
  const model = noun('model', { modifier: 'current' });
  const connection = pair(source, exit);
  const routeGoal: Clause = facts.shortest
    ? action('find', { subject: model, object: noun('route', {
      article: 'a', modifier: 'shortest', with: count('command', facts.routeLength),
    }), purpose: action('connect', { object: connection }) })
    : action('connect', { subject: noun('route', { modifier: 'retained', with: count('command', facts.routeLength) }),
      object: connection, tense: 'may' });
  const move = action('use', { object: command, purpose: action('move', { object: room,
    destination: { preposition: 'to', term: at(facts.room.after) } }) });
  const why: Clause[] = [];
  const expected: Clause[] = [];
  const openingOwner = facts.openingRoom?.index === facts.room.index
    ? noun('room', { article: 'this' }) : facts.openingRoom ? roomAt(facts.openingRoom) : room;
  const opening = facts.opening && noun('opening', { of: openingOwner, location: at(facts.opening.before) });

  if (facts.kind === 'select') {
    if (facts.opening) why.push(action('need', { subject: noun('passage', { modifier: 'projected' }),
      object: noun('opening', { article: 'a', location: at(facts.opening.projected) }) }));
    why.push(action('select', { object: room, purpose: action('prepare', {
      object: noun('movement', { modifier: 'independent', of: noun('room', { article: 'this' }) }),
      ...(facts.parent ? { destination: { preposition: 'within' as const, term: roomAt(facts.parent) } } : {}),
    }) }));
    if (opening && facts.opening) why.push(action('bring', { subject: noun('movement', { modifier: 'planned' }),
      object: opening, destination: { preposition: 'to', term: at(facts.opening.projected) }, tense: 'may' }));
    expected.push(check(action('mark', { subject: noun('highlight'), object: room })),
      check(action('stay', { subject: noun('wall', { modifier: 'all' }), manner: 'in place' })));
  } else if (facts.kind === 'test') {
    why.push(action('predict', { subject: model, content: action('connect', {
      subject: noun('opening', { modifier: 'measured' }), object: pair(noun('source'), noun('exit')),
    }) }), action('use', { object: command, purpose: action('test', {
      object: noun('connection'), destination: { preposition: 'between', term: connection },
    }) }));
    expected.push(check(action('connect', { subject: count('line', 1), object: connection })),
      check(action('stay', { subject: noun('room', { modifier: 'all' }), manner: 'in place' })));
  } else {
    if (facts.kind === 'opening' && opening && facts.opening) {
      why.push(action('need', { subject: noun('passage', { modifier: 'projected' }),
        object: noun('opening', { article: 'a', location: at(facts.opening.projected) }) }));
      why.push(move, action('move', { subject: noun('step', { article: 'this' }), object: opening,
        destination: { preposition: 'to', term: at(facts.opening.after) }, tense: 'may' }));
      if (!same(facts.opening.after, facts.opening.projected)) why.push(action('bring', {
        subject: noun('route', { modifier: 'remaining' }), object: noun('opening', { article: 'this' }),
        destination: { preposition: 'to', term: at(facts.opening.projected) }, tense: 'may',
      }));
    } else if (facts.kind === 'clear_wall' && facts.clearedRouteCell) {
      const required = noun('cell', { location: at(facts.clearedRouteCell) });
      why.push(relate('but', action('need', { subject: noun('passage', { modifier: 'projected' }), object: required }),
        action('occupy', { subject: noun('wall', { of: room }), object: noun('cell', { article: 'this' }) })));
      why.push(action('use', { object: command, purpose: action('move', { object: room,
        destination: { preposition: 'to', term: at(facts.room.after) }, purpose: action('free', { object: required }) }) }));
    } else if (facts.kind === 'prepare_wall' && facts.movedRouteWall) {
      const wall = noun('wall', { of: room, location: at(facts.movedRouteWall.before) });
      why.push(action('need', { subject: noun('passage', { modifier: 'projected' }),
        object: noun('removal', { of: wall }) }), move,
      action('shift', { subject: noun('step', { article: 'this' }), object: noun('cell', { article: 'a', of: noun('wall', { article: 'this' }) }),
        origin: at(facts.movedRouteWall.before), destination: { preposition: 'to', term: at(facts.movedRouteWall.after) }, tense: 'may' }));
    } else if (facts.kind === 'clear_room' && facts.clearance && facts.laterRoom) {
      const space = noun('space', { location: at(facts.clearance.conflict) });
      why.push(relate('but', action('need', { subject: noun('move', { modifier: 'later', of: roomAt(facts.laterRoom) }),
        object: space }), action('occupy', { subject: room, object: noun('space', { article: 'this' }) })));
      why.push(action('use', { object: command, purpose: action('move', { object: room,
        destination: { preposition: 'to', term: at(facts.room.after) }, purpose: action('free', { object: space }) }) }));
      if (facts.laterRoom.opening) why.push(action('use', { subject: noun('passage', { modifier: 'projected' }),
        object: noun('opening', { of: roomAt(facts.laterRoom), location: at(facts.laterRoom.opening) }) }));
    } else why.push(move);

    if (facts.carried) why.push(action('carry', { subject: noun('movement', { article: 'this' }),
      object: count('room', facts.carried, undefined, 'enclosed') }));
    expected.push(check(action('shift', { subject: pair(room, noun('object', { article: 'its', modifier: 'enclosed', plural: true })),
      state: 'together', destination: { preposition: 'by', term: count('cell', 1) } })));
    if (facts.opening) expected.push(check(action('reach', { subject: noun('opening', { of: openingOwner }),
      object: at(facts.opening.after) })));
    else if (facts.clearedRouteCell) expected.push(check(action('clear', { subject: noun('wall', { of: room }),
      object: noun('cell', { location: at(facts.clearedRouteCell) }) })));
    else if (facts.movedRouteWall) expected.push(check(action('appear', { subject: noun('cell', { of: noun('wall', { modifier: 'moving' }) }),
      location: at(facts.movedRouteWall.after) })));
    else if (facts.clearance) expected.push(check(action('clear', { subject: room,
      object: noun('overlap', { location: at(facts.clearance.conflict) }) })));
    else expected.push(check(action('match', { subject: noun('position', { of: room }),
      object: noun('position', { modifier: 'projected', location: at(facts.room.after) }) })),
      check(action('match', { subject: noun('alignment', { of: noun('opening', { plural: true, of: room }) }),
        object: noun('alignment', { modifier: 'projected' }) })));
    if (!same(facts.source.before, facts.source.after)) expected.push(check(action('reach', {
      subject: noun('source'), object: at(facts.source.after),
    })));
  }
  if (facts.kind !== 'test') why.push(routeGoal);
  if (facts.onlyShift) why.push(action('exclude', { subject: model, object: noun('shift', { modifier: 'other', plural: true }) }));
  if (facts.rejected.length) why.push(action('exclude', { subject: noun('return', { modifier: 'earlier', plural: true }),
    object: count('placement', facts.rejected.length, undefined, 'contradicted'), tense: 'past' }));
  return choiceRationale('nested-passage.opening-connection-and-room-clearance.v1', sentences(...why), { ...facts }, evidence,
    { expected: sentences(...expected) });
}
