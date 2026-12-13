import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { palette } from '../../../../src/games/signal/draw.ts';

function world(code, variant, mode) {
  const values = variant
    ? [
        [14, 10],
        [4, 13],
      ]
    : [
        [2, 3],
        [11, 12],
      ];
  const size = variant ? 13 : 9;
  const coords = variant ? [22, 43] : [4, 21];
  const y = variant ? 12 : 4;
  let index = 0;
  const history = new Set([index]);
  const pairs = values[0].flatMap((a) => values[1].map((b) => [a, b]));
  function observe() {
    const frame = Array.from({ length: 64 }, () => Array(64).fill(5));
    function rect(x, y, w, h, c) {
      for (let i = y; i < y + h; i++) frame[i].fill(c, x, x + w);
    }
    coords.forEach((x, i) => {
      rect(x, y, size, size, 1);
      rect(x + 1, y + 1, size - 2, size - 2, pairs[index][i]);
      values[i].forEach((v, k) => rect(x + 1 + k * 5, y + size + 2, 2, 2, v));
    });
    pairs.forEach(([a, b], k) => {
      const x = 3 + k * 13;
      rect(x, 42, 6, 3, k === index ? 7 : history.has(k) ? 8 : 9);
      frame[43].splice(x + 1, 4, 6, a, 6, b);
    });
    const done = history.size === 4;
    return {
      gameCode: code,
      level: 1,
      levelCount: 1,
      levelsCompleted: +done,
      frame,
      frames: [frame],
      availableActionIds: done ? [] : [6],
      state: done ? 'WIN' : 'NOT_FINISHED',
      palette: [...palette],
      canUndo: false,
      defaultFps: 24,
      canSelectLevel: false,
    };
  }
  return {
    observe,
    click({ x, y: row }) {
      const side = coords.findIndex((left) => x >= left && x < left + size && row >= y && row < y + size);
      if (side !== -1) {
        const both = mode === 'ambiguous' || (mode === 'refuted' && history.size >= 2);
        index ^= both ? 3 : 2 >> side;
        history.add(index);
      }
      return observe();
    },
  };
}
let decisions = [];
globalThis.rs05jWorld = world;
globalThis.rs05jReceipt = (p, i, b, a) => {
  decisions.push({
    key: p.actions[i].data,
    role: p.dependence,
    proof: p.question?.hypothesis_refs,
    before: b.observation_ref,
    after: a.observation_ref,
    level: b.level_epoch,
    credit: a.levels_completed > b.levels_completed,
  });
};
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/rs05f/native.mjs'))
      r.source = String(r.source)
        .replace('room(code, ...config)', 'globalThis.rs05jWorld(code, ...config)')
        .replace("assert.equal(actual.family, 'sic_compare_conditional_effects');", 'continue;');
    if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
      r.source = String(r.source).replace(
        "this.note({ kind: 'actual_outcome', family: prefix.family.id,",
        "globalThis.rs05jReceipt(prefix.proposal,prefix.index,before,after);this.note({ kind: 'actual_outcome', family: prefix.family.id,",
      );
    if (url.endsWith('/sic/selective-dependence.ts'))
      r.source = String(r.source).replace('if (!fact ||', 'if (globalThis.noTransfer || !fact ||');
    return r;
  },
});
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
for (const variant of [false, true]) {
  for (const mode of ['normal', 'disabled', 'ambiguous', 'refuted']) {
    decisions = [];
    globalThis.noTransfer = mode === 'disabled';
    const r = await run('TEST', [variant, mode], { control: false, cap: 10 });
    const used = decisions.filter((d) => d.role);
    console.log(
      variant,
      mode,
      r.credits,
      decisions.map((d) => [d.key.x, d.key.y, !!d.role]),
    );
    assert.deepEqual(
      decisions.map((d) => [d.key.x, d.key.y]),
      r.steps.map((s) => s.xy),
    );
    if (mode === 'disabled' || mode === 'ambiguous') {
      assert.equal(used.length, 0);
      continue;
    }
    const d = used[0];
    assert.ok(d);
    const prior = decisions[decisions.indexOf(d) - 1];
    assert.equal(d.role.fact.before, prior.before);
    assert.equal(d.role.fact.after, prior.after);
    assert.equal(d.before, prior.after);
    assert.ok(d.proof.includes(prior.before) && d.proof.includes(prior.after));
    assert.equal(d.role.action, 'ACTION6:' + d.key.x + ',' + d.key.y);
    assert.deepEqual(d.role.relations, ['C08', 'C25', 'C13']);
    if (mode === 'normal') {
      assert.equal(r.credits, 1);
      assert.equal(used.length, 2);
    }
    if (mode === 'refuted') {
      assert.equal(d.credit, false);
      assert.equal(used.length, 1);
    }
  }
}
