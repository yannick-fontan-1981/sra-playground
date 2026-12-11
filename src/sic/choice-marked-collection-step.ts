import type { NativeBox, NativeCommand } from '../logos-engine/v6-native-types.ts';
import { collectionEditRationale, type CollectionEditFacts } from './choice-program-rationales.ts';
import { choiceRationale, type ChoiceRationale } from './choice-rationale.ts';
import { action, check, color, count, input, noun, pair, relate, sentences, site, termList, type Clause } from './reasoning-english.ts';
import type { ProgramChoice } from './observed-program-continuation.ts';

const natural = (n: number) => Number.isSafeInteger(n) && n >= 0;
const pixel = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1, 'pixel');
const center = ([x, y, r, b]: NativeBox) => [Math.floor((x + r) / 2), Math.floor((y + b) / 2)];
const selected = (box: NativeBox, command: NativeCommand) => command.action_ref === 'ACTION6' && box.every(natural)
  && box[0] <= box[2] && box[1] <= box[3] && center(box).every((n, i) => n === (i ? command.data.y : command.data.x));
const visible = noun('sequence', { modifier: 'displayed' });
const actor = noun('stack', { modifier: 'controlled' });

/** The collection experiment tests colors as a multiset, before any ordered
 * instruction effect has been learned. Do not promise a particular order. */
export function markedEditChoice(f: CollectionEditFacts, evidence: readonly string[], command: NativeCommand,
  region: NativeBox | undefined, control: NativeBox | undefined, predicted: readonly number[] | null) {
  const fallback = collectionEditRationale(f, evidence);
  if (!evidence[0] || f.command !== command.action_ref || !f.layers.length || !f.layers.every(natural)) return fallback;
  if (f.strategy === 'run_edited_collection') {
    if (f.confirmedEdit !== evidence[0] || f.markedControls || f.markedMembers || f.runControls !== 1
      || region || control || predicted || !/^ACTION[1-5]$/.test(f.command)) return fallback;
    const why = sentences(action('match', { subject: noun('edit', { modifier: 'earlier', evidenceActionRef: f.confirmedEdit }),
      object: noun('prediction'), tense: 'past' }),
    action('disappear', { subject: noun('mark', { modifier: 'all', plural: true }), tense: 'past' }),
    action('use', { object: input(Number(f.command.slice(6))), purpose: action('test', { object: noun('effect', { of: visible }) }) }));
    return choiceRationale(fallback.criterion, why, { ...f }, evidence, { expected: sentences(
      check(action('move', { subject: noun('stack', { article: 'a' }) })),
      check(action('advance', { subject: noun('game') }))) });
  }
  const add = f.strategy === 'insert_marked_contribution', ink = f.markedContribution;
  if (!region || !control || !selected(region, command) || f.markedControls !== 1 || ink === undefined || !natural(ink)
    || !predicted?.length || !predicted.every(natural) || f.markedMembers !== (add ? 0 : 1)) return fallback;
  const expected = [...f.layers], index = expected.indexOf(f.markedMember ?? -1);
  if (add) {
    if (f.markedMember !== undefined || !selected(control, command)) return fallback;
    expected.push(ink);
  } else {
    if (index < 0 || selected(control, command)) return fallback;
    expected.splice(index, 1);
  }
  if (expected.length !== predicted.length || expected.sort((a, b) => a - b).some((x, i) => x !== predicted[i])) return fallback;
  const button = noun('control', { ink, location: pixel(center(control)) });
  const layer = noun('layer', { ink: f.markedMember, location: pixel(center(region)) });
  const why = add ? sentences(action('carry', { subject: noun('layer', { article: 'no' }), object: noun('mark', { article: 'a' }) }),
    action('carry', { subject: button, object: noun('mark') }),
    check(action('insert', { subject: noun('click'), object: noun('layer', { article: 'a', ink }),
      destination: { preposition: 'into', term: noun('sequence', { of: count('layer', f.layers.length) }) } })))
    : sentences(action('carry', { subject: pair(layer, button), object: noun('mark', { plural: true }) }),
      action('insert', { subject: button, object: noun('layer', { article: 'a', ink }), tense: 'may' }),
      action('test', { object: noun('layer', { modifier: 'marked' }), state: 'first',
        purpose: check(action('remove', { subject: noun('click'), object: count('layer', 1, f.layers.length) })) }));
  return choiceRationale(fallback.criterion, why, { ...f, region, control, predicted }, evidence, {
    expected: check(action('show', { subject: visible, object: count('layer', predicted.length),
      destination: { preposition: 'in', term: termList(...predicted.map(color)) } })) });
}

