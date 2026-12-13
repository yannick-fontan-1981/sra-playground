/** Read the selected offer and its acquired return. Nothing here proposes or releases a command. */
import { symbolicDigest } from '../logos-engine/v6-hash.ts';
import { readControlHoldingClaim } from '../logos-engine/v6-control-language.ts';
import type { NativeRows } from '../logos-engine/v6-native-types.ts';
import type { ActorCell, ActorChoiceFacts } from './choice-actor-rationales.ts';
import { readExperimentReturn } from './experiment-grammar.ts';
import { repeat, review, type Dialogue, type VoiceAdapter, type VoiceFact, type VoiceInput,
  type VoiceRead, type VoiceReturn } from './inner-voice-common.ts';
import { observedActorCompositionId, type createObservedActorComposition } from './observed-actor-composition.ts';
import { boardPixelLocation, publicActionLabels as labels } from './public-command-label.ts';

type Family = ReturnType<typeof createObservedActorComposition>;
type Offer = NonNullable<Awaited<ReturnType<Family['propose']>>>['offer'];
type Step = Offer['steps'][number];
type Route = { key: string; command: string; test: string };
type Trial = {
  n: number; frame: string; actor: number; from: string; command: string; purpose: string;
  entered?: string; completed?: Route;
};

const cell = (p: unknown): p is ActorCell => Array.isArray(p) && p.length === 2 && p.every(Number.isSafeInteger);
const where = (p: ActorCell) => boardPixelLocation(...p);
const optional = (question: string, answer: string): Dialogue => ({ question, answer, onRequest: true });
const hold = (question: string): Dialogue => ({ question, suspended: true });
const stamp = (ref: unknown) => {
  const match = typeof ref === 'string' && /^(.+):epoch:(\d+):revision:(\d+):frame:([a-f0-9]+)$/.exec(ref);
  if (match) return { scope: match[1] + ':epoch:' + match[2], session: match[1], epoch: Number(match[2]),
    revision: Number(match[3]), frame: match[4]! };
};

// The board contains no private learned shape. A square tile in the offer supplies the pitch.
// Only locate a piece if its visible ink fits one cell in both views and *all* possible
// alignments consistent with the source agree on the landing. A repeated ink can abstain.
function landing(before: NativeRows, after: NativeRows, step: Step): string | undefined {
  const pitch = Math.sqrt(step.tile?.split(',').length ?? 0);
  if (!Number.isInteger(pitch) || !pitch || pitch > before.length) return;
  const extent = (rows: NativeRows) => {
    let left = Infinity, right = -1, top = Infinity, bottom = -1, count = 0;
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y]!;
      for (let x = 0; x < row.length; x++) if (row[x] === step.actor) {
        left = Math.min(left, x); right = Math.max(right, x);
        top = Math.min(top, y); bottom = y; count++;
      }
    }
    if (count >= 3 && right - left < pitch && bottom - top < pitch) return { left, right, top, bottom, count };
  };
  const a = extent(before), b = extent(after);
  if (!a || !b || Math.abs(a.count - b.count) > 1) return;
  const [x, y] = step.from.split(',').map(Number);
  if (x === undefined || y === undefined) return;
  const candidates = new Set<string>();
  for (let v = Math.max(y * pitch, a.bottom - pitch + 1); v <= Math.min((y + 1) * pitch - 1, a.top); v++) {
    const dy = Math.floor((b.top - v) / pitch);
    if (dy !== Math.floor((b.bottom - v) / pitch)) continue;
    for (let u = Math.max(x * pitch, a.right - pitch + 1); u <= Math.min((x + 1) * pitch - 1, a.left); u++) {
      const dx = Math.floor((b.left - u) / pitch);
      if (dx === Math.floor((b.right - u) / pitch)) candidates.add([x + dx, y + dy].join());
    }
  }
  if (candidates.size === 1) return candidates.values().next().value;
}

