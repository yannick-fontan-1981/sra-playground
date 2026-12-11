import { near } from '../logos-engine/v6-object-binding-geometry.ts';
import type { CapturedChoiceRationale } from './choice-rationale.ts';
import { count, input, renderTerm, termList } from './reasoning-english.ts';

type Box = readonly [number, number, number, number];
const box = (v: unknown): v is Box => Array.isArray(v) && v.length === 4 &&
  v.every(n => Number.isSafeInteger(n) && n >= 0) && v[0] <= v[2] && v[1] <= v[3];
const direction = (v: unknown): v is string => typeof v === 'string' && /^ACTION[1-4]$/.test(v);
const key = (ref: string) => input(Number(ref.slice(6)));

/** The producer saves the sorted alternatives it actually considered. An
 * unmeasured direction is only promising. A measured move has a projected
 * distance, even if a previous interaction has yet to prove attachment. */
export function carryReason(choice: CapturedChoiceRationale, palette: readonly string[]): string | undefined {
  if (!choice.criterion.startsWith('carry.') || choice.expected || choice.continuation && !choice.continuation.matched) return;
  const { criterion, facts } = choice;
  const { phase, command, actor, object, held, frame, movedTogether, interaction,
    nominalCloser, alternatives, beforeDistance, afterDistance } = facts;
  if (!box(object) || !box(frame) || !Array.isArray(alternatives) || typeof movedTogether !== 'boolean'
    || (held !== null && (!box(held) || interaction !== 'ACTION5')) || (!held && movedTogether)
    || (actor !== null && !box(actor)) || typeof command !== 'string') return;

  const label = renderTerm(key(command), palette);
  if (phase === 'test_transport_interaction' && criterion === 'carry.test_reachable_pickup'
    && actor && held === null && near(actor, object) && command === 'ACTION5') {
    return 'The piece now touches the object that fits the frame. SIC can try ' + label + ' to pick it up.';
  }
  if (phase === 'test_delivery_at_frame' && criterion === 'carry.test_delivery_after_transport'
    && actor && held && movedTogether && command === interaction && near(held, frame)) {
    return 'The object moved with the piece and now touches the frame. SIC tries '
      + label + ' again to see if the pickup command can release it here.';
  }
  if (!direction(command) || alternatives[0]?.command !== command || !alternatives.every(a => direction(a?.command))
      || new Set(alternatives.map(a => a.command)).size !== alternatives.length) return;
  const names = (options: readonly { command: string }[]) =>
    renderTerm(termList(...options.map(a => key(a.command))), palette);
  if (phase === 'measure_transport_control') {
    if (!alternatives.every(a => typeof a.closer === 'boolean') || alternatives[0].closer !== nominalCloser) return;
    const closer = alternatives.filter(a => a.closer);
    if (!actor && !held && !closer.length && alternatives.length > 1 && criterion === 'carry.first_unmeasured_direction') {
      const tied = renderTerm(count('direction', alternatives.length, undefined, 'unmeasured'), palette);
      return 'SIC needs to find which piece it controls. The ' + tied + ' tie, so SIC tries ' + label + ' first.';
    }
    if (!actor || !nominalCloser || criterion !== 'carry.measure_promising_direction') return;
    const target = held ? 'the frame' : 'the object';
    const lead = held && !movedTogether ? 'It is still unclear whether the object follows the piece. ' : '';
    if (closer.length > 1) return lead + 'Of the unmeasured directions, ' + names(closer)
      + ' point toward ' + target + '. ' + label + ' comes first in the list.';
    return lead + label + ' is the only unmeasured direction that points toward ' + target + '.';
  }

  if (!actor || typeof beforeDistance !== 'number' || typeof afterDistance !== 'number'
    || !Number.isFinite(beforeDistance) || !(afterDistance >= 0 && afterDistance < beforeDistance)
    || alternatives[0].distance !== afterDistance || alternatives.some(a => !Number.isFinite(a.distance)
      || a.distance < afterDistance)) return;
  const approach = phase === 'approach_matching_object' && !held;
  const transport = phase === 'carry_toward_frame' && !!held;
  const trial = transport && !movedTogether;
  if (!(approach || transport) || criterion !== (trial ? 'carry.test_attachment_with_minimum_gap' : 'carry.minimum_measured_gap')) return;
  const best = alternatives.filter(a => a.distance === afterDistance);
  const target = approach ? 'the object' : 'the frame';
  const lead = trial ? 'After ' + renderTerm(key(String(interaction)), palette) + ', the object sits beside the piece. '
    + label + ' tests whether they move together. '
    : transport ? 'The object has moved with the piece. '
    : choice.continuation ? 'The previous step matched the prediction. ' : '';
  const gap = 'the gap to ' + target + ' from ' + beforeDistance + ' to ' + renderTerm(count('pixel', afterDistance), palette);
  if (best.length > 1) return lead + names(best) + ' tie for the smallest predicted gap. '
    + label + ' comes first and should reduce ' + gap + '.';
  if (alternatives.length > 1) return lead + 'Of the measured moves, ' + label + ' should reduce ' + gap + ', the smallest gap available.';
  return lead + 'Of the available measured moves, only ' + label + ' should reduce ' + gap + '.';
}
