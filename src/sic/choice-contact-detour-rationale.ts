import { choiceRationale } from './choice-rationale.ts';
import { action, count, noun, relate, sentences, site, such } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ContactChoiceFacts } from './choice-route-rationales.ts';

export interface ContactDetour {
  from: NativePoint; to: NativePoint; target: NativePoint; distanceBefore: number; distanceAfter: number;
  blocked: readonly { at: NativePoint; terrain: 'separator' | 'obstacle' }[];
  remainingCommands: number; without: NativePoint; refusedAfter?: number;
}
export type ContactDetourChoiceFacts = ContactChoiceFacts & { detour?: ContactDetour };
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');

/** Receives a verified retained-suffix projection, never a post-hoc outcome. */
export function contactDetourChoiceRationale(facts: ContactDetourChoiceFacts, evidence: readonly string[]) {
  if (!facts.detour || facts.kind !== 'periodic' || !facts.timed || facts.selecting || facts.contact || facts.automatic) return;
  const detour = facts.detour, opening = noun('opening', { modifier: 'matching', location: pixel(detour.target) });
  const piece = noun('piece', { modifier: 'controlled' }), current = noun('move', { article: 'this' });
  const clause = sentences(
    ...detour.blocked.map(block => action('block', { subject: noun(block.terrain, { location: pixel(block.at) }),
      object: noun('approach', { modifier: 'direct' }), destination: { preposition: 'to' as const, term: opening } })),
    action('move', { subject: noun('detour', { modifier: 'projected' }), object: piece,
      origin: pixel(detour.from), destination: { preposition: 'to', term: pixel(detour.to) } }),
    action('increase', { subject: current, object: noun('distance'),
      origin: count('pixel', detour.distanceBefore), destination: { preposition: 'to', term: count('pixel', detour.distanceAfter) } }),
    action('reach', { subject: noun('route', { modifier: 'remaining' }), object: opening,
      destination: { preposition: 'after', term: count('command', detour.remainingCommands) }, tense: 'can' }),
    relate('if', detour.refusedAfter === undefined
      ? action('leave', { subject: count('command', detour.remainingCommands - 1, undefined, 'remaining'), object: piece,
        location: pixel(detour.without), tense: 'would' })
      : action('predict', { subject: noun('model'), object: noun('obstruction'),
        destination: { preposition: 'after', term: count('command', detour.refusedAfter) } }),
    action('remove', { subject: such('SIC'), object: current })),
  );
  return choiceRationale('contacts.detour_for_complete_fitting_route', clause, { ...facts }, evidence);
}
