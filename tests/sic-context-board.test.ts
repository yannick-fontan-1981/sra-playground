import test from 'node:test';
import assert from 'node:assert/strict';
import { createDimsBackend } from '../src/games/dims/backend.ts';
import { sourceInterface } from '../scripts/sic-study-source-interface.mjs';
import { readBoard, advance, confirms, connectRoles } from '../src/sic/context-board.ts';
import { readRole, retainControls, type RoleProposal } from '../src/sic/context-route.ts';

function start(variant = '') {
  const sim = sourceInterface(createDimsBackend(), variant);
  const { frame } = sim.dispatch({ type: 'load', code: 'DIMS', level: 1 });
  const board = readBoard(frame);
  assert.ok(board && confirms(board, frame));
  return { sim, board, frame };
}

for (const variation of ['palette-controls', 'reflection']) {
  test('recompose the dependency from public observations under ' + variation, async () => {
    const { frame, board } = start(variation);
    assert.ok(board.grid.roles.every((r) => r.cue === 'both'));
    let current = board;
    const plan = await connectRoles(board);
    assert.ok(plan?.length);
    const edits = new Set<number>();
    let reused = false;
    for (const step of plan) {
      if (step.actor !== current.active) current = { ...current, active: step.actor };
      const next = advance(current, step);
      assert.ok(next);
      const at = next.positions[step.actor]!;
      if (edits.has(at) && board.cells[at] !== current.cells[at]) reused = true;
      for (const n of Object.keys(next.cells).map(Number))
        if (current.cells[n] !== next.cells[n]) edits.add(n);
      current = next;
    }
    assert.ok(reused);
    assert.deepEqual(
      current.positions,
      current.grid.roles.map((r) => r.goal),
    );
    assert.deepEqual(board, readBoard(frame));
  });
}
test('a lost marker or stale frame cannot be counted as movement', () => {
  const { board, frame, sim } = start();
  const { top, left, pitch } = board.grid;
  const position = board.positions[board.active]!;
  const wrong = structuredClone(frame);
  wrong[top + pitch * (position >> 6) + (pitch >> 1)][left + pitch * (position % 64) + (pitch >> 1)] =
    board.grid.roles[board.active]!.ink;
  assert.equal(confirms(board, wrong), false);
  assert.equal(readBoard(wrong), undefined);
  const proposal = {
    contextual: { board, proofs: [], controls: {} },
    motions: [{ probe: true, input: 'ACTION1' }],
  } as unknown as RoleProposal;
  assert.equal(readRole(proposal, 0, frame), undefined);
  assert.equal(retainControls(proposal.contextual), undefined);
  const next = sim.dispatch({ type: 'action', actionId: 1, data: {} });
  assert.ok(readRole(proposal, 0, next.frame));
});
test('a competing legend cannot silently override the local surface', () => {
  const { board, frame } = start();
  // Corrupt only the sample in the public legend, leaving the board intact.
  const altered = structuredClone(frame);
  for (let y = 10; y < 14; y++)
    for (let x = 8; x < 12; x++) {
      assert.equal(altered[y][x], board.grid.roles[0]!.load);
      altered[y][x] = 99;
    }
  assert.equal(readBoard(altered), undefined);
});
