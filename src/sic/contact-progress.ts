import { interruptedWalk } from './observed-board-changes.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { poseFamilyKey } from './pose-families.ts';
import { contactCellBox, type FrontierContact } from './contact-frontier.ts';
import type { Step } from './contact-frontier-search.ts';
import type { RelayStep } from './relay-transport-plan.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, noun, relate, sentences, site, type Clause } from './reasoning-english.ts';

const actor = noun('piece', { modifier: 'controlled' });
const cell = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
type Leg = Step & Partial<RelayStep>;
type Geometry = { actor: string; source: NativeBox; target?: NativeBox; object?: NativeBox;
  destination?: NativeBox; stationary?: NativeBox; fixed?: NativeBox; walk?: boolean };

// Stop at the next interaction. A position for a push or a transfer is
// already useful even if the result of that interaction is still unknown.
export function contactProgress(c: FrontierContact, index: number, expected?: Clause) {
  const { width, project, actor: role } = c;
  const s: Leg | undefined = project.steps[index];
  if (!s || !expected || !role || !c.priorContact || !cell(width) || !width || s.select || s.boundary
    || !c.pitch?.every(v => cell(v) && v > 0) || !c.origin?.every(cell)) return;
  const cmd = commandTerm(s.op);
  if (!cmd) return;
  const at = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const proof: Geometry = { actor: role, source: contactCellBox(c, s.from), target: contactCellBox(c, s.to) };
  if (cell(s.peerFrom) && s.peerFrom === s.peerTo) proof.fixed = contactCellBox(c, s.peerFrom);
  const j = project.steps.findIndex((leg, k) => k > index && (leg.role || leg.op === c.transform));
  const next = project.steps[j];
  if (s.role && cell(s.placed)) {
    const src = s.passenger?.source ?? s.to;
    proof.object = contactCellBox(c, src);
    proof.destination = contactCellBox(c, s.placed);
    const move = action(s.passenger ? 'transfer' : 'push', { subject: cmd, tense: 'can',
      object: noun('object', { location: at(src) }), destination: { preposition: 'to', term: at(s.placed) } });
    if (s.passenger) return { proof, expected, why: sentences(move,
      action('test', { object: noun('transfer'), purpose: action('distinguish', {
        object: noun('movement', { of: noun('object') }), destination: { preposition: 'from', term: noun('movement', { of: actor }) } }) })) };
    const again = next?.role === s.role && next.to === s.placed && next.from === s.to && cell(next.placed) && j === index + 1;
    return { proof, expected, why: sentences(move, again
      ? action('prepare', { subject: noun('push', { article: 'this' }), object: noun('push', { modifier: 'next' }),
          destination: { preposition: 'to', term: at(next.placed!) } })
      : action('free', { subject: noun('push', { article: 'this' }), object: at(src), destination: { preposition: 'for', term: actor } })) };
  }
  if (s.role || !next || next.passenger || !cell(next.from) || !cell(next.to)
    || project.steps.slice(index, j).some((leg, k) => leg.to !== project.steps[k + index + 1]?.from || (leg as Leg).select)
    || (s.to === next.from) !== (j === index + 1)) return;
  const push = !!next.role;
  if (push) {
    const p = c.decisionPremises?.[j];
    if (!cell(next.placed) || !(p?.destinationFree && p.oppositeStance || proof.fixed)) return;
    proof.stationary = contactCellBox(c, next.to);
  }
  const position = noun('position', { location: at(next.from) });
  const purpose = push
    ? action('push', { object: noun('object', { location: at(next.to) }), destination: { preposition: 'to', term: at(next.placed!) } })
    : action('test', { object: noun('transfer'), destination: { preposition: 'to', term: at(next.to) } });
  // A relay walk has a measurable invariant. Check the parked peer,
  // and the object awaiting its push, independently of the moving piece.
  if (proof.fixed && cell(s.peerFrom) && project.purpose === 'reach_goal' && c.relay
    && project.steps.slice(index, j + 1).every((leg: Leg) => leg.peerFrom === s.peerFrom && leg.peerTo === s.peerFrom)
    && (!push || ![s.from, s.to, s.peerFrom].includes(next.to))) {
    const stationary = action('stay', { subject: noun('piece', { modifier: 'other' }), location: at(s.peerFrom) });
    const walk = action('bring', { subject: cmd, object: actor, destination: { preposition: 'to', term: at(s.to) } });
    expected = check(relate('while', walk, push
      ? relate('and', stationary, action('stay', { subject: noun('object'), location: at(next.to) })) : stationary));
  }
  // A local step can go farther from the mark. Require a connected
  // post-transfer walk ending at that mark before explaining the detour.
  const distance = (a: number, b: number) => Math.abs(a % width - b % width)
    + Math.abs(Math.floor(a / width) - Math.floor(b / width));
  const transfer = commandTerm(next.op);
  if (!push && !proof.fixed && !c.relay && project.purpose === 'reach_goal' && cell(project.site)
    && cell(s.from) && cell(s.to) && transfer && next.op === c.transform && c.scoringObservationRef
    && distance(s.to, project.site) > distance(s.from, project.site)
    && distance(s.to, next.from) < distance(s.from, next.from)
    && distance(next.to, project.site) < distance(s.from, project.site)
    && project.steps.at(-1)?.to === project.site
    && project.steps.slice(j + 1).every((leg: Leg, k) => !leg.role && !leg.select && !leg.passenger && !leg.boundary
      && leg.op !== c.transform && leg.from === project.steps[j + k]?.to && distance(leg.from, leg.to) === 1)) {
    const mark = noun('mark', { location: at(project.site) });
    return { proof, expected, why: sentences(
      action('use', { object: cmd, purpose: action(s.to === next.from ? 'reach' : 'approach', { object: position }) }),
      action('transfer', { subject: transfer, object: actor, tense: 'may', destination: { preposition: 'to', term: at(next.to) } }),
      action('lead', { subject: noun('route', { modifier: 'planned' }), origin: at(next.to),
        destination: { preposition: 'to', term: mark } })) };
  }
  const why = s.to === next.from
    ? action('use', { object: cmd, purpose: action('reach', { object: position, purpose }) })
    : sentences(action('move', { subject: cmd, object: actor, destination: { preposition: 'to', term: at(s.to) }, tense: 'can' }),
      action('need', { subject: actor, object: position, purpose }));
  return { proof, expected, why };
}

