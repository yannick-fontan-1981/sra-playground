import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import { bridgeTerms } from './choice-bridge-carry.ts';
import { readCarryReturn, type FieldCarryMemory, type FieldCarryPlan } from './observed-field-carry.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { action, count, noun, sentences, type Clause } from './reasoning-english.ts';
import { firstSceneChange } from './completion-evidence.ts';

type Path = Pick<FieldCarryPlan, 'target' | 'marks' | 'composition' | 'localRoute' | 'bridge' | 'observe'> & {
  before: FieldCarryPlan['start']; step: FieldCarryPlan['steps'][number]; index: number;
  pathReader: FieldCarryMemory; grid: Parameters<typeof bridgeTerms>[0]; direction?: FieldCarryMemory['controls'][string];
};
const same = (a: string[], b: string[]) => new Set(a).size === a.length && a.length === b.length && b.every(k => a.includes(k));

// These claims concern the two visible endpoints only. In particular, an
// open gate and a newly occupied mark are observations, not a causal rule.
export function carryPathReturn(choice: CapturedChoiceRationale, receipt: DirectionalReturn,
  boards: { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] }) {
  const { before: start, step, index, marks, grid, pathReader: reader, direction, target, observe, composition, localRoute, bridge } =
    choice.facts as unknown as Path;
  const { before, after, frames } = boards, pre = choice.capturedAt, native = receipt.nativeCheck;
  const reflected = reader?.mirror?.action === step?.action?.action_ref;
  const probe = localRoute?.purpose === 'test_control' && step?.after?.actor === target;
  const reason = observe ? 'local_carry_probe_observed' : composition?.at === index ? 'reachable_composition_observed' : 'local_carry_witnessed';
  if (!reader?.profile || !reader.body || !reader.witness || !choice.evidence.includes(reader.witness)
    || !choice.expected || !step?.after || !start || !marks || !grid || grid.pitch !== 3
    || !Object.values(reader.mobile ?? {}).every(ref => choice.evidence.includes(ref))
    || !observe && (reflected ? !reader.mirror || !choice.evidence.includes(reader.mirror.ref)
      : !direction?.ref || !choice.evidence.includes(direction.ref))
    || native?.family !== 'sic_public_input_exploration' || native.matched !== (observe ? null : true) || native.reason !== reason
    || receipt.restart || receipt.gameOver || !receipt.sessionId || receipt.sequence !== pre.sequence + 1
    || receipt.fromLevel !== pre.level || receipt.toLevel !== pre.level || index !== pre.stepIndex
    || step.action.action_ref !== 'ACTION' + receipt.command || !frames?.length || frames.length !== receipt.frameCount
    || firstSceneChange(before, frames) >= 0 || JSON.stringify(after) !== JSON.stringify(frames.at(-1))) return;
  const prefix = receipt.sessionId + ':epoch:' + pre.level + ':revision:';
  const rev = /:revision:(\d+):frame:[a-f0-9]+$/.exec(pre.observationRef);
  if (!rev || !pre.observationRef.startsWith(prefix) || !native.boardFingerprint
    || native.observationRef !== prefix + (Number(rev[1]) + 1) + ':frame:' + native.boardFingerprint) return;
  const read = readCarryReturn(before, after, reader, marks, composition?.signatures);
  if (!read || read.start.actor !== start.actor || !same(start.bodies, read.start.bodies)) return;
  const { end, gates, returned, created } = read;
  if (observe ? end.actor === start.actor || !same(start.bodies, end.bodies)
    : end.actor !== step.after.actor || !probe && !same(step.after.bodies, end.bodies)
    || reflected && start.actor !== end.actor && !read.preview.has(end.actor)) return;
  if (bridge && (!('hazards' in start && 'hazards' in step.after && 'hazards' in read.start && 'hazards' in end)
    || !same(start.hazards, read.start.hazards) || !same(step.after.hazards, end.hazards)
    || !same(start.supports, read.start.supports as string[]) || !same(step.after.supports, end.supports as string[])
    || !same(start.supports, step.after.supports))) return;
  const { actor, group, at, sites } = bridgeTerms(grid);
  const result: Clause[] = [];
  if (start.actor === end.actor) result.push(action('stay', { subject: actor, location: at(end.actor), tense: 'past' }));
  else if (observe) result.push(action('move', { subject: actor, origin: at(start.actor), tense: 'past', destination: { preposition: 'to', term: at(end.actor) } }));
  else result.push(action('reach', { subject: actor, object: marks[end.actor] ? group('mark',[end.actor]) : at(end.actor), tense: 'past' }));
  const lost = start.bodies.filter(k => !end.bodies.includes(k)), gained = end.bodies.filter(k => !start.bodies.includes(k));
  if (probe) {
    if (!created || lost.length !== 1 || gained.length) return;
    result.push(action('appear', { subject: noun('support', { article: 'a', modifier: 'new' }), location: at(created), tense: 'past' }));
    result.push(action('be', { subject: noun('piece', { modifier: 'movable' }), location: at(lost[0]!), state: 'visible', negative: true, tense: 'past' }));
  } else if (lost.length === 1 && gained.length === 1) {
    const to = gained[0]!;
    result.push(action('move', { subject: group('piece',lost), tense: 'past',
      destination: { preposition: marks[to] ? 'onto' : 'to', term: marks[to] ? group('mark',[to]) : at(to) } }));
  } else if (lost.length || gained.length) return;
  const held = start.bodies.filter(k => marks[k] && end.bodies.includes(k));
  if (held.length && !lost.length) {
    // Compare occupation at the two endpoints. A stationary holder does
    // not account for the other movable pieces.
    result.push(action('stay', { subject: noun('piece', { modifier: 'movable', plural: held.length > 1 ? true : undefined }),
      destination: { preposition: 'on', term: group('mark',held) }, tense: 'past' }));
    const others = end.bodies.filter(k => !held.includes(k));
    if (others.length) result.push(action('stay', { subject: noun('piece', { modifier: 'other',
      plural: others.length > 1 ? true : undefined }), manner: 'in place', tense: 'past' }));
  } else if (held.length) result.push(action('remain', { subject: group('mark',held), state: 'occupied', tense: 'past' }));
  else if (!lost.length && end.bodies.length) {
    const pair = composition?.target?.length === 2 && end.bodies.length === 2 && !Object.keys(marks).length;
    result.push(action('stay', { subject: noun('piece', { modifier: 'movable',
      plural: end.bodies.length > 1 ? true : undefined, ...(end.bodies.length === 1 ? { location: at(end.bodies[0]!) } : {}) }),
      ...(pair ? { location: sites(end.bodies) } : { manner: 'in place' as const }), tense: 'past' }));
  }
  // A stored mark can be hidden by an outline or a moving pattern. Require
  // every pixel of the exposed tile before calling that mark empty.
  if (!held.length && !probe && !observe && composition?.at !== index) {
    const keys = Object.keys(marks);
    if (keys.length && keys.every(k => {
      const [x,y] = k.split(',').map(Number) as [number,number];
      const tile = marks[k]!;
      return k !== end.actor && !end.bodies.includes(k) && tile.length === grid.pitch ** 2
        && tile.every((ink,i) => after[y + Math.floor(i / grid.pitch)]?.[x + i % grid.pitch] === ink);
    })) {
      const label = keys.length === 1 ? group('mark', keys) : count('mark', keys.length, keys.length, 'tracked');
      result.push(action('be', { subject: label, state: 'empty', tense: 'past' }));
    }
  }
  if (bridge && 'hazards' in start && 'hazards' in step.after) {
    const hazards = step.after.hazards;
    const from = start.hazards.filter(k => !hazards.includes(k)), to = hazards.filter(k => !start.hazards.includes(k));
    if (from.length === 1 && to.length <= 1) {
      result.push(to.length ? action('move', { subject: group('pattern',from), tense: 'past',
        destination: { preposition: 'to', term: at(to[0]!) } })
        : action('be', { subject: noun('pattern', { modifier: 'tracked' }), state: 'visible', negative: true, location: at(from[0]!), tense: 'past' }));
    } else if (from.length || to.length) return;
  }
  const opened = returned.filter(g => !g.closed && gates.some(old => old.at === g.at && old.closed && same(g.marks,old.marks))).map(g => g.at);
  if (composition?.at === index && !composition.opens?.every(k => opened.includes(k))) return;
  const closed = returned.filter(g => g.closed && gates.some(old => old.at === g.at && !old.closed && same(g.marks,old.marks))).map(g => g.at);
  if (closed.length) result.push(action('close', { subject: group('passage',closed), tense: 'past' }));
  if (opened.length) result.push(action('open', { subject: group('passage',opened), tense: 'past' }));
  if (localRoute?.purpose === 'leave_range' && end.actor === target && held.length) {
    result.push(action('be', { subject: group('piece',held), destination: { preposition: 'outside', term: noun('outline') } }));

  }
  return sentences(...result);
}
