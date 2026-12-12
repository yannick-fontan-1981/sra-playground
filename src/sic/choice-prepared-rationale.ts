import { trackedCheck } from './tracked-configuration.ts';
import { relaySelection } from './relay-selection.ts';
import { contactProgress } from './contact-progress.ts';
import { terminalTest, transferContact } from './transfer-contact.ts';
import { contactPlacement } from './contact-placement.ts';
import { contactLeg, scoredApproach } from './contact-leg.ts';
import { cursorMarkTest, accessTrial, approachPush, relayFinish } from './choice-prepared-physical-step.ts';
import { previewOutline } from './preview-outline.ts';
import type { NativeBox, NativeRows } from '../logos-engine/v6-native-types.ts';
import { preparedContactCheck } from './choice-contact-step-check.ts';
import { choiceRationale } from './choice-rationale.ts';
import { commandTerm } from './choice-input-rationale.ts';
import { action, check, color, compareTerms, count, noun, pair, reference, relate, sentences, site, such, termList, type Clause, type Term } from './reasoning-english.ts';
import type { previousPreviewContrast } from './witnessed-preview-transfer.ts';
import type { Experiment } from './preparation-experiments.ts';
import type { ConfigurationMemory } from './configuration-trials.ts';
const point = (p: readonly number[]) => site(p[0]! / 2 + 1, p[1]! / 2 + 1, 'pixel');
const atCell = (cell: number, width: number) => site(cell % width + 1, Math.floor(cell / width) + 1);
const requiredStance = (where: Term, purpose: Clause) => relate('so',
  action('require', { subject: noun('contact', { modifier: 'planned' }), object: noun('actor'), location: where }),
  action('prepare', { subject: noun('route', { modifier: 'measured' }), object: noun('position'), purpose }));

/** A selection mark can sit outside the piece. Translate the actual offsets
 * from both box origins and verify the two sites on the pre-command board. */
function lineCursorTest(cursor: NonNullable<Experiment['cursorTrial']>, rows: NativeRows) {
  const { source, target, offsets, point: click, ink } = cursor;
  const valid = (b: NativeBox) => b.length === 4 && b.every(Number.isSafeInteger)
    && b[0] >= 0 && b[1] >= 0 && b[2] >= b[0] && b[3] >= b[1]
    && b[2] < (rows[0]?.length ?? 0) && b[3] < rows.length;
  if (!offsets?.length || cursor.basis || !valid(source.box) || !valid(target.box)
    || !Number.isSafeInteger(ink) || ink < 0 || click?.length !== 2 || !click.every(Number.isSafeInteger)
    || cursor.command !== 'ACTION6:' + click.join(',')) return;
  const [l, t, r, b] = source.box, [x, y, right, bottom] = target.box;
  if (r - l !== right - x || b - t !== bottom - y || !(r < x || right < l || b < y || bottom < t)
    || click[0] < x || click[0] > right || click[1] < y || click[1] > bottom
    || rows[click[1]]?.[click[0]] !== target.ink) return;

  // A straight run has a definite start and length. Do not describe a
  // disconnected or irregular mark as a line, or crop it to the piece.
  if (!offsets.every(p => p?.length === 2 && p.every(Number.isSafeInteger))) return;
  const ordered = [...offsets].sort(([a, b], [c, d]) => b - d || a - c);
  const [dx, dy] = ordered[0]!;
  const horizontal = ordered.every((p, i) => p[0] === dx + i && p[1] === dy);
  if (!horizontal && !ordered.every((p, i) => p[0] === dx && p[1] === dy + i)) return;
  // The mark must belong to, or touch, the selected comparison object.
  // A distant line or a truncated run is not an identified selection mark.
  const mask = new Set(ordered.map(([u, v]) => (t + v) + ':' + (l + u)));
  let attached = false;
  for (const [u, v] of ordered) {
    const other = rows[y + v]?.[x + u];
    if (rows[t + v]?.[l + u] !== ink || other === undefined || other === ink) return;
    const px = l + u, py = t + v;
    for (const [a, b0] of [[px - 1, py], [px + 1, py], [px, py - 1], [px, py + 1]] as const) {
      if (rows[b0]?.[a] === ink && !mask.has(b0 + ':' + a)) return;
      if (a >= l && a <= r && b0 >= t && b0 <= b && rows[b0]?.[a] === source.ink) attached = true;
    }
  }
  if (!attached) return;
  const line = ordered.length > 1;
  const head = line ? 'line' : 'mark';
  const start = site(l + dx + 1, t + dy + 1, 'pixel');
  const end = site(x + dx + 1, y + dy + 1, 'pixel');
  const lower = t > bottom, upper = b < y;
  const marked = noun('piece', lower || upper ? { modifier: lower ? 'lower' : 'upper' }
    : { location: site(l + 1, t + 1, 'pixel') });
  const other = noun('piece', { modifier: 'matching', location: site(click[0] + 1, click[1] + 1, 'pixel') });
  const follows = check(action('follow', { subject: noun(head), object: noun('selection') }));
  const why = sentences(
    action('distinguish', { subject: noun(head, { article: 'a', ink, location: start }), object: marked,
      destination: { preposition: 'from', term: other } }),
    action('use', { subject: such('SIC'), object: noun('click'), purpose: follows }));
  const expected = check(action('move', { subject: line
    ? noun('line', { modifier: horizontal ? 'horizontal' : 'vertical', of: { ...count('pixel', ordered.length), ink } })
    : noun('mark', { ink }), origin: start, destination: { preposition: 'to', term: end } }));
  return { why, expected, start };
}

/** A stationary accent refutes the predicted visible displacement only.
 * It cannot rule out a hidden change of selection. Inspect the entire reply. */
export function stationaryCursorMark(cursor: NonNullable<Experiment['cursorTrial']>, before: NativeRows,
  after: NativeRows, frames: readonly NativeRows[]) {
  if (!cursor?.source?.box || !cursor.target?.box || cursor.stage !== 'select' || !frames.length) return;
  const mark = lineCursorTest(cursor, before);
  if (!mark || !cursor.offsets?.length) return;
  const { source, target, offsets, ink } = cursor;
  const matches = (rows: NativeRows) => rows.length === before.length && rows.every((row,i)=>row.length===before[i]?.length)
    && offsets.every(([dx,dy]) => rows[source.box[1]+dy]?.[source.box[0]+dx] === ink
      && rows[target.box[1]+dy]?.[target.box[0]+dx] === before[target.box[1]+dy]?.[target.box[0]+dx]);
  if (!matches(after) || !frames.every(matches)) return;
  return sentences(action('stay', { subject: noun(offsets.length > 1 ? 'line' : 'mark', { ink }),
    destination: { preposition: 'at', term: mark.start }, tense: 'past' }),
    action('confirm', { subject: noun('click', { location: site(cursor.point[0]+1,cursor.point[1]+1,'pixel') }),
      object: noun('change', { article:'a', of:noun('selection') }), negative:true, tense:'past' }));
}

