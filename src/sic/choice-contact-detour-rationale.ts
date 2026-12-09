import { choiceRationale } from './choice-rationale.ts';
import { action, count, noun, relate, site, type Clause } from './reasoning-english.ts';
import type { NativePoint } from '../logos-engine/v6-native-types.ts';
import type { ContactChoiceFacts } from './choice-route-rationales.ts';

export interface ContactDetour {
  from: NativePoint; to: NativePoint; target: NativePoint; distanceBefore: number; distanceAfter: number;
  blocked: readonly { at: NativePoint; terrain: 'separator' | 'obstacle' }[];
  remainingCommands: number; without: NativePoint; refusedAfter?: number;
}
export type ContactDetourChoiceFacts = ContactChoiceFacts & { detour?: ContactDetour };
const pixel = ([x, y]: NativePoint) => site(x + 1, y + 1, 'pixel');
const all = (clauses: readonly Clause[]): Clause => clauses.slice(1).reduce((a, b) => relate('and', a, b), clauses[0]!);

/** Receives a verified retained-suffix projection, never a post-hoc outcome. */
export function contactDetourChoiceRationale(facts: ContactDetourChoiceFacts, evidence: readonly string[]) {
  if (!facts.detour || facts.kind !== 'periodic' || !facts.timed || facts.selecting || facts.contact || facts.automatic) return;
  const detour = facts.detour, opening = noun('opening', { modifier: 'matching', location: pixel(detour.target) });
  const clause = all([
    ...detour.blocked.map(block => action('block', { subject: noun(block.terrain, { location: pixel(block.at) }),
      object: noun('approach', { modifier: 'direct', of: opening }) })),
    action('increase', { subject: noun('detour', { modifier: 'projected' }), object: noun('distance', { of: opening }),
      origin: count('pixel', detour.distanceBefore), destination: { preposition: 'to', term: count('pixel', detour.distanceAfter) } }),
    action('reach', { subject: noun('route', { modifier: 'retained', of: count('command', detour.remainingCommands) }),
      object: opening, tense: 'can' }),
    detour.refusedAfter === undefined
      ? action('leave', { subject: noun('suffix', { modifier: 'retained' }), object: noun('piece', { modifier: 'controlled' }),
        location: pixel(detour.without), destination: { preposition: 'without', term: noun('move', { modifier: 'current' }) }, tense: 'may' })
      : action('predict', { subject: noun('model'), object: noun('obstruction'), extent: count('command', detour.refusedAfter),
        destination: { preposition: 'without', term: noun('move', { modifier: 'current' }) } }),
  ]);
  return choiceRationale('contacts.detour_for_complete_fitting_route', clause, { ...facts }, evidence);
}
