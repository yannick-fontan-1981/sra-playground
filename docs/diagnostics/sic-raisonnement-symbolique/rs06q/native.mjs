import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import { writeFileSync, existsSync } from 'node:fs';
import { palette } from '../../../../src/games/signal/draw.ts';

const [arm, out] = process.argv.slice(2);
assert.ok(['legacy', 'current', 'withdrawn', 'unresolved'].includes(arm));
if (existsSync(out)) throw Error('Existing measurement');
const sha = '2e6193848bb89ab4b8070188a0e8ac48e54542e0';
let inspect, record;
globalThis.captureQ = (fn) => {
  inspect = fn;
};
globalThis.fixtureQ = (gameCode, vertical, offset, gain) => {
  const n = vertical ? 6 : 4;
  const [lit, unlit] = vertical ? [12, 3] : [4, 2];
  const boxes = Array.from({ length: n }, (_, i) =>
    vertical ? [19, 3 + 10 * i, 9, 5] : [6 + 14 * i, 16, 9, 7],
  );
  const values = boxes.map((_, i) => (i === offset || i === n - 1 ? unlit : lit));
  const observe = () => {
    const frame = Array.from({ length: 64 }, () => Array(64).fill(5));
    for (const [i, [x, y, w, h]] of boxes.entries())
      for (let row = y; row < y + h; row++) frame[row].fill(values[i], x, x + w);
    const done = values.every((v) => v === lit);
    const state = done ? 'WIN' : 'NOT_FINISHED';
    const availableActionIds = done ? [] : [6];
    const digest = createHash('sha256')
      .update(JSON.stringify([frame, state, availableActionIds]))
      .digest('hex');
    record.push({ digest, values: values.slice() });
    return {
      gameCode,
      level: 1,
      levelCount: 1,
      levelsCompleted: +done,
      frame,
      frames: [frame],
      availableActionIds,
      palette: [...palette],
      state,
      canUndo: false,
      canSelectLevel: false,
      defaultFps: 24,
    };
  };
  return {
    observe,
    click({ x, y }) {
      const i = boxes.findIndex(([l, t, w, h]) => x >= l && x < l + w && y >= t && y < t + h);
      assert.ok(i >= 0);
      record.at(-1).input = i;
      const affected = i * gain + offset;
      if (affected < n) values[affected] = lit;
      return observe();
    },
  };
};
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    const replace = (key, value) => {
      const s = String(mod.source);
      assert.equal(s.split(key).length, 2, key);
      mod.source = s.replace(key, value);
    };
    if (url.endsWith('/rs05f/native.mjs')) {
      replace('room(code, ...config)', 'globalThis.fixtureQ(code,...config)');
      replace("solver: 'sic'", "solver:'sic',relationMode:'active'");
      replace(
        "assert.equal(actual.family, 'sic_compare_conditional_effects');",
        'assert.equal(actual.index,step.index);continue;',
      );
    }
    if (url.endsWith('/logos-engine/v6-native-runtime.ts')) {
      const p = 'this.relations?.release(this.observation,proposal,family.id,index,this.actions+1);';
      replace(p, 'globalThis.captureQ(()=>this.inspectRelations());' + p);
    }
    if (url.endsWith('/sic/visible-peer-change.ts')) {
      if (arm === 'legacy')
        mod.source = execFileSync('git', ['show', sha + ':src/sic/visible-peer-change.ts'], {
          encoding: 'utf8',
        });
      if (arm === 'withdrawn')
        replace('values, source, event, correspondence:', 'values, source, event:undefined, correspondence:');
    }
    return mod;
  },
});
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
const trials = [];
const cases =
  arm === 'unresolved'
    ? [
        [false, 1, 2, 2],
        [false, 1, 1, 3],
        [false, 1, 2, 3],
      ]
    : [
        [false, 0, 1, 2],
        [false, 1, 1, 2],
        [true, 0, 1, 2],
        [true, 2, 1, 2],
      ];
for (const [vertical, offset, gain, budget] of cases) {
  record = [];
  inspect = undefined;
  const r = await run('TEST', [vertical, offset, gain], { control: false, cap: budget });
  const { receipts, proofs } = inspect();
  const path = r.steps.map((t) => t.xy);
  const row = { vertical, offset, gain, budget, record, path, credits: r.credits, receipts, proofs };
  console.log(
    vertical,
    offset,
    gain,
    budget,
    r.credits,
    path,
    receipts.map((t) => t.result),
  );
  trials.push(row);
}
writeFileSync(out, JSON.stringify(trials, null, 2) + '\n', { flag: 'wx' });
