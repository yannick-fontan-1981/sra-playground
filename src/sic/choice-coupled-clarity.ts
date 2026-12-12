import { reference } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { CoupledPair, CoupledPairBox } from '../logos-engine/v6-coupled-pair-observation.ts';
import type { AuxiliaryRoute } from './auxiliary-coupled-route.ts';
import type { MovableStop } from './pressure-movable-stop.ts';
import { pressureOpen, type PressureState, type PressureStep, type PressureField } from './pressure-coupled-route.ts';
import type { CoupledChoiceFacts } from './choice-route-rationales.ts';
import { choiceRationale } from './choice-rationale.ts';
import { action, check, count, input, noun, pair, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';

type Locations = readonly [NativePoint, NativePoint];
type Passage = { plates: readonly NativePoint[]; gates: readonly NativePoint[]; open: boolean; known: boolean };
export interface CoupledClaritySites {
  unit: 'pixel' | 'cell'; pieces: Locations; projected: Locations | null; meeting: NativePoint | null;
  matchingAppearance: boolean; changes: readonly Passage[]; crossings: readonly Passage[]; occupied: readonly Passage[];
  obstacle?: { before: NativePoint; after: NativePoint; heldMember?: number; parking?: NativePoint;
    nextStop?: NativePoint; stoppingUse?: { obstacle: NativePoint; piece: NativePoint; member: number; commands: number };
    clearedUse?: { cell: NativePoint; commands: number; evidence?: string } };
  laterHold?: { piece: NativePoint; member: number; commands: number };
  clearedUse?: { cell: NativePoint; commands: number; evidence: string };
}
export interface CoupledClarityFacts extends CoupledChoiceFacts { sites: CoupledClaritySites }
const samePoint = (a: NativePoint, b: NativePoint) => a[0] === b[0] && a[1] === b[1];
const gridPoint = (width: number, cell: number): NativePoint => [cell % width, Math.floor(cell / width)];
const pairPoints = (boxes: readonly CoupledPairBox[]): Locations => [[boxes[0]![1], boxes[0]![0]], [boxes[1]![1], boxes[1]![0]]];
const meeting = (points: Locations | null) => points && samePoint(points[0], points[1]) ? points[0] : null;

/** Read locations from the chosen route only. This helper does not select or search a route. */
export function coupledPairClaritySites(pair: CoupledPair, previous: readonly CoupledPairBox[],
  projected: readonly CoupledPairBox[] | undefined, route: { expected: readonly (readonly CoupledPairBox[])[] } | null,
  index: number): CoupledClaritySites {
  const laterHold = route?.expected.flatMap((next, step) => {
    if (step <= index) return [];
    const before = route.expected[step - 1]!;
    const member = next.findIndex((box, i) => box.every((value, axis) => value === before[i]![axis]));
    return member < 0 ? [] : [{ piece: pairPoints(next)[member]!, member, commands: step - index + 1 }];
  })[0];
  return { unit: 'pixel', pieces: pairPoints(previous), projected: projected ? pairPoints(projected) : null,
    meeting: meeting(route?.expected.length ? pairPoints(route.expected.at(-1)!) : null), matchingAppearance: pair.boxes.length === 2,
    changes: [], crossings: [], occupied: [], ...(laterHold ? { laterHold } : {}) };
}

/** One visible landmark per connected gate strip; the complete cells remain in facts.field. */
function passageLandmarks(width: number, cells: readonly number[]): NativePoint[] {
  const left = new Set(cells), result: NativePoint[] = [];
  while (left.size) {
    const start = Math.min(...left), pending = [start]; left.delete(start); result.push(gridPoint(width, start));
    for (const cell of pending) for (const other of [...left]) {
      const a = gridPoint(width, cell), b = gridPoint(width, other);
      if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1) { left.delete(other); pending.push(other); }
    }
  }
  return result;
}

