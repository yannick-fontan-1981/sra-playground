import type { GeometryControl } from './port-geometry-control.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { PointSet, pointKey, type Point } from '../logos-engine/v6-point-set.ts';
import { compatiblePorts, placedPorts, portAgreement, portCells, portNeighbors, portView, type PortModel, type PortPose } from '../logos-engine/v6-port-assembly.ts';
import { portPairingLandmarks } from './choice-port-pairing.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, cellGroup, count, noun, pair, reference, sentences, site, such, type Clause } from './reasoning-english.ts';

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

// Selection may reveal the control *inside* the previous footprint. On later
// clicks it can sit outside that footprint. Always compare the remaining
// material separately, in absolute board coordinates.
export function shapeObservation(family: string, model: PortModel, poses: readonly PortPose[],
    control: GeometryControl, changed: { model: PortModel; part: number; next: GeometryControl | null },
    beforeRef: string, afterRef: string) {
  const views = poses.map((pose,i) => placedPorts(model, i, pose)[0].sorted());
  const [returned] = placedPorts(changed.model, changed.part, changed.model.poses[changed.part]!);
  return { schema: 'sic.port-shape-return.v1', family, beforeRef, afterRef, poses,
    phase: model.phase, unit: model.unit, background: model.background, marker: model.marker,
    views, control, returned: returned.sorted(), nextControl: changed.next?.cell ?? null };
}

const normalized = (cells: PointSet) => {
  const x = Math.min(...[...cells].map(p => p[0])), y = Math.min(...[...cells].map(p => p[1]));
  return new PointSet([...cells].map(([a,b]): Point => [a-x, b-y]));
};

function shapeFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, boards: Boards) {
  const c = r.nativeCheck, q = choice.facts;
  const f = c?.observationFacts as ReturnType<typeof shapeObservation> | undefined;
  if (!c || c.matched !== true || c.reason !== 'piece_geometry_changed_at_local_control'
    || !f || f.schema !== 'sic.port-shape-return.v1' || f.family !== c.family
    || !['sic_port_pairing', 'sic_connect_pieces_after_observed_motion'].includes(c.family)
    || f.beforeRef !== choice.capturedAt.observationRef || f.afterRef !== c.observationRef
    || !choice.evidence.includes(f.beforeRef) || q.strategy !== 'test_piece_geometry'
    || q.input !== 'ACTION6' || r.command !== 6 || !point(q.point) || !same(q.point,r.clickPosition)
    || !f.control || !point(f.control.cell) || !same(q.control, f.control)
    || !point(f.phase) || !Number.isSafeInteger(f.unit) || f.unit < 1 || f.unit > 64
    || f.phase.some(n => n < 0 || n >= f.unit) || !same(q.grid,{ unit:f.unit,phase:f.phase })
    || ![f.background,f.marker,f.control.ink].every(Number.isSafeInteger)
    || new Set([f.background,f.marker,f.control.ink]).size !== 3
    || !Array.isArray(f.poses) || !f.poses.every(pose) || !same(f.poses,q.poses)
    || !Array.isArray(f.views) || f.views.length < 2 || f.views.length !== f.poses.length
    || f.views.some(view => !Array.isArray(view) || !view.length || !view.every(point))
    || !Array.isArray(f.returned) || !f.returned.length || !f.returned.every(point)
    || !(f.nextControl === null || point(f.nextControl))) return;
  const { part, ink, cell } = f.control;
  if (!Number.isSafeInteger(part) || part !== q.part || !f.views[part] || !point(q.pieceCell)
    || !same(q.point, cell.map((n,i) => f.phase[i]! + n*f.unit + Math.floor(f.unit/2)))) return;
  const { before, after } = boards, width = before[0]?.length, height = before.length;
  if (!width || after.length !== height || [...before, ...after].some(row => row.length !== width)) return;
  const model: PortModel = { width, height, phase:f.phase, unit:f.unit, background:f.background,
    marker:f.marker, poses:[], bodies:[] };
  const prior = portCells(before,model), current = portCells(after,model);
  const others = new PointSet(f.views.flatMap((view,i) => i === part ? [] : view));
  const previous = new PointSet(f.views[part]), next = new PointSet(f.returned);
  previous.delete(cell);
  if (!previous.size || !next.size || !previous.has(q.pieceCell) || !previous.disjoint(others) || !next.disjoint(others)
    || previous.disjoint(next)) return;
  const shape = normalized(next);
  if ([0,1,2,3].some(turn => portView(previous,new PointSet(),turn)[0].equals(shape))) return;
  // A partially redrawn square is not evidence that an old cell vanished.
  const tracked = previous.union(next).add(cell);
  if (f.nextControl) tracked.add(f.nextControl);
  for (const p of tracked) {
    const x = f.phase[0] + p[0] * f.unit, y = f.phase[1] + p[1] * f.unit;
    for (const rows of [before, after]) {
      const ink = rows[y]?.[x];
      for (let i = 0; i < f.unit; i++) for (let j = 0; j < f.unit; j++) {
        if (ink === undefined || rows[y+i]?.[x+j] !== ink) return;
      }
    }
  }
  if ([...others].some(p => !prior.has(pointKey(p)) || prior.get(pointKey(p))!.value !== current.get(pointKey(p))?.value)) return;

  // Account for all visible cells, including the case where the control
  // disappears. An extra patch of the same ink makes identity ambiguous.
  function verify(raw: ReturnType<typeof portCells>, body: PointSet, control: Point | null) {
    const visible = [...raw.values()].filter(v => !others.has(v.point));
    const controls = visible.filter(v => v.value === ink);
    const material = new PointSet(visible.filter(v => v.value !== ink).map(v => v.point));
    return body.equals(material) && (control === null ? controls.length === 0 :
      controls.length === 1 && same(controls[0]!.point,control) && !portNeighbors(control).disjoint(body));
  }
  if (!verify(prior,previous,cell) || !verify(current,next,f.nextControl)) return;
  const reports: Clause[] = [];
  const control = noun('cell', { ink });
  if (!f.nextControl) reports.push(action('disappear', { subject:control, origin:grid(cell), tense:'past' }));
  else if (same(cell,f.nextControl)) reports.push(action('stay',{subject:control,location:grid(cell),tense:'past'}));
  else reports.push(action('move',{subject:control,origin:grid(cell),destination:{preposition:'to',term:grid(f.nextControl)},tense:'past'}));

  const body = noun('rest',{of:noun('piece',{modifier:'selected'})});
  reports.push(action('change',{subject:body,object:noun('shape',{article:'its'}),tense:'past'}));
  const added = next.difference(previous), removed = previous.difference(next);
  for (const [cells, verb] of [[added,'occupy'],[removed,'leave']] as const) {
    if (!cells.size) continue;
    const object = cells.size === 1 ? noun('cell',{location:grid(cells.sorted()[0]!)}) :
      count('cell',cells.size,undefined,verb === 'occupy' ? 'new' : undefined);
    reports.push(action(verb,{subject:such('it'),object,tense:'past'}));
  }
  // A newly occupied cell need not be a connection. Only compare markers on
  // the two isolated, fully sampled bodies, never the control cell itself.
  const markers = (body: PointSet, cells: typeof prior) =>
    new PointSet([...body].filter(p => cells.get(pointKey(p))?.value === f.marker));
  const oldPorts = markers(previous,prior), newPorts = markers(next,current);
  if (oldPorts.size && newPorts.size && Array.isArray(q.connectionCounts) && oldPorts.size === q.connectionCounts[part]) {
    if (oldPorts.equals(newPorts)) reports.push(action('stay',{subject:count('connection',newPorts.size),manner:'in place',tense:'past'}));
    const appear = newPorts.difference(oldPorts), disappear = oldPorts.difference(newPorts);
    for (const [set,verb] of [[appear,'appear'],[disappear,'disappear']] as const) {
      if (!set.size) continue;
      const subject = set.size === 1 ? noun('connection',{article:'a'}) : count('connection',set.size);
      reports.push(action(verb,{subject,tense:'past', ...(set.size <= 4 ? {location:cellGroup(...set.sorted().map(grid))} : {})}));
    }
  }
  reports.push(action('stay',{subject: f.views.length === 2 ? noun('piece',{modifier:'other'})
    : noun('piece',{modifier:'other',plural:true}),manner:'in place',tense:'past'}));
  return sentences(...reports);
}

