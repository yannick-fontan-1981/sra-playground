import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import type { NativePoint, NativeRows } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, color, count, noun, reference, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

type Scene = { pose: NativePoint; face: NativePoint; boxes: Record<string, number>; face_value: number };
type Reading = { site: NativePoint; expected: number | null; observed: number | null };
const family = 'sic_verify_oriented_delivery';
const schema = 'sic.delivery-walk.return.v1';
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const at = ([x,y]: NativePoint) => site(x + 1, y + 1);
const shell = (scene: Scene, p: NativePoint) => scene.boxes[p.join(',')] ?? null;
const forward = (s: Scene): NativePoint => [s.pose[0] + s.face[0], s.pose[1] + s.face[1]];
const carried = (s: Scene) => shell(s, forward(s)) === s.face_value ? forward(s) : null;
const pose = (s: Scene) => ({ pose: s.pose, face: s.face, cargo: carried(s) });
const point = (x: unknown): x is NativePoint => Array.isArray(x) && x.length === 2
  && x.every(n => Number.isSafeInteger(n) && n >= 0 && n < 64);
const ink = (n: unknown) => n === null || typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n < 16;

/** Called synchronously for a decoded walk. Preserve the actual shell at
 * every checked site, including null. A carrier arriving at the expected
 * square says nothing about a remote piece. */
export function measureDeliveryWalk(beforeRef: string, afterRef: string,
  old: Scene, forecast: Scene, actual: Scene, targets: readonly NativePoint[],
  protectedCells: readonly NativePoint[], reconciled?: Readonly<Record<string, number>>) {
  const sites = protectedCells.filter((p,i) => protectedCells.findIndex(q => same(p,q)) === i);
  const compare = (p: NativePoint): Reading => ({ site: p, expected: shell(forecast,p), observed: shell(actual,p) });
  const parts = sites.map(compare);
  const extra: Reading[] = [];
  if (reconciled) {
    // A concurrent displacement may already have been accounted for. Only
    // compare a residual difference to an actual pre-command projection.
    for (const k of new Set([...Object.keys(reconciled), ...Object.keys(actual.boxes)])) {
      if (reconciled[k] === actual.boxes[k]) continue;
      const p = k.split(',').map(Number);
      if (!point(p) || reconciled[k] !== forecast.boxes[k]) return;
      if (!sites.some(s => same(p,s))) extra.push(compare(p));
    }
  }
  // A bare approach certifies only the observed pose. Require agreement
  // with both forecast components and no load at either endpoint.
  const approach = !parts.length && !extra.length && !carried(actual);
  if (approach && (carried(old) || !same(pose(forecast),pose(actual)))) return;
  const occupied = (s: Scene) => targets.filter(p => shell(s,p) !== null);
  return { family, schema, beforeRef, afterRef, start: pose(old), end: pose(actual),
    ...(approach ? { approach: true as const } : {}), parts, extra, targets, occupiedBefore: occupied(old), occupiedAfter: occupied(actual) };
}

const border = (color: number) => noun('border', { article: 'a', ink: color });
function reportPart(r: Reading): Clause {
  const spot = at(r.site);
  const route = noun('route');
  const piece = noun('piece', { location: spot });
  const vacant = noun('piece', { article: 'no' });
  if (r.observed === null) {
    const none = action('occupy', { subject: vacant, object: spot, tense: 'past' });
    return r.expected === null ? none : relate('but', none, action('expect', {
      subject: route, object: noun('piece', { article: 'a', with: border(r.expected) }), tense: 'past' }), 'comma');
  }
  if (r.expected === null) return relate('but',
    action('expect', { subject: route, object: vacant, location: spot, tense: 'past' }),
    action('show', { subject: noun('return'), object: noun('piece', { article: 'a', with: border(r.observed) }), tense: 'past' }), 'comma');
  const appearance = action('have', { subject: piece, object: border(r.observed), tense: 'past' });
  return r.observed === r.expected ? appearance : relate('but', appearance,
    action('predict', { subject: route, object: border(r.expected), tense: 'past' }), 'comma');
}

type Observation = NonNullable<ReturnType<typeof measureDeliveryWalk>>;
const distinct = (ps: readonly NativePoint[]) => Array.isArray(ps) && ps.every(point)
  && new Set(ps.map(p => p.join(','))).size === ps.length;