export function coupledPressureClaritySites(local: PressureState, path: readonly PressureStep[], index: number,
  stop?: MovableStop): CoupledClaritySites {
  const { field } = local, at = (cell: number) => gridPoint(field.width, cell);
  const step = path[index], previous = path[index - 1]?.positions ?? local.positions;
  const pairAt = (positions: PressureState['positions']): Locations => [at(positions[0]), at(positions[1])];
  const after = step?.positions, openAfter = after ? pressureOpen(field, after) : [];
  const passage = (relationIndex: number, open: boolean): Passage => {
    const relation = field.relations[relationIndex]!;
    return { plates: relation.plates.map(at), gates: passageLandmarks(field.width, relation.gates), open,
      known: (open ? local.opened : local.closed).includes(relationIndex) };
  };
  const heldRelations = after ? field.relations.flatMap((relation, i) =>
    previous.some((cell, member) => cell === after[member] && relation.plates.includes(cell)) ? [i] : []) : [];
  const stopStep = stop?.remaining[index], stopBefore = stop?.remaining[index - 1]?.pose ?? stop?.pose;
  const nextStop = stop && stopBefore ? stop.remaining.slice(index).find(item => item.pose.cell !== stopBefore.cell)?.pose.cell : undefined;
  const stoppingIndex = stop?.remaining.findIndex((item, i) => i >= index && item.heldMember !== undefined) ?? -1;
  const stopping = stoppingIndex < 0 ? undefined : stop!.remaining[stoppingIndex]!;
  const reuseIndex = stop && stopBefore ? stop.remaining.findIndex((item, i) => i >= index && item.positions.includes(stopBefore.cell)) : -1;
  return { unit: 'cell', pieces: pairAt(previous), projected: after ? pairAt(after) : null,
    meeting: meeting(path.length ? pairAt(path.at(-1)!.positions) : null), matchingAppearance: true,
    changes: (step?.changes ?? []).map(i => passage(i, !!openAfter[i])),
    crossings: [...new Set(step?.gateCrossings ?? [])].map(i => passage(i, true)),
    occupied: heldRelations.filter(relation => {
      for (const next of path.slice(index)) {
        if (!pressureOpen(field, next.positions)[relation]) break;
        if (next.gateCrossings.includes(relation)) return true;
      }
      return false;
    }).map(i => passage(i, true)),
    ...(stop && stopStep && stopBefore ? { obstacle: { before: at(stopBefore.cell), after: at(stopStep.pose.cell),
      ...(stopStep.heldMember === undefined ? {} : { heldMember: stopStep.heldMember }),
      ...(nextStop === undefined ? {} : { nextStop: at(nextStop) }),
      ...(stopping?.heldMember === undefined ? {} : { stoppingUse: { obstacle: at(stopping.pose.cell),
        piece: at(stopping.positions[stopping.heldMember]!), member: stopping.heldMember, commands: stoppingIndex - index + 1 } }),
      ...(reuseIndex < 0 ? {} : { clearedUse: { cell: at(stopBefore.cell), commands: reuseIndex - index + 1 } }) } } : {}) };
}