/** Require a single moving piece. Re-read its pose on exactly the two
 * public boards bound by the check, including the designated winning frame. */
export function portPairingFinding(r: DirectionalReturn, choice: CapturedChoiceRationale, won: boolean,
    boards: Boards): Clause | undefined {
  if (choice.criterion === 'ports.test_local_shape_control') return won ? undefined : shapeFinding(r, choice, boards);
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
      || !portAgreement(after, model, next)
      || model.bodies.some(b => !b.ports.isSubset(b.material))) return;
  if (q.strategy === 'reveal_piece_connectors') {
    const i = q.part;
    if (won || check.matched !== true || check.reason !== 'compare_visible_rigid_piece_poses'
        || check.family !== 'sic_port_pairing' || r.command !== 6 || !point(q.point)
        || !same(r.clickPosition, q.point) || !same(q.grid, { unit, phase })
        || !same(prior, next) || !same(q.expected, prior)
        || typeof i !== 'number' || !Number.isSafeInteger(i) || !model.bodies[i]
        || !choice.evidence.includes(f.beforeObservationRef) || marker === background) return;
    const known = model.bodies[i]!.known;
    if (choice.criterion !== (known ? 'ports.select_displaced_piece' : 'ports.reveal_unmeasured_connections')) return;
    const cue = portPairingLandmarks(model, prior, i, null);
    if (!('pieceCell' in cue) || !cue.pieceCell || !same(cue.pieceCell,q.pieceCell) || !same(cue.piecePixel,q.point)) return;
    // While pieces overlap, a visible mark might belong to a neighbour.
    // Do not infer the selected piece's connections from a shared cell.
    const [body, remembered] = placedPorts(model, i, prior[i]!);
    if (prior.some((other,j) => i !== j && !placedPorts(model,j,other)[0].disjoint(body))) return;
    const beforeCells = portCells(boards.before, model), afterCells = portCells(after, model);
    const marked = (cells: typeof beforeCells) => body.sorted().filter(p => cells.get(pointKey(p))?.value === marker);
    const visible = marked(afterCells);
    if (!visible.length || marked(beforeCells).length || (known && !remembered.equals(new PointSet(visible)))) return;
    const reports: Clause[] = [
      action('reveal', { subject: noun('click'), object: count('connection',visible.length),
        location: cellGroup(...visible.map(grid)), tense:'past' }),
      action('keep', { subject: noun('piece',{modifier:'all',plural:true}),
        object: noun('position',{article:'their',plural:true}), tense:'past' }),
    ];
    const missing = prior.flatMap((_,j) => j !== i && !model.bodies[j]!.known ? [j] : []);
    if (!missing.length) reports.push(action('compare', {subject:such('SIC'),tense:'can',
      object:noun('pairing',{modifier:'possible',plural:true})}));
    else for (const j of missing) {
      const other = portPairingLandmarks(model, prior, j, null);
      if (!('pieceCell' in other) || !other.pieceCell) return;
      reports.push(action('remain',{ subject:noun('connection',{plural:true,
        of:noun('piece',{containing:noun('cell',{location:grid(other.pieceCell)})})}), state:'unknown' }));
    }
    return sentences(...reports);
  }
  if (portAgreement(after, model, prior)) return;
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
