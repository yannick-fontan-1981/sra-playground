import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
globalThis.logContact = (row) =>
  appendFileSync(process.env.RS_PROGRESS + '.contact', JSON.stringify(row) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts')) return mod;
    let s = String(mod.source);
    function before(tag, code) {
      assert.equal(s.split(tag).length, 2);
      s = s.replace(tag, code + '\n' + tag);
    }
    before(
      'if(sequence){\n          const active=study.inks',
      "if(study.corner)globalThis.logContact({kind:'decision',o,rows,study,remaining,sequence});",
    );
    before(
      "return {admitted,reason:admitted?'observed_actor_and_cargo_pose':'changed_actor_or_cargo_pose'};",
      "if(step.motion.contact||h.study?.contactResult)globalThis.logContact({kind:'guard',ref:o.observation_ref,admitted,index,step:step.motion,refs:p.route_refs});",
    );
    before(
      'const pendingGate=h.pendingGate?.reference===b.observation_ref?h.pendingGate:undefined;',
      "if(instruction?.contact||instruction&&h.study?.contactResult)globalThis.logContact({kind:'effect',a,b,study:h.study,rows:second,frames:instruction.contact?.cost===1?frames:undefined});",
    );
    return { ...mod, source: s };
  },
});