type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };

// Background stripes and remote marks can change during a walk. Require
// the learned shape at both ends, without inferring a global board swap.
export function observedContactProgress(choice: CapturedChoiceRationale, r: DirectionalReturn, boards: Boards): Clause | undefined {
  const { step: s, width, priorContact, progress, leg, placement, nextContact: next, scoring } = choice.facts as unknown as {
    step: Leg; width: number; priorContact: string; progress?: Geometry; leg?: Geometry; placement?: Geometry;
    nextContact?: Leg; scoring?: string;
  };
  const { before, after, frames } = boards;
  const proof = progress ?? placement ?? leg;
  if (!proof?.actor || !s || s.select || s.boundary || !cell(s.from) || !cell(s.to) || !cell(width) || !width
    || s.op !== 'ACTION' + r.command || !priorContact || !choice.evidence.includes(priorContact)
    || leg && (!leg.walk || !scoring || !choice.evidence.includes(scoring))
    || !frames?.length || frames.length !== r.frameCount || !s.passenger && frames.length !== 1
    || frames.some(f => f.length !== before.length || f.some((row,y) => row.length !== before[y]?.length))
    || frames.at(-1)!.some((row,y) => row.some((v,x) => after[y]?.[x] !== v))) return;
  const { source, fixed, stationary, destination } = proof;
  const target = s.role ? proof.object : proof.target;
  const valid = (b: NativeBox | undefined, id: number): b is NativeBox => !!b && b.length === 4 && b.every(cell)
    && b[0] <= b[2] && b[1] <= b[3] && b[2] < before[0]!.length && b[3] < before.length
    && b[2]-b[0] === source[2]-source[0] && b[3]-b[1] === source[3]-source[1]
    && b[0]-source[0] === (id%width-s.from%width)*(b[2]-b[0]+1)
    && b[1]-source[1] === (Math.floor(id/width)-Math.floor(s.from/width))*(b[3]-b[1]+1);
  const src = s.passenger?.source ?? s.to;
  if (!cell(src) || src === s.from || !valid(source,s.from) || !valid(target,src)) return;
  const pixels = (f: NativeRows, b: NativeBox) => f.slice(b[1],b[3]+1).flatMap(row => row.slice(b[0],b[2]+1));
  const same = (b: NativeBox) => pixels(before,b).join() === pixels(after,b).join();
  const parts = (rows: NativeRows) => geometricComponents(rows).filter(v => v.area > 1).map(v => ({
    ...v, role: symbolicDigest(poseFamilyKey({ ...v, palette_value: v.color })).slice(0,24) }));
  // Touching pieces can merge into a single component across a cell edge.
  // Test the original coloured mask in the calibrated cell itself.
  const find = (rows: NativeRows, b: NativeBox, role: string) =>
    parts(rows.slice(b[1], b[3]+1).map(row => row.slice(b[0], b[2]+1))).filter(v => v.role === role);
  const initial = find(before,source,proof.actor), end = find(after,s.passenger ? source : target,proof.actor);
  if (initial.length !== 1 || find(before,target,proof.actor).length
    || (!s.passenger && (find(after,source,proof.actor).length || pixels(after,source).includes(initial[0]!.color)))) return;
  const at = (n: number) => site(n % width + 1, Math.floor(n / width) + 1);
  const reason = r.nativeCheck?.reason;
  const failed = r.nativeCheck?.matched === false && ['walk_observation_changed','participant_pose_changed'].includes(reason ?? '');
  const reassess = action('verify', { object: noun('position', { of: actor }), destination: { preposition: 'before', term: noun('move', { modifier: 'next' }) } });
  if (end.length !== 1) {
    const ink = initial[0]!.color, changed = pixels(after,target);
    if (!failed || end.length || s.role || pixels(before,target).includes(ink) || changed.filter(v => v === ink).length !== 1
      || changed[Math.floor(changed.length/2)] !== ink) return;
    return sentences(action('appear', { subject: noun('pixel', { article: 'a', ink }), location: at(s.to), tense: 'past' }),
      action('appear', { subject: noun('outline', { modifier: 'complete', of: actor }), negative: true, tense: 'past' }), reassess);
  }
  const peer: Clause[] = [];
  if (fixed || s.peerFrom !== undefined) {
    if (!cell(s.peerFrom) || s.peerFrom !== s.peerTo || !valid(fixed,s.peerFrom) || !same(fixed)
      || pixels(before,fixed).filter(v => v === initial[0]!.color).length !== initial[0]!.area + 1) return;
    peer.push(action('stay', { subject: noun('piece', { modifier: 'other' }), location: at(s.peerFrom), tense: 'past' }));
  }
  const measured = reason === 'measure_prepared_return' && r.nativeCheck?.matched == null;
  if (!s.role) {
    if (!next || !cell(next.from) || next.passenger || !reason || !(measured
      || r.nativeCheck?.matched === true && ['walk_confirmed','approach_pose_confirmed'].includes(reason)
      || failed)) return;
    const arrival = action('reach', { subject: actor, object: at(s.to), tense: 'past' });
    if (failed && reason === 'walk_observation_changed' && !peer.length) {
      const reached = action('move', { subject: actor, origin: at(s.from),
        destination: { preposition: 'to', term: at(s.to) }, tense: 'past' });
      const stop = interruptedWalk(reached, before, after, source, target, next.role ? 'push' : 'transfer');
      if (stop) return stop;
    }
    if (failed) return sentences(arrival, ...peer, action('verify', { object: noun('route'),
      destination: { preposition: 'before', term: noun(next.role ? 'push' : 'transfer') } }));
    if (next.role) {
      if (!valid(stationary,next.to) || !cell(next.placed)) return;
      if (!same(stationary)) {
        if (!measured || find(after,stationary,next.role).length !== 1) return;
        return sentences(arrival,
          action('change', { subject: noun('pattern', { location: at(next.to) }), tense: 'past' }),
          action('verify', { object: noun('object'), destination: { preposition: 'before', term: noun('push') } }));
      }
      if (find(before,stationary,next.role).length !== 1) return;
    }
    const aim = noun(next.role ? 'push' : 'transfer', { modifier: 'next' });
    const decision = s.to === next.from
      ? action('test', { object: aim, destination: { preposition: 'to', term: at(next.role ? next.placed! : next.to) } })
      : action('need', { subject: aim, object: actor, location: at(next.from) });
    return sentences(arrival, ...peer, decision);
  }
  if (!cell(s.placed) || !valid(destination,s.placed) || !measured && !(reason === 'push_pose_confirmed' && r.nativeCheck?.matched) && !(failed && reason === 'participant_pose_changed')
    || find(before,target,s.role).length !== 1 || find(after,target,s.role).length || find(before,destination,s.role).length
    || find(after,destination,s.role).length !== 1) return;
  const moved = action('move', { subject: noun('object'), origin: at(src), destination: { preposition: 'to', term: at(s.placed) }, tense: 'past' });
  if (s.passenger) {
    if (!measured || frames.some(f => pixels(f,source).join() !== pixels(before,source).join())
      || pixels(after,destination).join() !== pixels(before,target).join()
      || pixels(before,destination).join() !== pixels(after,target).join()) return;
    return sentences(relate('while', moved, action('stay', { subject: actor, location: at(s.from), tense: 'past' })),
      action('move', { subject: noun('pattern', { modifier: 'other' }), origin: at(s.placed),
        destination: { preposition: 'to', term: at(src) }, tense: 'past' }));
  }
  const entered = action('enter', { subject: actor, object: noun('cell', { modifier: 'vacated', location: at(src) }), tense: 'past' });
  if (failed) return sentences(moved, entered, action('verify', { object: noun('arrangement'),
    destination: { preposition: 'before', term: noun('push', { modifier: 'next' }) } }));
  if (next?.role === s.role && next.to === s.placed && next.from === s.to && cell(next.placed) && !next.passenger)
    return sentences(moved, entered, ...peer, action('test', { object: noun('push', { modifier: 'next' }),
      destination: { preposition: 'to', term: at(next.placed) } }));
  return sentences(moved, entered, ...peer);
}