export function coupledAuxiliaryClaritySites(local: AuxiliaryRoute): CoupledClaritySites {
  const { field, position, steps } = local, step = steps[0]!, at = (cell: number) => gridPoint(field.width, cell);
  const points = (members: readonly [number, number]): Locations => [at(members[0]), at(members[1])];
  const obstacleIndex = step.auxiliary ?? (step.stoppedMember !== undefined ? 0 : position.selected);
  const obstacleCell = obstacleIndex === null ? undefined : position.auxiliaries[obstacleIndex];
  const nextObstacle = obstacleIndex === null ? undefined : step.position.auxiliaries[obstacleIndex];
  const stoppingIndex = steps.findIndex(item => item.stoppedMember !== undefined), stopping = steps[stoppingIndex];
  const selectedReuse = obstacleCell === undefined ? -1 : steps.findIndex(item => item.position.members.includes(obstacleCell));
  const clearance = (local.clearances ?? []).map(item => ({ ...item,
    index: steps.findIndex(candidate => candidate.position.members.includes(item.cell)) }))
    .filter(item => item.index >= 0).sort((a, b) => a.index - b.index)[0];
  const clearedUse = selectedReuse >= 0 ? { cell: at(obstacleCell!), commands: selectedReuse + 1 }
    : clearance ? { cell: at(clearance.cell), commands: clearance.index + 1, evidence: clearance.evidence } : undefined;
  return { unit: 'cell', pieces: points(position.members), projected: points(step.position.members),
    meeting: meeting(points(steps.at(-1)!.position.members)), matchingAppearance: true, changes: [], crossings: [], occupied: [],
    ...(obstacleCell === undefined || nextObstacle === undefined ? {} : { obstacle: {
      before: at(obstacleCell), after: at(nextObstacle),
      ...(step.stoppedMember === undefined ? {} : { heldMember: step.stoppedMember }),
      ...(step.parking === undefined ? {} : { parking: at(step.parking) }),
      ...(stopping?.stoppedMember === undefined || obstacleIndex === null ? {} : { stoppingUse: {
        obstacle: at(stopping.position.auxiliaries[obstacleIndex]!), piece: at(stopping.position.members[stopping.stoppedMember]!),
        member: stopping.stoppedMember, commands: stoppingIndex + 1 } }),
      ...(clearedUse ? { clearedUse } : {}) } }),
    // A later pair move can still cite the previously vacated tile after focus returned to the pair.
    ...(obstacleCell === undefined && clearance ? { clearedUse: { cell: at(clearance.cell),
      commands: clearance.index + 1, evidence: clearance.evidence } } : {}) };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([x,y]: NativePoint) => site(x+1, y+1);

/** Include the effect of the moving member on the passage even when the other member is blocked.
 * No returned board is available to this function. Count commands in the selected route, starting here. */
export function heldPassage(f: CoupledClarityFacts): Clause | undefined {
  const s = f.sites, held = s.obstacle?.heldMember, change = s.changes[0];
  if (f.kind !== 'pressure' || s.unit !== 'cell' || !s.projected || !s.obstacle || !s.meeting
    || s.changes.length !== 1 || !change?.gates.length || f.select || f.selectedObstacle
    || (held !== 0 && held !== 1) || f.held !== held || !same(s.pieces[held], s.projected[held])
    || !same(s.obstacle.before,s.obstacle.after) || !Array.isArray(f.previous) || !Array.isArray(f.route)) return;
  const field = f.field as PressureField, path = f.route as (PressureStep & {heldMember?:number; pose?:{cell:number}})[];
  const point = (cell: number): NativePoint => [cell%field.width,Math.floor(cell/field.width)];
  const step = path[0], rel = f.changed == null ? undefined : field?.relations?.[f.changed];
  const moving = 1 - held;
  if (!step?.pose || step.heldMember !== held || !rel || f.remaining !== path.length
    || step.command !== f.input || !same(point(step.pose.cell),s.obstacle.before)
    || !same(step.changes,[f.changed]) || !same(step.positions.map(point),s.projected)
    || !same(f.previous.map(point),s.pieces) || !same(path.at(-1)?.positions.map(point),[s.meeting,s.meeting])
    || !same(rel.plates.map(point),change.plates) || !change.gates.every(p => rel.gates.some(g => same(point(g),p)))
    || change.open !== f.intendedOpen || change.known !== f.knownGate
    || rel.plates.includes(f.previous[moving]) === change.open
    || rel.plates.includes(step.positions[moving]!) !== change.open) return;
  const dep = f.passageDependency;
  if ((change.open && dep?.kind !== 'crossing') || (!change.open && dep)) return;
  if (dep?.kind === 'crossing') {
    const crossing = path[dep.commands - 1], cell = crossing?.positions[dep.member];
    if (dep.commands < 2 || !crossing || cell == null || !rel.gates.includes(cell)
      || !same(point(cell),dep.gate) || !same(dep.plate,s.projected[moving])
      || !crossing.gateCrossings.includes(f.changed!) || path.slice(0,dep.commands)
        .some(t=>!pressureOpen(field,t.positions)[f.changed!])) return;
  }
  const member = (i:number) => noun('piece',{modifier:i===0?'first':'second',location:at(s.pieces[i]!)});
  const plate = change.open ? s.projected[moving]! : s.pieces[moving]!;
  const band = rel.gates.map(point).sort((a,b)=>a[0]-b[0]);
  const horizontal = band.length > 1 && band.every((p,i)=>p[0]===band[0]![0]+i && p[1]===band[0]![1]);
  const why: Clause[] = [
    action('block',{subject:noun('obstacle',{location:at(s.obstacle.before)}),object:member(held)}),
    action(change.open?'reach':'leave',{subject:change.open?member(moving):noun('piece',{modifier:moving===0?'first':'second'}),object:noun('plate',{location:at(plate)}),
      instrument:input(Number(f.input.slice(6))),tense:'can'}),
    action(change.open?'open':'close',{subject:noun('move',{article:'this'}), tense:change.known?'can':'may',
      object:noun('passage',{...(change.gates.length>1?{plural:true}:{})}),
      ...(horizontal ? {origin:at(band[0]!),destination:{preposition:'to' as const,term:at(band.at(-1)!)}}
        : {location:termList(...change.gates.map(at))})})
  ];
  if (dep?.kind === 'crossing') why.push(action('cross',{subject:noun('piece',{modifier:dep.member===0?'first':'second'}),
    object:noun('passage'),location:at(dep.gate),destination:{preposition:'on',term:reference('step',dep.commands)},tense:'can'}));
  for (const other of s.occupied) {
    if (!other.plates.some(p=>same(p,s.pieces[held])) || !other.gates.length) return;
    why.push(action('keep',{subject:noun('plate',{location:at(s.pieces[held])}),object:noun('passage',{
      ...(other.gates.length>1?{plural:true}:{}),location:termList(...other.gates.map(at))}),state:'open',tense:other.known?'can':'may'}));
  }
  return sentences(...why,action('project',{subject:noun('route',{modifier:'selected'}),object:noun('meeting',{location:at(s.meeting)}),
    extent:count('command',f.remaining,undefined,'remaining')}));
}

/** Use only the recorded movement of the preceding comparison. A still
 * piece, an unrelated command or a missing sample leaves the old fallback. */
function directionProbe(f: CoupledClarityFacts, evidence:readonly string[]) {
  const s=f.sites, order=f.untested;
  if (f.kind!=='probe' || s.unit!=='pixel' || !s.matchingAppearance || f.field || f.route || !order?.length
    || !order.every(c=>/^ACTION[1-4]$/.test(c)) || order[0]!==f.input || new Set(order).size!==order.length
    || !Array.isArray(f.samples) || s.pieces.length!==2 || !evidence.length) return;
  const samples=f.samples as {input:string;first:NativePoint;second:NativePoint}[];
  const place=([x,y]:NativePoint)=>site(x+1,y+1,'pixel');
  const direction=(name:string)=>input(Number(name.slice(6)));
  const pieces=noun('piece',{modifier:'both',location:pair(place(s.pieces[0]),place(s.pieces[1]))});
  const why:Clause[]=[action('share',{subject:pieces,object:noun('appearance',{modifier:'same'})})];
  const prior=samples.at(-1);
  // Without a previous displacement, pieces on different rows AND columns
  // have no common axis to compare yet. Keep the open joint-motion question.
  const [first, second] = s.pieces;
  if (!prior && first[0] !== second[0] && first[1] !== second[1]) return;
  if(prior){
    if (!/^ACTION[1-4]$/.test(prior.input) || order.includes(prior.input)
      || ![prior.first,prior.second].every(p=>Array.isArray(p) && p.length===2 && p.every(Number.isSafeInteger)
        && (p[0]===0)!==(p[1]===0))) return;
    const dot=prior.first[0]*prior.second[0]+prior.first[1]*prior.second[1];
    if (!dot) return;
    why.push(action('move',{subject:direction(prior.input),object:noun('piece',{modifier:'both'}),tense:'past',
      destination:{preposition:'in',term:dot<0?noun('direction',{modifier:'opposite',plural:true,article:undefined})
        :noun('direction',{modifier:'same'})}}));
  }
  if(order.length>1) why.push(action('be',{subject:noun('testOrder',{modifier:'remaining'}),object:termList(...order.map(direction))}));
  else why.push(action('be',{subject:direction(f.input),object:noun('direction',{modifier:'untested'})}));
  why.push(action('test',{object:direction(f.input),purpose:action('measure',{object:noun('movement',{of:noun('piece',{article:'each'})})})}),
    action('need',{subject:such('SIC'),object:noun('measurement',{article:'these',plural:true}),
      purpose:action('predict',{object:noun('meeting',{article:'a'})})}));
  const expected=sentences(check(action('move',{subject:pieces})),
    action('measure',{object:noun('displacement',{of:noun('piece',{article:'each'})})}),
    action('compare',{object:noun('direction',{article:'their',plural:true})}));
  return choiceRationale('coupled_clarity.measure_direction',sentences(...why),{...f},evidence,{expected});
}

// Ranking a set of probes for a meeting requires the measured separation
// of the two tracked footprints. A short list on its own cannot establish
// that an earlier direction has been tried. A single remaining direction
// can still be explained from the preceding displacement of both pieces.
function measuredProbeOrder(f: CoupledClarityFacts, evidence: readonly string[]) {
  const order = f.untested;
  if (!order?.length || !evidence.length || !Array.isArray(f.samples)
      || !order.every(k => /^ACTION[1-4]$/.test(k)) || new Set(order).size !== order.length) return false;
  if (order.length <= 2) {
    const prior = f.samples.at(-1);
    if (!/^ACTION[1-4]$/.test(prior?.input) || order.includes(prior.input)
        || ![prior.first, prior.second].every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isSafeInteger))) return false;
    if (order.length === 1) return true;
  }
  const [a,b] = f.sites.pieces;
  return Array.isArray(f.previous) && f.previous.length === 2
    && f.previous.every((box,i) => Array.isArray(box) && box.length === 4 && box.every(Number.isSafeInteger)
      && box[0] <= box[2] && box[1] <= box[3] && box[0] === f.sites.pieces[i]![1] && box[1] === f.sites.pieces[i]![0])
    && f.gapBefore === Math.abs(a[0]-b[0]) + Math.abs(a[1]-b[1]);
}

