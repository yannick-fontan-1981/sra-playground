import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import { carrierCell } from './choice-carrier-expectation.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { CarrierChoiceFacts } from './choice-structure-rationales.ts';
import type { ContactChoiceFacts } from './choice-route-rationales.ts';
import { action, count, input, noun, sentences, site, type Clause } from './reasoning-english.ts';

const point = (p: unknown): p is NativePoint => Array.isArray(p) && p.length === 2 && p.every(Number.isSafeInteger);
const same = (p: NativePoint, q: unknown) => point(q) && p[0] === q[0] && p[1] === q[1];

function selectForJump(f: CarrierChoiceFacts) {
  const { source, landing, path, current } = f;
  if (f.command !== 'ACTION6' || f.stage !== 'select' || f.dock || f.peerTrial || f.reframes || f.revision
    || !point(source) || !point(landing) || !Array.isArray(path) || path[0]?.[0] !== 'jump'
    || !same(source, path[0][1]) || !same(landing, path[0][2]) || !Array.isArray(current)
    || ![0, 3].some(k => Array.isArray(current[k]) && current[k].some((p: unknown) => same(source, p)))
    || JSON.stringify(current) !== JSON.stringify(f.expected)) return;
  const start = carrierCell(f.grid, source), end = carrierCell(f.grid, landing);
  const mid = carrierCell(f.grid, [(source[0] + landing[0]) / 2, (source[1] + landing[1]) / 2]);
  if (!start || !end || !mid || Math.abs(source[0] - landing[0]) + Math.abs(source[1] - landing[1]) !== 2) return;
  const comparison = f.comparison;
  const clauses: Clause[] = [
    action('select', { object: noun('piece', { location: start.center }), purpose: action('prepare', {
      object: noun('jump', { modifier: 'next' }), destination: { preposition: 'to', term: end.center }, extent: mid.center }) }),
  ];
  if (comparison?.ordering === 'command_cost' && comparison.commandCost > 0 && Number.isSafeInteger(comparison.commandCost)) {
    const goal = f.purpose === 'solve' ? action('leave', { object: count('piece', 1),
      destination: { preposition: 'in', term: noun('group', { modifier: 'tracked' }) } })
      : f.purpose === 'reduce' ? action('remove', { object: noun('piece', { article: 'a' }) })
      : action('test', { object: noun('view', { modifier: 'new', article: 'a' }) });
    clauses.push(action('find', { subject: noun('model'), object: noun('route', { modifier: 'lowest-cost',
      of: count('command', comparison.commandCost) }), purpose: goal, tense: 'past' }));
    if (comparison.firstOperationCount > 1) clauses.push(action('compare', { subject: noun('search'),
      object: count('move', comparison.firstOperationCount, undefined, 'initial'), tense: 'past' }));
  } else if (!f.retained || f.comparison) return;
  return sentences(...clauses);
}

const valid = (x: unknown): x is number => Number.isSafeInteger(x) && Number(x) >= 0;
type Position = { pieces?: unknown[]; selected?: number };

/** A strict prefix ending at a contact already present in the retained plan.
 * A transfer remains hypothetical, even when a similar one worked earlier. */
function approachContact(f: ContactChoiceFacts) {
  if ((f.kind !== 'pair' && f.kind !== 'contact_route') || f.contact || f.selecting || f.milestone !== 'contact'
    || !Array.isArray(f.plan) || !valid(f.remaining) || f.remaining > f.plan.length) return;
  const model = f.model as { width?: number; height?: number; origin?: NativePoint; calibration?: { pitch?: number }; pitch?: number };
  const pitch = f.kind === 'pair' ? model?.pitch : model?.calibration?.pitch;
  if (!valid(pitch) || pitch < 1) return;
  const at = (value: unknown): NativePoint | undefined => {
    if (f.kind === 'pair') return point(value) && value.every(valid) ? value : undefined;
    const { width, height, origin } = model;
    if (valid(width) && valid(height) && point(origin) && valid(value) && value < width * height) {
      return [origin[0] + value % width * pitch, origin[1] + Math.floor(value / width) * pitch];
    }
  };
  const start = f.before as Position, i = start?.selected, pieces = start?.pieces;
  const tail = f.plan.slice(f.plan.length - f.remaining);
  const steps = tail.findIndex(leg => leg?.contact != null);
  if (!valid(i) || !Array.isArray(pieces) || i >= pieces.length || steps < 1
    || f.movesToMilestone != null && steps !== f.movesToMilestone
    || JSON.stringify(tail[0]?.position) !== JSON.stringify(f.expected)) return;
  const position = tail[steps]?.position, j = tail[steps]?.contact;
  if (!valid(j) || j === i || j >= pieces.length || position?.selected !== i || !Array.isArray(position.pieces)) return;
  const px = (p: NativePoint) => site(p[0] + 1, p[1] + 1, 'pixel');
  const from = at(pieces[i]), contact = at(pieces[j]), end = at(position.pieces[j]);
  if (!from || !contact || !end || same(contact, end)) return;
  let stance = from;
  for (const leg of tail.slice(0, steps)) {
    if (!/^ACTION[1-4]$/.test(leg?.input) || leg?.position?.selected !== i
      || leg.position.pieces?.length !== pieces.length || pieces.some((p, k) => k !== i && JSON.stringify(p) !== JSON.stringify(leg.position.pieces[k]))) return;
    const next = at(leg.position.pieces[i]);
    if (!next || Math.abs(next[0] - stance[0]) + Math.abs(next[1] - stance[1]) !== pitch) return;
    stance = next;
  }
  const now = at(tail[0].position.pieces[i]);
  if (!now || !same(stance, at(position.pieces[i]))) return;
  const clauses: Clause[] = [action('use', { object: input(Number(tail[0].input.slice(6))), purpose: action('move', {
    object: noun('piece', { modifier: 'selected' }), origin: px(from), destination: { preposition: 'to', term: px(now) } }) })];
  if (steps > 1) clauses.push(action('require', { subject: noun('plan'), object: count('move', steps - 1, undefined, 'additional'),
    purpose: action('reach', { object: px(stance) }) }));
  clauses.push(action('move', { subject: noun('contact', { modifier: 'planned' }),
    object: noun('piece', { modifier: 'other', location: px(contact) }), destination: { preposition: 'to', term: px(end) }, tense: f.known ? 'can' : 'may' }));
  return sentences(...clauses);
}

/** Only facts signed at decision time. No later observation is an input. */
export function approachReason(choice: CapturedChoiceRationale): Clause | undefined {
  if (!choice.expected || choice.continuation || !choice.evidence?.includes(choice.capturedAt?.observationRef)) return;
  if (choice.criterion === 'carriers.select_reachable_jump') return selectForJump(choice.facts as unknown as CarrierChoiceFacts);
  if (choice.criterion === 'contacts.prepare_reachable_transfer') return approachContact(choice.facts as unknown as ContactChoiceFacts);
}