function plannedContact(offer: Offer, f: ActorChoiceFacts, frame: string, prefix: number, agrees: boolean,
  history: Trial[]): { before: Dialogue; route?: Route } | undefined {
  const target = f.contact, last = offer.steps.at(-1);
  if (!target || !cell(target.at) || !cell(target.stance)) return;
  const question = 'What would I try from ' + where(target.stance) + '?';
  const command = last?.action?.action_ref, label = command && labels[command];
  if (!agrees || !last || !command || !label || !offer.test || last.from !== target.stance.join()
    || last.contact !== target.at.join() || last.contact !== offer.target || last.actor !== (f.select ?? f.actor)
    || f.planned !== offer.steps.length) return { before: hold(question) };
  const length = offer.steps.length;
  const trial = label + ' from ' + where(target.stance);
  if (f.select !== undefined || prefix < length) {
    const release = f.select !== undefined && prefix === 1 ? 'Only the selection is authorized now.'
      : 'Only the first ' + prefix + ' of ' + length + ' commands are authorized now.';
    return { before: optional(question, release + ' The offer includes a later test of ' + trial + '.') };
  }
  const route = { command, test: offer.test, key: JSON.stringify([frame, last.actor, offer.target, last.tile, last.from,
    offer.steps.slice(0, -1).map(s => [s.from, s.to, s.action])]) };
  const previous = history.filter(t => t.completed?.key === route.key);
  if (!previous.length) return { route, before: optional(question, 'The plan includes ' + length
    + (length === 1 ? ' command' : ' commands') + '. The intended test is ' + trial + '.') };
  const stance = previous[0]!.frame, comparable = previous.every(t => t.frame === stance);
  const physical = history.filter(t => t.frame === stance && t.from === last.from && t.actor === last.actor && t.command === command);
  const local = repeat({ repeated: true, comparable, terminal: route.test, tried: previous.map(t => t.completed!.test) });
  const exposure = repeat({ repeated: true, comparable, terminal: command, tried: physical.map(t => t.command) });
  const earlier = physical.find(t => t.entered === last.contact && t.purpose !== offer.kind);
  const past = previous.map(t => labels[t.command] + ' at A' + t.n).join(' and ');
  const again = 'I have taken this route before. ' + question;
  if (local.verdict === 'new' && exposure.verdict === 'unknown' && earlier) return { route, before: {
    question: again, answer: 'The plan ends with ' + label + '. I tried ' + past + ' as a contact test. At A'
      + earlier.n + ', ' + label + ' already took this piece onto the mark from the same view under a different goal.',
    revision: 'Check what a contact test could reveal beyond that earlier entry.' } };
  if (local.verdict === 'new' && exposure.verdict === 'new') return { route, before: {
    question: again, answer: 'I tried ' + past + '. The plan now ends with ' + label + ', a command I have not tried from that view.',
    revision: 'Keep the approach. Wait for the final command before judging the test.' } };
  return { route, before: { question: again, answer: 'The plan ends with ' + label + '. I cannot establish a new effect yet.' } };
}

function failedStep(f: ActorChoiceFacts, frame: string, stationary: boolean, history: Trial[]): Dialogue {
  if (!stationary) return { question: 'What did the failed check rule out?',
    answer: 'The board changed. The expected effect remains unconfirmed.' };
  const result = labels[f.command] + ' left the piece at ' + where(f.from) + '.';
  if (f.to) return { question: 'Did this stop disprove the entire route?',
    answer: result + ' It did not reach ' + where(f.to) + '.'
      + (f.index + 1 < f.planned ? ' The remaining steps are still untested in this plan.' : ''),
    revision: 'Reconsider this step and leave the destination open.' };
  const prior = history.slice().reverse().find(t => t.frame === frame && t.actor === f.actor && t.from === f.from.join()
    && t.command !== f.command && t.entered && t.entered === f.contact?.at.join());
  return { question: 'Does staying here rule out reaching the mark?',
    answer: result + (prior ? ' At A' + prior.n + ', ' + labels[prior.command] + ' took the piece onto the mark from this same view.'
      : ' Only this command was tested now.'),
    revision: 'Keep the result specific to this command and position. Leave access to the mark open.' };
}

const credited = () => optional('What tells me to stop?', 'The game credited the level. The exact winning condition may still be unknown.');