const validPose = (p: Observation['start']) => p && point(p.pose) && Array.isArray(p.face) && p.face.length === 2
  && p.face.every(Number.isSafeInteger) && Math.abs(p.face[0]) + Math.abs(p.face[1]) === 1
  && (p.cargo === null || point(p.cargo) && same(p.cargo, [p.pose[0] + p.face[0],p.pose[1] + p.face[1]]));
export function deliveryWalkFinding(receipt: DirectionalReturn, choice: CapturedChoiceRationale): Clause | undefined {
  const contact = receipt.nativeCheck?.observationFacts;
  if (contact?.schema === 'sic.carrier-contact.v1') return contactResult(receipt,choice,contact as ContactRead);
  const c = receipt.nativeCheck, f = c?.observationFacts as Observation | undefined, q = choice.facts;
  if (!c || !f || c.family !== family || f.family !== family || f.schema !== schema
    || receipt.fromLevel !== receipt.toLevel || f.beforeRef !== choice.capturedAt.observationRef
    || f.afterRef !== c.observationRef || !choice.criterion.startsWith('delivery.')
    || q.command !== 'ACTION' + receipt.command || q.intent !== 'motion' || q.withdrawnContact
    || !validPose(f.start) || !validPose(f.end) || !same(q.pose, f.start.pose) || !same(q.face, f.start.face)
    || !same(q.held, f.start.cargo) || !same(q.prediction, f.end) || q.index !== choice.capturedAt.stepIndex
    || !distinct(f.targets) || !same(f.targets, q.targets)
    || ![f.occupiedBefore,f.occupiedAfter].every(ps => distinct(ps) && ps.every(p => f.targets.some(t => same(t,p))))
    || !Array.isArray(f.parts) || !Array.isArray(f.extra)) return;
  const delta = [f.end.pose[0] - f.start.pose[0],f.end.pose[1] - f.start.pose[1]];
  if (!same(delta, [[0,-1],[0,1],[-1,0],[1,0]][receipt.command - 1])) return;
  const all = [...f.parts,...f.extra];
  if (!all.every(r => r && point(r.site) && ink(r.expected) && ink(r.observed))
    || !distinct(all.map(r => r.site)) || f.extra.some(r => r.expected === r.observed)
    || !same(q.routeParts ?? [], f.parts.map(({site,expected}) => ({ site, ink: expected })))) return;
  const changed = all.filter(r => r.expected !== r.observed);
  if (c.matched !== !changed.length || c.reason !== (changed.length ? 'carrier_or_parts_diverged' : 'carrier_and_parts_followed_declared_route')) return;

  const carrier = noun('carrier', { modifier: 'controlled' });
  const result: Clause[] = [action('reach', { subject: carrier, tense: 'past',
    object: noun('position', { modifier: 'expected', location: at(f.end.pose) }) })];
  if (f.start.cargo || f.end.cargo) {
    if (!f.start.cargo || !f.end.cargo || !same(f.start.face, f.end.face)) return;
    result.push(action('move', { subject: noun('piece', { modifier: 'held' }), origin: at(f.start.cargo),
      destination: { preposition: 'to', term: at(f.end.cargo) }, instrument: carrier, tense: 'past' }),
      action('keep', { subject: noun('piece'), object: noun('offset', { article: 'its' }), tense: 'past' }));
  } else if (!all.length) {
    if (!f.approach || !c.matched || !same(f.start.face, f.end.face)) return;
    result[0] = describeMotion(carrier, f.start.pose, f.end.pose);
    result.push(action('keep', { subject: noun('carrier'), object: direction(f.end.face), tense: 'past' }));
  }
  result.push(...changed.map(reportPart), ...all.filter(r => r.expected === r.observed).map(reportPart));
  if (f.occupiedBefore.length !== f.occupiedAfter.length) {
    const coverage = (n: number) => count('receiver', n, f.targets.length);
    result.push(relate('and',
      action('be', { subject: coverage(f.occupiedBefore.length), state: 'occupied', tense: 'past',
        destination: { preposition: 'before', term: noun('move') } }),
      action('be', { subject: coverage(f.occupiedAfter.length), state: 'occupied',
        destination: { preposition: 'after', term: noun('move') } })));
  }
  return sentences(...result);
}

