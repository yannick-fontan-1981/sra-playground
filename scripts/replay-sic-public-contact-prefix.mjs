/** Component diagnostic: replay received public commands, never choose a native episode. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { createObservedActorComposition } from '../src/sic/observed-actor-composition.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { originalRuleKernel, openSyntheticWorld } from './sic-source-rule-kernels.mjs';

export async function reconstructPublicPrefix({ manifest, receipt, through, family = createObservedActorComposition(undefined, true),
  transformRows = rows => rows, transformCommand = command => command, onReturn }) {
  const fixture = manifest.cases.find(item => item.id === receipt.fixture);
  assert.ok(fixture, 'Received manifest must name the receipt fixture');
  const { Session } = await originalRuleKernel(10);
  const world = openSyntheticWorld(Session, fixture.spec);
  const rows = [];
  let proposal;
  let board = world.observe();
  const scope = receipt.operations[0].authority.ticket.sessionId;
  const observed = async (board, revision) => {
    const pixels = transformRows(board.frame);
    const packet = { frame_rows: pixels, frame_hash: await publicFrameHash(pixels),
      level: board.level, levels_completed: board.levelsCompleted, state: board.state,
      available_action_refs: board.availableActionIds.map(id => 'ACTION' + id) };
    return { packet, observation: await measureNativeObservation(packet, revision, scope) };
  };
  for (const row of receipt.operations.slice(0, through)) {
    assert.equal(createHash('sha256').update(JSON.stringify(board.frame)).digest('hex'), row.before,
      'The public kernel must reproduce the received frame before operation ' + row.index);
    const before = await observed(board, row.index);
    const owner = row.authority.plan.family;
    if (row.authority.ticket.actionIndex === 0) proposal = await family.propose(before.observation, before.packet.frame_rows, [], 97 - row.index);
    const index = row.authority.ticket.actionIndex;
    const offered = proposal?.actions[index];
    const expected = transformCommand(row.authority.plan.commands[index]);
    const same = offered?.action_ref === expected.action_ref && JSON.stringify(offered?.data) === JSON.stringify(expected.data)
      && proposal?.sicSituationCard.strategy === row.authority.plan.strategy;
    rows.push({ operation: row.index, same, owner, expected, offered, strategy: proposal?.sicSituationCard.strategy,
      receivedStrategy: row.authority.plan.strategy, offer: proposal?.offer,
      selectedBefore: structuredClone(family.state().selectedObjectTrial ?? null) });
    if (!same || owner !== family.id) return { complete: false, firstMismatch: rows.at(-1), rows,
      family, world, board, observed, fixture };
    const guard = await family.before(proposal, index, before.packet, before.observation);
    assert.ok(guard.admitted, 'Received operation must be admitted at operation ' + row.index + ': ' + guard.reason);
    const prior = onReturn && structuredClone(family.state());
    const next = world.step(row.command.id, row.command.data ?? undefined);
    assert.equal(createHash('sha256').update(JSON.stringify(next.frame)).digest('hex'), row.after,
      'The public kernel must reproduce the received frame after operation ' + row.index);
    const after = await observed(next, row.index + 1);
    const outcome = await family.after(proposal, index, before.observation, after.observation, before.packet.frame_rows, after.packet.frame_rows);
    const record = await family.record(before.observation, after.observation, expected, before.packet.frame_rows, after.packet.frame_rows,
      proposal, index, next.frames?.map(transformRows) ?? []);
    Object.assign(rows.at(-1), { outcome, events: record?.events, selectedAfter: structuredClone(family.state().selectedObjectTrial ?? null),
      guarded: family.state().guarded.length });
    if (onReturn) await onReturn({ row, proposal, index, before, after, prior,
      current: structuredClone(family.state()), outcome, frames: next.frames ?? [] });
    board = next;
  }
  const beforeNext = await observed(board, through + 1);
  const checkpoint = structuredClone(family.state());
  const nextProposal = await family.propose(beforeNext.observation, beforeNext.packet.frame_rows, [], 96 - through);
  return { complete: true, rows, family, world, board, observed, fixture, checkpoint, beforeNext, nextProposal };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [directory, id, count = '29', output] = process.argv.slice(2);
  assert.ok(directory && id && output, 'Usage: node scripts/replay-sic-public-contact-prefix.mjs RECEIVED_DIR CASE THROUGH OUTPUT');
  const manifest = JSON.parse(await readFile(directory + '/f4-manifest.json', 'utf8'));
  const receipt = JSON.parse(await readFile(directory + '/receipts/' + id + '.reference.json', 'utf8'));
  const result = await reconstructPublicPrefix({ manifest, receipt, through: Number(count) });
  const evidence = { schema: 'sic-public-contact-component-replay-v1', receipt: id,
    executedComponentSha256: createHash('sha256').update(await readFile(new URL('../src/sic/observed-actor-composition.ts', import.meta.url))).digest('hex'),
    sourceEngine: receipt.engine, sourceFinalReceiptHash: receipt.finalReceiptHash,
    meaning: 'Public-prefix component reconstruction; no autonomous arena win or transfer credit',
    complete: result.complete, firstMismatch: result.firstMismatch ?? null, rows: result.rows,
    checkpoint: result.checkpoint, nextProposal: result.nextProposal };
  await mkdir(new URL('.', pathToFileURL(output)), { recursive: true });
  await writeFile(output, JSON.stringify(evidence, null, 2) + '\n');
  console.log(JSON.stringify({ complete: result.complete, operations: result.rows.length,
    firstMismatch: result.firstMismatch && { operation: result.firstMismatch.operation, expected: result.firstMismatch.expected, offered: result.firstMismatch.offered },
    shape: result.family.state().shape,
    last: result.rows.at(-1), nextOffer: result.nextProposal?.offer, output }, null, 2));
}
