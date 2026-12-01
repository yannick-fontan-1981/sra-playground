import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { reconstructPublicPrefix } from '../scripts/replay-sic-public-contact-prefix.mjs';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';

const received = JSON.parse(await readFile(new URL('./fixtures/sic-contact-public-prefixes.json', import.meta.url), 'utf8'));
const replay = (index: number, through: number, options = {}) => reconstructPublicPrefix({ ...received.cases[index], through, ...options });

async function returnPixels(context: any, proposal: any, index: number, before: any, pixels: number[][]) {
  const packet = { ...before.packet, frame_rows: pixels, frame_hash: await publicFrameHash(pixels) };
  const scope = before.observation.observation_ref.split(':epoch:')[0];
  const observation = await measureNativeObservation(packet, before.observation.revision + 1, scope);
  const outcome = await context.family.after(proposal, index, before.observation, observation, before.packet.frame_rows, pixels);
  await context.family.record(before.observation, observation, proposal.actions[index], before.packet.frame_rows, pixels, proposal, index, []);
  return { packet, observation, outcome };
}

function paintTile(rows: number[][], shape: any, cell: string, paint: (ink: number, index: number) => number) {
  const [cx, cy] = cell.split(',').map(Number), { pitch, phase } = shape;
  for (let y = 0; y < pitch; y++) for (let x = 0; x < pitch; x++) {
    const py = phase[1] + cy * pitch + y, px = phase[0] + cx * pitch + x;
    rows[py][px] = paint(rows[py][px], y * pitch + x);
  }
}

test('an observed selection executes a freshly guarded contact independently of the actor rim', async () => {
  const context = await replay(0, 21);
  assert.equal(context.complete, true);
  const selected = context.rows.at(-1), pending = context.checkpoint.selectedObjectTrial;
  assert.equal(context.checkpoint.shape.witnessedPeerRim, undefined);
  assert.equal(selected.outcome.matched, true);
  assert.ok(pending, 'a confirmed selection must keep its contact intention');
  assert.equal(pending.actor, selected.offer.ink);
  assert.equal(pending.target, selected.offer.target);
  assert.equal(context.checkpoint.guarded.includes(selected.offer.test), false, 'a click is not a contact return');
  const proposal = context.nextProposal;
  assert.equal(proposal.offer.ink, selected.offer.ink);
  assert.equal(proposal.steps[0].select, undefined);
  assert.equal(proposal.steps.at(-1).contact, selected.offer.target);
  let before = context.beforeNext;
  for (const [index, command] of proposal.actions.entries()) {
    assert.equal((await context.family.before(proposal, index, before.packet, before.observation)).admitted, true);
    const next = context.world.step(Number(command.action_ref.slice(6)), command.data);
    before = await returnPixels(context, proposal, index, before, next.frame);
    assert.equal(context.family.state().guarded.includes(proposal.offer.test), !!proposal.steps[index].contact);
  }
  assert.equal(context.family.state().guarded.includes(proposal.offer.test), true, 'only the executed contact is tested');
  assert.equal(context.family.state().selectedObjectTrial, undefined);
});

test('an interrupted approach retains the contact, without marking that contact tested', async () => {
  const context = await replay(0, 21);
  assert.equal(context.complete, true);
  const proposal = context.nextProposal;
  assert.equal(proposal.offer.kind, 'test_observed_object_interaction');
  assert.ok(context.checkpoint.selectedObjectTrial, 'selection must retain the intent before an approach');
  assert.ok(proposal.steps[0].to);
  assert.equal(proposal.steps[0].contact, undefined);
  const next = context.world.step(Number(proposal.actions[0].action_ref.slice(6)), proposal.actions[0].data);
  const after = await returnPixels(context, proposal, 0, context.beforeNext, next.frame);
  assert.equal(after.outcome.matched, true);
  assert.equal(context.family.state().guarded.includes(proposal.offer.test), false);
  assert.equal(context.family.state().selectedObjectTrial?.at, after.observation.observation_ref);
  // Simulate prefix interruption after the approach; the next plan must rebind the remaining contact.
  const resumed = await context.family.propose(after.observation, after.packet.frame_rows, [], 74);
  assert.equal(resumed.steps[0].select, undefined);
  assert.equal(resumed.steps.at(-1).contact, proposal.offer.target);
  assert.equal(resumed.steps.at(-1).action.action_ref, proposal.steps.at(-1).action.action_ref);
});

