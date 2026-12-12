import assert from 'node:assert/strict';
import test from 'node:test';
import { symbolicDigest } from '../src/logos-engine/v6-hash.ts';
import { observedActorCompositionId as family } from '../src/sic/observed-actor-composition.ts';
import { createActorVoice } from '../src/sic/inner-voice-actors.ts';
import { consumes, type VoiceInput, type VoiceReturn } from '../src/sic/inner-voice-common.ts';

const session = 'observer';
const actor = 9;
const action = (n: number) => ({ action_ref: 'ACTION' + n, data: {} });
const tile = '0,0,0,0,0,0,0,0,0';
function view(col: number, ink = actor) {
  const rows = Array.from({ length: 12 }, () => Array<number>(21).fill(0));
  for (const [x, y] of [[0, 0], [1, 0], [0, 1], [0, 2], [2, 2]]) rows[y! + 4]![x! + 3 * col + 1] = ink;
  return rows;
}
const ref = (n: number, rows: number[][], epoch = 7) =>
  session + ':epoch:' + epoch + ':revision:' + n + ':frame:' + symbolicDigest(rows).slice(0, 16);
const move = { actor, from: '1,1', to: '2,1', action: action(4), tile };
const first = view(1), stance = view(2), mark = view(3);
const approach = (terminal: number) => ({ kind: 'probe', steps: [move,
  { actor, from: '2,1', action: action(terminal), tile, contact: '3,1' }], target: '3,1', test: 'version-' + terminal });
const contact = { at: [3, 1], stance: [2, 1] };

function input(n: number, before: number[][], offer, index = 0, extras = {}, released = offer.steps.length) {
  const current = ref(n, before), step = offer.steps[index];
  const facts = { actor: step.actor, index, kind: offer.kind, planned: offer.steps.length, command: step.action.action_ref,
    from: step.from.split(',').map(Number), to: step.to?.split(',').map(Number), select: step.select,
    ...(offer.kind === 'probe' ? { contact } : {}), ...extras };
  const choice = { capturedAt: { stepIndex: index, observationRef: current }, evidence: [current], facts };
  const proposal = { kind: family, offer, actions: offer.steps.slice(0, released).map(s => s.action),
    binding: { observation_ref: index ? ref(n - index, first) : current } };
  return { proposal, plan: { family, resolutionEvidence: { choice, observations: [] } },
    session, n, index, ref: current, level: 7, command: Number(facts.command.slice(-1)), before } as unknown as VoiceInput;
}
function receipt(n: number, after: number[][], extra = {}, credit = false): VoiceReturn {
  return { after, frames: [], credit, outcome: { family, observationRef: ref(n + 1, after, credit ? 8 : 7),
    matched: true, reason: 'actor_outcome_observed', ...extra } };
}

test('Selection releases one command. The future test is conditional and the continuation must read the same offer', () => {
  const voice = createActorVoice(), offer = approach(1);
  const selection = { ...offer, steps: [{ actor: 6, select: actor, from: '1,1', action: action(6) }, ...offer.steps] };
  const click = input(4, view(1, 6), selection, 0, {}, 1);
  const prepared = voice(click)!;
  assert.match(prepared.before!.answer!, /Only the selection.*later test of Up/);
  assert.equal(prepared.read, undefined);
  const handoff = { kind: 'stationary_selection', beforeRef: click.ref, afterRef: ref(5, first), source: 6, target: actor };
  const returned = prepared.acquire(receipt(4, first, { observationFacts: handoff }))!;
  assert.equal(returned.verdicts!.testPerformed, 'not-tested');
  const continuity = { continuesSelection: true, knownSelection: handoff.afterRef };
  const next = input(5, first, offer, 0, continuity);
  assert.equal(voice(input(5, first, { ...offer, test: 'other' }, 0, continuity))!.read, undefined);
  assert.equal(voice(input(5, first, offer, 0, continuity, 1))!.read, undefined);
  assert.equal(voice(input(5, first, offer))!.read, undefined);
  assert.equal(voice({ ...next, before: mark }), undefined);
  assert.equal(voice({ ...next, session: 'another' }), undefined);
  assert.ok(consumes(returned.fact!, voice(next)!.read!, session, 5, [next.ref]));
  const hidden = structuredClone(offer);
  delete hidden.steps[1]!.action;
  const missing = voice(input(5, first, hidden, 0, continuity, 1))!;
  assert.ok(missing.before!.suspended);
  assert.equal(missing.before!.answer, undefined);
  assert.equal(missing.read, undefined);
});

