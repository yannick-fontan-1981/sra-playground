import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const write = (event) => appendFileSync(process.env.RS_PROGRESS + '.study', JSON.stringify(event) + '\n');
globalThis.readStudy = (kind, o, m, step, prior, index) =>
  write({
    kind,
    source: o.observation_ref,
    prior: prior?.observation_ref,
    index,
    step,
    latest: m?.latest,
    position: m?.position,
    proofs: m?.proofs,
    models: m?.candidates,
    suspended: m?.suspended,
    reflection: m?.reflection,
    later: m?.later,
    occluded: m?.occluded,
    verified: m?.verified,
  });
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts')) return mod;
    let src = String(mod.source).replaceAll('\r', '');
    const add = (target, extra) => {
      assert.equal(src.split(target).length, 2);
      src = src.replace(target, target + extra);
    };
    add(
      'const admitted=!!h.study&&!h.study.suspended&&admitMotion(h.study,step.motion,packet.frame_rows);',
      "if(admitted)globalThis.readStudy('guard',o,h.study,step.motion,null,index);",
    );
    add(
      'recordMotion(h.study,instruction,b,a,second,frames);',
      "\n      if(instruction)globalThis.readStudy('return',a,h.study,instruction,b,index);",
    );
    return { ...mod, source: src };
  },
});
