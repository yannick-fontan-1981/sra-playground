/** Reconstruct two received public prefixes and execute one component offer each. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { reconstructPublicPrefix } from './replay-sic-public-contact-prefix.mjs';

const output = process.argv[2];
assert.ok(output, 'Usage: node scripts/audit-sic-contact-continuity.mjs ABSOLUTE_OUTPUT');
const fixtures = JSON.parse(await readFile(new URL('../tests/fixtures/sic-contact-public-prefixes.json', import.meta.url), 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const cases = [];
for (const [fixtureIndex, through] of [[0, 21], [1, 50]]) {
  const fixture = fixtures.cases[fixtureIndex];
  const context = await reconstructPublicPrefix({ ...fixture, through });
  assert.equal(context.complete, true);
  const proposal = context.nextProposal;
  assert.equal(proposal.offer.kind, 'test_observed_object_interaction');
  assert.ok(proposal.steps.at(-1).contact);
  const acquired = structuredClone(context.family.state().objectSelectionGlyphs ?? {});
  const operations = [];
  let before = context.beforeNext;
  for (const [index, command] of proposal.actions.entries()) {
    const guard = await context.family.before(proposal, index, before.packet, before.observation);
    assert.equal(guard.admitted, true);
    const board = context.world.step(Number(command.action_ref.slice(6)), command.data);
    const after = await context.observed(board, through + index + 2);
    const outcome = await context.family.after(proposal, index, before.observation, after.observation,
      before.packet.frame_rows, after.packet.frame_rows);
    await context.family.record(before.observation, after.observation, command,
      before.packet.frame_rows, after.packet.frame_rows, proposal, index, board.frames ?? []);
    const tested = context.family.state().guarded.includes(proposal.offer.test);
    assert.equal(tested, !!proposal.steps[index].contact);
    operations.push({ index: through + index + 1, command, step: proposal.steps[index], guard, outcome,
      before: sha(JSON.stringify(before.packet.frame_rows)), after: sha(JSON.stringify(after.packet.frame_rows)),
      beforeObservation: before.observation.observation_ref, afterObservation: after.observation.observation_ref,
      state: after.observation.state, tested });
    before = after;
  }
  cases.push({ id: fixture.receipt.fixture, reproducedReceivedPrefix: through,
    sourceReceipt: fixture.receipt.finalReceiptHash, acquiredSelectionGlyphs: acquired, offer: proposal.offer, operations,
    contactIssuedAndReturned: operations.filter(operation => operation.step.contact).length,
    terminal: before.observation.state, autonomousWinCredit: 0, strictPairCredit: 0, wholeCourseCredit: 0 });
}
const result = { schema: 'sic-contact-continuity-component-receipts-v1',
  meaning: 'Component test only: public received prefix, then one guarded offer. No autonomous episode or transfer claim.',
  originalEngine: '657157bb5349f34ae63247e64c3a6e03c6d838be',
  executedComponentSha256: sha(await readFile(new URL('../src/sic/observed-actor-composition.ts', import.meta.url))),
  ruleKernelSha256: sha(await readFile(new URL('../experiments/sinking-star-ss10/src/core.ts', import.meta.url))),
  publicFixtureSha256: sha(await readFile(new URL('../tests/fixtures/sic-contact-public-prefixes.json', import.meta.url))),
  cases };
await mkdir(new URL('.', pathToFileURL(output)), { recursive: true });
await writeFile(output, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ output, cases: cases.map(({ id, reproducedReceivedPrefix, operations, contactIssuedAndReturned, terminal }) =>
  ({ id, reproducedReceivedPrefix, componentCommands: operations.length, contactIssuedAndReturned, terminal })) }, null, 2));
