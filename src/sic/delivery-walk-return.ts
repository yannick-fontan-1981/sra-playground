import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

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
  if (!parts.length && !extra.length && !carried(actual)) return;
  const occupied = (s: Scene) => targets.filter(p => shell(s,p) !== null);
  return { family, schema, beforeRef, afterRef, start: pose(old), end: pose(actual),
    parts, extra, targets, occupiedBefore: occupied(old), occupiedAfter: occupied(actual) };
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
  } else if (!all.length) return;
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