/** The experiment is the selected source object, before the command. Each case
 * names the precondition or unresolved comparison that caused this phase. */
export function preparedChoiceRationale(experiment: Experiment, offset: number, evidence: readonly string[], configurations?: ConfigurationMemory, rows?: NativeRows,
  contrast?: ReturnType<typeof previousPreviewContrast>) {
  const { phase, a, b } = experiment;
  const first = commandTerm(a), second = commandTerm(b);
  const base = { phase, a, b, rule: experiment.rule, refs: experiment.refs, offset };
  const emit = (criterion: string, clause: Clause, facts: Record<string, unknown>, goal?: Clause, refs: readonly string[] = evidence, expected?: Clause) =>
    choiceRationale('prepared.' + criterion, clause, { ...base, ...facts }, refs, { ...(goal ? { goal } : {}), ...(expected ? { expected } : {}) });
  const preview = experiment.witnessedPreview;
  if (preview) {
    const destination = point(preview.indicated), command = commandTerm(preview.command) ?? second;
    if (!command) return;
    // The native comparison requires equal populations and retention of
    // each recorded peer. An empty peer list gives no position to check.
    const stableCount = action('stay',{subject:noun('count',{of:noun('piece',{modifier:'matching',plural:true})}),state:'unchanged'});
    const earlier = commandTerm(preview.witness.command);
    const supported = earlier && Array.isArray(preview.witness.arrived) && preview.witness.arrived.length===2
      && preview.witness.arrived.every(Number.isFinite) && preview.witness.before && preview.witness.after && preview.witness.before !== preview.witness.after;
    const retry = contrast && contrast.current === preview.key && contrast.after === preview.before
      && evidence.includes(contrast.after) ? contrast : undefined;
    const alternate = retry && pair(
      noun('piece', { location: point(preview.from) }),
      noun('indicator', { location: destination }));
    if (retry?.visible && supported) {
      const { body, cue } = retry.visible;
      const association = (which:'previous'|'current') => pair(
        noun('piece',{location:point(preview.from),...body?.[which]}),
        noun('indicator',{location:destination,...cue?.[which]}));
      return emit('recheck_witnessed_preview',sentences(
        action('contradict',{subject:noun('return',{modifier:'last'}),tense:'past',
          object:noun('prediction'),destination:{preposition:'for',term:association('previous')}}),
        action('produce',{subject:earlier,tense:'past',object:noun('arrival',{article:'a',location:point(preview.witness.arrived)})}),
        action('use',{object:command,purpose:action('test',{object:noun('pairing',{modifier:'untried',article:'a'}),destination:{preposition:'between',term:association('current')}})})),
        { contrast:retry, preview:{ basis:preview.basis,from:preview.from,indicated:preview.indicated,
          command:preview.command,peers:preview.peers,witness:preview.witness } },
        check(action('reach',{subject:noun('piece'),object:destination})),[...evidence,preview.witness.before,preview.witness.after],
        check(preview.peers.length ? relate('while',
          action('cover',{subject:noun('piece',{location:point(preview.from),...body?.current}),object:destination}),
          action('stay',{subject:count('piece',preview.peers.length,undefined,'matching'),manner:'in place'}))
          : relate('while',action('cover',{subject:noun('piece',{location:point(preview.from),...body?.current}),object:destination}),stableCount)));
    }
    const outline = !offset && rows && evidence.includes(preview.before) && previewOutline(preview, rows);
    if (outline && earlier && preview.command === b && evidence.includes(preview.witness.before)
      && evidence.includes(preview.witness.after)) {
      const actor = noun('outline', { ink: outline.ink, location: point(preview.from) });
      const target = noun('button', { location: destination });
      const test = check(action('move', { subject: actor, destination: { preposition: 'to', term: target } }));
      return emit('recheck_witnessed_preview', sentences(
        action('move', { subject: earlier, object: noun('outline'), tense: 'past',
          destination: { preposition: 'in', term: reference('level', preview.witness.epoch) } }),
        relate('so', action('mark', { subject: noun('indicator', { modifier: 'matching' }), object: target }),
          action('test', { object: noun('selection', { of: noun('button', { article: 'this' }) }),
            instrument: noun('click', { article: 'a' }) }), 'comma')),
        { preview: { basis: preview.basis, from: preview.from, indicated: preview.indicated, command: preview.command,
          peers: preview.peers, witness: preview.witness, outline } }, test, evidence,
        check(relate('while', action('move', { subject: actor, destination: { preposition: 'to', term: target } }),
          action('stay', { subject: noun('symbol', { plural: true, of: noun('button', { modifier: 'both' }) }), manner: 'in place' }))));
    }
    // A learned subject click transfers to the current piece. The two
    // coordinates may differ, even when the gesture itself is unchanged.
    const prior = commandTerm(preview.witness.command);
    const role = preview.gesture?.point;
    const marker = noun('indicator', { modifier: 'current' });
    const addressed = role === 'subject' ? noun('piece', { location: point(preview.from) }) : marker;
    const witness = preview.witness;
    const replay = !retry && preview.basis === 'observed_in_previous_level' && prior?.kind === 'input' && !prior.point
      && command.kind === 'input' && !command.point && witness.command === preview.command
      && witness.before && witness.after && witness.before !== witness.after
      && witness.arrived.every((v,i)=>v===witness.indicated[i]) && witness.arrived.some((v,i)=>v!==witness.from[i])
      ? sentences(action('show',{subject:noun('level',{article:'a',modifier:'earlier'}), tense:'past',
          content:action('move',{subject:prior,object:noun('piece',{article:'a',modifier:'matching'}),
            origin:point(witness.from),destination:{preposition:'to',term:point(witness.arrived)},tense:'past'})}),
        action('mark',{subject:marker,object:destination}),
        action('use',{subject:such('SIC'),object:command,purpose:check(action('reach',{
          subject:noun('piece',{location:point(preview.from)}),object:destination}))})) : undefined;
    const explained = !retry && prior && role && command.kind === 'input' && command.point && prior.kind === 'input' && prior.point
      && preview.basis === 'observed_here' && witness.arrived.every((v,i) => v === witness.indicated[i])
      && (role === 'subject' ? preview.from : preview.indicated).every((v,i) => Math.floor(v/2) === command.point![i])
      ? sentences(
        action('reach', { subject: noun('piece', { modifier: 'matching', location: point(witness.from) }),
          object: noun('position', { modifier: 'marked', location: point(witness.arrived) }), tense: 'past',
          destination: { preposition: 'after', term: noun('click', { article: 'a', location: site(prior.point[0]+1, prior.point[1]+1, 'pixel') }) } }),
        action('mark', { subject: marker, object: destination }),
        action('use', { subject: such('SIC'), object: noun('click', { article: 'a', location: site(command.point[0]+1, command.point[1]+1, 'pixel') }),
          destination: { preposition: 'on', term: addressed }, purpose: action('test', { object: noun('arrival', { modifier: 'predicted' }) }) }))
      : undefined;
    const old = preview.witness.fromBox;
    const subjectClick = supported && preview.gesture?.point === 'subject' && preview.basis === 'observed_in_previous_level'
      && earlier?.kind === 'input' && earlier.command === 6 && earlier.point && old?.length === 4
      && earlier.point[0] >= old[0]! && earlier.point[0] <= old[2]! && earlier.point[1] >= old[1]! && earlier.point[1] <= old[3]!
      && command.kind === 'input' && command.command === 6 && command.point
      && command.point[0] === Math.floor(preview.from[0]/2) && command.point[1] === Math.floor(preview.from[1]/2);
    const mark = action('mark', { subject: noun('indicator', { modifier: 'current' }), object: destination });
    const probe = action('test', { object: command, purpose: check(action('cover', {
      subject: noun('piece', { location: point(preview.from), ...(subjectClick ? {modifier:'matching' as const} : {}) }),
      object: noun('mark', { modifier: 'current' }) })) });
    return emit('recheck_witnessed_preview', replay ?? explained ?? sentences(
      ...(subjectClick ? [action('move', {subject:earlier,object:noun('piece',{modifier:'earlier'}),
        destination:{preposition:'to',term:point(preview.witness.arrived)},tense:'past'})]
        : supported ? [action('produce', { subject: earlier, object: noun('arrival', { article:'a' }),
        destination:{preposition:'at',term:point(preview.witness.arrived)}, tense:'past' })] : []),
      action('predict', { subject: noun('indicator', { modifier: 'matching' }), object: noun('arrival', { article: 'a' }), tense: 'past',
        ...(preview.basis === 'observed_in_previous_level' ? { destination: { preposition: 'in' as const, term: noun('level', { article: 'a', modifier: 'earlier' }) } } : {}) }),
      ...(alternate ? [mark,
        action('contradict', { subject: noun('return', { modifier: 'last' }), object: noun('prediction', { modifier: 'earlier' }), tense: 'past' }),
        action('test', { subject: command, object: noun('pairing', { modifier: 'untried', article: 'a', of: alternate }), tense: 'can' }),
      ] : supported ? [relate('so', mark, probe, 'comma')] : [mark, probe])),
      { ...(retry ? { contrast: retry } : {}), preview: { basis: preview.basis, ...(replay || explained ? { gesture: preview.gesture } : {}), from: preview.from, indicated: preview.indicated, command: preview.command, peers: preview.peers, witness: preview.witness } },
      check(action('reach', { subject: noun('piece'), object: destination })), [...evidence, preview.witness.before, preview.witness.after],
      check(preview.peers.length ? relate('while',
        action('cover', { subject: noun('piece', { location: point(preview.from) }), object: destination }),
        action('stay', { subject: count('piece', preview.peers.length, undefined, 'matching'), manner: 'in place' }))
        : replay || explained ? action('cover', { subject: noun('piece', { location: point(preview.from) }), object: destination })
        : relate('while',action('cover', { subject: noun('piece', { location: point(preview.from) }), object: destination }),stableCount)));

  }
  const contact = experiment.contactProject;
  if (contact) {
    const index = offset, step = contact.project.steps[index];
    if (!step) return;
    const nextIndex = contact.project.steps.findIndex((leg, i) => i > index && (leg.role || leg.op === contact.transform));
    const next = nextIndex < 0 ? undefined : contact.project.steps[nextIndex];
    const premise = contact.decisionPremises?.[index], nextPremise = nextIndex < 0 ? undefined : contact.decisionPremises?.[nextIndex];
    const landing = atCell(step.to, contact.width), target = atCell(contact.project.site, contact.width);
    const facts = { step, nextContact: next ?? null, purpose: contact.project.purpose, target: contact.project.site,
      width: contact.width, acquired: contact.acquired, priorContact: contact.priorContact ?? null,
      previousEntry: contact.previousEntry ?? null, scoring: contact.scoringObservationRef ?? null, transform: contact.transform,
      alignment: contact.project.landing ?? null, premise: premise ?? null, nextPremise: nextPremise ?? null,
      preparations: contact.project.preparations ?? [], passenger: contact.project.passenger ?? null,
      selection: contact.project.selection ?? null };
    const refs = [...evidence, contact.ref,
      ...[contact.previousEntry, contact.priorContact, contact.project.landing?.witness, contact.project.passenger?.witness,
        ...(contact.project.preparations ?? []).map(preparation => preparation.observation)].filter((ref): ref is string => !!ref)];
    const relay = relayFinish(contact, index);
    if (relay) return emit('relay_finish', relay.why, { ...facts, scoring: null, relay: relay.proof },
      relay.goal, [...refs, contact.relay!.witness], relay.expected);
    const goal = check(action('reach', { subject: noun('actor'), object: target }));
    const selection = relaySelection(contact,index,refs);
    if (selection) return emit(step.passenger ? "prepare_boundary_support" : "test_aligned_transfer", selection.why,
      { ...facts, relaySelection: selection.proof }, goal, refs, selection.expected);
    const contactCheck = preparedContactCheck(facts, refs);
    const leg = contactLeg(contact, index, rows, contactCheck);
    if (leg) return emit(step.role ? 'prepare_object_displacement' : 'reach_contact_stance',
      leg.why, { ...facts, ...('walk' in leg.proof ? { firstContact: leg.proof } : { leg: leg.proof }) }, goal,
      !contact.relay && contact.scoringObservationRef ? [...refs, contact.scoringObservationRef] : refs, leg.expected);
    const approach = scoredApproach(contact, index, contactCheck);
    if (approach) return emit(next ? 'reach_contact_stance' : 'reuse_witnessed_access', approach.why,
      { ...facts, leg: approach.proof }, goal, [...refs, contact.scoringObservationRef!], approach.expected);
    const placement = contactPlacement(contact, index, refs, contactCheck);
    if (placement) return emit(step.boundary ? 'prepare_boundary_support' : 'prepare_object_displacement',
      placement.why, { ...facts, placement: placement.proof }, goal, refs, placement.expected);
    const progress = contactProgress(contact, index, contactCheck);
    if (progress && step.role) return emit('prepare_object_displacement', progress.why,
      { ...facts, progress: progress.proof }, goal, refs, progress.expected);
    const prerequisite = (bound: typeof premise, boundary: boolean) => bound?.connectsRegions || boundary
      ? relate('so', action('divide', { subject: noun('gap'), object: count('region', 2) }),
        action('form', { subject: noun('object', { modifier: 'placed' }), object: noun('foothold'), tense: 'may' }))
      : relate('so', action('occupy', { subject: noun('object', { modifier: 'movable' }), object: noun('landing', { modifier: 'required' }) }),
        check(action('free', { subject: noun('displacement'), object: noun('landing') })));
    const comparison = contact.project.selection?.criterion === 'shortest_contact'
      ? [action('minimize', { subject: noun('test', { modifier: 'selected' }), object: noun('length', { of: noun('approach') }),
        destination: { preposition: 'among', term: count('contact', contact.project.selection.compared.filter(candidate => candidate.purpose === 'test_contact').length, undefined, 'reachable') } })]
      : contact.project.selection?.criterion === 'known_support_then_length'
        ? [contact.project.selection.knownSupport
          ? action('rank', { subject: noun('search'), object: noun('support', { modifier: 'measured' }),
            destination: { preposition: 'before', term: noun('support', { modifier: 'unverified' }) } })
          : action('have', { subject: noun('candidate', { plural: true, modifier: 'compared' }), object: noun('support', { modifier: 'measured' }), negative: true }),
          action('minimize', { subject: noun('choice'), object: noun('length', { of: noun('route') }),
            destination: { preposition: 'among', term: noun('candidate', { plural: true, modifier: contact.project.selection.knownSupport ? 'supported' : 'unverified' }) } })] : [];
    if (step.role && step.placed !== undefined && !step.passenger && !step.boundary && premise?.oppositeStance
      && premise.destinationFree && !premise.connectsRegions && contact.project.purpose === 'test_contact'
      && contact.project.selection?.criterion === 'shortest_contact'
      && contact.project.selection.compared.filter(candidate => candidate.purpose === 'test_contact').length === 1
      && step.from !== step.to && step.to !== step.placed && step.placed !== step.from) {
      const current = atCell(step.from, contact.width), free = atCell(step.placed, contact.width);
      return emit('prepare_object_displacement', sentences(
        action('block', { subject: noun('object', { location: landing }), object: noun('landing', { modifier: 'required' }) }),
        action('use', { object: noun('contact', { modifier: 'reachable' }), origin: current,
          purpose: check(action('move', { subject: noun('object'), destination: { preposition: 'to', term: noun('square', { modifier:'free', location:free }) } })) })),
        facts, goal, refs, contactCheck ?? sentences(check(action('reach', {
          subject: noun('object', { modifier: 'movable', location: landing }), object: free })),
          check(action('reach', { subject: noun('piece', { modifier: 'controlled', location: current }), object: landing }))));
    }
    if (step.role && step.placed !== undefined) return emit(step.boundary ? 'prepare_boundary_support' : 'prepare_object_displacement',
      sentences(step.passenger && !step.boundary
        ? action('distinguish', { subject: noun('test'), object: noun('motion', { of: noun('object') }),
          destination: { preposition: 'from', term: noun('motion', { of: noun('actor') }) } })
        : prerequisite(premise, !!step.boundary),
        ...(premise?.destinationFree ? [action('have', { subject: noun('object', { modifier: 'movable' }), object: noun('landing', { modifier: 'free' }),
          destination: { preposition: 'beyond', term: noun('position', { modifier: 'current' }) } })] : []),
        ...(contact.project.purpose === 'test_support' && !step.boundary ? [action('require', { subject: noun('support', { modifier: 'planned' }),
          object: noun('object'), location: noun('gap'), purpose: action('connect', { object: count('region', 2) }) })] : []),
        ...(step.passenger ? [action('stay', { subject: noun('actor', { modifier: 'projected' }), manner: 'in place' }),
          ...(step.passenger.pushes.length ? [action('enable', { subject: noun('placement', { modifier: 'projected' }),
            object: count('push', step.passenger.pushes.length, undefined, 'reachable') })] : [])] : []),
        check(action('move', { subject: noun(step.passenger ? 'transfer' : 'contact'), object: noun('object'), destination: { preposition: 'to', term: atCell(step.placed, contact.width) } })),
        ...comparison), facts, goal, refs,
      contactCheck ?? (!step.boundary && !step.passenger && premise?.oppositeStance && premise.destinationFree
        ? sentences(check(action('reach', { subject: noun('object', { modifier: 'movable', location: landing }),
            object: atCell(step.placed, contact.width) })),
          check(action('reach', { subject: noun('piece', { modifier: 'controlled', location: atCell(step.from, contact.width) }),
            object: landing }))) : undefined));
    const transferStep = transferContact(contact, index);
    if (transferStep) return emit(step.op === contact.transform ? 'test_aligned_transfer' : 'reuse_witnessed_access',
      transferStep.why, { ...facts, transfer: transferStep.proof }, goal,
      contact.relay ? [...refs, contact.relay.witness] : refs, transferStep.expected);
    if (step.op === contact.transform) return emit('test_aligned_transfer',
      relate('so', action('predict', { subject: noun('alignment', { modifier: 'current' }), object: landing }),
        action('require', { subject: noun('transfer'), object: noun('test', { article: 'a' }), purpose: action('verify', { object: noun('arrival') }) })), facts, goal, refs);
    if (progress) return emit('reach_contact_stance', progress.why,
      { ...facts, progress: progress.proof }, goal, refs, progress.expected);
    if (next) return emit('reach_contact_stance', sentences(
      next.role && !next.passenger ? action('require', { subject: noun('push', { modifier: 'planned' }), object: noun('actor'),
        destination: { preposition: 'behind', term: noun('object', { modifier: 'movable' }) } })
        : action('require', { subject: noun('transfer', { modifier: 'modeled' }), object: noun('alignment'), destination: { preposition: 'between', term: pair(noun('actor'), noun('reference')) } }),
      ...(nextPremise?.destinationFree ? [action('lack', { subject: noun('destination', { of: noun('object') }), object: noun('obstacle') })] : []),
      ...(next.role && (!next.passenger || next.boundary) ? [prerequisite(nextPremise, !!next.boundary)] : []),
      next.passenger ? action('prepare', { subject: noun('route', { modifier: 'projected' }), object: noun('launch'),
        purpose: check(action('move', { subject: noun('transfer'), object: noun('object'),
          destination: { preposition: 'to', term: atCell(next.placed!, contact.width) } })) })
        : requiredStance(atCell(next.from, contact.width),
          check(action(next.role ? 'move' : 'transfer', { subject: noun(next.role ? 'object' : 'actor'),
            destination: { preposition: 'to', term: atCell(next.role && next.placed !== undefined ? next.placed : next.to, contact.width) } }))),
      ...comparison), facts, goal, refs, contactCheck);
    const precedent = contact.scoringObservationRef || contact.previousEntry;
    return emit(precedent ? 'reuse_witnessed_access' : 'test_reachable_mark', sentences(
      precedent ? contact.scoringObservationRef ? relate('when', action('complete', { subject: such('SIC'), object: noun('level', { modifier: 'earlier', article: 'a' }), tense: 'past' }), action('reach', { subject: noun('actor'), object: noun('mark', { modifier: 'matching' }), tense: 'past' })) : action('support', { subject: noun('return', { modifier: 'earlier' }), object: noun('access'), tense: 'past' })
        : action('have', { subject: noun('mark', { modifier: 'visible', location: target }), object: noun('effect', { modifier: 'unmeasured' }) }),
      action('reach', { subject: noun('route', { modifier: 'projected' }), object: target, tense: 'can' })), facts, goal,
      [...refs, ...(precedent ? [precedent] : [])]);
  }
  const mechanism = experiment.mechanism;
  if (mechanism) {
    const index = mechanism.index + offset, { plan, cause } = mechanism, step = plan.steps[index];
    if (!step) return;
    const next = plan.steps.slice(index).find(part => part.stage !== 'move');
    const guard = mechanism.guard?.index === index ? mechanism.guard : null;
    const previous = mechanism.previousReturn?.index === index - 1 ? mechanism.previousReturn : null;
    const facts = { index, step, nextTest: next ?? null, cause, arrival: plan.arrival ?? null, witnessRefs: plan.witnessRefs ?? [],
      basis: plan.basis, projectionBasis: plan.projectionBasis ?? null, home: plan.home, opensCells: plan.opensCells,
      otherSetups: plan.otherSetups, otherSurface: plan.otherSurface ?? null, recoverable: plan.recoverable,
      initialPlacement: plan.initialC, selectedPlacement: plan.placed, launch: plan.launch, use: plan.use,
      controls: plan.controlEvidence ?? [], rankBasis: plan.rankBasis ?? null, selection: mechanism.selection ?? null,
      decisionEvidence: plan.decisionEvidence ?? [],
      guard, previousReturn: previous };
    const refs = [...evidence, ...(plan.witnessRefs ?? []), ...(plan.decisionEvidence ?? []), ...(guard ? [guard.observation] : []), ...(previous ? [previous.observation] : [])];
    const trial = accessTrial(mechanism, index);
    if (trial) return emit(trial.criterion, trial.why, facts, check(action('reach', {
      subject: noun('piece', { modifier: 'controlled' }), object: point(step.to) })), refs, trial.expected);
    const approach = approachPush(mechanism, index);
    if (approach) return emit('approach_mechanism_test', approach.why, { ...facts, approach: approach.proof },
      approach.goal, refs, approach.expected);
    const inaccessible = action('reach', { subject: noun('route', { modifier: cause.tag === 'projected_access_limit' ? 'projected' : 'earlier' }),
      object: noun('region', { modifier: 'new' }), negative: true, tense: 'past' });
    const access = plan.arrival
      ? action('predict', { subject: noun('relation', { modifier: plan.projectionBasis === 'translated_witness' ? 'transferred' : 'modeled',
          of: pair(noun('actor'), noun('reference')) }), object: noun('arrival', { location: point(plan.arrival) }),
          destination: { preposition: plan.otherSurface ? 'outside' : 'beyond', term: noun(plan.otherSurface ? 'region' : 'access', { modifier: 'current' }) } })
      : plan.opensCells > 0
        ? action('free', { subject: noun('displacement', { modifier: 'projected' }), object: count('cell', plan.opensCells), tense: 'may' })
        : plan.otherSetups > 0
          ? action('enable', { subject: noun('displacement', { modifier: 'projected' }), object: count('placement', plan.otherSetups, undefined, 'different'), tense: 'may' })
          : action('have', { subject: noun('piece', { modifier: 'reachable' }), object: noun('displacement', { modifier: 'unverified' }) });
    const score = mechanism.selection;
    const competitor = score?.compared.filter(candidate => candidate.key !== plan.key).sort((a, b) => b.rank - a.rank)[0];
    const ranking: Clause[] = competitor && score && score.rank >= competitor.rank ? [
      compareTerms(count('score', score.rank, undefined, 'selected'), score.rank === competitor.rank ? 'equals' : 'exceeds', count('score', competitor.rank, undefined, 'competing')),
      ...(score.rank === competitor.rank ? [action('follow', { subject: noun('choice'), object: noun('order', { of: noun('search') }) })] : []),
    ] : [];
    const selectedFactors = plan.rankBasis?.factors;
    if (selectedFactors?.noWrite) ranking.unshift(action('require', { subject: noun('placement', { modifier: 'selected' }), object: noun('displacement'), negative: true }));
    if (selectedFactors?.samePlacement) ranking.unshift(action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('placement', { modifier: 'current' }), tense: 'past' }));
    if (selectedFactors?.unseenArrival) ranking.unshift(action('have', { subject: noun('arrival', { modifier: 'projected' }), object: count('visit', 0, undefined, 'recorded') }));
    if (step.stage === 'move' && next) return emit('approach_mechanism_test', sentences(inaccessible, access,
      next.stage === 'write'
        ? action('require', { subject: noun('displacement', { modifier: 'planned' }), object: noun('contact'), destination: { preposition: 'with', term: noun('piece') } })
        : action('require', { subject: noun('relation', { modifier: 'modeled' }), object: noun('alignment', { of: pair(noun('actor'), noun('reference')) }) }),
      next.stage === 'write'
        ? requiredStance(point(next.p), check(action('change', { subject: noun('placement', { of: noun('piece') }), object: noun('access') })))
        : action('prepare', { subject: noun('route'), object: noun('alignment'), purpose: action('test', { object: noun('arrival', { modifier: 'predicted' }) }) }),
      ...ranking), facts, action('reach', { object: point(next.p) }), refs);
    if (step.stage === 'write') return emit('change_stalled_access', sentences(inaccessible, access,
      ...(plan.recoverable ? [action('restore', { subject: noun('contact', { modifier: 'modeled' }), object: noun('placement', { modifier: 'initial' }), tense: 'can' })] : []),
      check(action('change', { subject: noun('displacement'), object: noun('access') })), ...ranking), facts,
      check(action('move', { subject: noun('piece'), destination: { preposition: 'to', term: point(step.placed) } })), refs);
    if (step.stage === 'use') return emit('use_confirmed_access', sentences(
      previous?.stage === 'read' && previous.matched
        ? action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('arrival', { modifier: 'predicted' }), tense: 'past' })
        : action('require', { subject: noun('continuation'), object: noun('arrival', { modifier: 'confirmed' }) }),
      action('have', { subject: noun('landing', { modifier: 'projected' }), object: noun('neighbor', { modifier: 'open' }) }),
      check(action('reach', { subject: second ?? noun('command'), object: noun('neighbor', { modifier: 'open' }) }))), facts,
      check(action('reach', { subject: noun('actor'), object: point(step.to) })), refs);
    return emit('read_prepared_access', sentences(access,
      ...(guard?.indicatorMatched ? [action('mark', { subject: noun('indicator', { modifier: 'current' }), object: noun('arrival', { modifier: 'predicted' }) })] : []),
      ...(plan.basis === 'use_prepared_access' ? [action('match', { subject: noun('placement', { modifier: 'current' }), object: noun('placement', { modifier: 'required' }) })] : []),
      action('require', { subject: noun('transfer'), object: noun('test', { article: 'a' }), purpose: action('verify', { object: noun('arrival') }) }),
      ...ranking), facts, check(action('reach', { subject: noun('actor'), object: point(step.to) })), refs);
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
    const mark = cursorMarkTest(cursor, offset, a, evidence);
    if (mark) return emit('cursor_' + cursor.stage, mark.why, { cursor }, mark.goal, evidence, mark.expected);
    if (phase === 'selectMarkedCursor' && cursor.stage === 'select' && offset === 0 && rows
      && cursor.command === a && a === b) {
      const mark = lineCursorTest(cursor, rows);
      if (mark) return emit('cursor_select', mark.why, { cursor }, action('test', { object: noun('control') }), evidence, mark.expected);
    }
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
    if (phase === 'control' && a !== b) {
      const test = check(action('change', { subject: first, object: noun('effect', { of: second }) }));
      return emit('comparison_' + phase, action('measure', { object: noun('effect', { of: second }),
        destination: { preposition: 'without', term: first }, purpose: test }),
        { expected: experiment.expected ?? null, prepEffect: experiment.prepEffect ?? null },
        action('compare', { object: noun('effect', { of: second }) }), evidence,
        action('use', { object: second, destination: { preposition: 'without', term: first },
          purpose: check(relate('or', action('move', { subject: noun('piece', { article: 'a' }) }),
            action('change', { subject: noun('mark', { article: 'a' }) }))) }));
    }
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
    // Use a present motion witness only when all three cited images are bound.
    const test = !offset && terminal.op === a && terminalTest(terminal, evidence);
    if (test) return emit('test_terminal_contact', test.why, { terminal }, test.goal, evidence, test.expected);
    // The previous endpoint was projected from a measured stroke. The
    // official boundary certifies progress, not a visible final contact.
    if (!('basis' in witness) && terminal.distance === 1 && terminal.to.every((v,i)=>v===terminal.goal[i])
      && terminal.site.every((v,i)=>v===terminal.goal[i]) && witness.before && witness.after
      && witness.before !== witness.after && terminal.from.some((v,i)=>v!==terminal.to[i])) {
      const destination = noun('mark', { modifier: 'matching', location: point(terminal.site) });
      const actor = noun('piece', { modifier: 'controlled', location: point(terminal.from) });
      return emit('test_terminal_contact', sentences(
        relate('when', action('complete', { subject: such('SIC'), object: noun('level', { modifier:'earlier', article:'a' }), tense: 'past' }),
          action('match', { subject: noun('destination', { modifier:'projected' }), object: noun('mark', { location: point(witness.at) }), tense:'past' })),
        action('move', { subject: control, object: actor, tense: 'should', destination: { preposition: 'to', term: destination } }),
        check(action('complete', { subject: noun('contact'), object: noun('level', { article: 'this' }) }))),
        { terminal }, check(action('complete', { subject: noun('contact'), object: noun('level') })),
        [...new Set([...evidence, witness.before, witness.after])],
        sentences(check(action('reach', { subject: noun('piece', { modifier: 'controlled' }), object: destination })),
          check(action('complete', { subject: such('SIC'), object: noun('level') }))));
    }
    // Marker and predicted centre may differ. The retained role is a
    // colour and shape family, while the official change only proves progress.
    if (!('basis' in witness) && terminal.distance === 1 && terminal.to.every((v,i)=>v===terminal.goal[i])
      && witness.before && witness.after && witness.before !== witness.after && witness.marker
      && witness.at && witness.destination && terminal.from.some((v,i)=>v!==terminal.to[i])) {
      const mark = noun('mark',{location:point(terminal.site)});
      const prior = noun('mark',{modifier:'earlier',location:point(witness.at)});
      return emit('test_terminal_contact',sentences(
        action('share',{subject:pair(mark,prior),object:pair(noun('color',{modifier:'same'}),noun('shape',{modifier:'same'}))}),
        relate('when',action('complete',{subject:such('SIC'),object:noun('level',{modifier:'earlier',article:'a'}),tense:'past'}),
          action('be',{subject:noun('destination',{modifier:'projected'}),object:point(witness.destination),tense:'past'})),
        action('move',{subject:control,object:noun('piece',{modifier:'controlled',location:point(terminal.from)}),
          tense:'should',destination:{preposition:'to',term:point(terminal.goal)}}),
        check(action('advance',{subject:noun('level',{article:'this'})}))),
        {terminal},check(action('complete',{subject:noun('contact'),object:noun('level')})),
        [...new Set([...evidence,witness.before,witness.after])],
        sentences(check(action('reach',{subject:noun('piece',{modifier:'controlled'}),object:point(terminal.goal)})),
          check(action('complete',{subject:such('SIC'),object:noun('level')}))));
    }
    return emit(unknown ? 'probe_distinctive_contact' : positioned ? 'recheck_positioned_effect' : 'test_terminal_contact', sentences(
      unknown ? action('have', { subject: noun('mark', { modifier: 'distinctive', location: point(terminal.goal) }), object: noun('effect', { modifier: 'unmeasured' }) })
      : positioned ? action('produce', { subject: control, object: noun('effect', { modifier: 'measured' }), tense: 'past',
        destination: { preposition: 'at', term: noun('position', { modifier: 'matching' }) } })
      : relate('when', action('complete', { subject: such('SIC'), object: noun('level', { modifier: 'earlier', article: 'a' }), tense: 'past' }),
        action('reach', { subject: noun('actor'), object: noun('mark', { modifier: 'matching' }), tense: 'past' })),
      action('have', { subject: noun('route', { modifier: 'measured' }), object: count('move', terminal.distance) })),
      { terminal }, check(action('complete', { subject: noun('contact'), object: noun('level') })), evidence,
      !unknown && !positioned && terminal.distance === 1 && terminal.to.every((v,i)=>v===terminal.goal[i])
        ? sentences(check(action('reach', { subject: noun('piece', { modifier:'controlled' }),
            object: noun('mark', { modifier:'matching', location:point(terminal.goal) }) })),
          check(action('complete', { subject: such('SIC'), object: noun('level') }))) : undefined);
  }
  const config = experiment.configurationTrial;
  if (config && configurations) {
    const sites = configurations.factors.map((factor, index) => ({ site: site(factor.site[0] + 1, factor.site[1] + 1, 'pixel'),
      from: factor.values[Number(config.from[index]) as 0 | 1], expected: factor.values[Number(config.expected[index]) as 0 | 1],
      target: factor.values[Number(config.target[index]) as 0 | 1] }));
    const addressed = sites.filter(part => part.from !== part.expected), target = sites.filter(part => part.from !== part.target);
    if (addressed.length !== 1 || !target.length || sites.some(part => part.from === undefined || part.expected === undefined || part.target === undefined)) return;
    const changed = addressed[0]!;
    const expected = trackedCheck({trial:config, factors:configurations.factors})
      ?? check(relate('while', action('become', { subject: noun('site', { ink: changed.from, location: changed.site }), object: color(changed.expected) }),
      action('keep', { subject: noun('site', { modifier: 'other', plural: true }), object: noun('color', { article: 'their', plural: true }) })));
    return emit('shortest_untried_configuration', sentences(
      action('change', { subject: noun('control', { plural: true, modifier: 'earlier' }), object: count('site', configurations.factors.length, undefined, 'separate'), tense: 'past' }),
      action('reach', { subject: noun('route', { modifier: 'shortest' }), object: noun('combination', { modifier: 'untried',
        with: termList(...target.map(part => noun('site', { ink: part.target, location: part.site, article: 'a' }))) }), tense: 'can' })),
      { trial: config, factors: configurations.factors }, action('test', { object: noun('arrangement', { modifier: 'new' }) }), evidence, expected);
  }
  const transfer = experiment.transfer;
  if (transfer) {
    const step = transfer.plan.steps[transfer.index + offset];
    if (!step) return;
    // Configurable transfers retain native upper-left positions. Unlike the
    // preview centres above, these are not doubled coordinates.
    const at = ([x, y]: readonly [number, number]) => site(x + 1, y + 1, 'pixel');
    const actor = noun('piece', { modifier: 'tracked' });
    const from = noun('site', { location: at(transfer.plan.entry) });
    const to = noun('site', { modifier: 'matching', location: at(transfer.plan.exit) });
    const transferTest = noun('transfer', { article: 'a', modifier: 'possible' });
    const movement = action('move', { subject: actor, origin: at(step.from),
      destination: { preposition: 'to', term: at(step.to) } });
    const reason = step.stage === 'use'
      ? relate('so', action('match', { subject: noun('arrival'), object: noun('prediction'), tense: 'past' }),
        action('test', { subject: noun('step', { article: 'this' }), object: noun('access', { location: at(step.to) }) }))
      : step.stage === 'approach'
        ? action('move', { subject: such('SIC'), object: actor, tense: 'can', destination: { preposition: 'toward', term: from },
            purpose: action('test', { object: transferTest, destination: { preposition: 'to', term: to } }) })
        : step.stage === 'prepare'
          ? action('prepare', { subject: noun('command', { article: 'this' }), object: noun('arrangement', { of: pair(from, to) }),
            purpose: action('test', { object: transferTest }) })
          : action('test', { subject: noun('command', { article: 'this' }), object: transferTest,
            origin: from, destination: { preposition: 'to', term: to } });
    return emit('transfer_' + step.stage, reason,
      { step, entry: transfer.plan.entry, exit: transfer.plan.exit, index: transfer.index + offset,
        priority: transfer.plan.priority, alternatives: transfer.plan.alternatives },
      action('test', { object: transferTest }), evidence,
      check(step.from[0] === step.to[0] && step.from[1] === step.to[1]
        ? action('stay', { subject: actor, location: at(step.from) }) : movement));
  }
  const territory = experiment.territorial;
  if (territory) {
    const territoryPoint = (p: readonly number[]) => site(p[0]! + 1, p[1]! + 1, 'pixel');
    const index = territory.cursor + offset, step = territory.plan.program[index];
    if (!step) return;
    const remaining = territory.plan.program.slice(index + 1);
    const next = remaining.find(leg => leg.stage !== 'approach');
    const stance = next?.from ?? territory.goal.rim;
    const previous = territory.previousReturn?.cursor === index - 1 ? territory.previousReturn : null;
    const basis = territory.plan.choiceBasis, features = basis?.facts ?? {};
    const boundary = territory.goal.failed !== null
      ? action('cross', { subject: commandTerm(territory.goal.ordinary) ?? noun('movement', { modifier: 'earlier' }),
        object: noun('border'), tense: 'past', negative: true })
      : action('end', { subject: noun('route', { modifier: 'projected' }), location: territoryPoint(territory.goal.rim) });
    const premises: Clause[] = [];
    if (basis?.criterion === 'witnessed_reference_offset') premises.push(
      action('match', { subject: pair(noun('actor'), noun('reference')), object: noun('role', { plural: true, modifier: 'observed' }) }),
      action('predict', { subject: noun('offset', { modifier: 'measured', of: noun('arrival') }), object: noun('landing'),
        destination: { preposition: 'outside', term: noun('region', { modifier: 'current' }) } }));
    else if (basis?.criterion === 'reachable_marker_analogy') premises.push(
      features.sameShape || features.sameSize
        ? action('share', { subject: noun('mark', { plural: true, modifier: 'opposite' }),
          object: noun(features.sameShape ? 'shape' : 'size', { modifier: 'same' }) })
        : action('have', { subject: noun('mark', { modifier: 'reachable' }), object: noun('effect', { modifier: 'unmeasured' }) }),
      action('suggest', { subject: noun(features.sameShape || features.sameSize ? 'match' : 'contact', { modifier: features.sameShape || features.sameSize ? 'visible' : 'available' }),
        object: noun('crossing', { modifier: 'possible' }) }));
    else if (basis?.criterion === 'independent_placement_test') premises.push(
      relate('while', action('move', { subject: noun('control', { modifier: 'measured' }), object: noun('reference'), tense: 'past' }),
        action('stay', { subject: noun('actor'), manner: 'in place', tense: 'past' })),
      ...(features.bareProbe ? [action('move', { subject: noun('command', { modifier: 'compared' }), object: noun('actor'), tense: 'past', negative: true })] : []),
      action('prepare', { subject: noun('displacement'), object: noun('alignment', { modifier: features.exactAim ? 'exact' : 'nearest' }),
        purpose: check(action('change', { subject: noun('placement'), object: noun('effect', { of: noun('command') }) })) }));
    else if (basis?.criterion === 'translated_orbit_walk') premises.push(
      action('share', { subject: noun('reference', { plural: true }), object: noun('arrangement', { modifier: 'matching' }) }),
      action('suggest', { subject: noun('translation', { modifier: 'observed' }), object: noun('region', { modifier: 'corresponding' }) }));
    else if (basis?.criterion === 'retest_failed_boundary') premises.push(
      action('change', { subject: noun('command', { modifier: 'different' }), object: noun('access'), tense: 'may' }),
      action('require', { subject: noun('comparison'), object: noun('movement', { modifier: 'same' }),
        destination: { preposition: 'after', term: noun('preparation', { modifier: 'different' }) } }));
    const control = territory.control;
    if (control && control.kind !== 'predict') {
      const fork = control.kind === 'setup' ? control.intent : control.fork;
      premises.push(action('hold', { subject: noun('comparison'), object: noun('position', { of: noun('piece', { modifier: 'tested' }) }), state: 'unchanged' }),
        action('compare', { subject: noun('test'), object: noun('effect', { of: commandTerm(fork.trigger) ?? noun('command') }),
          destination: { preposition: 'after', term: noun('placement', { plural: true, modifier: 'different', of: noun('reference') }) } }));
    }
    if (control?.kind === 'predict') premises.push(action('predict', { subject: noun('rule', { modifier: 'measured' }),
      object: noun('arrival', { location: territoryPoint(control.forecast) }), destination: { preposition: 'after', term: noun('preparation', { modifier: 'matching' }) } }));
    const capacity = territory.capacity;
    if (capacity) premises.push(capacity.arm === 'reuse'
      ? action('change', { subject: noun('sequence', { modifier: 'observed' }), object: noun('effect', { of: noun('placement') }), tense: 'past' })
      : action('compare', { subject: noun('test'), object: noun('effect', { of: noun('sequence') }),
        destination: { preposition: capacity.arm === 'bare' ? 'without' : 'after', term: commandTerm(capacity.arm === 'durationControl' ? capacity.rival : capacity.preparation) ?? noun('preparation') } }));
    const confirmed: Clause[] = previous?.markerMatched
      ? [action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('placement', { modifier: 'required' }), tense: 'past' })]
      : previous?.actorMatched ? [action('confirm', { subject: noun('return', { modifier: 'earlier' }), object: noun('position', { modifier: 'required', of: noun('actor') }), tense: 'past' })] : [];
    const reasons: Record<typeof step.stage, Clause> = {
      approach: territory.plan.site
        ? requiredStance(territoryPoint(stance), action('test', { object: noun('interaction', { modifier: 'unmeasured' }), destination: { preposition: 'with', term: noun('mark') } }))
        : action('require', { subject: noun('test', { of: noun(territory.plan.kind === 'walk_to_analogue' ? 'region' : 'border',
          { modifier: territory.plan.kind === 'walk_to_analogue' ? 'corresponding' : 'unverified' }) }),
          object: noun('actor'), location: territoryPoint(territory.plan.kind === 'walk_to_analogue' ? territory.plan.landing : stance) }),
      challenge: action('require', { subject: noun('movement', { modifier: 'observed' }), object: noun('test', { article: 'a' }),
        destination: { preposition: 'beyond', term: noun('border', { modifier: 'measured' }) } }),
      displace: relate('so', action('require', { subject: noun('crossing', { modifier: 'possible' }),
        object: noun('alignment', { modifier: 'different' }) }),
        check(action('move', { subject: second ?? noun('command'), object: noun('reference'), destination: { preposition: 'to', term: noun('placement', { modifier: 'required' }) } }))),
      interact: control ? action('require', { subject: noun('comparison'), object: noun('return', { modifier: 'unmeasured' }) })
        : check(action('change', { subject: noun('contact'), object: noun('access') })),
      land: action('require', { subject: noun('crossing', { modifier: basis?.criterion === 'witnessed_reference_offset' ? 'predicted' : 'unconfirmed' }),
        object: noun('test', { article: 'a' }), purpose: action('distinguish', { object: pair(noun('placement'), noun('transfer', { modifier: 'observed' })) }) }),
      explore: action('have', { subject: noun('region', { modifier: 'new' }), object: noun('access', { modifier: 'unmeasured' }) }),
      capacity_input: action('require', { subject: noun('comparison', { of: noun('access') }), object: noun('sequence', { modifier: 'different' }) }),
      capacity_read: action('reach', { subject: noun('sequence', { modifier: 'prepared' }), object: noun('command', { modifier: 'compared' }), tense: 'past' }),
      capacity_return: action('require', { subject: noun('comparison'), object: noun('arrangement', { modifier: 'same' }) }),
    };
    const competitor = territory.selection?.compared.find(candidate => candidate.key !== territory.plan.key);
    const ranking: Clause[] = competitor && territory.plan.score >= competitor.score ? [
      compareTerms(count('score', territory.plan.score, undefined, 'selected'), territory.plan.score === competitor.score ? 'equals' : 'exceeds', count('score', competitor.score, undefined, 'competing')),
      ...(territory.plan.score === competitor.score ? [action('follow', { subject: noun('choice'), object: noun('order', { of: noun('search') }) })] : []),
    ] : [];
    return emit('boundary_' + step.stage, sentences(boundary, ...premises, ...confirmed, reasons[step.stage], ...ranking),
      { goal: territory.goal, step, next: next ?? null, landing: territory.plan.landing, ideal: territory.plan.ideal ?? null,
        score: territory.plan.score, scoreParts: territory.plan.scoreParts ?? null, alternatives: territory.choices,
        kind: territory.plan.kind, choiceBasis: basis ?? null, selection: territory.selection ?? null,
        previousReturn: previous, control: control ?? null, capacity: capacity ?? null },
      check(action('cross', { subject: noun('actor'), object: noun('border') })),
      [...evidence, ...(previous ? [previous.observation] : [])]);
  }
  return undefined;
}
