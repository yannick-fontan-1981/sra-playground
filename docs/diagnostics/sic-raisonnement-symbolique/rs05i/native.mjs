// Two independent public scenes. Keep the real browser-agent transport,
// dispatch authorization, prefix execution and native outcomes of the F rig.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { palette } from '../../../../src/games/signal/draw.ts';

function world(code, vertical, mode) {
  let done = 0,
    active = false;
  function point(x, y) {
    return vertical ? [y, 63 - x] : [x, y];
  }
  function inverse(x, y) {
    return vertical ? [63 - y, x] : [x, y];
  }
  const wide = vertical ? 10 : 8;
  function positions() {
    return vertical ? (done ? [31, 45] : [18, 4]) : done ? [45, 31] : [4, 18];
  }
  function observe() {
    const frame = Array.from({ length: 64 }, () => Array(64).fill(0));
    function dot(x, y, c) {
      const [u, v] = point(x, y);
      frame[v][u] = c === 0 ? 0 : 1 + ((c + Number(vertical) * 4 + done * 3) % 15);
    }
    function frameBox(x, y, w, h, c) {
      for (let i = 0; i < w; i++)
        for (let j = 0; j < h; j++) if (!i || !j || i === w - 1 || j === h - 1) dot(x + i, y + j, c);
    }
    const [a, b] = positions();
    for (const left of [a, b]) {
      frameBox(left, 3, wide, 6, 1);
      const right = left === a || (done && mode === 'ambiguous');
      for (let u = 1; u < wide - 1; u++)
        for (let v = 1; v < 5; v++) {
          const glyph = vertical ? u === (right ? v : wide - 1 - v) : u === (right ? 2 : 5) || v === 3;
          dot(left + u, 3 + v, glyph ? 2 : 3);
        }
    }
    frameBox(active ? 17 : 5, 53, 7, 6, 4);
    for (let u = 0; u < 5; u++)
      for (let v = 0; v < 4; v++) {
        dot(6 + u, 54 + v, 5);
        dot(18 + u, 54 + v, 6);
      }
    if (done)
      for (const left of [12, 40])
        for (let u = 0; u < 9; u++) for (let v = 0; v < 5; v++) dot(left + u, 24 + v, left === 12 ? 7 : 8);
    return {
      gameCode: code,
      level: Math.min(done + 1, 2),
      levelCount: 2,
      levelsCompleted: done,
      frame,
      frames: [frame],
      availableActionIds: done === 2 ? [] : [6],
      state: done === 2 ? 'WIN' : 'NOT_FINISHED',
      palette: [...palette],
      canUndo: false,
      defaultFps: 24,
      canSelectLevel: false,
    };
  }
  return {
    observe,
    click({ x, y }) {
      const [i, j] = inverse(x, y),
        [a] = positions();
      if (i >= a && i < a + wide && j >= 3 && j < 9 && (!done || (active && mode !== 'refuted'))) {
        done++;
        active = false;
      } else if (done && j >= 24 && j <= 28 && [12, 40].some((l) => i >= l && i < l + 9)) {
        active = true;
      }
      return observe();
    },
  };
}
let decisions = [];
globalThis.rs05iWorld = world;
globalThis.rs05iReceipt = (p, i, b, a) => {
  decisions.push({
    key: p.actions[i].data,
    role: p.roleTest,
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
        .replace('room(code, ...config)', 'globalThis.rs05iWorld(code, ...config)')
        .replace("assert.equal(actual.family, 'sic_compare_conditional_effects');", 'continue;');
    if (url.endsWith('/logos-engine/v6-native-runtime.ts'))
      r.source = String(r.source).replace(
        "this.note({ kind: 'actual_outcome', family: prefix.family.id,",
        "globalThis.rs05iReceipt(prefix.proposal,prefix.index,before,after);this.note({ kind: 'actual_outcome', family: prefix.family.id,",
      );
    if (url.endsWith('/sic/visible-relations.ts'))
      r.source = String(r.source).replace('if (!role ||', 'if (globalThis.noTransfer || !role ||');
    return r;
  },
});
const { run } = await import('../rs05f/native.mjs');
hook.deregister();
for (const vertical of [false, true]) {
  let direct;
  for (const mode of ['normal', 'disabled', 'ambiguous', 'refuted']) {
    decisions = [];
    globalThis.noTransfer = mode === 'disabled';
    const r = await run('TEST', [vertical, mode], { control: false, cap: 9 });
    const path = decisions.map((d) => [d.level, d.key.x, d.key.y]);
    console.log({ vertical, mode, credits: r.credits, path });
    assert.deepEqual(
      path,
      r.steps.map((s) => [s.level, ...s.xy]),
    );
    if (mode === 'normal') {
      direct = path;
      assert.equal(path.length, 3);
    }
    if (mode === 'disabled') {
      assert.equal(r.credits, 2);
      assert.deepEqual(path.slice(0, 2), direct.slice(0, 2));
      assert.notDeepEqual(path[2], direct[2]);
      assert.ok(path.length > direct.length);
    }
    if (mode === 'refuted') {
      assert.equal(r.credits, 1);
      assert.deepEqual(path.slice(0, 3), direct);
      assert.ok(path.length > 3);
    }
    const used = decisions.filter((d) => d.role);
    if (mode === 'ambiguous' || mode === 'disabled') {
      assert.equal(used.length, 0);
      continue;
    }
    assert.equal(used.length, 1);
    const d = used[0],
      first = decisions.find((t) => t.credit);
    assert.equal(d.role.ref, first.before);
    assert.equal(d.role.evidence, first.after);
    assert.equal(d.role.shift.after, d.before);
    assert.deepEqual(d.role.relations, ['C25', 'C08']);
    assert.notDeepEqual(d.key, first.key);
    for (const ref of [first.before, first.after, d.role.shift.before, d.before])
      assert.ok(d.proof.includes(ref));
    assert.equal(d.credit, mode === 'normal');
    if (mode === 'normal') assert.equal(r.credits, 2);
  }
}
