import { contactCellBox, type FrontierContact } from './contact-frontier.ts';
import type { Step } from './contact-frontier-search.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { geometricComponents } from '../logos-engine/v6-native-observer.ts';
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { poseFamilyKey } from './pose-families.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { DirectionalReturn } from './directional-return.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, count, noun, relate, sentences, site, such, type Clause } from './reasoning-english.ts';

const actor = noun('piece', { modifier: 'controlled' });
const valid = (i: unknown): i is number => typeof i === 'number' && Number.isSafeInteger(i) && i >= 0;
type Placement = { source: NativeBox; object: NativeBox; destination: NativeBox; actor: string;
  goal?: 'alignment' | 'arrival' | 'entry' | 'support' | 'possible' };

// A surface can be needed for a future transfer without connecting two regions.
// An object pushed onto it need not retain its original outline.
export function contactPlacement(c: FrontierContact, index: number, refs: readonly string[], expected?: Clause) {
  const { project, decisionPremises, width, priorContact } = c;
  const s = project.steps[index], p = decisionPremises?.[index];
  if (!s?.role || !p?.refusalExcluded || !p.destinationFree || !c.actor || c.relay
    || !valid(width) || !width || !priorContact || !refs.includes(priorContact)
    || !valid(s.from) || !valid(s.to) || !valid(s.placed) || !c.pitch?.every(v => valid(v) && v > 0)
    || !c.origin?.every(valid) || s.role === c.actor || !['reach_goal','test_support','test_passenger'].includes(project.purpose)) return;
  const src = s.passenger?.source ?? s.to, dest = s.placed;
  const cmd = commandTerm(s.op), at = (i: number) => site(i % width + 1, Math.floor(i / width) + 1);
  if (!cmd || !valid(src) || new Set([s.from, src, dest]).size !== 3 || p.actor !== s.from
    || p.object !== src || p.objectDestination !== dest) return;
  const adjacent = (a: number, b: number) => Math.abs(a % width - b % width) + Math.abs(Math.floor(a / width) - Math.floor(b / width)) === 1;
  if (s.passenger ? s.op !== c.transform || s.to !== s.from || p.oppositeStance
    : !p.oppositeStance || s.op === c.transform || !adjacent(s.from, src) || !adjacent(src, dest) || src - s.from !== dest - src) return;
  const proof: Placement = { source: contactCellBox(c, s.from), object: contactCellBox(c, src),
    destination: contactCellBox(c, dest), actor: c.actor };
  const move = action(s.passenger ? 'transfer' : 'push', { subject: cmd, tense: 'can',
    object: noun('object', { location: at(src) }), destination: { preposition: 'to', term: at(dest) } });
  if (s.boundary) {
    if (p.destinationOnFloor) return;
    const pre = p.supportPrerequisite, land = project.landing;
    if (pre && (pre.at !== dest || pre.role !== s.role || pre.observation && !refs.includes(pre.observation))) return;
    // A walking plan may cite only the current board. A future step onto the
    // gap establishes the need for support, never its efficacy.
    const plannedEntry = refs.includes(c.ref) && project.steps.slice(index + 1).some(leg => leg.to === dest && !leg.role);
    if (land && pre?.observation && valid(land.arrival) && refs.includes(land.witness) && land.pivot === dest
      && pre?.enables.includes('mechanism_placement')) proof.goal = 'alignment';
    else if (land && pre?.observation && refs.includes(land.witness) && land.arrival === dest && pre?.enables.includes('transport_arrival')) proof.goal = 'arrival';
    else if (pre?.enables.includes('subject_entry') && (pre.observation || plannedEntry)) proof.goal = 'entry';
    else if (p.connectsRegions && project.purpose === 'test_support') proof.goal = 'support';
    else if (pre?.enables.includes('subject_entry') && !pre.observation && !plannedEntry) proof.goal = 'possible';
    else return;
    const cell = noun('cell', { location: at(dest) });
    const need = proof.goal === 'possible'
      ? action('form', {subject: noun('placement',{article:'this'}), object:noun('support',{location:at(dest)}), tense:'may'})
      : proof.goal === 'alignment'
      ? action('need', { subject: noun('plan'), object: noun('support'), location: at(dest),
        purpose: action('align', { object: noun('transfer'), destination: { preposition: 'with', term: noun('landing', { location: at(land!.arrival) }) } }) })
      : proof.goal === 'arrival'
        ? action('need', { subject: actor, object: noun('landing'), location: at(dest), destination: { preposition: 'for', term: noun('transfer', { modifier: 'next' }) } })
        : proof.goal === 'support'
          ? action('divide', { subject: noun('gap', { location: at(dest) }), object: count('region',2) })
          : action('require', { subject: noun('route'), object: noun('support'), location: at(dest), purpose: action('cross', { object: noun('gap') }) });
    const question = check(relate('while', action('change', { subject: cell }), s.passenger
      ? action('stay', { subject: actor, location: at(s.from) }) : action('enter', { subject: actor, object: at(src) })));
    return { proof, expected: question, why: sentences(need, move,
      action('test', { object: noun('support'), destination: { preposition: 'after', term: noun('placement') } })) };
  }
  if (!expected) return;
  const j = project.steps.findIndex((step, k) => k > index && (step.role || step.op === c.transform));
  const next = project.steps[j], premise = decisionPremises?.[j];
  // Follow the same object only as far as the first interaction.
  if (next?.role === s.role && next.to === dest && valid(next.placed) && !next.passenger
    && premise?.oppositeStance && premise.destinationFree && premise.object === dest
    && premise.actor === next.from && premise.objectDestination === next.placed && valid(next.from)) {
    const follow = action('push', { subject: actor, tense: 'can', object: noun('object', { article: 'this' }),
      destination: { preposition: 'to', term: at(next.placed) } });
    return { proof, expected, why: sentences(move, relate('if', follow,
      action('reach', { subject: such('it'), object: at(next.from) }))) };
  }
  if (!s.passenger && next?.passenger?.source === dest && next.role === s.role && next.op === c.transform
    && valid(next.placed) && premise?.destinationFree && premise.objectDestination === next.placed) {
    return { proof, expected, why: sentences(move, action('prepare', { subject: noun('push', { article: 'this' }),
      object: noun('transfer', { of: noun('object') }), destination: { preposition: 'to', term: at(next.placed) } })) };
  }
  if (!s.passenger && project.purpose === 'reach_goal' && valid(project.site) && p.destinationOnFloor) {
    return { proof, expected, why: sentences(move, action('free', { subject: noun('push', { article: 'this' }),
      object: at(src), destination: { preposition: 'for', term: actor } })) };
  }
}

