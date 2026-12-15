import '../rs08o/observe.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
globalThis.captureReuse = (row) =>
  appendFileSync(process.env.RS_PROGRESS + '.reuse', JSON.stringify(row) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts')) return mod;
    let src = String(mod.source);
    function before(tag, addition) {
      assert.equal(src.split(tag).length, 2);
      src = src.replace(tag, addition + '\n' + tag);
    }
    before(
      'const trial=await nextMotion(study,o,rows,remaining,execution);',
      "if(study.projection?.replacement)globalThis.captureReuse({kind:'before',h,o,rows,remaining});",
    );
    before(
      'if(sequence){\n          const active=study.inks',
      "if(study.projection?.replacement)globalThis.captureReuse({kind:'proposed',ref:o.observation_ref,motion:sequence?.[0],initial:!!trial});",
    );
    before(
      "return {admitted,reason:admitted?'observed_actor_and_cargo_pose':'changed_actor_or_cargo_pose'};",
      "if(step.motion.reuse)globalThis.captureReuse({kind:'guard',admitted,ref:o.observation_ref,motion:step.motion,refs:p.route_refs});",
    );
    before(
      'const pendingGate=h.pendingGate?.reference===b.observation_ref?h.pendingGate:undefined;',
      "if(instruction?.reuse)globalThis.captureReuse({kind:'return',b,a,rows:second,position:h.study?.position,suspended:h.study?.suspended});",
    );
    return { ...mod, source: src };
  },
});