type Peer = { point: NativePoint; inset: boolean };
export type PriorReceiverRemoval = {
  ref: string; contactRef: string; level: number; targets: NativePoint[]; from: NativePoint; to: NativePoint;
};
type ContactRead = {
  previousRemoval?: PriorReceiverRemoval;
  removal?: { ref: string; from: NativePoint; to: NativePoint };
  schema: 'sic.carrier-contact.v1'; family: string; beforeRef: string; afterRef: string; input: string;
  old: Scene; actual: Scene; targets: NativePoint[]; resting: number;
  initialPeers: Peer[]; finalPeers: Peer[]; shifts: {from:NativePoint;to:NativePoint}[]; due: NativePoint | null;
};
function supportsEarlierRemoval(earlier: PriorReceiverRemoval, receipt: DirectionalReturn,
  choice: CapturedChoiceRationale, beforeRef: string) {
  if (!Number.isSafeInteger(earlier.level) || earlier.level < 1 || earlier.level + 1 !== receipt.fromLevel
    || !point(earlier.from) || !point(earlier.to) || !distinct(earlier.targets)
    || !earlier.targets.some(p => same(p, earlier.from)) || earlier.targets.some(p => same(p, earlier.to))) return false;
  const revision = (ref: string, level: number) => {
    const prefix = receipt.sessionId + ':epoch:' + level + ':revision:';
    if (typeof ref !== 'string' || !ref.startsWith(prefix) || !choice.evidence.includes(ref)) return NaN;
    return Number(/^(\d+):frame:[a-f0-9]+$/.exec(ref.slice(prefix.length))?.[1]);
  };
  const removal = revision(earlier.ref, earlier.level), contact = revision(earlier.contactRef, earlier.level);
  return removal > 1 && removal < contact && contact < revision(beforeRef, receipt.fromLevel);
}
const direction = ([x,y]: NativePoint) => noun('orientation', {
  modifier: x === 1 ? 'rightward' : x === -1 ? 'leftward' : y === -1 ? 'upward' : 'downward',
});
const controlled = noun('carrier', { modifier:'controlled' });
const other = noun('carrier', { modifier:'other' });
function describeMotion(actor: ReturnType<typeof noun>, start: NativePoint, end: NativePoint): Clause {
  return same(start,end) ? action('stay', {subject:actor,location:at(end),tense:'past'})
    : action('move',{subject:actor,origin:at(start),destination:{preposition:'to',term:at(end)},tense:'past'});
}
function contactResult(receipt:DirectionalReturn, choice:CapturedChoiceRationale, r:ContactRead):Clause|undefined {
  const c=receipt.nativeCheck, q=choice.facts, {old,actual,initialPeers,finalPeers,targets,shifts}=r;
  if (!c || c.family!==family || r.family!==family || !choice.criterion.startsWith('delivery.')
    || !c.matched || receipt.fromLevel!==receipt.toLevel || !r.beforeRef || !r.afterRef
    || r.beforeRef!==choice.capturedAt.observationRef || r.afterRef!==c.observationRef
    || r.input!==q.command || r.input!=='ACTION'+receipt.command || q.index!==choice.capturedAt.stepIndex
    || !validPose(pose(old)) || !validPose(pose(actual)) || !same(q.pose,old.pose) || !same(q.face,old.face)
    || !distinct(targets) || !same(q.targets,targets) || !Array.isArray(initialPeers) || !Array.isArray(finalPeers)
    || !Array.isArray(shifts) || !ink(r.resting) || r.resting===null) return;
  if (q.prediction && !same(q.prediction,pose(actual))) return;
  const clauses:Clause[]=[describeMotion(controlled,old.pose,actual.pose),
    same(old.face,actual.face) ? action('keep',{subject:noun('carrier'),object:direction(actual.face),tense:'past'})
      : action('change',{subject:noun('orientation',{of:controlled}),origin:direction(old.face),destination:{preposition:'to',term:direction(actual.face)},tense:'past'})];
  if (q.rendezvous || q.intercept || q.interceptApproach) {
    const from=initialPeers[0], end=finalPeers[0];
    if (initialPeers.length!==1 || !from || !point(from.point) || !point(q.goal)) return;
    if (q.intercept) {
      if (c.reason!=='interfering_carrier_removed' || finalPeers.length || !same(from.point,q.goal)
        || !same(q.goal,forward(old)) || !same(old.pose,actual.pose) || !same(old.face,actual.face)) return;
      clauses.push(action('disappear',{subject:other,origin:at(q.goal),tense:'past',
        destination:{preposition:'after',term:noun('contact')}}));
      const prior = r.removal;
      if (prior && point(prior.from) && point(prior.to) && choice.evidence.includes(prior.ref)
        && targets.some(p => same(p,prior.from)) && !targets.some(p => same(p,prior.to))) {
        clauses.push(action('show', { subject: noun('observation',{modifier:'earlier', evidenceActionRef:prior.ref}),
          tense:'past', content:action('move', {subject:other,object:noun('piece',{article:'a'}),
            origin:noun('receiver',{location:at(prior.from)}),destination:{preposition:'to',term:at(prior.to)},tense:'past'}) }));
      }
      const earlier = r.previousRemoval;
      // The old receiver belongs to the earlier board. The same appearance
      // across levels does not establish the identity of an individual.
      if (!prior && earlier && supportsEarlierRemoval(earlier,receipt,choice,r.beforeRef)) {
        // The earlier displacement is the cargo's. The subsequent contact
        // is a separate observation, not a track into the current level.
        clauses.push(action('show',{subject:noun('observation',{of:reference('level',earlier.level),
          evidenceActionRef:earlier.ref}),tense:'past',
          content:action('move',{subject:noun('piece',{article:'a'}),origin:noun('receiver',{location:at(earlier.from)}),
            destination:{preposition:'to',term:at(earlier.to)},tense:'past'})}),
          action('precede',{subject:noun('move',{article:'this'}),tense:'past',
            object:noun('contact',{location:reference('level',earlier.level),evidenceActionRef:earlier.contactRef})}));
      }
    } else {
      if (finalPeers.length!==1 || !end || !point(end.point) || typeof end.inset!=='boolean') return;
      if (q.rendezvous) {
        const peer=q.rendezvous as {carrier:NativePoint;contact:NativePoint;part:NativePoint};
        if (c.reason!=='observed_carrier_rendezvous_turn' || !same(peer.carrier,from.point)
          || !same(peer.contact,forward(old)) || !same(peer.contact,q.goal) || !point(peer.part)
          || !same(old.pose,actual.pose) || !same(old.face,actual.face)
          || shell(old,peer.part)===null || shell(actual,peer.part)===null) return;
        // A changed outline may leave every occupied site intact. Compare
        // positions independently of the appearance of the deposited piece.
        const prior = Object.keys(old.boxes), next = Object.keys(actual.boxes);
        if (prior.length !== next.length || !prior.every(key => Object.hasOwn(actual.boxes,key))) return;
        clauses.push(action('stay',{subject:noun('piece',{modifier:'tracked',plural:true}),manner:'in place',tense:'past'}));
        const before = shell(old,peer.part)!, after = shell(actual,peer.part)!;
        if (!ink(before) || !ink(after)) return;
        if (before!==after) clauses.push(action('change',{subject:noun('border',{of:noun('piece',{location:at(peer.part)})}),
          origin:color(before),destination:{preposition:'to',term:color(after)},tense:'past'}));
        clauses.push(describeMotion(other,from.point,end.point));
        if (same(peer.contact,end.point) && end.inset) clauses.push(action('test',{subject:such('SIC'),tense:'can',
          object:noun('contact',{location:at(peer.contact)})}));
        else if (!same(peer.contact,end.point)) clauses.push(action('remain',{
          subject:noun('contact',{location:at(peer.contact)}),state:'unconfirmed',tense:'past'}));
      } else {
        const timed=(q.interceptApproach as {forecastTurns?:number}).forecastTurns===choice.capturedAt.stepIndex+1;
        if (timed!==!!r.due || r.due && !same(r.due,q.goal)) return;
        if (timed && c.experimentVerdict!==(same(end.point,q.goal)?'supported':'refuted')) return;
        clauses.push(timed && !same(end.point,q.goal)
          ? relate('but',action('predict',{subject:noun('route'),object:noun('contact',{location:at(q.goal)}),tense:'past'}),
            action('appear',{subject:other,location:at(end.point),tense:'past'}),'comma')
          : targets.some(p=>same(p,from.point)) && !targets.some(p=>same(p,end.point))
            ? action('move',{subject:other,origin:noun('receiver',{location:at(from.point)}),
              destination:{preposition:'to',term:at(end.point)},tense:'past'})
            : describeMotion(other,from.point,end.point));
      }
    }
  } else if (q.wait) {
    if (q.intent!=='motion' || q.held || !['observed_parallel_delivery_turn','autonomous_delivery_turn_observed'].includes(c.reason??'')) return;
    const prior=Object.keys(old.boxes), next=Object.keys(actual.boxes);
    const gone=prior.filter(key=>actual.boxes[key]===undefined), added=next.filter(key=>old.boxes[key]===undefined);
    if (shifts.length!==gone.length || shifts.length!==added.length || !distinct(shifts.map(s=>s.from))
      || !distinct(shifts.map(s=>s.to))) return;
    if (shifts.length>1) clauses.push(action('move',{subject:count('piece',shifts.length,undefined,'other'),
      tense:'past',destination:{preposition:'during',term:noun('turn',{article:'this'})}}));
    for(const {from,to} of shifts) {
      if (!gone.includes(from.join(',')) || !added.includes(to.join(','))
        || Math.abs(from[0]-to[0])+Math.abs(from[1]-to[1])!==1) return;
      clauses.push(describeMotion(noun('piece',{article:'a'}),from,to));
    }
    if (!shifts.length) clauses.push(action('stay',{subject:noun('piece',{modifier:'tracked',plural:true}),manner:'in place',tense:'past'}));
  } else if (q.intent==='motion') {
    // A single command does not have a walk receipt. Read both scenes,
    // including the footprint just ahead of the controlled carrier.
    if (!q.prediction || q.withdrawnContact || q.routeParts || !same(q.held,carried(old))
      || !['compare_carrier_orientation_and_part_positions','own_pose_and_coupling_remeasured',
        'observed_own_carrier_and_part'].includes(c.reason??'')) return;
    const delta=[actual.pose[0]-old.pose[0],actual.pose[1]-old.pose[1]];
    if (!same(delta,[0,0]) && !same(delta,[[0,-1],[0,1],[-1,0],[1,0]][receipt.command-1])) return;
    const from=carried(old), to=carried(actual);
    if (from || to) {
      // Only one vacated and one newly occupied site can be paired here.
      if (!from || !to || !same(old.face,actual.face) || same(from,to)
        || shell(old,from)!==shell(actual,to)
        || !same(Object.keys(old.boxes).filter(k=>!Object.hasOwn(actual.boxes,k)),[from.join(',')])
        || !same(Object.keys(actual.boxes).filter(k=>!Object.hasOwn(old.boxes,k)),[to.join(',')])) return;
      clauses.push(describeMotion(noun('piece',{modifier:'held'}),from,to),
        action('keep',{subject:noun('piece'),object:noun('offset',{article:'its'}),tense:'past'}));
    } else {
      const front=forward(actual), prior=shell(old,front), now=shell(actual,front);
      if (prior!==null && now!==null && prior!==now) {
        if (!ink(prior) || !ink(now)) return;
        clauses.push(action('change',{subject:noun('border',{of:noun('piece',{location:at(front)})}),
          origin:color(prior),destination:{preposition:'to',term:color(now)},tense:'past'}));
        clauses.push(action('remain',{subject:noun('attachment'),state:'unconfirmed',tense:'past'}));
      }
    }
  } else if (q.intent==='attach' || q.intent==='release') {
    if (!same(old.pose,actual.pose) || !same(old.face,actual.face) || !point(q.goal)) return;
    const prior=shell(old,q.goal), now=shell(actual,q.goal);
    if (prior===null || now===null || !ink(prior) || !ink(now) || now===prior) return;
    clauses.push(action('change',{subject:noun('border',{of:noun('piece',{location:at(q.goal)})}),
      origin:color(prior),destination:{preposition:'to',term:color(now)},tense:'past'}));
    const adjacent=same(q.goal,forward(old));
    if (!adjacent) {
      if (q.intent==='release' && now===r.resting && targets.some(p=>same(p,q.goal))) {
        clauses.push(action('have',{subject:noun('piece',{location:at(q.goal)}),
          object:noun('appearance',{modifier:'resting'}),tense:'past'}));
      }
      clauses.push(action('remain',{subject:noun('contact',{with:controlled}),state:'unconfirmed',tense:'past'}));
    } else if (q.intent==='release' && now===r.resting && same(carried(old),q.goal) && !carried(actual)) {
      clauses.push(action('return',{subject:noun('piece'),destination:{preposition:'to',term:noun('appearance',{article:'its',modifier:'resting'})},tense:'past'}));
    } else if (q.intent==='attach' && !carried(old) && same(carried(actual),q.goal)) {
      clauses.push(action('match',{subject:noun('border',{modifier:'new'}),object:noun('border',{of:noun('piece',{article:'a',modifier:'held'})}),tense:'past'}),
        action('test',{object:noun('movement',{of:controlled}),purpose:action('verify',{object:noun('attachment')})}));
    } else return;
  } else return;
  const total=(scene:Scene)=>targets.filter(p=>shell(scene,p)!==null).length;
  if (total(old)!==total(actual)) clauses.push(relate('and',
    action('be',{subject:count('receiver',total(old),targets.length),state:'occupied',tense:'past',destination:{preposition:'before',term:noun('move')}}),
    action('be',{subject:count('receiver',total(actual),targets.length),state:'occupied',destination:{preposition:'after',term:noun('move')}})));
  if (q.wait && total(old)!==total(actual) && total(actual)<targets.length) {
    const resting = targets.filter(p => shell(actual,p) === r.resting).length;
    if (resting < total(actual)) clauses.push(action('show', {subject:count('receiver',resting,targets.length),
      object:noun('piece',{modifier:'resting',plural:true,article:undefined})}));
    clauses.push(action('remain',{subject:count('receiver',targets.length-total(actual)),state:'empty',tense:'past'}));
  }
  return sentences(...clauses);
}

