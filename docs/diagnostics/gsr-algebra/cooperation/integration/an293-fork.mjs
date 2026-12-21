import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import plans from './AN292-plans.json' with { type: 'json' };
import { readBranch, revisePair } from '../../../../../src/gsa/motion-inquiry.mjs';
export async function forkTrial({
  events,
  game,
  packet,
  hash,
  code,
  capture,
  extended = false,
  policy = false,
}) {
  const plan = policy
      ? (await import('./AN309-plans.json', { with: { type: 'json' } })).default[code]
      : plans[code],
    effects = events.filter((e) => e[0] === 'effect');
  const step = (c) => game({ type: 'action', actionId: c.id, data: c.data });
  const result = { code, plan, arms: [] };
  const commands = [plan.drive, plan.perturb];
  const sequences = commands.map((c) => [c, plan.drive]);
  for (const sequence of sequences) {
    let b = await game({ type: 'load', code, level: 1 });
    for (const [, command, , , from, to] of effects.slice(0, plan.i)) {
      assert.equal(hash(b), from);
      b = await step(command);
      assert.equal(hash(b), to);
    }
    assert.equal(hash(b), plan.from);
    assert.deepEqual(plan.drive, effects[plan.i][1]);
    const branch = [packet(b)];
    for (const command of sequence) {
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
      if (policy) {
        const matched =
          revisePair(control, test).unconditional === 'refuted' ||
          (!plan.contained && revisePair(control, test, true).unconditional === 'refuted');
        if (matched) {
          result.restore = [];
          for (const id of branch[1][5])
            if (id >= 1 && id <= 5) {
              result.restore.push(id);
              if (extended) {
                result.pairs ??= [];
                for (const last of branch[1][5])
                  if (last >= 1 && last <= 5) {
                    sequences.push([plan.perturb, { id }, { id: last }, plan.drive]);
                    result.pairs.push([id, last]);
                  }
              } else sequences.push([plan.perturb, { id }, plan.drive]);
            }
        }
      } else if (
        control.state === 'visible' &&
        test.state === 'visible' &&
        !control.separate &&
        test.separate
      )
        for (const id of branch[0][5])
          if (id >= 1 && id <= 5 && !commands.some((c) => c.id === id)) sequences.push([{ id }, plan.drive]);
    }
  }
  writeFileSync(
    join(capture, code + (extended ? '.extended.gz' : policy ? '.policy.gz' : '.trial.gz')),
    gzipSync(JSON.stringify(result)),
  );
  function hashOf([frame, frames, level, levelsCompleted, state, availableActionIds]) {
    return hash({ frame, frames, level, levelsCompleted, state, availableActionIds });
  }
}
