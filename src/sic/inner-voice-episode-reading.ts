import { action, check, count, noun, relate, site, type Clause } from './reasoning-english.ts';

// The pre-action projection is intentionally independent of the outcome.
// The renderer cannot dispatch, select a plan or update model memory.
export type Projection = {
  ref: string;
  outcomeCount?: number;
  peer?: boolean;
  from?: number;
  to?: number;
  actor?: number;
  active?: boolean;
  load?: { from: number; to: number };
};
export type Feedback = {
  before: string;
  ticket: string;
  changed: number;
  level: number;
  credit: boolean;
  matched?: boolean;
};
type Field = 'why' | 'check' | 'observed';
export type Message = { field: Field; source: string; clause: Clause };
function where(n: number) {
  if (!Number.isInteger(n) || n < 0 || n >= 4096) throw Error('Invalid position');
  return site(1 + (n % 64), 1 + Math.floor(n / 64));
}
export function readProjection(p: Projection): Message[] {
  const messages: Message[] = [];
  if (!p.ref) return messages;
  const actor = noun('piece', p.actor === undefined ? {} : { numberLabel: p.actor + 1 });
  if (p.outcomeCount !== undefined && p.outcomeCount > 1) {
    const test =
      p.peer === undefined ? noun('test') : noun('exchange', { with: noun(p.peer ? 'actor' : 'load') });
    messages.push({
      field: 'why',
      source: p.ref,
      clause: action('distinguish', {
        subject: test,
        object: count('prediction', p.outcomeCount),
        tense: 'can',
      }),
    });
  }
  if (p.to !== undefined && p.from !== undefined) {
    const goal = where(p.to);
    const effect =
      p.from === p.to
        ? action('remain', {
            subject: actor,
            destination: { preposition: 'at', term: goal },
            tense: 'present',
          })
        : action('move', {
            subject: actor,
            origin: where(p.from),
            destination: { preposition: 'to', term: goal },
            tense: 'present',
          });
    const movement = p.load
      ? relate(
          'and',
          effect,
          action('move', {
            subject: noun('load'),
            origin: where(p.load.from),
            destination: { preposition: 'to', term: where(p.load.to) },
            tense: 'present',
          }),
        )
      : effect;
    const prediction = p.active
      ? relate('and', effect, action('be', { subject: actor, state: 'active', tense: 'present' }))
      : movement;
    messages.push({ field: 'check', source: p.ref, clause: check(prediction) });
  }
  return messages;
}
export function readFeedback(ref: string, f?: Feedback): Message[] {
  if (!f || !ref || !f.ticket) return [];
  if (f.before !== ref || !Number.isSafeInteger(f.changed) || f.changed < 0)
    throw Error('Unbound frame comparison');
  const facts: Clause[] = [];
  if (f.matched !== undefined)
    facts.push(
      action('match', {
        subject: noun('arrangement'),
        object: noun('prediction'),
        tense: 'past',
        ...(!f.matched && { negative: true }),
      }),
    );
  facts.push(action('change', { subject: count('pixel', f.changed), tense: 'past' }));
  if (f.credit)
    facts.push(
      action('be', {
        subject: { kind: 'reference', unit: 'level', index: f.level },
        state: 'complete',
        tense: 'past',
      }),
    );
  return [
    {
      source: f.ticket,
      field: 'observed',
      clause: facts.slice(1).reduce((a, b) => relate('and', a, b), facts[0]!),
    },
  ];
}
