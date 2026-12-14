// One real returned command under a counterfactual opening. Preserve the
// action budget at decision time, then stop the observer after that return.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const withdraw = process.env.RS_REMOVE;
assert.ok(['C13', 'C14'].includes(withdraw));
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    const file = url.split('/').at(-1);
    if (!['visible-motion-experiments.ts', 'levels.mjs'].includes(file)) return m;
    let src = String(m.source);
    const edit = (old, replacement) => {
      assert.equal(src.split(old).length, 2);
      src = src.replace(old, replacement);
    };
    if (file === 'levels.mjs') {
      edit('await agent.run(256);', 'await agent.run(1);break;');
      edit('const record={', 'const record={withdraw:"' + withdraw + '",');
    } else {
      const name = withdraw === 'C13' ? 'question' : 'objective';
      edit('const ' + name + ' = expectationFor(', 'const ' + name + ' = false && expectationFor(');
    }
    return { ...m, source: src };
  },
});
