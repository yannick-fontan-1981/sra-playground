import '../rs08s/observe.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
globalThis.assessTrial = (row) =>
  appendFileSync(process.env.RS_PROGRESS + '.trial', JSON.stringify(row) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts')) return mod;
    let src = String(mod.source);
    function before(tag, code) {
      assert.equal(src.split(tag).length, 2, tag);
      src = src.replace(tag, code + '\n' + tag);
    }
    before("if (use === 'no-use') return;", "globalThis.assessTrial({kind:'test',o,h,rows,remaining,use});");
    before(
      'if (p.offer.selectedAccess && (!scene',
      "globalThis.assessTrial({kind:'allowed',at:o.observation_ref,index,refs:p.route_refs,kindOfOffer:p.offer.kind,action:step.action});",
    );
    return { ...mod, source: src };
  },
});