function crossing(offer: Offer, step: Step, identity: boolean, outcome: VoiceReturn['outcome']) {
  const access = offer.access!;
  const build = !!step.supportAccess, reach = !!access.crossing && !!step.to && step.to === offer.target;
  const target = !!access.evidence && !!access.footing?.length && !!access.landing?.length
    && access.footing.join() !== access.landing.join();
  const phase = build ? 'reserved_support_formed' : reach ? 'reserved_access_reached' : 'actor_outcome_observed';
  const valid = identity && target && outcome.reason === phase;
  const { verdicts } = review({ premises: { identity: valid }, claims: [
    { id: 'means', needs: ['identity'], tested: build, witness: outcome.matched },
    { id: 'use', needs: ['identity'], tested: reach, witness: outcome.matched },
    { id: 'end', needs: ['identity'], tested: false, witness: null },
  ], goal: 'end', boundary: build || reach, handled: valid && outcome.matched === true });
  const after = verdicts.means === 'confirmed' ? optional('Have I reached the platform yet?',
    'The foothold has formed. I still need to walk across and check the landing.')
    : verdicts.use === 'confirmed' ? optional('What did the crossing establish?',
      'The piece reached the other side. The game has yet to credit the level.')
    : valid && outcome.matched ? optional('Have I crossed yet?', 'This step prepares the crossing. The landing still needs a check.') : undefined;
  return { after, verdicts };
}

function experiment(input: VoiceInput, f: ActorChoiceFacts, offer: Offer, step: Step, identity: boolean, r: VoiceReturn) {
  const { id, goal } = offer.experiment!, forecast = input.plan.resolutionEvidence?.experiment;
  const measured = readExperimentReturn(r.outcome.experimentReturn, r.outcome.observationRef);
  const effect = forecast?.effect, tr = step.experimentStep;
  const finish = effect === 'check_destinations', holding = effect === 'check_holding', transfer = effect === 'check_transfer';
  const terminal = holding || finish || effect === 'check_separation';
  const trial = !!measured && !!id && measured.experimentId === id && forecast?.id === id
    && measured.effect === effect && !!f.experiment && f.experiment.effect === effect && f.experiment.goal === goal.kind
    && measured.stop === terminal && measured.verdict === 'supported' && r.credit === finish
    && (!finish || goal.kind === 'occupy_destinations' && measured.reason === 'official_progress')
    && (!transfer || !!tr?.projected.length) && (!holding || goal.kind === 'gain_access'
      && measured.reason === 'measured_target_effect' && !!tr
      && (tr.after.loads.includes(goal.expected) || tr.after.reflectors.includes(goal.expected)));
  const claim = readControlHoldingClaim(r.outcome.controlHoldingClaim, r.outcome.observationRef);
  const independent = holding && goal.kind === 'gain_access' && goal.holder === 'reflector';
  const holder = !!(independent && claim && claim.control === goal.expected && claim.passage === goal.passage
    && claim.departingInk === f.actor && tr?.after.reflectors.includes(goal.expected) && !tr.after.actors.includes(goal.expected));
  const { verdicts } = review({ premises: { identity, trial, holder }, claims: [
    { id: 'effect', needs: ['identity', 'trial'], tested: true, witness: r.outcome.matched },
    ...(independent ? [{ id: 'independent', needs: ['identity', 'trial', 'holder'], tested: true, witness: r.outcome.matched }] : []),
    { id: 'end', needs: ['identity'], tested: finish || r.credit, witness: r.credit }
  ], goal: 'end', boundary: terminal || input.proposal.actions.length === input.index + 1, handled: trial && (!independent || holder) });
  const after = verdicts.end === 'confirmed' ? credited()
    : verdicts.independent === 'confirmed' ? optional('Does a piece still need to stand on the mark?',
      'The reflector held the mark alone and the passage stayed open. I still need to reach the destinations.')
    : verdicts.independent === 'suspended' ? { ...hold('Can I say what kept the passage open?'), onRequest: true }
    : transfer && verdicts.effect === 'confirmed' ? optional('Did this transfer complete the level?',
      'The piece landed on the outline. The destination test is still open.') : undefined;
  return { after, verdicts };
}

// The exact remaining offer is part of the selection contract. Coincident commands alone
// cannot establish that the actor, contact and version of the test are unchanged.
const selectedTest = (offer: Offer, skip: number) => JSON.stringify([offer.kind, offer.test, offer.target,
  offer.steps.slice(skip).map(s => [s.actor, s.from, s.to, s.contact, s.action])]);