test('contact selection and continuation are acquired again after palette and position changes', async () => {
  const recolor = (ink: number) => ink === 8 ? 9 : ink === 9 ? 8 : ink === 14 ? 15 : ink === 15 ? 14 : ink;
  const context = await replay(0, 21, {
    transformRows(rows: number[][]) {
      const pad = 3, width = rows[0].length + pad * 2;
      return [...Array.from({ length: pad }, () => Array(width).fill(4)),
        ...rows.map(row => [...Array(pad).fill(4), ...row.map(recolor), ...Array(pad).fill(4)]),
        ...Array.from({ length: pad }, () => Array(width).fill(4))];
    },
    transformCommand(command: any) {
      return command.action_ref === 'ACTION6' ? { ...command, data: { x: command.data.x + 3, y: command.data.y + 3 } } : command;
    },
  });
  assert.equal(context.complete, true, JSON.stringify(context.firstMismatch));
  assert.deepEqual(context.checkpoint.shape.inks, [9, 15]);
  assert.ok(context.checkpoint.selectedObjectTrial);
  assert.equal(context.nextProposal.steps[0].select, undefined);
  assert.equal(context.nextProposal.steps.at(-1).contact, context.rows.at(-1).offer.target);
});

for (const ambiguous of [false, true]) test((ambiguous ? 'ambiguous' : 'contradictory') + ' selection feedback acquires no pending contact', async () => {
  const context = await replay(0, 20);
  assert.equal(context.complete, true);
  const proposal = context.nextProposal;
  assert.ok(proposal.steps[0].select !== undefined);
  const priorGuarded = [...context.family.state().guarded];
  const pixels = structuredClone(context.beforeNext.packet.frame_rows);
  if (ambiguous) {
    // Keep the old selected body and add a selection marker to the intended new body.
    const contact = proposal.offer.steps.find((step: any) => step.contact);
    const shape = context.family.state().shape;
    paintTile(pixels, shape, contact.from, (ink, index) => index === 1 ? 0 : ink);
  }
  const after = await returnPixels(context, proposal, 0, context.beforeNext, pixels);
  assert.equal(after.outcome.matched, false);
  assert.equal(context.family.state().selectedObjectTrial, undefined);
  assert.equal(context.family.state().guarded.includes(proposal.offer.test), false);
  for (const prior of priorGuarded) assert.ok(context.family.state().guarded.includes(prior), 'unrelated measured trials remain acquired');
});

test('a changed object or landing rejects the freshly prepared contact before execution', async () => {
  for (const changed of ['contact', 'landing']) {
    const context = await replay(0, 21);
    assert.equal(context.complete, true);
    const proposal = context.nextProposal, index = proposal.steps.length - 1, step = proposal.steps[index], shape = context.family.state().shape;
    assert.ok(step.contact);
    let before = context.beforeNext;
    for (let i = 0; i < index; i++) {
      const command = proposal.actions[i], next = context.world.step(Number(command.action_ref.slice(6)), command.data);
      before = await returnPixels(context, proposal, i, before, next.frame);
    }
    const pixels = structuredClone(before.packet.frame_rows);
    const cell = changed === 'contact' ? step.contact : step.probeLanding.cell;
    paintTile(pixels, shape, cell, () => changed === 'contact' ? shape.floor : shape.backing);
    const packet = { ...before.packet, frame_rows: pixels, frame_hash: await publicFrameHash(pixels) };
    const guard = await context.family.before(proposal, index, packet, before.observation);
    assert.equal(guard.admitted, false, 'contact cannot reuse a selection as proof that its target and landing stayed valid');
    assert.equal(context.family.state().guarded.includes(proposal.offer.test), false);
  }
});

test('the resource fixture measures its contact only after its approach was observed', async () => {
  const context = await replay(1, 27);
  assert.equal(context.complete, true);
  const proposal = context.nextProposal;
  assert.equal(proposal.steps[0].select, undefined);
  assert.ok(proposal.steps[0].to);
  assert.ok(proposal.steps[1].contact);
  let before = context.beforeNext;
  for (const [index, command] of proposal.actions.entries()) {
    assert.equal((await context.family.before(proposal, index, before.packet, before.observation)).admitted, true);
    const next = context.world.step(Number(command.action_ref.slice(6)), command.data);
    before = await returnPixels(context, proposal, index, before, next.frame);
    assert.equal(context.family.state().guarded.includes(proposal.offer.test), index === 1);
  }
  assert.equal(context.family.state().selectedObjectTrial, undefined);
});