/** All values are bound before the edit or run. The editing site is a
 * stationary check on an edit, a return forecast on a closed run. */
export function markedProgramChoice(p: ProgramChoice, base: ChoiceRationale) {
  const { evidence, facts } = base;
  if (!evidence[0] || !evidence.some(r => r && r !== evidence[0]) || facts.kind !== p.kind
    || facts.layersBefore !== p.sceneMembers.length || JSON.stringify(facts.word) !== JSON.stringify(p.word)) return base;
  const round = p.closedRound;
  if (!p.region && p.kind === 'run_verified_program' && round && p.roundBase?.length === 2 && p.roundBase.every(natural)
    && p.word.length && p.word.length === p.sceneMembers.length && p.respondents?.length && p.affected.length
    && natural(round.editCount) && natural(round.initialLayers) && natural(round.minimumReduction) && round.minimumReduction > 0
    && round.minimumReduction <= round.initialLayers && !p.contactTrial && !p.respondentProbe) {
    const siteOfEdit = pixel(p.roundBase);
    const others = noun('stack', { modifier: 'other', plural: p.affected.length > 1 ? true : undefined });
    const left = round.initialLayers - round.minimumReduction;
    const remaining = left ? { ...count('layer', left), quantity: 'at most' as const } : noun('layer', { article: 'no', plural: true });
    const forecasts = p.respondents.map(turn => turn.targets.reduce((sum, t) => sum + t.word.length, 0));
    if (Math.max(...forecasts) !== left || p.respondents.some(turn => turn.base.join() !== p.roundBase!.join())) return base;
    const why = sentences(action('match', { subject: visible, object: noun('program', { modifier: 'planned', of: count('instruction', p.word.length) }) }),
      // The forecast was fixed before editing. Adjacent stacks can overlap
      // on the current frame, so this is not a fresh count at run time.
      round.editCount > 0
        ? action('have', { subject: others, object: count('layer', round.initialLayers), tense: 'past',
          destination: { preposition: 'before', term: noun('edit', { modifier: 'first' }) } })
        : action('have', { subject: others, object: count('layer', round.initialLayers) }),
      action('minimize', { subject: noun('sequence', { article: 'this' }), object: noun('count', { modifier: 'worst-case',
        of: noun('layer', { plural: true, modifier: 'remaining' }) }), destination: { preposition: 'among',
        term: noun('sequence', { modifier: 'tested', plural: true }) } }),
      action('leave', { subject: noun('run', { article: 'this' }), object: remaining, tense: 'may',
        destination: { preposition: 'on', term: others } }),
      action('return', { subject: actor, tense: 'may', destination: { preposition: 'to', term: siteOfEdit } }));
    return choiceRationale(base.criterion, why, { ...facts, forecasts }, evidence, { expected: sentences(
      check(action('return', { subject: actor, destination: { preposition: 'to', term: siteOfEdit } })),
      check(action('remain', { subject: remaining, destination: { preposition: 'on', term: others } }))) });
  }
  const cost = p.searchCost;
  // A single retained turn predicts joint positions, not a layer total at
  // the source. Multiple possible turns must not be collapsed into one.
  const turn = p.respondents?.length === 1 ? p.respondents[0] : undefined;
  if (turn && !round && !p.region && p.kind === 'run_verified_program'
    && (base.criterion === 'program.run_supported_respondent_forecast' || base.criterion === 'program.compare_unmeasured_surfaces')
    && facts.respondentForecasts === 1 && p.actor && p.affected.length && p.word.length && p.word.every(natural)
    && p.word.length === p.sceneMembers.length && /^ACTION[1-5]$/.test(p.action.action_ref)
    && turn.base.length === 2 && turn.base.every(natural) && turn.targets.length <= p.affected.length
    && new Set([turn.base, ...turn.targets.map(t => t.base)].map(b => b.join())).size === 1 + turn.targets.length
    && turn.targets.every(t => t.base.length === 2 && t.base.every(natural) && t.word.length && t.word.every(natural))) {
    const positions = turn.targets.map(t => ({ base: t.base, layers: t.word.length }));
    const checks = positions.map(t => check(action('remain', { subject: count('layer', t.layers), location: pixel(t.base) })));
    if (!positions.length) checks.push(check(action('remain', { subject: noun('stack', { article: 'no', modifier: 'other', plural: true }) })));
    return choiceRationale(base.criterion, base.clause, { ...facts, next: turn.base, positions }, evidence, {
      expected: sentences(check(action('stop', { subject: actor, location: pixel(turn.base) })), ...checks),
    });
  }
  const target = p.forecast?.length === 1 ? p.forecast[0] : undefined;
  const box = p.affected.length === 1 ? p.affected[0] : undefined;
  if (base.criterion === 'program.run_stack_reduction' && p.kind === 'run_verified_program' && !p.region
    && !round && !p.respondents && p.actor && p.word.length && p.word.length === p.sceneMembers.length
    && /^ACTION[1-5]$/.test(p.action.action_ref) && cost && cost.edits === 0 && !cost.deadlineReached
    && natural(cost.runs) && cost.runs > 0 && p.next?.length === 2 && p.next.every(natural)
    && box && box.every(natural) && target && target.base.length === 2 && target.base.every(natural)
    && target.base.every((v, i) => v >= box[i]! && v <= box[i + 2]!) && natural(target.remaining)
    && (target.remaining === 0) === (cost.runs === 1)) {
    const site = pixel(target.base);
    const layers = target.remaining ? count('layer', target.remaining) : noun('layer', { article: 'no', plural: true });
    const why = sentences(
      action('match', { subject: visible, object: noun('program', { modifier: 'planned', of: count('instruction', p.word.length) }) }),
      action('use', { object: input(Number(p.action.action_ref.slice(6))), purpose: action('reduce', {
        object: noun('stack', { modifier: 'neighboring', location: site }) }) }),
      action('need', { subject: noun('route', { modifier: 'projected' }), object: pair(count('run', cost.runs),
        noun('edit', { article: 'no', plural: true })) }),
      action('use', { subject: noun('sequence', { article: 'this' }), object: noun('command', { modifier: 'fewest', plural: true }),
        destination: { preposition: 'among', term: noun('sequence', { modifier: 'tested', plural: true }) } }));
    return choiceRationale(base.criterion, why, { ...facts, next: p.next, target, bounds: box }, evidence, { expected: sentences(
      check(action('stop', { subject: actor, location: pixel(p.next) })),
      check(action('remain', { subject: layers, location: site }))) });
  }
  const region = p.region, insert = p.kind === 'compose_observed_program', remove = p.kind === 'remove_program_operator';
  // The first unfamiliar instruction has no known color yet. Its placeholder
  // supports a count, never a color prediction.
  const unknown = insert && p.contactTrial?.pending && p.contactTrial.destination
    && p.word[0] === -1 && p.word.slice(1).every(natural);
  if (!region || !selected(region, p.action) || (!p.word.every(natural) && !unknown)
    || p.word.length !== p.sceneMembers.length + (remove ? -1 : 1)) return base;
  const point = center(region);
  const withSite = { ...facts, region, point, editingSite: p.next };
  const instruction = noun('instruction', { location: pixel(point) });
  const display = check(action('contain', { subject: visible, object: count('layer', p.word.length),
    destination: { preposition: 'after', term: noun('edit') } }));
  if (p.kind === 'bind_program_bearer' && p.word.length === 1 && facts.measuredMove) {
    return choiceRationale(base.criterion, sentences(action('be', { subject: visible, state: 'empty' }),
      action('produce', { subject: instruction, tense: 'past', object: noun('move', { article: 'a', modifier: 'measured' }) }),
      action('insert', { object: noun('instruction', { article: 'this' }), purpose: action('identify', {
        object: noun('stack', { with: noun('mark', { modifier: 'matching' }) }) }) })), withSite, evidence, { expected: display });
  }
  // No visible actor is required to test erasing the final instruction or
  // refilling an empty display. Neither edit establishes a stationary stack.
  if ((remove && !p.word.length && !p.next && p.sceneMembers[0]?.join() === region.join())
    || (insert && !p.sceneMembers.length && p.word.length === 1 && !p.actor && !p.contactTrial)) {
    const checks = [display, remove
      ? check(action('disappear', { subject: noun('layer', { modifier: 'last', location: pixel(point) }) }))
      : check(action('show', { subject: visible, object: noun('instruction', { article: 'a', ink: p.word[0] }) }))];
    if (insert && p.next?.length === 2 && p.next.every(natural) && p.scheduled?.[0]?.base.join() === p.next.join()) {
      checks.push(check(action('appear', { subject: actor, location: pixel(p.next) })));
    }
    return choiceRationale(base.criterion, base.clause, withSite, evidence, { goal: base.goal, expected: sentences(...checks) });
  }
  if ((!insert && !remove) || !p.next || p.next.length !== 2 || !p.next.every(natural) || !p.actor) return base;
  const expected = sentences(display, check(action('stay', { subject: actor, location: pixel(p.next) })));
  if (p.contactTrial) {
    if (!insert || !p.contactTrial.destination || (p.contactTrial.pending && !unknown)
      || !p.next.every((value, i) => value >= p.actor![i]! && value <= p.actor![i + 2]!)) return base;
    // Only the suffix is known on the first use of a new control.
    const first = p.sceneMembers[0];
    const detail = unknown && first && first.every(natural)
      ? check(action('stay', { subject: noun('layer', { ink: p.word[1], location: pixel(center(first)) }), state: 'visible' }))
      : !unknown ? check(action('be', { subject: noun('instruction', { modifier: 'first' }), object: color(p.word[0]!) })) : undefined;
    return choiceRationale(base.criterion, base.clause, { ...withSite, first }, evidence,
      { goal: base.goal, expected: detail ? sentences(expected, detail) : expected });
  }
  const vector = facts.measuredMove;
  const contact = facts.interaction === true && vector === undefined;
  const diagonal = facts.interaction === false && Array.isArray(vector) && vector.length === 2
    && vector.every(Number.isSafeInteger) && vector[0] && vector[1];
  if (!insert || !cost || cost.deadlineReached || !natural(cost.edits) || !natural(cost.runs) || !cost.edits || !cost.runs
    || !p.affected.length || !p.searchAlternatives?.length || p.searchAlternatives.some(o => !o.checked || o.cost && o.cost.edits + o.cost.runs <= cost.edits + cost.runs)
    || (!contact && !diagonal) || p.prepareReturnProbe || p.roundBase || p.markedTerrain
    || base.criterion !== 'program.prepare_stack_reduction') {
    return choiceRationale(base.criterion, base.clause, withSite, evidence, { goal: base.goal, expected });
  }
  const why: Clause[] = [action('insert', { object: instruction, purpose: action('prepare', { object: noun('run', { modifier: 'next' }) }) }),
    contact ? relate('when',
      action('reduce', { subject: noun('instruction', { article: 'this' }), tense: 'can',
        object: noun('stack', { article: 'a', modifier: 'neighboring' }) }),
      action('touch', { subject: noun('stack', { plural: true }) }))
    : action('combine', { subject: noun('move', { modifier: 'measured' }),
      object: noun('motion', { article: undefined, modifier: vector![1] < 0 ? 'upward' : 'downward' }),
      instrument: noun('motion', { article: undefined, modifier: vector![0] < 0 ? 'leftward' : 'rightward' }),
      purpose: action('move', { object: actor, destination: { preposition: 'toward', term: noun('stack', { article: 'a', modifier: 'neighboring' }) } }) }),
    action('need', { subject: noun('sequence', { modifier: 'selected' }), object: pair(count('edit', cost.edits), count('run', cost.runs)) }),
    action('use', { subject: noun('sequence', { article: 'this' }), object: noun('command', { modifier: 'fewest', plural: true }),
      destination: { preposition: 'among', term: noun('sequence', { modifier: 'tested', plural: true }) } })];
  const failed = p.searchAlternatives.filter(o => o.cost === null).length;
  if (failed) why.push(action('find', { subject: noun('search'), object: noun('reduction', { article: 'no', modifier: 'complete' }),
    destination: { preposition: 'for', term: count('option', failed, undefined, 'other') }, tense: 'past' }));
  return choiceRationale(base.criterion, sentences(...why), withSite, evidence, { expected });
}
