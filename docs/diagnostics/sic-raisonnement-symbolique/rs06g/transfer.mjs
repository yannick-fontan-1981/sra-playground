import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createGameDispatcher } from '../../../../src/runtime/native-game-dispatcher.ts';
import { NativeV6Runtime } from '../../../../src/logos-engine/v6-native-runtime.ts';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { createSicSubsetExperiment } from '../../../../src/sic/subset-experiment.ts';
import { createSicVerifySlotPermutation } from '../../../../src/sic/slot-permutation.ts';
import { loadLegacy } from '../rs05r/dispatch.mjs';
const policy = JSON.parse(
  readFileSync(
    'reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/laya_proto/common_frontier_policy.drm.json',
  ),
);
const game = createGameDispatcher(loadLegacy);
const execution = { yieldControl: async () => {}, now: () => 0, deadlineMs: 360000 };
const runs = [];
for (const [mirror, offset, shift] of [
  [true, 0, 3],
  [false, 1, 7],
]) {
  const group = createSicSubsetExperiment(),
    mover = createSicVerifySlotPermutation();
  const runtime = new NativeV6Runtime({
    sourceDigest: 'two-role-transfer',
    families: [group, mover],
    groups: [
      { id: 'inspect_candidate_relations', families: [group.id] },
      { id: 'apply_learned_relations', families: [mover.id] },
    ],
    maxPointOccurrences: 32,
    now: () => 0,
    adaptiveReasoning: true,
    authorityPolicy: policy,
    familyAgenda: 'active',
  });
  let b = await game.dispatch({ type: 'load', code: 'LP85', level: 7 });
  assert.equal(await publicFrameHash(b.frame), 'f51c4b9ca8a254ef');
  let n = 0;
  const width = b.frame[0].length;
  const from = (x) => (mirror ? width - 1 - x : (x + width - offset) % width);
  const transform = (rows) => rows.map((row) => row.map((v, i) => (row[from(i)] + shift) % 16));
  const packet = async () => {
    const f = transform(b.frame);
    return {
      frame_rows: f,
      frame_packet: b.frames.map(transform),
      level: b.level - 6,
      levels_completed: b.levelsCompleted - 6,
      state: b.state,
      step_index: n,
      available_action_refs: b.availableActionIds.map((id) => 'ACTION' + id),
      frame_hash: await publicFrameHash(f),
      palette: b.palette.map((_, i) => b.palette[(i + 16 - shift) % 16]),
    };
  };
  let entry = await runtime.initialize(
    {
      sessionId: 'transfer',
      observation: await packet(),
      budgets: { targetLevels: 2, levelActionCaps: [32, 55], maxActions: 87 },
    },
    execution,
  );
  const receipts = [],
    credits = [];
  while (n < 87 && b.levelsCompleted < 8) {
    if (entry.kind === 'boundary') entry = await runtime.resume(execution);
    if (entry.kind !== 'action') {
      console.log('stopped', entry.kind, entry.reason);
      break;
    }
    const command = entry.command;
    const { x, y } = command.data;
    const note = entry.snapshot.proposal?.strategy_receipt?.native_coordination?.[0];
    if (note)
      receipts.push({
        n: n + 1,
        point: [x, y],
        prior: note.acquired_kernel_contribution?.after_observation_ref,
        local: note.acquired_continuation.local_controls,
        from: note.deferred_family,
        to: note.preferred_family,
      });
    const before = b.levelsCompleted;
    b = await game.dispatch({ type: 'action', actionId: 6, data: { x: from(x), y } });
    n++;
    if (before !== b.levelsCompleted) credits.push(n);
    entry = await runtime.advance({ command, observation: await packet(), executionMs: 0 }, execution);
  }
  assert.ok(credits.length >= 1);
  assert.equal(receipts[0]?.n, credits[0] + 1);
  assert.equal(receipts[0]?.local, 0);
  assert.equal(receipts[0]?.from, group.id);
  assert.equal(receipts[0]?.to, mover.id);
  console.log({ mirror, offset, credits, n, first: receipts[0] });
  runs.push({ mirror, offset, shift, credits, n, receipts });
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(runs, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(runs, JSON.parse(readFileSync(new URL('transfer.json', import.meta.url))));