/** The cause of holding and the passage it affects are deliberately separate facts. */
export function coupledClarityRationale(f: CoupledClarityFacts, evidence: readonly string[]) {
  const measured = directionProbe(f,evidence);
  if (measured) return measured;
  const s = f.sites;
  // Auxiliary routes address the top-left pixel of each footprint.
  // Pressure routes already use cell coordinates.
  const grid = f.kind === 'auxiliary' ? f.field as AuxiliaryRoute['field'] | undefined : undefined;
  const pixels = grid && [grid.top,grid.left,grid.pitch,grid.height,grid.width].every(Number.isSafeInteger)
    && grid.pitch > 0 && grid.left >= 0 && grid.top >= 0 && grid.left + grid.width*grid.pitch <= 64
    && grid.top + grid.height*grid.pitch <= 64 ? grid : undefined;
  const at = ([x, y]: NativePoint) => pixels
    ? site(pixels.left + x*pixels.pitch + 1, pixels.top + y*pixels.pitch + 1, 'pixel')
    : site(x + 1, y + 1, s.unit);
  const pairRoute = (pixels || f.kind === 'pressure') && Array.isArray(f.route)
    && f.remaining > 0 && s.meeting && s.projected && (pixels ? f.route.length===f.remaining
      : same((f.route as PressureStep[])[f.route.length-f.remaining]?.positions, f.projected));
  const piece = (i: number) => noun('piece', { modifier: i === 0 ? 'first' : 'second', location: at(s.pieces[i]!) });
  const both = pair(piece(0), piece(1)), route = noun('route', { modifier: f.retained ? 'retained' : 'selected' });
  const passages = (item: Passage): Term => noun('passage', { ...(item.gates.length > 1 ? { plural: true } : {}),
    location: termList(...item.gates.map(at)) });
  const clauses: Clause[] = [], checks: Clause[] = [];
  let criterion = 'route';
  const target = s.projected;
  const obstacle = s.obstacle && noun('obstacle', { modifier: 'movable', location: at(s.obstacle.before) });
  if (f.kind === 'probe') {
    criterion = 'measure_direction';
    if (s.unit === 'pixel' && !f.field && s.matchingAppearance && f.untested?.[0] === f.input && measuredProbeOrder(f,evidence)
        && (f.untested.length <= 2 || s.pieces[0][0] !== s.pieces[1][0] && s.pieces[0][1] !== s.pieces[1][1])) {
      if (s.matchingAppearance) clauses.push(action('share', { subject: both, object: noun('appearance', { modifier: 'same' }) }));
      const selected = input(Number(f.input.slice(6)));
      const last = f.untested?.length === 1 && f.untested[0] === f.input;
      const prior = Array.isArray(f.samples) ? f.samples.at(-1) : undefined;
      const still = (d: unknown) => Array.isArray(d) && d.length === 2 && d.every(v => v === 0);
      if (prior && /^ACTION[1-4]$/.test(prior.input) && prior.input !== f.input
        && still(prior.first) && still(prior.second) && evidence.length && (last || s.matchingAppearance && f.untested?.[0] === f.input && !f.untested.includes(prior.input))) {
        clauses.push(action('stay', { subject: noun('piece', { modifier: 'both' }), manner: 'in place', tense: 'past',
          destination: { preposition: 'after', term: input(Number(prior.input.slice(6))) } }));
      }
      if (last) {
        clauses.push(action('be', { subject: selected, object: noun('direction', { modifier: 'last untested' }) }),
          action('compare', { object: noun('movement', { of: noun('piece', { article: 'each' }) }), destination: { preposition: 'after', term: selected },
            purpose: check(action('meet', { subject: noun('piece', { plural: true }), tense: 'can' })) }));
      } else {
        if (s.matchingAppearance && f.untested?.[0] === f.input && f.untested.length > 1) {
          clauses.push(action('be', { subject: termList(...f.untested.map(k => input(Number(k.slice(6))))),
            object: noun('direction', { modifier: 'untested', plural: true }) }),
            action('rank', { subject: noun('testOrder'), object: selected, state: 'first' }),
            action('compare', { object: noun('movement', { of: noun('piece', { article: 'each' }) }),
              destination: { preposition: 'after', term: selected }, purpose: check(action('meet', { subject: noun('piece', { plural: true }), tense: 'can' })) }));
        } else {
          clauses.push(action('lack', { subject: input(Number(f.input.slice(6))), object: noun('comparison', { article: 'a', modifier: 'recorded' }) }));
          clauses.push(action('rank', { subject: input(Number(f.input.slice(6))), state: 'first', destination: { preposition: 'in',
            term: noun('order', { of: termList(...(f.untested ?? []).map(command => input(Number(command.slice(6))))) }) } }),
          action('test', { object: input(Number(f.input.slice(6))), purpose: action('measure', { object: noun('displacement', { of: both }),
            purpose: action('predict', { object: noun('meeting') }) }) }));
        }
      }
      // Give each starting position once. A direction probe can leave either piece still.
      checks.push(check(action('move', { subject: piece(0) })), check(action('move', { subject: piece(1) })),
        action('compare', { object: pair(noun('distance'), noun('direction')),
          destination: { preposition: 'for', term: noun('piece', { article: 'each' }) } }));
    } else {
      // A plate experiment compares displacement against occupancy. A series
      // of stationary trials likewise needs an independent reading of each piece.
      // Retain the explicit rank only for a recorded, nonempty order.
      const still = (v:unknown) => Array.isArray(v) && v.length===2 && v[0]===0 && v[1]===0;
      const stayed = Array.isArray(f.samples) && f.samples.length>0
        && f.samples.every(sample=>still(sample?.first) && still(sample?.second));
      const last = Array.isArray(f.samples) ? f.samples.at(-1) : undefined;
      if (s.unit === 'pixel' && !f.field && s.matchingAppearance && f.untested?.[0] === f.input && f.untested.length > 1
        && /^ACTION[1-4]$/.test(last?.input) && !f.untested.includes(last.input) && still(last.first) && still(last.second)) {
        const command = input(Number(f.input.slice(6)));
        const pieces = noun('piece', {plural:true,location:termList(...s.pieces.map(at))});
        clauses.push(action('stay', { subject:pieces, manner:'in place', tense:'past',
            destination:{preposition:'after', term:input(Number(last.input.slice(6)))} }),
          action('rank', {subject:command,state:'first',destination:{preposition:'among',
            term:count('direction',f.untested.length,undefined,'untested')} }),
          action('test', {object:command,purpose:action('predict',{object:noun('meeting',{article:'their'})})}));
        checks.push(action('follow', {object:pieces,destination:{preposition:'during',term:noun('animation')}}),
          action('compare',{object:pair(noun('direction'),noun('distance')),destination:{preposition:'for',term:noun('movement',{article:'each'})}}));
      } else if (f.untested?.[0] === f.input && (s.unit === 'cell' && f.field || stayed)) {
        if (s.matchingAppearance) clauses.push(action('share', { subject: both, object: noun('appearance', { modifier: 'same' }) }));
        clauses.push(action('lack', { subject: input(Number(f.input.slice(6))), object: noun('comparison', { article: 'a', modifier: 'recorded' }) }));
        clauses.push(action('rank', { subject: input(Number(f.input.slice(6))), state: 'first', destination: { preposition: 'in',
          term: noun('order', { of: termList(...(f.untested ?? []).map(command => input(Number(command.slice(6))))) }) } }),
        action('test', { object: input(Number(f.input.slice(6))), purpose: action('measure', { object: noun('displacement', { of: both }),
          purpose: action('predict', { object: noun('meeting') }) }) }));
        checks.push(check(action('move', { subject: piece(0) })), check(action('move', { subject: piece(1) })),
          action('measure', { object: noun('displacement', { of: both }) }),
          action('compare', { object: noun('direction', { of: piece(0) }), destination: { preposition: 'with', term: noun('direction', { of: piece(1) }) } }));
      } else {
        if (s.matchingAppearance) clauses.push(action('share', { subject: both, object: noun('appearance', { modifier: 'same' }) }));
        const command = input(Number(f.input.slice(6)));
        if (f.untested?.[0] === f.input) clauses.push(action('be', { subject: noun('testOrder', { modifier: 'remaining' }),
          object: termList(...f.untested.map(key => input(Number(key.slice(6))))) }));
        clauses.push(action('use', { object: command, purpose: check(action('move', { subject: count('piece', 2, 2), state: 'together' })) }));
        checks.push(check(action('move', { subject: piece(0) })), check(action('move', { subject: piece(1) })),
          action('measure', { object: noun('displacement', { of: noun('piece', { article: 'each' }) }) }),
          action('compare', { object: noun('direction', { plural: true }) }));
      }
    }
    if (f.field) checks.push(check(action('change', { subject: noun('occupancy', { of: noun('plate', { modifier: 'marked' }) }),
      object: noun('passage', { modifier: 'matching' }) })));
  } else if (f.select === 'obstacle' && obstacle) {
    criterion = 'select_obstacle';
    clauses.push(action('select', { object: obstacle, purpose: action(f.knownSelection ? 'restore' : 'test', {
      object: noun('control', { modifier: 'independent', ...(pixels?{}:{of:obstacle}) }) }) }));
    checks.push(check(action('show', { subject: obstacle, object: noun('color', { modifier: 'selection' }) })));
  } else if (f.select === 'pair') {
    criterion = 'restore_pair';
    if (obstacle) clauses.push(action('occupy', { subject: obstacle, object: noun('position', {article:'its', modifier: 'planned' }) }));
    clauses.push(action('select', { object: piece(0), purpose: f.knownSelection
      ? action('restore', { object: noun('control', { modifier: 'shared', plural: true, of: both }) })
      : action('test', { object: noun('return', { of: noun('control', { modifier: 'shared', plural: true, of: both }) }) }) }));
    checks.push(check(action('share', { subject: both, object: noun('color', { modifier: 'selection' }) })));
  } else if (f.selectedObstacle && obstacle) {
    criterion = 'move_obstacle';
    clauses.push(relate('while', action('move', { object: obstacle, destination: { preposition: 'to', term: at(s.obstacle!.after) } }),
      action('remain', { subject: count('piece',2,2), manner: 'in place' })));
  } else if (s.obstacle?.heldMember !== undefined && obstacle && target) {
    criterion = 'obstacle_holds_member';
    const held = s.obstacle.heldMember, other = 1 - held;
    clauses.push(action('block', { subject: obstacle, object: noun('move', { modifier: 'projected', of: piece(held) }) }),
      action('move', { subject: piece(other), destination: { preposition: 'to', term: at(target[other]!) }, tense: 'can',
        instrument: input(Number(f.input.slice(6))) }));
  } else if (s.changes.length) {
    criterion = f.intendedOpen ? 'open_passage' : 'release_plate';
    for (const change of s.changes) {
      const plate = change.plates.find(point => (change.open ? target : s.pieces)?.some(pieceAt => samePoint(pieceAt, point)));
      if (!plate) continue;
      clauses.push(action(change.open ? 'open' : 'close', { subject: noun(change.open ? 'occupancy' : 'release', {
        of: noun('plate', { location: at(plate) }) }), object: passages(change), tense: change.known ? 'can' : 'may' }));
    }
    const dep = f.passageDependency;
    if (dep?.kind === 'release') clauses.push(action('cross', { subject: route, object: passages(s.changes[0]!), negative: true,
      destination: { preposition: 'before', term: noun(dep.unusedUntil === 'reopening' ? 'opening' : 'meeting', { modifier: 'next' }) } }));
    if (dep?.kind === 'crossing') clauses.push(action('require', { subject: noun('crossing', { modifier: 'projected', of: piece(dep.member) }),
      object: noun('passage', { modifier: 'open', location: at(dep.gate) }), destination: { preposition: 'after', term: count('command', dep.commands) } }));
  } else if (s.crossings.length) {
    criterion = 'cross_open_passage';
    for (const passage of s.crossings) clauses.push(action('cross', { subject: noun('move', { modifier: 'projected' }), object: passages(passage),
      purpose: action('approach', { object: noun('meeting', { modifier: 'planned' }) }) }));
  } else if (f.held !== undefined && f.held >= 0 && target) {
    criterion = 'hold_member';
    clauses.push(action('remain', { subject: piece(f.held), manner: 'in place' }),
      action('reach', { subject: piece(1 - f.held), object: at(target[1 - f.held]!), tense: 'may' }));
  } else if (f.gapAfter !== undefined && f.gapBefore !== undefined) {
    criterion = f.gapAfter === 0 ? 'meeting' : f.gapAfter < f.gapBefore ? 'approach' : 'prepare_approach';
    if (f.gapAfter === 0) clauses.push(action('predict', { subject: noun('control', { modifier: 'measured', plural: true }),
      content: action('meet', { subject: both, ...(s.meeting ? { location: at(s.meeting) } : {}) }) }));
    else clauses.push(f.gapAfter === f.gapBefore ? action('remain', { subject: noun('spacing', { of: both }), state: 'unchanged' })
      : action(f.gapAfter < f.gapBefore ? 'reduce' : 'increase', { subject: noun('move', { modifier: 'projected' }), object: noun('spacing', { of: both }),
        origin: count(s.unit, f.gapBefore), destination: { preposition: 'to', term: count(s.unit, f.gapAfter) } }));
    if (f.approachAfter !== undefined && f.gapAfter >= f.gapBefore) clauses.push(action('reduce', { subject: route, object: noun('spacing', { modifier: 'current' }), tense: 'can',
      destination: { preposition: 'after', term: count('command', f.approachAfter) } }));
    if (s.laterHold && f.gapAfter >= f.gapBefore) clauses.push(action('project', { subject: route, content: action('remain', {
      subject: noun('piece', { modifier: s.laterHold.member === 0 ? 'first' : 'second', location: at(s.laterHold.piece) }), manner: 'in place',
      destination: { preposition: 'after', term: count('command', s.laterHold.commands) } } ) }));
  } else if (target && pairRoute && /^ACTION[1-4]$/.test(f.input)) {
    const cmd = input(Number(f.input.slice(6)));
    const fixed = s.pieces.findIndex((p, i) => samePoint(p, target[i]!));
    if (samePoint(target[0],target[1])) clauses.push(action('meet', { subject: both,
      location: at(target[0]), tense: 'should', instrument:cmd }));
    else if (fixed >= 0) clauses.push(relate('while', action('move', { subject: cmd,
      object: noun('piece', {modifier:fixed===0?'second':'first'}), destination:{preposition:'to',term:at(target[1-fixed]!)}, tense:'should' }),
      action('stay', {subject:noun('piece',{modifier:'other'}),location:at(target[fixed]!)})));
    else {
      const gap = (p:Locations) => Math.abs(p[0][0]-p[1][0])+Math.abs(p[0][1]-p[1][1]);
      const prev=gap(s.pieces), next=gap(target);
      if (prev === next) clauses.push(relate('while', action('move',{subject:cmd,object:count('piece',2,2),tense:'should'}),
        action('remain',{subject:noun('spacing',{article:'their'}), state:'unchanged'})));
      else clauses.push(action(next<prev?'reduce':'increase',{subject:cmd, object:noun('spacing',{of:noun('piece',{plural:true})}),
        origin:count('cell',prev),destination:{preposition:'to',term:count('cell',next)},tense:'should'}));
    }
  } else if (target) {
    clauses.push(action('project', { subject: noun('control', { modifier: 'measured', plural: true }),
      object: noun('position', { modifier: 'next', plural: true, location: termList(...target.map(at)) }) }));
  }

  if (f.select === 'obstacle' || f.selectedObstacle) {
    const preparation = s.obstacle;
    if (preparation?.parking && pixels) {
      clauses.push(action('move', { subject: route, object: noun('obstacle'),
        destination: { preposition: 'to', term: at(preparation.parking) } }));
      // Compare totals only at the original choice. Later prefixes have a
      // different remaining budget. Equal starts must not imply a strict win.
      const starts = f.alternatives as AuxiliaryRoute['startingChoices'];
      if (f.select === 'obstacle' && starts?.kind === 'parking' && starts.planLength === f.remaining) {
        const ties = starts.alternatives.filter(a => a.commands === f.remaining && a.first &&
          a.first.auxiliary !== (f.route as AuxiliaryRoute['steps'])[0]?.auxiliary);
        const longer = starts.alternatives.filter(a => a.commands > f.remaining).sort((a,b)=>a.commands-b.commands)[0];
        if (ties.length) clauses.push(action('require', { subject: count('route',ties.length,undefined,'other'),
          object: count('command',f.remaining) }));
        if (longer) clauses.push(action('require',{subject:noun('route',{article:'a',modifier:'longer'}),
          object:count('command',longer.commands-f.remaining,undefined,'additional')}));
      }
    } else if (preparation?.parking) clauses.push(action('prepare', { subject: route, object: noun('position', { of: obstacle!, location: at(preparation.parking) }) }));
    else if (preparation?.stoppingUse) clauses.push(action('use', { subject: route, object: noun('obstacle', { location: at(preparation.stoppingUse.obstacle) }),
      purpose: action('hold', { object: noun('piece', { location: at(preparation.stoppingUse.piece) }) }) }));
    else if (preparation?.nextStop) clauses.push(action('move', { subject: route, object: obstacle!, destination: { preposition: 'to', term: at(preparation.nextStop) } }));
  }
  const cleared = s.obstacle?.clearedUse ?? s.clearedUse;
  if (cleared && (f.selectedObstacle || f.select === 'obstacle' || cleared.evidence)) {
    if (cleared.evidence && evidence.includes(cleared.evidence)) clauses.push(action('show', {
      subject: noun('return', { modifier: 'earlier', evidenceActionRef: cleared.evidence }), tense: 'past',
      content: action('be', { subject: noun('tile', { location: at(cleared.cell) }), state: 'open' }) }));
    const crossing = pixels && pairRoute && (f.route as AuxiliaryRoute['steps'])[cleared.commands-1]?.position.members;
    const index = crossing ? crossing.indexOf(cleared.cell[0]+cleared.cell[1]*pixels!.width) : -1;
    const visitor = crossing && index>=0
      ? crossing[0]===crossing[1]?count('piece',2,2):noun('piece',{modifier:index===0?'first':'second'})
      : noun('piece');
    clauses.push(action('cross', { subject: visitor, object: noun('tile', { modifier: 'vacated', location: at(cleared.cell) }),
      tense: 'may', ...(pixels && cleared.commands===1 ? {instrument:input(Number(f.input.slice(6)))}
        : {destination:{preposition:'after' as const,term:count('command',cleared.commands-(pixels?1:0),undefined,pixels?'additional':undefined)}}) }));
  }
  if (s.occupied.length && f.kind !== 'probe') for (const passage of s.occupied) {
    const plate = passage.plates.find(point => s.pieces.some((pieceAt, i) => samePoint(pieceAt, point) && target && samePoint(pieceAt, target[i]!)));
    if (plate && f.selectedObstacle) clauses.push(action('keep', {
      subject:noun('piece',{location:noun('plate',{location:at(plate)})}),object:passages(passage),
      state:'open',tense:passage.known?'can':'may'}));
    else if (plate) clauses.push(relate('while', action('remain', { subject: noun('piece', { location: at(plate) }), location: noun('plate', { location: at(plate) }) }),
      action('keep', { subject: noun('occupancy', { of: noun('plate', { location: at(plate) }) }), object: passages(passage), state: 'open', tense: passage.known ? 'can' : 'may' })));
  }
  if (f.kind !== 'probe' && s.meeting && !(pairRoute && f.remaining===1 && criterion==='route')) clauses.push(action('project', { subject: route,
    object: noun('meeting', { location: at(s.meeting) }), extent: count('command', f.remaining, undefined, 'remaining') }));
  if (target) {
    if (samePoint(target[0], target[1])) checks.push(check(action('form', { subject: both,
      object: noun('shape', { article: 'a', modifier: 'shared', location: at(target[0]) }) })));
    else if (pairRoute && (f.selectedObstacle || f.select) && s.pieces.every((p,i)=>samePoint(p,target[i]!)))
      checks.push(check(action('stay',{subject:count('piece',2,2),location:termList(...target.map(at))})));
    else for (let i = 0; i < 2; i++) checks.push(check(samePoint(s.pieces[i]!, target[i]!)
      ? action('remain', { subject: piece(i), location: at(target[i]!) })
      : action('reach', { subject: piece(i), object: at(target[i]!) })));
  }
  if (s.obstacle && obstacle && (!s.obstacle.clearedUse?.evidence || pairRoute)) checks.push(check(samePoint(s.obstacle.before, s.obstacle.after)
    ? action('remain', { subject: obstacle, ...(pixels?{manner:'in place' as const}:{location:at(s.obstacle.after)}) })
    : action('reach', { subject: obstacle, object: at(s.obstacle.after) })));
  for (const passage of s.changes) checks.push(check(action(passage.open ? 'open' : 'close', { subject: passages(passage) })));
  for (const passage of s.crossings) checks.push(check(action('remain', { subject: passages(passage), state: 'open' })));
  if (!clauses.length || !checks.length) return undefined;
  return choiceRationale('coupled_clarity.' + criterion, heldPassage(f) ?? sentences(...clauses), { ...f }, evidence, { expected: sentences(...checks) });
}
