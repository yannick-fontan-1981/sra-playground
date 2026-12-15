import '../rs08k/observe.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
globalThis.jointSample = (item) =>
  appendFileSync(process.env.RS_PROGRESS + '.joint', JSON.stringify(item) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    const edit = (a, b) => {
      const s = String(mod.source);
      assert.equal(s.split(a).length, 2);
      return { ...mod, source: s.replace(a, b) };
    };
    if (url.endsWith('/rs05k3/levels.mjs'))
      return edit('Math.min(4,board.levelCount)', 'Math.min(code==="SS10"?2:4,board.levelCount)');
    if (url.endsWith('/sic/observed-actor-composition.ts')) {
      const anchor = 'const trial=await nextMotion(study,o,rows,remaining,execution);';
      return edit(
        anchor,
        'if(study.gates?.some(g=>g.group))globalThis.jointSample({study,o,rows,remaining});' + anchor,
      );
    }
    if (url.endsWith('/sic/pressure-group-transfer.ts')) {
      const anchor = "return explainJointCondition('circuit',";
      return edit(anchor, 'globalThis.jointSample({plates,checks});' + anchor);
    }
    return mod;
  },
});