type WaitBoundary = {
  schema: string; family: string; beforeRef: string; afterRef: string; input: string;
  pitch: number; phase: NativePoint; core: number; resting: number; targets: NativePoint[];
};

/** A completed level can hide most of the delivery. Require an unchanged
 * core and a complete border on both sides of the change. Count only the
 * receivers visible with the resting appearance in the very same frame. */
export function deliveryWaitCompletion(receipt: DirectionalReturn, choice: CapturedChoiceRationale,
  boards: { before: NativeRows; frames?: readonly NativeRows[] }): Clause | undefined {
  const c = receipt.nativeCheck, f = c?.observationFacts as WaitBoundary | undefined, q = choice.facts;
  if (!f || !c || c.family !== family || c.reason !== 'official_boundary' || c.matched === false
    || f.schema !== 'sic.delivery-wait.completion.v1' || f.family !== family
    || f.beforeRef !== choice.capturedAt.observationRef || f.afterRef !== c.observationRef
    || !f.beforeRef.endsWith(':frame:' + symbolicDigest(boards.before).slice(0,16))
    || !q.wait || q.intent !== 'motion' || q.command !== f.input || f.input !== 'ACTION' + receipt.command
    || q.index !== choice.capturedAt.stepIndex || !choice.criterion.startsWith('delivery.')
    || !distinct(f.targets) || !same(q.targets, f.targets) || !point(f.phase)
    || !Number.isSafeInteger(f.pitch) || f.pitch < 3 || f.pitch > 64
    || !ink(f.core) || !ink(f.resting) || f.core === null || f.resting === null || f.core === f.resting) return;
  const borderAt = (board: NativeRows, [x,y]: NativePoint) => {
    const left = f.phase[0] + f.pitch * x, top = f.phase[1] + f.pitch * y;
    const border = board[top]?.[left], last = f.pitch - 1;
    if (border === undefined || !ink(border) || border === f.core) return;
    for (let j = 0; j <= last; j++) for (let i = 0; i <= last; i++) {
      const rim = i === 0 || j === 0 || i === last || j === last;
      if (board[top+j]?.[left+i] !== (rim ? border : f.core)) return;
    }
    return border;
  };
  const prior = f.targets.map(p => borderAt(boards.before, p));
  for (const [index, frame] of (boards.frames ?? []).entries()) {
    const measured = f.targets.map(p => borderAt(frame, p));
    const changed = measured.flatMap((value,i) => value === f.resting && prior[i] !== undefined
      && prior[i] !== f.resting ? [i] : []);
    if (changed.length !== 1) continue;
    const i = changed[0]!, n = measured.filter(value => value === f.resting).length;
    const result = action('show', { subject: reference('frame', index + 1), content: action('change',{
      subject:noun('border',{of:noun('piece',{location:at(f.targets[i]!)})}),
      origin:color(prior[i]!), destination:{preposition:'to',term:color(f.resting)}, tense:'past'}) });
    return sentences(result, action('show',{ subject:count('receiver',n,f.targets.length),
      object:noun('piece',{modifier:'resting',plural:true,article:undefined}),
      destination:{preposition:'in',term:reference('frame',index+1)} }),
      ...(n < f.targets.length ? [action('remain',{ subject:noun('arrangement',{modifier:'final'}),state:'unconfirmed' })] : []),
      action('complete',{subject:such('SIC'),object:reference('level',receipt.fromLevel),tense:'past'}));
  }
}
