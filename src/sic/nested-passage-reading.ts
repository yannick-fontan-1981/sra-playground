import type { NativeBox, NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { NestedPassageChoiceFacts, PassageRoom } from './choice-nested-passage-rationale.ts';
import { action, check, count, noun, pair, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Command = { id: number; data?: { x: number; y: number } };
type Position = { rooms: NativePoint[]; selected: number };
type Layout = {
  origin: NativePoint; pitch: number; highlight: number;
  rooms: { walls: NativePoint[]; width: number; height: number; parent: number; color: number }[];
  source: { room: number; point: NativePoint }; exit: NativePoint;
};
type Evidence = NestedPassageChoiceFacts & {
  before: { layout: Layout; position: Position };
  projected: Position;
  connection: { end: Position; projection: { cells: NativePoint[]; passage?: { room: number; opening: NativePoint } } };
};
type Reading = { reason?: Clause; expectation?: Clause; result?: Clause };

const same = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((n,i) => n === b[i]);
const add = (a: NativePoint, b: NativePoint): NativePoint => [a[0] + b[0], a[1] + b[1]];
const at = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1, 'pixel');
const to = (p: readonly number[]) => ({ preposition: 'to' as const, term: at(p) });
const directions = [undefined, 'up', 'down', 'left', 'right'] as const;
const deltas: NativePoint[] = [[0,0], [0,-1], [0,1], [-1,0], [1,0]];
const selected = noun('room', { modifier: 'highlighted' });
const walls = noun('wall', { modifier: 'highlighted', plural: true });
const plan = noun('passage', { modifier: 'projected' });
const dimension = (r: PassageRoom) => noun('room', { with: pair(count('column', r.width), count('row', r.height)) });

// Only the original plan enters these two fields. A later crossing on that plan
// must not be confused with the position predicted for the very next frame.
function intent(f: Evidence, command: Command): Reading {
  const why: Clause[] = [], tests: Clause[] = [];
  const direction = directions[command.id], o = f.opening;
  if (f.kind === 'select') {
    const click = command.data!;
    why.push(relate('so', action('select', { object: dimension(f.room), location: at([click.x, click.y]) }),
      action('stay', { subject: noun('room', { modifier: 'enclosing' }), tense: 'can', manner: 'in place' })));
    if (o) why.push(action('need', { subject: plan, object: noun('opening', { article: 'a', location: at(o.projected) }) }));
    tests.push(check(relate('while', action('move', { subject: noun('highlight'), destination: { preposition: 'to', term: dimension(f.room) } }),
      action('stay', { subject: noun('wall', { modifier: 'tracked', plural: true }), manner: 'in place' }))));
  } else {
    const group = f.carried ? pair(selected, count('room', f.carried, undefined, 'enclosed')) : selected;
    tests.push(check(action('shift', { subject: group, manner: direction, destination: { preposition: 'by', term: count('cell', 1) } })));
    if (o) {
      why.push(action('need', { subject: plan, object: noun('opening', { article: 'a', location: at(o.projected) }) }),
        action('move', { object: selected, manner: direction, purpose: action('bring', {
          object: noun('opening', { article: 'its' }), origin: at(o.before), destination: to(o.after) }) }));
      tests.push(check(action('reach', { subject: noun('opening'), object: at(o.after) })));
    } else if (f.clearedRouteCell || f.movedRouteWall) {
      const p = f.clearedRouteCell ?? f.movedRouteWall!.before;
      why.push(action('block', { subject: noun('wall', { modifier: 'highlighted' }), object: plan, location: at(p) }),
        action('move', { object: selected, manner: direction, purpose: f.clearedRouteCell ?
          action('free', { object: noun('cell', { article: 'this' }) }) :
          action('shift', { object: noun('segment', { article: 'this' }), destination: to(f.movedRouteWall!.after) }) }));
      tests.push(check(f.clearedRouteCell ? action('be', { subject: noun('cell', { location: at(p) }), state: 'open' })
        : action('reach', { subject: noun('segment', { location: at(p) }), object: at(f.movedRouteWall!.after) })));
    } else if (f.clearance && f.laterRoom) {
      const box = f.clearance.conflict;
      why.push(action('overlap', { subject: selected, object: noun('footprint', { modifier: 'planned', of: dimension(f.laterRoom) }) }),
        action('move', { object: selected, manner: direction, purpose: action('clear', { object: noun('overlap'),
          origin: at(box), destination: to(box.slice(2)) }) }));
      tests.push(check(action('clear', { subject: selected, object: noun('space'), origin: at(box), destination: to(box.slice(2)) })));
    }
    if (f.onlyShift) why.push(action('exclude', { subject: noun('model', { modifier: 'current' }), object: noun('shift', { modifier: 'other', plural: true }) }));
    if (!same(f.source.before, f.source.after)) tests.push(check(action('move', {
      subject: noun('source'), origin: at(f.source.before), destination: to(f.source.after), instrument: selected })));
  }
  const purpose = action('connect', { object: noun('source'), destination: { preposition: 'to', term: noun('exit') } });
  const route = action('use', { subject: f.shortest ? noun('route', { modifier: 'shortest' }) : noun('plan', { modifier: 'current' }),
    object: count('command', f.routeLength), purpose });
  why.push(f.shortest ? action('predict', { subject: noun('model'), content: route }) : route);
  return { reason: sentences(...why), expectation: sentences(...tests) };
}

function observation(f: Evidence, command: Command): Reading {
  if (f.kind === 'select') return { result: sentences(
    action('move', { subject: noun('highlight'), destination: { preposition: 'to', term: dimension(f.room) }, tense: 'past' }),
    action('stay', { subject: noun('wall', { modifier: 'tracked', plural: true }), manner: 'in place', tense: 'past' }),
    action('test', { subject: such('SIC'), object: noun('move', { modifier: 'independent', article: 'a' }), tense: 'can' })) };
  const changes: Clause[] = [action('shift', { subject: f.carried ? pair(walls, count('room', f.carried, undefined, 'enclosed')) : walls,
    manner: directions[command.id], destination: { preposition: 'by', term: count('cell', 1) }, tense: 'past' })];
  const o = f.opening;
  if (o) {
    const seen = action('reach', { subject: noun('opening'), object: at(o.after), tense: 'past' });
    changes.push(same(o.after, o.projected) ? action('reach', { subject: noun('opening'), object: at(o.after), tense: 'past',
      destination: { preposition: 'on', term: plan } }) : relate('but', seen,
      action('need', { subject: plan, object: such('it'), location: at(o.projected) }), 'comma'));
  } else if (f.clearedRouteCell) {
    changes.push(action('clear', { subject: selected, object: noun('cell', { location: at(f.clearedRouteCell) }),
      destination: { preposition: 'on', term: plan }, tense: 'past' }));
  } else if (f.movedRouteWall) {
    changes.push(relate('but', action('move', { subject: noun('segment', { modifier: 'tracked' }), origin: at(f.movedRouteWall.before),
      destination: to(f.movedRouteWall.after), tense: 'past' }),
      action('block', { subject: noun('wall'), object: plan, location: at(f.movedRouteWall.before) }), 'comma'));
  } else if (f.clearance && f.laterRoom) {
    const box = f.clearance.conflict;
    changes.push(action('clear', { subject: selected, object: noun('space'), origin: at(box), destination: to(box.slice(2)), tense: 'past' }),
      action('remain', { subject: noun('move', { modifier: 'planned', of: dimension(f.laterRoom) }), state: 'unconfirmed' }));
  }
  if (!same(f.source.before, f.source.after)) changes.push(action('move', { subject: noun('source'), origin: at(f.source.before),
    destination: to(f.source.after), instrument: selected, tense: 'past' }));
  return { result: sentences(...changes) };
}

// Recheck wall masks at their measured pitch, including the wall that lost
// the highlight. The original highlighted ink is not its resting color.
function cross(rows: NativeRows, [x,y]: NativePoint, ink: number) {
  const arm = rows[y-1]?.[x];
  return arm !== undefined && arm !== ink && rows[y]?.[x] === ink && rows[y+1]?.[x] === arm
    && rows[y]?.[x-1] === arm && rows[y]?.[x+1] === arm;
}

function visible(rows: NativeRows, layout: Layout, pos: Position, source: NativePoint) {
  const { pitch, rooms, highlight, origin } = layout;
  if (!cross(rows,source,highlight)) return;
  const inks = new Set<number>();
  for (const [i, room] of rooms.entries()) {
    if (room.walls.length < 8) return;
    let ink: number | undefined;
    for (const offset of room.walls) {
      const [x, y] = add(pos.rooms[i]!, offset);
      const left = origin[0] + pitch*x, top = origin[1] + pitch*y;
      ink ??= rows[top]?.[left];
      if (ink === undefined || (i === pos.selected ? ink !== highlight : ink === highlight || room.color !== highlight && ink !== room.color)) return;
      for (let v = top; v < top + pitch; v++) for (let u = left; u < left + pitch; u++) if (rows[v]?.[u] !== ink) return;
    }
    if (ink === undefined || inks.has(ink)) return;
    inks.add(ink);
  }
  return inks;
}

function read(f: Evidence, command: Command, before: NativeRows, after?: NativeRows): Reading | undefined {
  const { layout, position } = f.before;
  const { origin, pitch, rooms } = layout;
  const next = f.projected, i = next.selected, room = rooms[i]!, { end, projection } = f.connection;
  const click = f.kind === 'select';
  if (!projection || !end || !room || i <= 0 || f.room.index !== i || f.room.width !== room.width || f.room.height !== room.height
    || !Number.isSafeInteger(pitch) || pitch < 1 || pitch > before.length || !Number.isSafeInteger(f.routeLength) || f.routeLength <= 0
    || typeof f.shortest !== 'boolean' || f.rejected.length || f.command !== 'ACTION' + command.id
    || (click ? command.id !== 6 || !command.data || i === position.selected : !directions[command.id] || i !== position.selected)) return;
  const pixel = ([x,y]: NativePoint): NativePoint => [origin[0] + x*pitch, origin[1] + y*pitch];
  const mid = Math.floor(pitch/2);
  const center = (cell: NativePoint) => add(pixel(cell), [mid,mid]);
  const marker = (p: Position) => add(p.rooms[layout.source.room]!, layout.source.point);
  const box = (p: Position, index: number): NativeBox => {
    const [x,y] = pixel(p.rooms[index]!);
    return [x, y, x + rooms[index]!.width*pitch - 1, y + rooms[index]!.height*pitch - 1];
  };
  if (!same(box(position,i),f.room.before) || !same(box(next,i),f.room.after) || !same(center(marker(position)),f.source.before)
    || !same(center(marker(next)),f.source.after) || !same(center(layout.exit),f.exit)) return;
  const delta = deltas[click ? 0 : command.id]!;
  const moved = new Set<number>();
  if (!click) moved.add(i);
  for (const [j,r] of rooms.entries()) {
    if (moved.has(r.parent)) moved.add(j);
    if (!same(next.rooms[j]!, moved.has(j) ? add(position.rooms[j]!,delta) : position.rooms[j]!)) return;
  }
  moved.delete(i);
  if (moved.size !== f.carried || !same([...moved],f.carriedRooms)) return;
  if (click) {
    const {x,y} = command.data!, [l,t,r,b] = f.room.before;
    if (x < l || x > r || y < t || y > b || !Number.isInteger(x) || !Number.isInteger(y)) return;
  }

  // Verify the captured connection rather than searching for a new one.
  const path = projection.cells;
  const blocked = new Set(rooms.flatMap((r,j) => r.walls.map(p => add(end.rooms[j]!,p).join(','))));
  if (path.length < 2 || !same(path[0]!,marker(end)) || !same(path.at(-1)!,layout.exit)
    || path.some(([x,y],j) => x < 0 || y < 0 || x >= rooms[0]!.width || y >= rooms[0]!.height
      || blocked.has([x,y].join(',')) || j > 0 && Math.abs(path[j-1]![0]-x) + Math.abs(path[j-1]![1]-y) !== 1)) return;
  const onRoute = (p: NativePoint) => path.some(cell => same(center(cell),p));
  const start = visible(before,layout,position,f.source.before);
  if (!start) return;
  const finish = after && visible(after,layout,next,f.source.after);
  if (after && (!finish || before.length !== after.length || before.some((line,j) => line.length !== after[j]?.length))) return;
  if (after && !same(f.source.before,f.source.after)
    && (cross(before,f.source.after,layout.highlight) || cross(after,f.source.before,layout.highlight))) return;
  const open = (rows: NativeRows, inks: Set<number>, [x,y]: NativePoint) => {
    for (let v = y-mid; v < y-mid+pitch; v++) for (let u = x-mid; u < x-mid+pitch; u++) {
      const ink = rows[v]?.[u];
      if (ink === undefined || inks.has(ink)) return false;
    }
    return true;
  };
  if (f.opening) {
    const o = f.opening, passage = projection.passage;
    const expected = (p: Position) => add(o.projected, [(p.rooms[i]![0]-end.rooms[i]![0])*pitch,(p.rooms[i]![1]-end.rooms[i]![1])*pitch]);
    if ((!click && f.kind !== 'opening') || f.openingRoom?.index !== i || passage?.room !== i || !same(passage.opening,o.projected)
      || !onRoute(o.projected) || !same(expected(position),o.before) || !same(expected(next),o.after)
      || !open(before,start,o.before) || after && !open(after,finish!,o.after)) return;
  } else if (f.kind === 'prepare_wall' || f.kind === 'clear_wall') {
    const p = f.clearedRouteCell ?? f.movedRouteWall!.before;
    if (!onRoute(p) || !room.walls.some(w => same(center(add(position.rooms[i]!,w)),p))) return;
    if (f.kind === 'clear_wall') {
      if (!f.clearedRouteCell || f.movedRouteWall || after && !open(after,finish!,p)) return;
    } else if (f.clearedRouteCell || !same(add(p,[delta[0]*pitch,delta[1]*pitch]),f.movedRouteWall!.after)
      || after && (after[p[1]]?.[p[0]] !== layout.highlight || after[f.movedRouteWall!.after[1]]?.[f.movedRouteWall!.after[0]] !== layout.highlight)) return;
  } else if (f.kind === 'clear_room') {
    const { room: j, footprint, conflict } = f.clearance!;
    const route = f.route as { steps: { position: Position }[] };
    if (!route.steps.slice(1).some(step => step.position.selected === j && same(box(step.position,j),footprint))) return;
    const overlap = ([l,t,r,b]: NativeBox): NativeBox => [Math.max(l,footprint[0]), Math.max(t,footprint[1]),
      Math.min(r,footprint[2]), Math.min(b,footprint[3])];
    const [left,top,right,bottom] = overlap(f.room.after);
    if (!f.laterRoom || f.laterRoom.index !== j || rooms[j]!.parent !== room.parent || f.laterRoom.width !== rooms[j]!.width
      || f.laterRoom.height !== rooms[j]!.height || !same(overlap(f.room.before),conflict) || conflict[0] > conflict[2] || conflict[1] > conflict[3]
      || left <= right && top <= bottom) return;
  } else if (!click) return;
  return after ? observation(f,command) : intent(f,command);
}

export function nestedPassageReading(choice: CapturedChoiceRationale, command: Command, before: NativeRows, after?: NativeRows): Reading | undefined {
  if (choice.criterion !== 'nested-passage.opening-connection-and-room-clearance.v1' || !choice.capturedAt
    || !choice.evidence?.includes(choice.capturedAt.observationRef)) return;
  try {
    return read(choice.facts as unknown as Evidence, command, before, after);
  } catch (error) {
    if (!(error instanceof TypeError || error instanceof RangeError)) throw error;
  }
}