export function createActorVoice(): VoiceAdapter {
  let context = '', previous: VoiceFact | undefined;
  let approach: { route: Route; start: string; next: string; index: number } | undefined;
  const history: Trial[] = [];
  return input => {
    const { proposal, plan, session, n, index, ref } = input;
    if (proposal.kind !== observedActorCompositionId || plan.family !== observedActorCompositionId) return;
    const evidence = plan.resolutionEvidence, choice = evidence?.choice;
    const current = stamp(ref), start = stamp(proposal.binding?.observation_ref);
    const offer = proposal.offer as Offer | undefined, step = offer?.steps?.[index];
    // A witnessed crossing can be checked even if the selected owner's
    // explanation does not contain a structured choice. No reuse is inferred.
    if (!choice && offer?.access && step && plan.resourceAccess && current && start
        && start.scope === current.scope && current.revision === start.revision + index
        && current.session === session && current.epoch === input.level
        && current.frame === symbolicDigest(input.before).slice(0,16)
        && step.action.action_ref === 'ACTION' + input.command && proposal.actions[index]?.action_ref === step.action.action_ref
        && (step.supportAccess || offer.access.crossing)) {
      const access = plan.resourceAccess;
      const cited = access.evidence === offer.access.evidence
        && evidence?.observations.some(o => o.observationRef === access.evidence) === true
        && access.phase === (step.supportAccess ? 'commit' : 'cross');
      return {acquire(r) {
        const ref = stamp(r.outcome.observationRef);
        const identity = !!ref && ref.scope === current.scope && ref.revision === current.revision + 1
          && ref.frame === symbolicDigest(r.after).slice(0,16) && r.outcome.family === plan.family && !r.credit;
        return crossing(offer, step, identity && cited, r.outcome);
      }};
    }
    const f = choice?.facts as unknown as ActorChoiceFacts | undefined;
    if (!offer || !step || !f || !cell(f.from) || !Number.isSafeInteger(f.actor) || (f.to && !cell(f.to))
      || (f.contact && (!cell(f.contact.at) || !cell(f.contact.stance)))
      || !current || !start || current.scope !== start.scope || current.revision !== start.revision + index
      || current.session !== session || current.epoch !== input.level || current.frame !== symbolicDigest(input.before).slice(0, 16)
      || choice?.capturedAt?.observationRef !== ref || choice.capturedAt.stepIndex !== index
      || f.kind !== offer.kind || f.index !== index || step.actor !== f.actor || step.from !== f.from.join()
      || step.select !== f.select || f.to?.join() !== step.to || step.action?.action_ref !== f.command
      || f.command !== 'ACTION' + input.command || proposal.actions[index]?.action_ref !== f.command) return;
    const { scope, frame } = current;
    const key = JSON.stringify([session, scope, input.level]);
    if (key !== context) {
      history.length = 0;
      approach = previous = undefined;
      context = key;
    }
    const agrees = proposal.actions.every((a, i) => {
      const offered = offer.steps[i]?.action;
      return a.action_ref === offered?.action_ref && a.data?.x === offered.data?.x && a.data?.y === offered.data?.y;
    });
    const first = index === 0 && f.contact ? plannedContact(offer, f, frame, proposal.actions.length, agrees, history) : undefined;
    const active = index === 0 ? first?.route
      : approach?.start === proposal.binding?.observation_ref && approach?.index === index && approach.next === ref
        && approach.route.test === offer.test ? approach.route : undefined;
    let read: VoiceRead | undefined;
    if (!index && previous && previous.after === ref && previous.order + 1 === n && choice.evidence.includes(ref)) {
      if (previous.property === 'selection' && f.continuesSelection && f.knownSelection === ref && f.select === undefined
        && agrees && offer.test && proposal.actions.length === offer.steps.length && previous.subject === String(f.actor)
        && previous.version === selectedTest(offer, 0)) {
        read = { session, scope, property: 'selection', subject: String(f.actor), version: selectedTest(offer, 0),
          before: previous.before, after: f.knownSelection };
      }
      const trial = offer.experiment, actorTrial = f.experiment;
      if (previous.property === 'access' && trial?.goal.kind === 'occupy_destinations'
        && actorTrial?.goal === trial.goal.kind && actorTrial.knownAccess === ref && trial.basis.includes(ref)
        && evidence?.experiment?.verifiedAccess && evidence.experiment.id === trial.id
        && evidence.observations.some(o => o.primary && o.observationRef === ref)
        && step.experimentStep?.before.reflectors.some(control => String(control) === previous?.subject)) {
        read = { session, scope, property: 'access', subject: previous.subject, version: actorTrial.knownAccess,
          before: previous.before, after: actorTrial.knownAccess };
      }
    }
    const use = read?.property === 'selection' ? 'The next plan resumes the test with the selected piece.'
      : read?.property === 'access' ? 'The next plan relies on the passage staying open without the departing piece.' : undefined;
    return { before: first?.before, read, use, acquire(r) {
      const { outcome: o, credit } = r;
      const source = o.observationRef, result = stamp(source);
      const identity = !!result && result.session === current.session && result.epoch === current.epoch + Number(credit)
        && result.revision === current.revision + 1 && o.family === plan.family
        && result.frame === symbolicDigest(r.after).slice(0, 16);
      previous = undefined;
      approach = undefined;
      if (offer.experiment) {
        const check = experiment(input, f, offer, step, identity, r);
        const goal = offer.experiment.goal;
        if (source && goal.kind === 'gain_access' && check.verdicts.independent === 'confirmed') {
          previous = { session, scope, property: 'access', subject: String(goal.expected), version: source,
            before: ref, after: source, order: n, verdict: 'confirmed' };
        }
        return { ...check, fact: previous };
      }
      if (credit && identity) return { after: credited(), verdicts: { end: 'confirmed' } };
      if (offer.access) return crossing(offer, step, identity && choice.evidence.includes(offer.access.evidence), o);
      const terminal = !!step.contact && !!f.contact;
      const to = identity && (terminal || !!step.to) ? landing(input.before, r.after, step) : undefined;
      const contact = terminal && !!f.contact && f.contact.at.join() === step.contact && f.contact.stance.join() === step.from;
      const identified = !terminal || !!to;
      const { trigger, verdicts } = review({ premises: { identity, identified, contact }, claims: [
        { id: 'immediate', needs: ['identity', 'identified'], tested: true, witness: o.matched },
        { id: 'testPerformed', needs: terminal ? ['identity', 'identified', 'contact'] : ['identity'],
          tested: terminal, witness: !!source },
        { id: 'entry', needs: terminal ? ['identity', 'identified', 'contact'] : ['identity'],
          tested: terminal, witness: to === step.contact },
        { id: 'goal', needs: ['identity'], tested: credit, witness: credit },
      ], goal: 'goal', boundary: index + 1 === proposal.actions.length || o.matched !== true,
      handled: o.matched === true && identity && identified && (!terminal || contact) });
      const handoff = o.observationFacts;
      if (identity && source && o.matched && f.select !== undefined && offer.test && agrees
        && handoff?.kind === 'stationary_selection' && handoff.beforeRef === ref && handoff.afterRef === source
        && handoff.source === f.actor && handoff.target === f.select && offer.steps[1]?.actor === f.select) {
        previous = { session, scope, subject: String(f.select), property: 'selection', version: selectedTest(offer, 1),
          before: ref, after: source, order: n, verdict: 'confirmed' };
      }
      const after = !trigger || !terminal && !f.to ? undefined
        : trigger === 'premise' || trigger === 'uncertain' ? hold('Can I bind this return to the intended test?')
        : failedStep(f, frame, frame === result?.frame, history);
      if (identity && source && f.select === undefined && !credit) {
        const completed = active && active.command === f.command && index + 1 === offer.steps.length
          && verdicts.testPerformed === 'confirmed' ? active : undefined;
        if (active && !terminal && o.matched && agrees) {
          approach = { route: active, start: String(proposal.binding?.observation_ref), next: source, index: index + 1 };
        }
        history.push({ n, frame, actor: f.actor, from: step.from, command: f.command, purpose: f.kind, completed,
          entered: o.matched && (to === step.to || to === step.contact) ? to : undefined });
      }
      return { after, verdicts, fact: previous };
    } };
  };
}
