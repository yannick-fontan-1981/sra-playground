import { choiceRationale } from './choice-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, compareTerms, count, noun, pair, relate, sentences, site, such, type Clause, type Term } from './reasoning-english.ts';
import type { Experiment } from './preparation-experiments.ts';
import type { ConfigurationMemory } from './configuration-trials.ts';
const point = (p: readonly number[]) => site(p[0]! / 2 + 1, p[1]! / 2 + 1, 'pixel');
const atCell = (cell: number, width: number) => site(cell % width + 1, Math.floor(cell / width) + 1);
const requiredStance = (where: Term, purpose: Clause) => relate('so',
  action('require', { subject: noun('contact', { modifier: 'planned' }), object: noun('actor'), location: where }),
  action('prepare', { subject: noun('route', { modifier: 'measured' }), object: noun('position'), purpose }));

/** The experiment is the selected source object, before the command. Each case
 * names the precondition or unresolved comparison that caused this phase. */
export function preparedChoiceRationale(experiment: Experiment, offset: number, evidence: readonly string[], configurations?: ConfigurationMemory) {
  const { phase, a, b } = experiment;
  const first = commandTerm(a), second = commandTerm(b);
  const base = { phase, a, b, rule: experiment.rule, refs: experiment.refs, offset };
  const emit = (criterion: string, clause: Clause, facts: Record<string, unknown>, goal?: Clause, refs: readonly string[] = evidence) =>
    choiceRationale('prepared.' + criterion, clause, { ...base, ...facts }, refs, goal ? { goal } : {});
  const preview = experiment.witnessedPreview;
  if (preview) {
    const destination = point(preview.indicated), command = commandTerm(preview.command) ?? second;
    if (!command) return;
    return emit('recheck_witnessed_preview', sentences(
      action('predict', { subject: noun('indicator', { modifier: 'matching' }), object: noun('arrival'), tense: 'past' }),
      action('mark', { subject: noun('indicator', { modifier: 'current' }), object: destination }),
      action('test', { subject: command, object: noun('rule', { modifier: 'observed' }),
        destination: { preposition: 'at', term: noun('arrangement', { modifier: 'current' }) }, tense: 'can' })),
      { preview: { basis: preview.basis, from: preview.from, indicated: preview.indicated, command: preview.command, witness: preview.witness } },
      check(action('reach', { subject: noun('actor'), object: destination })), [...evidence, preview.witness.before, preview.witness.after]);
  }
  const contact = experiment.contactProject;
  if (contact) {
    const index = offset, step = contact.project.steps[index];
    if (!step) return;
    const next = contact.project.steps.slice(index + 1).find(leg => leg.role || leg.op === contact.transform);
    const landing = atCell(step.to, contact.width), target = atCell(contact.project.site, contact.width);
    const facts = { step, nextContact: next ?? null, purpose: contact.project.purpose, target: contact.project.site,
      width: contact.width, acquired: contact.acquired, priorContact: contact.priorContact ?? null,
      previousEntry: contact.previousEntry ?? null, scoring: contact.scoringObservationRef ?? null, transform: contact.transform,
      alignment: contact.project.landing ?? null };
    const goal = check(action('reach', { subject: noun('actor'), object: target }));
    if (step.role && step.placed !== undefined) return emit(step.boundary ? 'prepare_boundary_support' : 'prepare_object_displacement',
      sentences(action('occupy', { subject: noun('object', { modifier: 'movable' }), object: landing }),
        action('prepare', { subject: noun('displacement', { modifier: 'projected' }), object: noun('access'),
          purpose: check(action('reach', { subject: noun('actor'), object: step.boundary ? noun('region', { modifier: 'new' }) : landing })) })), facts, goal);
    if (step.op === contact.transform) return emit('test_aligned_transfer',
      relate('so', action('predict', { subject: noun('alignment', { modifier: 'current' }), object: landing }),
        action('require', { subject: noun('transfer'), object: noun('test', { article: 'a' }), purpose: action('verify', { object: noun('arrival') }) })), facts, goal);
    if (next) return emit('reach_contact_stance', requiredStance(atCell(next.from, contact.width),
      check(action(next.role ? 'move' : 'transfer', { subject: noun(next.role ? 'object' : 'actor'), destination: { preposition: 'to', term: atCell(next.to, contact.width) } }))), facts, goal);
    const precedent = contact.scoringObservationRef || contact.previousEntry;
    return emit(precedent ? 'reuse_witnessed_access' : 'test_reachable_mark', sentences(
      precedent ? contact.scoringObservationRef ? relate('when', action('complete', { subject: such('SIC'), object: noun('level', { modifier: 'earlier', article: 'a' }), tense: 'past' }), action('reach', { subject: noun('actor'), object: noun('mark', { modifier: 'matching' }), tense: 'past' })) : action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('access'), tense: 'past' })
        : action('have', { subject: noun('mark', { modifier: 'visible', location: target }), object: noun('effect', { modifier: 'unmeasured' }) }),
      action('reach', { subject: noun('route', { modifier: 'projected' }), object: target, tense: 'can' })), facts, goal,
      [...evidence, ...(precedent ? [precedent] : [])]);
  }
  const mechanism = experiment.mechanism;
  if (mechanism) {
    const index = mechanism.index + offset, { plan, cause } = mechanism, step = plan.steps[index];
    if (!step) return;
    const next = plan.steps.slice(index).find(part => part.stage !== 'move');
    const facts = { index, step, nextTest: next ?? null, cause, arrival: plan.arrival ?? null, witnessRefs: plan.witnessRefs };
    const inaccessible = action('reach', { subject: noun('route', { modifier: cause.tag === 'projected_access_limit' ? 'projected' : 'earlier' }),
      object: noun('region', { modifier: 'new' }), negative: true, tense: 'past' });
    if (step.stage === 'move' && next) return emit('approach_mechanism_test', sentences(inaccessible,
      requiredStance(point(next.p), check(action('change', { subject: noun('placement', { of: noun('piece') }), object: noun('access') })))), facts,
      action('reach', { object: point(next.p) }));
    if (step.stage === 'write') return emit('change_stalled_access', relate('so', inaccessible,
      action('require', { subject: noun('access'), object: noun('test', { of: noun('placement', { modifier: 'different' }) }) })), facts,
      check(action('move', { subject: noun('piece'), destination: { preposition: 'to', term: point(step.placed) } })));
    return emit('read_prepared_access', relate('so', action('change', { subject: noun('placement', { modifier: 'projected' }),
      object: noun('access'), tense: 'may' }), action('require', { subject: noun('arrival', { location: point(step.to) }), object: noun('test', { article: 'a' }) })), facts,
      check(action('reach', { subject: noun('actor'), object: point(step.to) })));
  }
  const mobility = experiment.mobilityProbe;
  if (mobility) {
    const selected = mobility.sites[0], control = commandTerm(mobility.op);
    if (!selected || !control) return;
    const reason = mobility.selection?.repeatedInput ? action('move', { subject: control, object: noun('piece', { modifier: 'matching' }), tense: 'past' })
      : selected.priorMove !== null ? action('move', { subject: noun('shape', { modifier: 'matching' }), tense: 'past' })
      : selected.contact ? action('reach', { subject: noun('movement', { modifier: 'measured' }), object: noun('piece', { location: point(selected.at) }), tense: 'can' })
      : action('have', { subject: control, object: count('measurement', 0), destination: { preposition: 'at', term: noun('arrangement', { modifier: 'current' }) } });
    return emit(mobility.selection?.repeatedInput ? 'repeat_observed_mobility' : selected.priorMove !== null ? 'compare_matching_piece_mobility'
      : selected.contact ? 'test_reachable_piece_mobility' : 'measure_untried_mobility', sentences(
      action(mobility.cause.tag === 'stagnation_repeated_cycle' ? 'return' : 'stay', { subject: noun('actor'),
        destination: { preposition: mobility.cause.tag === 'stagnation_repeated_cycle' ? 'to' : 'at', term: noun(mobility.cause.tag === 'stagnation_repeated_cycle' ? 'arrangement' : 'region', { modifier: 'same' }) }, tense: 'past' }), reason),
      { cause: mobility.cause, selected, selection: mobility.selection ?? null, otherSites: mobility.sites.length - 1 },
      check(action('move', { subject: control, object: noun('piece', { location: point(selected.at) }) })));
  }
  const unread = experiment.unreadIndicator;
  if (unread) return emit('compare_visible_indicator', sentences(
    action('move', { subject: noun('actor'), destination: { preposition: 'without', term: noun('indicator') }, tense: 'past' }),
    action('appear', { subject: noun('indicator', { location: point(unread.cue.site) }), tense: 'past' }),
    unread.stationary + unread.moved === 0
      ? action('have', { subject: second ?? noun('command'), object: count('measurement', 0), destination: { preposition: 'with', term: noun('indicator', { modifier: 'current' }) } })
      : action('compare', { subject: noun('test'), object: pair(count('return', unread.stationary, undefined, 'stationary'), count('return', unread.moved, undefined, 'changed')) })),
    { cue: unread.cue, stationary: unread.stationary, moved: unread.moved }, check(action('reach', { subject: noun('actor'), object: point(unread.cue.site) })));
  const frontier = experiment.frontier;
  if (frontier) {
    const preparation = phase === 'frontierRoute';
    const observed = frontier.after ? 'movement' : 'arrival';
    return emit(preparation ? 'return_to_open_experiment' : frontier.after ? 'test_arrival_consequence' : frontier.use ? 'test_arrival_use' : 'probe_known_arrangement',
      preparation ? relate('so', action('have', { subject: noun('arrangement', { modifier: 'known' }), object: noun('test', { modifier: 'unaddressed', of: commandTerm(frontier.question.probe) ?? noun('command') }) }),
        action('prepare', { subject: noun('route', { modifier: 'observed' }), object: noun('comparison') }))
      : frontier.after || frontier.use ? relate('so', action('match', { subject: noun(observed), object: noun('prediction'), tense: 'past' }),
        action('require', { subject: noun('effect', { modifier: 'next' }), object: noun('test', { article: 'a' }) }))
      : action('require', { subject: noun('effect', { of: second ?? noun('command') }), object: noun('measurement', { article: 'a' }),
        destination: { preposition: 'at', term: noun('arrangement', { modifier: 'known' }) } }),
      { frontier }, check(action('change', { subject: second ?? noun('command'), object: noun('board') })));
  }
  const cursor = experiment.cursorTrial;
  if (cursor) {
    const clause = cursor.stage === 'select' ? relate('so', action('mark', { subject: noun('mark', { modifier: 'distinctive' }), object: noun('piece') }),
      action('test', { subject: noun('click'), object: noun('role', { of: noun('selection') }), tense: 'can' }))
      : cursor.stage === 'verify' ? relate('so', action('change', { subject: noun('click'), object: noun('selection'), tense: 'may' }),
        action('identify', { subject: noun('movement', { modifier: 'different' }), object: noun('piece', { modifier: 'controlled' }), tense: 'can' }))
      : cursor.stage === 'reroute' ? relate('so', action('move', { subject: noun('piece'), negative: true, tense: 'past' }),
        action('require', { subject: noun('movement', { modifier: 'different' }), object: noun('test', { article: 'a' }) }))
      : sentences(action('confirm', { subject: noun('movement', { modifier: 'earlier' }), object: noun('control'), tense: 'past' }),
        action('preserve', { subject: noun('route', { modifier: 'projected' }), object: noun('placement', { modifier: 'other' }) }));
    return emit('cursor_' + cursor.stage, clause, { cursor }, action('test', { object: noun('control') }));
  }
  const local = experiment.localCapacity;
  if (local) {
    const first = commandTerm(local.a), second = commandTerm(local.b), third = commandTerm(local.c);
    if (!first || !second || !third) return;
    const clause = local.stage === 'control'
      ? action('require', { subject: noun('comparison', { of: second }), object: noun('measurement', { article: 'a' }), destination: { preposition: 'without', term: first } })
      : local.stage === 'prepare' ? action('require', { subject: noun('comparison', { of: second }), object: noun('arrangement', { modifier: 'prepared' }),
        purpose: check(action('change', { subject: first, object: noun('effect', { of: second }) })) })
      : local.stage === 'test' ? action('have', { subject: noun('comparison', { of: second }), object: pair(noun('return', { modifier: 'initial' }), noun('arrangement', { modifier: 'prepared' })) })
      : relate('so', action('match', { subject: noun('change', { plural: true, modifier: 'observed' }), object: noun('order', { modifier: 'measured' }), tense: 'past' }),
        action('require', { subject: noun('effect', { of: third }), object: noun('test', { article: 'a' }) }));
    return emit('local_' + local.stage, clause, { local }, action('compare', { object: noun('effect', { of: second }) }));
  }
  if (first && second && ['control','prepare','probe','confirmControl','confirmA','confirmB','reuseA','reuseB'].includes(phase)) {
    const control = phase === 'control' || phase === 'confirmControl', prep = ['prepare','confirmA','reuseA'].includes(phase);
    const repeat = phase.startsWith('confirm') || phase.startsWith('reuse');
    const clause = control ? action('require', { subject: noun('comparison', { of: noun('effect', { of: second }) }),
      object: noun(repeat ? 'return' : 'measurement', { modifier: repeat ? 'repeated' : 'initial' }),
      destination: { preposition: 'without', term: first } })
      : prep ? action('require', { subject: noun('test', { of: second }), object: noun('arrangement', { modifier: repeat ? 'same' : 'prepared' }),
        purpose: check(action('change', { subject: first, object: noun('effect', { of: second }) })) })
      : sentences(action('have', { subject: noun('comparison'), object: pair(noun('return', { modifier: 'initial', of: second }), noun('arrangement', { modifier: 'prepared' })) }),
        action('distinguish', { subject: noun('test'), object: noun('effect', { of: first }), tense: 'can' }));
    return emit('comparison_' + phase, clause, { expected: experiment.expected ?? null, prepEffect: experiment.prepEffect ?? null },
      action('compare', { object: noun('effect', { of: second }) }));
  }
  const terminal = experiment.terminalContact;
  if (terminal) {
    const witness = terminal.witness, control = commandTerm(terminal.op) ?? noun('command');
    const unknown = 'basis' in witness && witness.basis !== 'positioned_preparation';
    const positioned = 'basis' in witness && witness.basis === 'positioned_preparation';
    return emit(unknown ? 'probe_distinctive_contact' : positioned ? 'recheck_positioned_effect' : 'test_terminal_contact', sentences(
      unknown ? action('have', { subject: noun('mark', { modifier: 'distinctive', location: point(terminal.goal) }), object: noun('effect', { modifier: 'unmeasured' }) })
      : positioned ? action('produce', { subject: control, object: noun('effect', { modifier: 'measured' }), tense: 'past',
        destination: { preposition: 'at', term: noun('position', { modifier: 'matching' }) } })
      : relate('when', action('complete', { subject: such('SIC'), object: noun('level', { modifier: 'earlier', article: 'a' }), tense: 'past' }),
        action('reach', { subject: noun('actor'), object: noun('mark', { modifier: 'matching' }), tense: 'past' })),
      action('have', { subject: noun('route', { modifier: 'measured' }), object: count('move', terminal.distance) })),
      { terminal }, check(action('complete', { subject: noun('contact'), object: noun('level') })));
  }
  const config = experiment.configurationTrial;
  if (config && configurations) return emit('shortest_untried_configuration', sentences(
    action('change', { subject: noun('control', { plural: true, modifier: 'earlier' }), object: count('site', configurations.factors.length, undefined, 'separate'), tense: 'past' }),
    action('reach', { subject: noun('route', { modifier: 'shortest' }), object: noun('arrangement', { modifier: 'untested' }), tense: 'can' })),
    { trial: config, factors: configurations.factors }, action('test', { object: noun('arrangement', { modifier: 'new' }) }));
  const transfer = experiment.transfer;
  if (transfer) {
    const step = transfer.plan.steps[transfer.index + offset];
    if (!step) return;
    const preparation = step.stage === 'prepare' || step.stage === 'approach';
    const alignment = action('predict', { subject: noun('arrangement', { of: pair(noun('site', { location: point(transfer.plan.entry) }),
      noun('site', { location: point(transfer.plan.exit) })) }), object: point(step.to) });
    const reason = step.stage === 'use' ? relate('so', action('match', { subject: noun('arrival'), object: noun('prediction'), tense: 'past' }),
      action('require', { subject: noun('access', { modifier: 'new' }), object: noun('test', { article: 'a' }) }))
      : preparation ? relate('so', action('require', { subject: noun('transfer', { modifier: 'projected' }),
        object: step.stage === 'prepare' ? noun('arrangement', { modifier: 'prepared' }) : noun('actor', { location: point(transfer.plan.entry) }) }),
        action('prepare', { subject: noun('step', { modifier: 'next' }), object: noun('test', { of: noun('arrival') }) }))
      : relate('so', alignment, action('require', { subject: noun('arrival'), object: noun('test', { article: 'a' }) }));
    return emit('transfer_' + step.stage, reason,
      { step, entry: transfer.plan.entry, exit: transfer.plan.exit, index: transfer.index + offset,
        priority: transfer.plan.priority, alternatives: transfer.plan.alternatives },
      check(action('reach', { subject: noun('actor'), object: point(step.to) })));
  }
  const territory = experiment.territorial;
  if (territory) {
    const step = territory.plan.program[territory.cursor + offset];
    if (!step) return;
    const remaining = territory.plan.program.slice(territory.cursor + offset + 1);
    const next = remaining.find(leg => leg.stage !== 'approach');
    const stance = next?.from ?? territory.goal.rim;
    const boundary = action('end', { subject: noun('route', { modifier: 'measured' }), location: point(territory.goal.rim) });
    const reasons: Record<typeof step.stage, Clause> = {
      approach: requiredStance(point(stance), check(action('cross', { subject: noun('actor'), object: noun('border') }))),
      challenge: action('require', { subject: noun('movement', { modifier: 'observed' }), object: noun('test', { article: 'a' }),
        destination: { preposition: 'beyond', term: noun('border', { modifier: 'measured' }) } }),
      displace: action('change', { subject: noun('placement', { modifier: 'different' }), object: noun('access'), tense: 'may' }),
      interact: action('have', { subject: noun('actor'), object: noun('contact', { modifier: 'available' }),
        purpose: check(action('change', { subject: noun('contact'), object: noun('access') })) }),
      land: action('predict', { subject: noun('plan'), object: noun('arrival', { location: point(territory.plan.landing) }),
        destination: { preposition: 'beyond', term: noun('border', { modifier: 'measured' }) } }),
      explore: action('have', { subject: noun('region', { modifier: 'new' }), object: noun('access', { modifier: 'unmeasured' }) }),
      capacity_input: action('require', { subject: noun('comparison', { of: noun('access') }), object: noun('sequence', { modifier: 'different' }) }),
      capacity_read: action('reach', { subject: noun('sequence', { modifier: 'prepared' }), object: noun('command', { modifier: 'compared' }), tense: 'past' }),
      capacity_return: action('require', { subject: noun('comparison'), object: noun('arrangement', { modifier: 'same' }) }),
    };
    return emit('boundary_' + step.stage, sentences(boundary, reasons[step.stage]),
      { goal: territory.goal, step, next: next ?? null, landing: territory.plan.landing, ideal: territory.plan.ideal ?? null,
        score: territory.plan.score, alternatives: territory.choices },
      check(action('cross', { subject: noun('actor'), object: noun('border') })));
  }
  return undefined;
}
