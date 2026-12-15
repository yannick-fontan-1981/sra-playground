import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const out = process.env.RS_PROGRESS + '.effects';
globalThis.sampleEffects = (value) => appendFileSync(out, JSON.stringify(value) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts') && !url.endsWith('/rs05k3/levels.mjs'))
      return mod;
    let src = String(mod.source).replaceAll('\r', '');
    const replace = (key, value) => {
      assert.equal(src.split(key).length, 2, key);
      src = src.replace(key, value);
    };
    if (url.endsWith('/rs05k3/levels.mjs')) {
      const key = 'stamp(tickets,[ticket.observationRef,';
      replace(
        key,
        "if(ticket.actionIndex===0)globalThis.sampleEffects({kind:'refs',at:ticket.observationRef,refs:s.proposal?.route_refs});\n" +
          key,
      );
      if (process.env.RS_TARGET)
        replace('const target=board.levelCount;', 'const target=Number(process.env.RS_TARGET);');
    } else {
      const sample =
        'const pendingGate=h.pendingGate?.reference===b.observation_ref?h.pendingGate:undefined;';
      replace(
        sample,
        `if(h.study?.handovers?.length)globalThis.sampleEffects({kind:'motion',before:b.observation_ref,after:a.observation_ref,frames:frames.length,watches:h.study.handovers});\n` +
          sample,
      );
      const mark = 'const interrupted=maintenance?.watch?';
      replace(
        mark,
        `if(maintenance?.watch)globalThis.sampleEffects({kind:'exchange',before:b.observation_ref,after:a.observation_ref,frames:frames.length,watches:[maintenance.watch]});\n` +
          mark,
      );
    }
    return { ...mod, source: src };
  },
});
