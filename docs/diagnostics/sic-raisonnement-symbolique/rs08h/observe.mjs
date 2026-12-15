import '../rs08g/observe.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
globalThis.observeRole = (kind, o, study, refs) =>
  appendFileSync(
    process.env.RS_PROGRESS + '.transfer',
    JSON.stringify({
      kind,
      source: o.observation_ref,
      gate: study?.gates?.[0] ?? study?.gate,
      gates: study?.gates,
      release: study?.release,
      from: study?.inherited,
      models: study?.candidates,
      proofs: study?.proofs,
      suspended: study?.suspended,
      position: study?.position,
      refs,
    }) + '\n',
  );
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts')) return m;
    let src = String(m.source);
    const add = (tag, more) => {
      assert.equal(src.split(tag).length, 2);
      src = src.replace(tag, tag + more);
    };
    add(
      'const trial=await nextMotion(study,o,rows,remaining,execution);',
      "if(study.inherited)globalThis.observeRole(trial?'propose':'failed',o,study);",
    );
    add(
      'const admitted=!!h.study&&!h.study.suspended&&admitMotion(h.study,step.motion,packet.frame_rows);',
      "if(h.study?.inherited)globalThis.observeRole(admitted?'guard':'reject',o,h.study,p.route_refs);",
    );
    add(
      'recordMotion(h.study,instruction,b,a,second,frames);',
      "\n if(instruction&&h.study?.inherited)globalThis.observeRole('return',a,h.study);",
    );
    return { ...m, source: src };
  },
});
