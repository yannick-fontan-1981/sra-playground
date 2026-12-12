import type { NativePoint as Point } from '../logos-engine/v6-native-types.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { ActorChoiceFacts } from './choice-actor-rationales.ts';
import type { FramedChoiceFacts } from './choice-route-rationales.ts';
import type { GlyphRouteStep } from './managed-glyph-access.ts';
import { stationReading } from './framed-reserve-reason.ts';
import { action, color, count, input, noun, renderTerm, sentences, site, type Clause } from './reasoning-english.ts';

const point = (p: unknown): p is Point => Array.isArray(p) && p.length === 2 &&
  p.every(n => Number.isSafeInteger(n) && n >= 0);
const same = (p: unknown, q: unknown) => point(p) && point(q) && p[0] === q[0] && p[1] === q[1];
const cell = ([x, y]: Point) => renderTerm(site(x + 1, y + 1));
const pixel = ([x, y]: Point) => site(x + 1, y + 1, 'pixel');
const key = (command: string) => renderTerm(input(Number(command.slice(6))));
type Guard = { at: Point; tile: string; command: string; contact: boolean };

/** Only the issued plan is available here. Its stored tile is a prediction,
 * never a measurement of the intermediate board or the next return. */
export function guardedApproach(c: CapturedChoiceRationale, palette: readonly string[]): string | undefined {
  const f = c.facts as unknown as ActorChoiceFacts & { premise?: { pitch: number; guards: Guard[] } };
  const { next, from, to, premise } = f;
  if (!premise || !Array.isArray(premise.guards) || premise.guards.length !== 1 || !next
    || !point(from) || !point(to) || !same(next.from, to) || next.actor !== f.actor || f.select !== undefined
    || !Number.isSafeInteger(f.index) || f.index !== c.capturedAt.stepIndex || f.index < 0 || f.index + 1 >= f.planned
    || !/^ACTION[1-4]$/.test(f.command) || !/^ACTION[1-4]$/.test(next.command)
    || !Array.isArray(f.directions) || !c.expected || !palette[f.actor]) return;
  const g = premise.guards[0];
  if (!g || !point(g.at) || g.command !== next.command || typeof g.tile !== 'string'
    || g.tile.split(',').length !== premise.pitch ** 2 || new Set(g.tile.split(',')).size < 2) return;
  const supported = (name: string, a: Point, b: Point) => f.directions.some(d =>
    d.action === name && d.axis[0] === b[0] - a[0] && d.axis[1] === b[1] - a[1] && c.evidence.includes(d.evidence));
  if (!supported(f.command, from, to) || !supported(next.command, to, g.at)) return;
  const piece = renderTerm(color(f.actor), palette) + ' piece';
  const { alignment: a, contact } = f;
  if (c.criterion === 'actors.prepare_transfer_alignment' && f.kind === 'approach_a_visible_transfer_alignment'
    && !g.contact && same(next.to, g.at) && a && point(a.mirror) && point(a.stance) && point(a.destination)) {
    const axis = to[0] === a.stance[0] && to[0] === a.mirror[0] && from[0] !== to[0] ? 'column'
      : to[1] === a.stance[1] && to[1] === a.mirror[1] && from[1] !== to[1] ? 'row' : undefined;
    if (!axis) return;
    const line = axis + ' ' + (to[axis === 'column' ? 0 : 1] + 1);
    return `${key(f.command)} should bring the ${piece} into ${line}, in line with the reflector at ${cell(a.mirror)}. `
      + `From ${cell(a.stance)}, the reflector could send it to ${cell(a.destination)}. `
      + `Reaching ${line} still helps with alignment even if the pattern at ${cell(g.at)} has changed. `
      + `Recheck that square before moving ${key(next.command).toLowerCase()}.`;
  }
  if (c.criterion === 'actors.test_reachable_object_response' && f.kind === 'test_observed_object_interaction'
    && g.contact && same(next.contact, g.at) && same(contact?.at, g.at) && same(contact?.stance, to)
    && f.index + 2 === f.planned && f.actors?.length === 1 && f.actors[0]?.ink === f.actor) {
    return `${key(f.command)} should put the ${piece} at ${cell(to)}, beside the pattern at ${cell(g.at)}. `
      + `That sets up a test with ${key(next.command)}. If the pattern changes during the approach, `
      + `check what is there before trying contact.`;
  }
}

/** Require the entire measured movement, unchanged display and actual
 * before/after gauge clause from framedStepFinding. The entry is inferred. */
export function confirmedTransfer(c: CapturedChoiceRationale, observed: Clause): string | undefined {
  if (c.criterion !== 'frames.test_mapped_transfer') return;
  const f = c.facts as unknown as FramedChoiceFacts;
  const s = f.step as GlyphRouteStep | undefined;
  if (!s || f.kind !== 'cycle' || f.purpose !== 'transport' || !point(f.current) || !point(s.entry)
    || !point(s.step) || same(s.entry, s.step) || !Number.isSafeInteger(s.units) || s.units < 1) return;
  const forecast = stationReading(f, c.evidence);
  if (!forecast?.support?.length || !forecast.support.every(ref => c.evidence.includes(ref))
    || JSON.stringify(forecast.expected) !== JSON.stringify(c.expected)) return;
  const remaining = s.units - 1;
  const measured = sentences(
    action('move', { subject: noun('piece'), origin: pixel(f.current),
      destination: { preposition: 'to', term: pixel(s.step) }, tense: 'past' }),
    action('remain', { subject: noun('motif', { modifier: 'displayed' }), state: 'unchanged', tense: 'past' }),
    action('change', { subject: noun('reserve'), origin: count('move', s.units),
      destination: { preposition: 'to', term: count('move', remaining) }, tense: 'past' }));
  if (JSON.stringify(observed) !== JSON.stringify(measured)) return;
  return `${key(f.input)} targeted the entry at ${renderTerm(pixel(s.entry))}. `
    + `The piece moved from ${renderTerm(pixel(f.current))} to the predicted landing at ${renderTerm(pixel(s.step))}, `
    + `confirming the transfer. The displayed motif stayed the same. `
    + `The reserve fell from ${s.units} to ${renderTerm(count('move', remaining))}, as forecast.`;
}
