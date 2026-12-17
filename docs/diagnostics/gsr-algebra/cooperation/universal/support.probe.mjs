import assert from 'node:assert/strict';
import { createDim3Backend } from '../../../../../src/games/dim3/backend.ts';
import { advance, readBoard, confirms } from '../../../../../src/sic/context-board.ts';
import { relayAxes } from '../../../../../src/sic/observed-relay-plan.ts';
import { viableSuffix } from '../../../../../src/sic/inner-voice-viability.ts';
import { atSite } from '../../../../../src/sic/context-support.ts';
import { exposeGround } from '../../../../../src/sic/context-delivery.ts';

// Independent short trajectory. No goal positions, recorded solution or
// scripted inputs are needed to find an overlap then observe a separation.
function investigate(reflected) {
  const game = createDim3Backend();
  let state = game.dispatch({ type: 'load', code: 'DIM3', level: 1 });
  const read = () => (reflected ? state.frame.map((r) => r.slice().reverse()) : state.frame);
  const board = readBoard(read());
  assert.ok(board?.delivery?.support);
  const overlap = (b) => new Set(b.positions).size < b.positions.length;
  const result = viableSuffix(
    board,
    {
      key: (b) => JSON.stringify([b.positions, b.cells]),
      rank: () => 0,
      goal: overlap,
      *expand(s) {
        for (const axis of relayAxes) {
          const command = { actor: s.active, axis };
          const after = advance(s, command);
          if (after) yield { command, after, cost: 1 };
        }
      },
    },
    { gestures: 6, nodes: 128, width: 32 },
  );
  assert.equal(result.status, 'witness');
  const path = result.path.map((e) => e.command);
  const final = path.at(-1);
  path.push({ ...final, axis: -final.axis });
  let b = board,
    carrier;
  for (const command of path) {
    let expected = advance(b, command);
    assert.ok(expected);
    const actionId = (reflected ? [-64, 64, 1, -1] : [-64, 64, -1, 1]).indexOf(command.axis) + 1;
    state = game.dispatch({ type: 'action', actionId, data: {} });
    expected = exposeGround(b, expected, read()) ?? expected;
    assert.ok(confirms(expected, read()));
    if (overlap(expected)) {
      const n = expected.positions[expected.active];
      carrier = atSite(b, n);
      assert.ok(carrier >= 0 && carrier !== expected.active);
      assert.equal(expected.positions[carrier], n);
      assert.equal(atSite(expected, n), expected.active);
      const noSupport = { ...b, delivery: { ...b.delivery, support: undefined } };
      assert.equal(advance(noSupport, command), undefined);
    }
    b = expected;
  }
  assert.equal(atSite(b, board.positions[carrier]), carrier);
  assert.ok(!overlap(b));
  return {
    steps: path.length,
    roles: board.positions.length,
    relations: board.delivery.support.pairs.length,
  };
}
export function run(probe) {
  probe(
    'B01 B02 B03 B05 B07 C01 C02 C05 C08 H01 H05 H07 J03',
    'Find a bearer, observe occlusion, verify reappearance',
    () => investigate(false),
    'correctness',
    'simulation',
  );
  probe(
    'H04 H06 B02 C02',
    'Reflect the observations and controls together',
    () => investigate(true),
    'robustness',
    'simulation',
  );
}