type Boards = { before: NativeRows; after: NativeRows; frames?: readonly NativeRows[] };
export function observedPlacement(choice: CapturedChoiceRationale, r: DirectionalReturn, { before, after, frames }: Boards) {
  const { placement: t, width, step: s, priorContact } = choice.facts as unknown as {
    placement?: Placement; width: number; step: Step; priorContact: string;
  };
  if (!t || !s?.role || !valid(width) || !width || !priorContact || !choice.evidence.includes(priorContact)
    || !valid(s.placed) || !valid(s.from) || !valid(s.to) || s.op !== 'ACTION' + r.command
    || !!s.boundary !== !!t.goal || !frames?.length || frames.length !== r.frameCount
    || frames.some(f => f.length !== before.length || f.some((row,y) => row.length !== before[y]!.length))
    || frames.at(-1)!.some((row,y) => row.some((v,x) => v !== after[y]![x]))) return;
  if (s.boundary || s.passenger ? r.nativeCheck?.reason !== 'measure_prepared_return'
    : !r.nativeCheck?.matched || r.nativeCheck.reason !== 'push_pose_confirmed') return;
  const { source, object, destination } = t;
  const boxes = [source, object, destination];
  if (boxes.some(b => !b || b.length !== 4 || !b.every(valid) || b[2] >= before[0]!.length || b[3] >= before.length
    || b[2] < b[0] || b[3] < b[1] || b[2]-b[0] !== source[2]-source[0] || b[3]-b[1] !== source[3]-source[1])) return;
  const src = s.passenger?.source ?? s.to;
  if (!valid(src) || new Set([src, s.from, s.placed]).size !== 3
    || [s.from, src, s.placed].some((id,i) => boxes[i]![0] - source[0] !== (id%width-s.from%width)*(source[2]-source[0]+1)
      || boxes[i]![1] - source[1] !== (Math.floor(id/width)-Math.floor(s.from/width))*(source[3]-source[1]+1))) return;
  const pixels = (f: NativeRows, b: NativeBox) => f.slice(b[1],b[3]+1).flatMap(row => row.slice(b[0],b[2]+1));
  const roles = (f: NativeRows) => geometricComponents(f).filter(v => v.area > 1).map(v => ({
    ...v, role: symbolicDigest(poseFamilyKey({ ...v, palette_value: v.color })).slice(0,24) }));
  const pre = roles(before), post = roles(after);
  const find = (cs: typeof pre, b: NativeBox, role: string) => cs.filter(v => v.bbox[0] >= b[0]
    && v.bbox[1] >= b[1] && v.bbox[2] <= b[2] && v.bbox[3] <= b[3] && v.role === role);
  const part = find(pre, object, s.role);
  if (part.length !== 1 || find(pre, source, t.actor).length !== 1 || find(pre,destination,s.role).length
    || find(post,object,s.role).length || find(post,s.passenger ? source : object,t.actor).length !== 1) return;
  if (s.passenger ? frames.some(f => pixels(f,source).join() !== pixels(before,source).join())
    : frames.length !== 1 || find(post,source,t.actor).length || find(pre,object,t.actor).length) return;
  const at = (i: number) => site(i % width + 1, Math.floor(i / width) + 1);
  const stayed = action('stay', { subject: actor, location: at(s.from), tense: 'past' });
  const position = s.passenger ? stayed : action('enter', { subject: actor, object: noun('cell', { modifier: 'vacated', location: at(src) }), tense: 'past' });
  const ink = part[0]!.color, changed = pixels(after,destination);
  if (s.boundary) {
    const size = changed.filter(x => x === ink).length;
    if (!size || pixels(before,destination).includes(ink) || find(post,destination,s.role).length
      || size === changed.length || new Set(changed).size !== 2) return;
    return sentences(position, action('appear', { subject: noun('pattern', { article: 'a', ink }), location: at(s.placed), tense: 'past' }),
      action('confirm', { subject: noun('change', { article: 'this' }), object: noun('support'), negative: true }));
  }
  if (find(post,destination,s.role).length !== 1) return;
  const moved = action('move', { subject: noun('object', { ink }), origin: at(src), destination: { preposition: 'to', term: at(s.placed) }, tense: 'past' });
  if (!s.passenger) return sentences(moved, position);
  if (changed.join() !== pixels(before,object).join() || pixels(before,destination).join() !== pixels(after,object).join()) return;
  return sentences(relate('while', moved, stayed), action('move', { subject: noun('pattern', { modifier: 'other' }),
    origin: at(s.placed), destination: { preposition: 'to', term: at(src) }, tense: 'past' }));
}