test('A repeated approach distinguishes commands tried for another goal, unseen commands and blocked entry', () => {
  const voice = createActorVoice();
  const offer = approach(3);
  const beginning = voice(input(6, first, offer))!;
  assert.match(beginning.before!.answer!, /Left/);
  assert.equal(beginning.acquire(receipt(6, stance))!.verdicts!.entry, 'not-tested');
  const left = voice(input(7, stance, offer, 1))!.acquire(receipt(7, first))!;
  assert.equal(left.verdicts!.testPerformed, 'confirmed');
  assert.equal(left.verdicts!.entry, 'contradicted');
  const travel = { kind: 'reach', steps: [{ ...move, from: '2,1', to: '3,1' }] };
  const route = approach(4);
  const moveToMark = voice(input(8, stance, travel))!;
  const before = voice(input(9, first, route))!.before!;
  assert.doesNotMatch(before.answer!, /A8/);
  moveToMark.acquire(receipt(8, mark));
  const next = voice(input(9, first, route))!;
  assert.match(next.before!.answer!, /Right.*Left at A7.*A8.*different goal/);
  assert.equal(next.read, undefined);
  const frozen = structuredClone(next.before);
  next.acquire(receipt(9, stance));
  const right = voice(input(10, stance, route, 1))!.acquire(receipt(10, mark))!;
  assert.deepEqual(next.before, frozen);
  assert.equal(right.verdicts!.entry, 'confirmed');
  const space = approach(5);
  const revisit = voice(input(11, first, space))!;
  assert.match(revisit.before!.answer!, /Left at A7 and Right at A10.*Space.*not tried/);
  revisit.acquire(receipt(11, stance));
  const blocked = voice(input(12, stance, space, 1))!.acquire(receipt(12, stance, { matched: false }))!;
  assert.equal(blocked.verdicts!.immediate, 'contradicted');
  assert.equal(blocked.verdicts!.testPerformed, 'confirmed');
  assert.equal(blocked.verdicts!.entry, 'contradicted');
  assert.match(blocked.after!.answer!, /Space.*A10, Right/);
  assert.equal(voice(input(13, stance, travel))!.read, undefined);
});

test('Ambiguous ink, incomplete execution and a stale frame cannot certify an entry or completed test', () => {
  const voice = createActorVoice(), offer = approach(4);
  const initial = voice(input(20, first, offer))!;
  initial.acquire(receipt(20, stance));
  const ambiguous = structuredClone(mark);
  ambiguous[0]![0] = actor;
  const bad = voice(input(21, stance, offer, 1))!.acquire(receipt(21, ambiguous))!;
  assert.equal(bad.verdicts!.entry, 'suspended');
  const next = voice(input(22, first, approach(5)))!;
  assert.ok(next.before!.onRequest);
  const stale = next.acquire(receipt(22, first, { observationRef: ref(23, stance) }))!;
  assert.equal(stale.verdicts!.immediate, 'suspended');
  assert.ok(voice(input(23, first, approach(2)))!.before!.onRequest);
});

test('Forming a foothold, preparing and crossing stay on request and separate from official credit', () => {
  const voice = createActorVoice();
  for (const [n, reason, part] of [[40, 'reserved_support_formed', 'means'], [41, 'actor_outcome_observed', 'preparation'],
    [42, 'reserved_access_reached', 'use']] as const) {
    const access = { footing: [1, 1, 2, 2], landing: [3, 1, 4, 2], evidence: ref(n, first), crossing: n !== 40 };
    const offer = { kind: 'path', access, target: n === 42 ? move.to : '3,1',
      steps: [{ ...move, supportAccess: n === 40 ? move.to : undefined }] };
    const prepared = voice(input(n, first, offer))!;
    assert.equal(prepared.before, undefined);
    const observed = prepared.acquire(receipt(n, stance, { reason }))!;
    assert.equal(observed.after!.onRequest, true);
    assert.equal(observed.verdicts!.means, part === 'means' ? 'confirmed' : 'not-tested');
    assert.equal(observed.verdicts!.use, part === 'use' ? 'confirmed' : 'not-tested');
    assert.equal(observed.verdicts!.end, 'not-tested');
    assert.equal(observed.fact, undefined);
  }
});