test('a contradicted approach drops only the pending contact and preserves acquired trials', async () => {
  const context = await replay(0, 21);
  assert.equal(context.complete, true);
  const proposal = context.nextProposal, guarded = [...context.family.state().guarded];
  assert.ok(context.family.state().selectedObjectTrial);
  const after = await returnPixels(context, proposal, 0, context.beforeNext, context.beforeNext.packet.frame_rows);
  assert.equal(after.outcome.matched, false);
  assert.equal(context.family.state().selectedObjectTrial, undefined);
  assert.equal(context.family.state().guarded.includes(proposal.offer.test), false);
  for (const trial of guarded) assert.ok(context.family.state().guarded.includes(trial));
});

test('measured selection paint stops an exhausted actor contact from masquerading as a new object', async () => {
  const context = await replay(1, 50);
  assert.equal(context.complete, true);
  const aliases = context.checkpoint.objectSelectionGlyphs;
  assert.ok(aliases && Object.keys(aliases).length, 'normalization requires acquired pixel returns');
  for (const [key, value] of Object.entries(aliases) as any) {
    const [ink, selected] = JSON.parse(key), pixels = selected.split(',').map(Number), inactive = value.glyph.split(',').map(Number);
    const changes = pixels.flatMap((color: number, index: number) => color === inactive[index] ? [] : [index]);
    assert.equal(changes.length, 1);
    assert.equal(inactive[changes[0]], ink);
    assert.equal(value.evidence.length, 2);
  }
  const without = createObservedActorComposition(undefined, true), state = structuredClone(context.checkpoint);
  delete state.objectSelectionGlyphs;
  without.restore(state);
  const unmeasured = await without.propose(context.beforeNext.observation, context.beforeNext.packet.frame_rows, [], 46);
  assert.notDeepEqual(unmeasured?.actions, context.nextProposal.actions, 'the acquired contrast must affect a decision');
  assert.equal(context.nextProposal.offer.kind, 'test_observed_object_interaction');
  assert.notEqual(context.nextProposal.offer.target, context.checkpoint.selectedObjectTrial.target);
  let before = context.beforeNext;
  for (const [index, command] of context.nextProposal.actions.entries()) {
    assert.equal((await context.family.before(context.nextProposal, index, before.packet, before.observation)).admitted, true);
    const next = context.world.step(Number(command.action_ref.slice(6)), command.data);
    before = await returnPixels(context, context.nextProposal, index, before, next.frame);
    assert.equal(context.family.state().guarded.includes(context.nextProposal.offer.test), !!context.nextProposal.steps[index].contact);
  }
  assert.equal(context.family.state().guarded.includes(context.nextProposal.offer.test), true);
});

test('a click without an observed control transfer acquires no glyph equivalence', async () => {
  const context = await replay(0, 2);
  assert.equal(context.complete, true);
  assert.equal(context.checkpoint.objectSelectionGlyphs, undefined);
  const proposal = context.nextProposal;
  assert.ok(proposal.steps[0].select !== undefined);
  const after = await returnPixels(context, proposal, 0, context.beforeNext, context.beforeNext.packet.frame_rows);
  assert.equal(after.outcome.matched, false);
  assert.equal(context.family.state().objectSelectionGlyphs, undefined);
});

test('confirmed control with another visible substrate change is not an identity equivalence', async () => {
  const context = await replay(0, 20);
  assert.equal(context.complete, true);
  const proposal = context.nextProposal, shape = context.checkpoint.shape;
  const beforeAliases = structuredClone(context.family.state().objectSelectionGlyphs);
  const command = proposal.actions[0], next = context.world.step(Number(command.action_ref.slice(6)), command.data);
  const pixels = structuredClone(next.frame);
  // The formerly selected actor loses the selection marker and the visible
  // destination rim. Control is confirmed, but the second change stays distinct.
  paintTile(pixels, shape, proposal.steps[0].from, (ink, index) => shape.mask.includes(index) ? ink : shape.floor);
  const after = await returnPixels(context, proposal, 0, context.beforeNext, pixels);
  assert.equal(after.outcome.matched, true);
  assert.deepEqual(context.family.state().objectSelectionGlyphs, beforeAliases);
});
