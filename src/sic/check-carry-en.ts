import { near } from '../logos-engine/v6-object-binding-geometry.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { publicActionLabels } from './public-command-label.ts';
import { action, check, count, noun, pair, relate, renderClause, renderSentence, site, type Clause } from './reasoning-english.ts';

type Box = readonly [number, number, number, number];
const isBox = (v: unknown): v is Box => Array.isArray(v) && v.length === 4 &&
  v.every(n => Number.isSafeInteger(n) && n >= 0) && v[0] <= v[2] && v[1] <= v[3];
const corner = ([x, y]: Box) => site(x, y, 'pixel');
const movingObject = (box: Box) => noun('object', { location: corner(box) });
const piece = noun('piece');
const object = noun('object');
const sameMotion = (box: Box) => action('move', { subject: movingObject(box), object: noun('distance', { modifier: 'same' }),
  destination: { preposition: 'in', term: noun('direction', { modifier: 'same' }) } });

/** Render the test the single-pair transport branch can make at decision time.
 * The original object box anchors the pickup only. After interaction the visible
 * candidate is held, and that observation alone does not establish attachment.
 * A predicted change in distance to the target is not a displacement vector. */
export function carryCheck(choice: CapturedChoiceRationale, palette: readonly string[]): string | undefined {
  if (choice.expected || !choice.criterion.startsWith('carry.') || choice.continuation?.matched === false) return;
  const { criterion, facts } = choice;
  const { phase, command, actor, object: initial, held, frame, movedTogether, interaction,
    nominalCloser, alternatives, beforeDistance, afterDistance } = facts;
  if (typeof command !== 'string' || !isBox(initial) || !isBox(frame) || typeof movedTogether !== 'boolean') return;
  const label = publicActionLabels[command];
  if (!label || (held !== null && (!isBox(held) || interaction !== 'ACTION5')) || (!held && movedTogether)) return;
  const after = (test: Clause) => `After ${label}, ${renderClause(check(test), palette)}.`;
  const movement = /^ACTION[1-4]$/.test(command);
  if (phase === 'measure_transport_control' && movement && typeof nominalCloser === 'boolean'
    && criterion === (nominalCloser ? 'carry.measure_promising_direction' : 'carry.first_unmeasured_direction')) {
    if (!Array.isArray(alternatives) || !alternatives.some(a => a?.command === command && a.closer === nominalCloser)) return;
    const measure = renderSentence(action('record', { object: pair(noun('direction'), noun('distance')),
      destination: { preposition: 'in', term: noun('pixel', { article: undefined, plural: true }) } }), palette);
    if (actor === null && !held && !nominalCloser) return `Which shape, if any, does ${label} move? ${measure}`;
    if (!isBox(actor)) return;
    const focus = noun('piece', { location: corner(actor) });
    if (held) {
      const follows = renderClause(check(sameMotion(held)), palette);
      return `After ${label}, measure how far the piece moves and in which direction. Then ${follows}.`;
    }
    const probe = nominalCloser ? action('approach', { subject: focus, object })
      : action('move', { subject: focus });
    return `${after(probe)} ${measure}`;
  }

  if (!isBox(actor)) return;
  if (phase === 'test_transport_interaction' && criterion === 'carry.test_reachable_pickup'
    && command === 'ACTION5' && held === null && near(actor, initial)) {
    const shift = action('move', { subject: movingObject(initial), destination: { preposition: 'beside', term: piece } });
    const stationary = action('stay', { subject: piece, manner: 'in place' });
    return after(relate('while', shift, stationary)) + ' If so, ' + renderClause(action('test', {
      object: noun('attachment'), destination: { preposition: 'with', term: noun('move', { modifier: 'next' }) } }), palette) + '.';
  }
  if (phase === 'test_delivery_at_frame' && criterion === 'carry.test_delivery_after_transport'
    && held && movedTogether && command === interaction && near(held, frame)) {
    const stays = action('stay', { subject: object, destination: { preposition: 'in',
      term: noun('frame', { location: corner(frame) }) } });
    const progress = action('confirm', { subject: noun('game'), object: noun('progress', { article: undefined }) });
    return after(relate('or', stays, progress));
  }

  if (!movement || typeof beforeDistance !== 'number' || typeof afterDistance !== 'number'
    || !Number.isFinite(beforeDistance) || !(afterDistance >= 0 && afterDistance < beforeDistance)
    || !Array.isArray(alternatives) || !alternatives.some(a => a?.command === command && a.distance === afterDistance)
    || alternatives.some(a => a?.distance < afterDistance)) return;
  const projected = count('pixel', afterDistance);
  if (phase === 'approach_matching_object' && criterion === 'carry.minimum_measured_gap' && held === null) {
    const fixed = action('stay', { subject: object, location: corner(initial) });
    const closer = action('close', { subject: piece, object: noun('gap'), destination: { preposition: 'to', term: projected } });
    return after(relate('and', fixed, closer));
  }
  if (phase !== 'carry_toward_frame' || !held) return;
  if (criterion === 'carry.test_attachment_with_minimum_gap' && !movedTogether) {
    const follows = renderClause(check(sameMotion(held)), palette);
    return `If ${label} moves the piece, ${follows}. If the piece stays put, the test is inconclusive.`;
  }
  if (criterion === 'carry.minimum_measured_gap' && movedTogether) {
    const together = action('move', { subject: pair(piece, object), state: 'together',
      destination: { preposition: 'toward', term: noun('frame') } });
    return after(together) + ' ' + renderSentence(action('be', { subject: noun('gap'), tense: 'should', object: projected }), palette);
  }
}
