import type { CapturedChoiceRationale } from './choice-rationale.ts';
import type { ActorCell, ActorChoiceFacts } from './choice-actor-rationales.ts';
import { color, input, renderTerm, site } from './reasoning-english.ts';

const cell = (v: unknown): v is ActorCell => Array.isArray(v) && v.length === 2
  && v.every(x => Number.isSafeInteger(x) && x >= 0);
const same = (a: unknown, b: ActorCell) => cell(a) && a[0] === b[0] && a[1] === b[1];
const at = ([x, y]: ActorCell) => renderTerm(site(x + 1, y + 1));
const key = (name: string) => /^ACTION[1-4]$/.test(name) ? renderTerm(input(Number(name.slice(6)))) : undefined;

/** Only the current leg has a measured origin in a continued route. The list of
 * actors can still describe the initial board. Never use it as a fresh frame. */
export function actorPrediction(choice: CapturedChoiceRationale, palette: readonly string[],
  field: 'reason' | 'expectation'): string | undefined {
  if (!choice.criterion.startsWith('actors.') || choice.expected) return;
  const f = choice.facts as unknown as ActorChoiceFacts;
  const command = key(f.command);
  if (!command || !cell(f.from) || !Number.isInteger(f.actor) || !palette[f.actor]
      || !Array.isArray(f.directions) || !Array.isArray(f.actors) || f.index !== choice.capturedAt.stepIndex
      || (f.index > 0 && choice.continuation?.matched !== true)) return;
  const piece = renderTerm(color(f.actor), palette) + ' piece';
  const why = field === 'reason';
  const measured = (name: string, from: ActorCell, to: ActorCell) => {
    const options = f.directions.filter(d => d?.action === name);
    const d = options[0];
    return options.length === 1 && d && choice.evidence.includes(d.evidence)
      && d.axis?.length === 2 && d.axis[0] === to[0] - from[0] && d.axis[1] === to[1] - from[1]
      && Math.abs(d.axis[0]!) + Math.abs(d.axis[1]!) === 1;
  };
  const calibration = f.calibration;
  if (choice.criterion === 'actors.measure_control_direction' && calibration) {
    const { mark, reversal } = calibration;
    if (f.index || f.to || !calibration.firstEligible || f.selection?.selectedRank !== 0
      || f.selection.method !== 'ordered_admissible' || mark == null || !palette[mark]
      || !f.actors.some(a => a?.ink === f.actor && same(a.cell, f.from))
      || f.directions.some(d => d.action === f.command)) return;
    const marker = renderTerm(color(mark), palette) + ' mark';
    const start = 'The ' + marker + ' points to the ' + piece + '. ' + command + ' is the first available direction still untested.';
    if (reversal) {
      const prior = key(reversal.command);
      if (!prior || !cell(reversal.from) || !measured(reversal.command, reversal.from, f.from)
          || !f.directions.some(d => d.action === reversal.command && d.evidence === reversal.evidence)) return;
      return why ? start + ' It may undo the move made with ' + prior + '.'
        : 'Does ' + command + ' bring the ' + piece + ' back to ' + at(reversal.from)
          + '? If it stays at ' + at(f.from) + ', see whether only the mark changes.';
    }
    return why ? start : 'Watch the ' + piece + ' at ' + at(f.from) + '. Does ' + command
      + ' move it, change only the ' + marker + ', or leave both unchanged?';
  }

  const { to, relay, next, routeLeg } = f;
  if (!cell(to) || !measured(f.command, f.from, to) || !relay || !next || next.actor !== f.actor
      || !same(next.from, to) || !cell(next.to) || !measured(next.command, to, next.to)
      || routeLeg?.actor !== f.actor || !same(routeLeg.from, f.from)) return;
  const arrival = 'Look for the ' + piece + ' at ' + at(to);
  if (choice.criterion === 'actors.prepare_support_for_access') {
    const plan = relay.future;
    if (plan?.kind !== 'support' || plan.remaining !== 0 || plan.command !== f.command
        || !same(plan.target, to) || !same(plan.at, next.to) || plan.objectFrom?.length !== 1
        || !same(plan.objectFrom[0], to) || !relay.addedSupports?.some(p => same(p, plan.at))
        || (relay.supportKnown && !choice.evidence.includes(relay.supportKnown))) return;
    const place = at(plan.at);
    if (why) return relay.supportKnown
      ? 'A weight made a foothold on a similar surface earlier. Push this one ' + command.toLowerCase() + ' to try the same crossing at ' + place + '.'
      : 'The route needs a foothold at ' + place + '. Push the weight ' + command.toLowerCase() + ' to find out if it can make one.';
    return arrival + '. Does a foothold ' + (relay.supportKnown ? 'form again' : 'appear') + ' at ' + place
      + '? Stepping onto it would test whether it holds.';
  }
  if (choice.criterion === 'actors.test_control_link' && f.control?.matchingAppearance
      && cell(f.control.at) && f.control.evidence?.length === 0 && !same(f.control.at, to)
      && routeLeg.moves > 1 && !relay.held) {
    return why ? 'The control at ' + at(f.control.at) + ' shares its color with the passage markers. Move the '
      + piece + ' ' + command.toLowerCase() + ' along the route to test that link.'
      : arrival + '. If it gets there, the next step leads to ' + at(next.to) + '. The link is still untested.';
  }
  const held = relay.held;
  if (choice.criterion === 'actors.preserve_conditional_access' && f.index === 0
      && held?.before && held.after && cell(held.control) && !same(held.control, to)) {
    const partners = f.actors.filter(a => a?.ink !== f.actor && same(a?.cell, held.control!));
    if (partners.length !== 1 || !palette[partners[0]!.ink]) return;
    const other = renderTerm(color(partners[0]!.ink), palette) + ' piece';
    return why ? 'The ' + other + ' must keep the control pressed. Move the ' + piece + ' ' + command.toLowerCase()
      + ' so it can cross while the way is open.'
      : arrival + '. Is the ' + other + ' still on the control at ' + at(held.control) + '?';
  }
}
