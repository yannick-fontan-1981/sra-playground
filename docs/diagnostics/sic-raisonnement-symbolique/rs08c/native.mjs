import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const cut = !!process.env.RS_CUT_TRACE;
if (cut) await import('../rs08b/cut.mjs');
else await import('../rs05o/native.mjs');
globalThis.recordGate = (entry) => appendFileSync(process.env.RS_QUESTIONS, JSON.stringify(entry) + '\n');
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (!cut && url.endsWith('/scripts/check-sic-chronological.mjs')) {
      const src = String(r.source),
        at = "process.send({ kind:'command-applied'";
      assert.equal(src.split(at).length, 2);
      return {
        ...r,
        source: src.replace(at, 'globalThis.recordGate({effect:effects.at(-1),at:effects.length});' + at),
      };
    }
    if (!url.endsWith('/sic/inventory-access.ts')) return r;
    let s = String(r.source);
    function insert(at, token) {
      assert.equal(s.split(at).length, 2);
      s = s.replace(at, at + token);
    }
    insert(
      'only.step, actual, after);',
      `
 globalThis.recordGate({handoff:true,source:before.observation_ref,after:after.observation_ref,issued:command.action_ref,from:position.at,to:actual.at,held:actual.held,energy:actual.energy,route:inventoryRoute?.route[0]?.input,evidence:inventoryRoute?.evidence});`,
    );
    insert(
      'const position = verifyInventoryReturn(local.scene, local.position, next, before, after, first, second);',
      `
 if(next.kind==='unlock'||proposal.access?.length || ${cut})
 globalThis.recordGate({source:before.observation_ref,after:after.observation_ref,kind:next.kind,issued:next.input,from:local.position.at,to:position?.at,energy:position?.energy,access:proposal.access,evidence:proposal.route_refs});`,
    );
    return { ...r, source: s };
  },
});