test('Verified access has one immediate reader. A citation and a projected transfer do not close the objective', () => {
  const voice = createActorVoice(), observation = ref(53, stance);
  function phase(n: number, effect: string, verified = false) {
    const holding = effect === 'check_holding', id = holding ? 'open' : 'occupy';
    const goal = holding ? { kind: 'gain_access', expected: 87, passage: 35, holder: 'reflector' }
      : { kind: 'occupy_destinations' };
    const pose = { reflectors: [87], loads: [], actors: [84] };
    const experimentStep = { before: pose, after: pose, projected: effect === 'check_transfer' ? [30] : [] };
    const request = input(n, holding ? first : stance, { kind: 'measure', steps: [{ ...move, experimentStep }],
      experiment: { id, goal, basis: [observation] } }, 0,
      { experiment: { goal: goal.kind, effect, knownAccess: verified ? observation : undefined } });
    Object.assign(request.plan.resolutionEvidence!, { experiment: { id, effect, verifiedAccess: verified },
      observations: [{ primary: true, observationRef: observation }] });
    return request;
  }
  const trial = { experimentId: 'open', verdict: 'supported', stop: true, reason: 'measured_target_effect',
    effect: 'check_holding', evidenceRef: observation };
  const claim = { predicate: 'sic.control.maintains_activation', rule: 'sic.control.maintains_activation.observed_handoff',
    source: 'drm.sic.control_language', control: 87, holder: { kind: 'reflector', cell: 87 }, passage: 35,
    departingInk: actor, accentInk: 2, evidenceRef: observation };
  const testHolding = (proof?: typeof claim) => voice(phase(52, 'check_holding'))!.acquire(
    receipt(52, stance, { experimentReturn: trial, controlHoldingClaim: proof }))!;
  const missing = testHolding();
  assert.equal(missing.verdicts!.effect, 'confirmed');
  assert.equal(missing.verdicts!.independent, 'suspended');
  assert.equal(missing.fact, undefined);
  assert.ok(missing.after?.suspended);
  assert.equal(testHolding({ ...claim, passage: 31 }).fact, undefined);
  const held = testHolding(claim);
  assert.equal(held.verdicts!.independent, 'confirmed');
  assert.ok(held.after?.onRequest);
  assert.equal(voice(phase(53, 'move_actor'))!.read, undefined);
  const next = voice(phase(53, 'move_actor', true))!;
  assert.ok(consumes(held.fact!, next.read!, session, 53, [observation]));
  const transfer = voice(phase(54, 'check_transfer', true))!;
  assert.equal(transfer.read, undefined);
  const result = transfer.acquire(receipt(54, mark, { experimentReturn: { experimentId: 'occupy', effect: 'check_transfer',
    evidenceRef: ref(55, mark), verdict: 'supported', stop: false, reason: 'verified_preparation' } }))!;
  assert.equal(result.verdicts!.effect, 'confirmed');
  assert.equal(result.verdicts!.end, 'not-tested');
  assert.ok(result.after?.onRequest);
  const end = voice(phase(55, 'check_destinations', true))!.acquire(receipt(55, mark, { reason: 'official_progress',
    experimentReturn: { ...trial, experimentId: 'occupy', evidenceRef: ref(56, mark, 8), effect: 'check_destinations',
      reason: 'official_progress' } }, true))!;
  assert.equal(end.verdicts!.end, 'confirmed');
  assert.ok(end.after?.onRequest);
});

test('A guarded plan without a choice can establish a crossing, never a consumer', () => {
  const voice = createActorVoice();
  const access = {footing:[1,2,3,4],landing:[6,2,8,4],crossing:true,evidence:ref(2,first)};
  const sample = input(41, first, {kind:'cross', access,target:move.to,steps:[move]});
  const plan = {...sample.plan,resourceAccess:{...access,phase:'cross'},resolutionEvidence:{
    observations:[{observationRef:access.evidence}]}};
  const measured = voice({...sample,plan})!;
  assert.equal(measured.read,undefined);
  const after = receipt(41,stance,{reason:'reserved_access_reached'});
  assert.equal(measured.acquire(after)!.verdicts!.use,'confirmed');
  const incomplete = voice({...sample,plan:{...plan,resolutionEvidence:{observations:[]}}})!;
  assert.equal(incomplete.acquire(after)!.verdicts!.use,'suspended');
});

import { projectResolutionReasoning } from '../src/sic/resolution-reasoning.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
test('The plan names the immediate waypoint, independently of the eventual return and terminal command', () => {
  const goal = (index:number, matched:boolean) => {
    const final = index === 1;
    const command = final ? 5 : 4;
    const strategy = 'test_observed_object_interaction';
    const choice = {clause:{kind:'action',verb:'test'},criterion:'actors.test_reachable_object_response',capturedAt:{stepIndex:index},
      evidence:[],facts:{kind:strategy, planned:2, index, command:'ACTION'+command, contact:{at:[4,2],stance:[3,2]},
        ...(!final && {to:[3,2]})}};
    const check = {family,matched,reason:'actor_outcome_observed',observationRef:ref(8,stance)};
    const result = projectResolutionReasoning({sessionId:session,nativeCheck:check,command},
      {family,reasoningContext:{strategy},resolutionEvidence:{choice}},false);
    return resolutionSentence(result!.goal);
  };
  assert.equal(goal(0,true),'Reach row 3, column 4 with Right.');
  assert.equal(goal(0,true),goal(0,false));
  assert.match(goal(1,false)!,/with Space\./);
});
