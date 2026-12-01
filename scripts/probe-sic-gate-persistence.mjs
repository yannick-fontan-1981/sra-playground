/** Reconstruct a received public component prefix and exercise native persistence.
 * This is a development regression probe, never a timed autonomous receipt.
 * The component receives only public pixels/commands; the evaluator reads the
 * original public synthetic fixture, and compares the received prefix afterward.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { splitNativeState, hydrateNativeState } from '../src/logos-engine/v6-native-state-graph.ts';

const args = new Map();
for (let i = 2; i < process.argv.length; i += 2) {
  assert.ok(process.argv[i]?.startsWith('--') && process.argv[i + 1], 'Expected --name value arguments');
  args.set(process.argv[i].slice(2), process.argv[i + 1]);
}
for (const key of ['manifest', 'receipt', 'kernel-root', 'output']) assert.ok(args.has(key), 'Missing --' + key);
const root = new URL('../', import.meta.url);
const sha = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const reference = args.get('gate-reference');
let gateSource = await readFile(new URL('src/sic/observed-gate-contract.ts', root), 'utf8');
if (reference) {
  assert.match(reference, /^[a-f0-9]{40}$/);
  gateSource = execFileSync('git', ['show', reference + ':src/sic/observed-gate-contract.ts'], {
    cwd: root, encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
  });
  const target = new URL('src/sic/observed-gate-contract.ts', root).href;
  registerHooks({ load(url, context, next) {
    const loaded = next(url, context);
    return url === target ? { ...loaded, source: gateSource } : loaded;
  } });
}
const { createObservedActorComposition } = await import('../src/sic/observed-actor-composition.ts');
const manifestBytes = await readFile(resolve(args.get('manifest')));
const receiptBytes = await readFile(resolve(args.get('receipt')));
const manifest = JSON.parse(manifestBytes), receipt = JSON.parse(receiptBytes);
const fixture = manifest.cases.find(c => c.id === receipt.fixture);
assert.ok(fixture, 'Received case must belong to the frozen public manifest');
assert.equal(sha(fixture.spec), receipt.worldHash);
const kernelRoot = pathToFileURL(resolve(args.get('kernel-root')) + '/');
const { originalRuleKernel } = await import(new URL('scripts/sic-source-rule-kernels.mjs', kernelRoot).href);
const { Session, digest } = await originalRuleKernel(fixture.kernel);
assert.equal(digest, fixture.ruleKernel.sha256);
const world = new Session([fixture.spec], 'LAB0');
const family = createObservedActorComposition(undefined, true);
const comparisons = [], persistence = [];
let operation = 0, error = null, stage = 'initial';
const limit = receipt.operationCount + 1;
const observe = async () => {
  const board = world.observe();
  const packet = { frame_rows: board.frame, frame_hash: await publicFrameHash(board.frame), level: 1,
    levels_completed: board.levelsCompleted, state: board.state, palette: board.palette,
    available_action_refs: board.availableActionIds.map(id => 'ACTION' + id) };
  return { packet, observation: await measureNativeObservation(packet, operation + 1, 'gate-persistence-prefix') };
};
const persist = (value, component) => {
  const graph = splitNativeState(value, component);
  const fragments = new Map(graph.fragments.map(fragment => [fragment.id, fragment.value]));
  assert.deepEqual(hydrateNativeState(graph.root, id => fragments.get(id)), value);
  persistence.push({ afterOperation: operation, component, fragments: graph.fragments.length, roundtrip: true });
};
try {
  while (operation < limit && world.observe().state === 'NOT_FINISHED') {
    const first = await observe();
    stage = 'propose';
    const proposal = await family.propose(first.observation, first.packet.frame_rows, [], 96 - operation);
    assert.ok(proposal, 'The public component prefix must remain available');
    // Reconstruct the entire received public prefix first. The native receipt
    // fails while preparing the next prefix; a component Offer can retain more
    // future steps than the native selection facade, so serializing that Offer
    // eagerly would test a different boundary before the received checkpoint.
    if (operation >= receipt.operationCount) {
      stage = 'persist_proposal_after_received_prefix';
      persist(proposal, 'gate-probe-proposal');
    }
    let executed = 0;
    for (const [index, action] of proposal.actions.entries()) {
      if (operation >= limit) break;
      const before = await observe();
      const admission = await family.before(proposal, index, before.packet, before.observation);
      assert.ok(admission.admitted, admission.reason);
      const received = receipt.operations[operation];
      if (received) {
        assert.equal(sha(before.packet.frame_rows), received.before, 'Public before hash differs');
        assert.deepEqual({ id: Number(action.action_ref.slice(6)), data: Object.keys(action.data).length ? action.data : null }, received.command,
          'The component must propose the received command without being given that command');
        assert.equal(proposal.offer.kind, received.authority.plan.strategy);
      }
      world.action(Number(action.action_ref.slice(6)), action.data); operation++; executed++;
      const after = await observe();
      if (received) assert.equal(sha(after.packet.frame_rows), received.after, 'Public after hash differs');
      const result = await family.after(proposal, index, before.observation, after.observation,
        before.packet.frame_rows, after.packet.frame_rows);
      await family.record(before.observation, after.observation, action,
        before.packet.frame_rows, after.packet.frame_rows, proposal, index, []);
      comparisons.push({ operation, command: action, strategy: proposal.offer.kind,
        receivedPrefixMatched: Boolean(received), before: sha(before.packet.frame_rows), after: sha(after.packet.frame_rows),
        publicState: after.packet.state, result });
      stage = 'persist_family';
      persist(family.state(), 'gate-probe-family');
      if (result.seal_prefix || after.packet.state !== 'NOT_FINISHED') break;
    }
    assert.ok(executed, 'Rejected prefix must not loop');
  }
} catch (failure) {
  error = { afterOperation: operation, stage, name: failure.name, message: failure.message };
}
const report = { schema: 'sic-gate-persistence-prefix-probe-v1',
  scope: 'Component development probe using the real native serializer; not a native timed episode or transfer receipt.',
  fixture: fixture.id, receivedEngine: receipt.engine, receivedStopReason: receipt.stopReason,
  manifestSha256: sha(manifestBytes), receiptSha256: sha(receiptBytes), worldHash: receipt.worldHash, kernelSha256: digest,
  source: { actorComponentSha256: sha(await readFile(new URL('src/sic/observed-actor-composition.ts', root))),
    gateModuleSha256: sha(gateSource), gateModuleReference: reference ?? 'worktree' },
  publicPrefixMatched: comparisons.filter(c => c.receivedPrefixMatched).length,
  operations: operation, publicState: world.observe().state, error, comparisons, persistence,
  credits: { nativeSyntheticWins: 0, strictPairs: 0, fullCourseTransfers: 0 } };
await writeFile(resolve(args.get('output')), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ output: resolve(args.get('output')), publicPrefixMatched: report.publicPrefixMatched,
  operations: operation, publicState: report.publicState, error }));
if (reference) {
  assert.equal(report.publicPrefixMatched, receipt.operationCount);
  assert.equal(error?.afterOperation, receipt.operationCount);
  assert.equal(error?.message, 'Native state requires explicit JSON values');
}
else { assert.equal(error, null); assert.equal(report.publicPrefixMatched, receipt.operationCount); }
