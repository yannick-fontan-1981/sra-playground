import { action, count, noun, relate, site, such, type Clause, type Term } from './reasoning-english.ts';
import type { MaintenanceAssessment, verifyRelease } from './inner-voice-maintenance.ts';

// Only the public grounding layer supplies locations. The controller never
// consumes the narrative. A projected consequence stays modal until measured.
type Place = 'plate' | 'foothold' | 'destination';
export type MaintenanceFacts = {
  forecast: MaintenanceAssessment;
  contact: number;
  destination: number;
  support: number;
  gates: readonly (boolean | null)[];
  result?: ReturnType<typeof verifyRelease>;
};
const where = (head: Place, n: number): Term => {
  if (!Number.isSafeInteger(n) || n < 0 || n >= 4096) throw Error('Invalid grid site');
  return noun(head, { location: site((n % 64) + 1, Math.floor(n / 64) + 1) });
};
export function explainMaintenance({
  forecast,
  contact,
  destination,
  support,
  gates,
  result,
}: MaintenanceFacts) {
  const events: { source: string; clause: Clause }[] = [];
  if (
    result &&
    (result.before !== forecast.at ||
      result.condition !== forecast.condition ||
      result.prior !== forecast.decision)
  )
    throw Error('Unrelated release observation');
  if (forecast.condition !== 'access@' + contact) throw Error('Unbound plate');
  const plate = where('plate', contact);
  const foothold = where('foothold', support);
  const target = where('destination', destination);
  const load = noun('load'),
    actor = noun('actor');
  if (forecast.verdicts.substitution === 'confirmed') {
    const open = gates.filter((x) => x === true).length;
    const takeover = action('occupy', { subject: load, object: plate, tense: 'past' });
    const effect = action('remain', { subject: count('passage', open), state: 'open', tense: 'past' });
    events.push({ source: forecast.takeover, clause: open ? relate('while', takeover, effect) : takeover });
  }
  if (forecast.decision === 'release') {
    const plan = action('leave', { subject: load, object: plate, tense: 'can' });
    const role = action('form', { subject: such('it'), object: foothold, tense: 'can' });
    events.push({ source: forecast.at, clause: relate('and', plan, role) });
  } else if (forecast.decision === 'keep') {
    events.push({
      source: forecast.at,
      clause: action('remain', {
        subject: load,
        destination: { preposition: 'on', term: plate },
        tense: 'should',
      }),
    });
  }
  if (result) {
    const facts: Clause[] = [];
    if (result.enabled !== null)
      facts.push(
        action('appear', { subject: foothold, tense: 'past', ...(!result.enabled && { negative: true }) }),
      );
    if (result.retained !== null)
      facts.push(
        action('remain', {
          subject: actor,
          destination: { preposition: 'on', term: target },
          tense: 'past',
          ...(!result.retained && { negative: true }),
        }),
      );
    if (facts.length)
      events.push({
        source: result.after,
        clause: facts.slice(1).reduce((a, b) => relate('while', a, b), facts[0]!),
      });
  }
  return events;
}
