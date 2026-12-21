import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import plans from './AN292-plans.json' with { type: 'json' };
import { readBranch } from '../../../../../src/gsa/motion-inquiry.mjs';
export async function forkTrial({ events, game, packet, hash, code, capture }) {
  const plan = plans[code],
    effects = events.filter((e) => e[0] === 'effect');
  const step = (c) => game({ type: 'action', actionId: c.id, data: c.data });
  const result = { code, plan, arms: [] };
  const commands = [plan.drive, plan.perturb];
  for (const first of commands) {
    let b = await game({ type: 'load', code, level: 1 });
    for (const [, command, , , from, to] of effects.slice(0, plan.i)) {
      assert.equal(hash(b), from);
      b = await step(command);
      assert.equal(hash(b), to);
    }
    assert.equal(hash(b), plan.from);
    assert.deepEqual(plan.drive, effects[plan.i][1]);
    const branch = [packet(b)];
    for (const command of [first, plan.drive]) {
      if (b.level !== plan.level || b.state !== 'NOT_FINISHED' || !b.availableActionIds.includes(command.id))
        break;
      b = await step(command);
      branch.push(packet(b));
    }
    if (result.arms.length === 0) assert.equal(hashOf(branch[1]), effects[plan.i][5]);
    result.arms.push(branch);
    if (result.arms.length === 2) {
      const [control, test] = result.arms.map((arm) =>
        readBranch(
          plan,
          arm.every((p) => p[2] === plan.level && p[3] === arm[0][3] && p[4] === 'NOT_FINISHED')
            ? arm.map((p) => p[0])
            : [],
        ),
      );
      if (control.state === 'visible' && test.state === 'visible' && !control.separate && test.separate)
        for (const id of branch[0][5])
          if (id >= 1 && id <= 5 && !commands.some((c) => c.id === id)) commands.push({ id });
    }
  }
  writeFileSync(join(capture, code + '.trial.gz'), gzipSync(JSON.stringify(result)));
  function hashOf([frame, frames, level, levelsCompleted, state, availableActionIds]) {
    return hash({ frame, frames, level, levelsCompleted, state, availableActionIds });
  }
}
