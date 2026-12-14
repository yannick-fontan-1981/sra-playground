import '../rs08r/observe.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
globalThis.rsAccess = (kind, values) =>
  appendFileSync(process.env.RS_PROGRESS + '.access', JSON.stringify({ kind, ...values }) + '\n');
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    let s = String(mod.source);
    const add = (needle, extra) => {
      assert.equal(s.split(needle).length, 2, needle);
      s = s.replace(needle, extra + '\n' + needle);
    };
    if (url.endsWith('/sic/compartment-growth.ts')) {
      add(
        'if (measuredEpoch !== before.level_epoch) {',
        "if(!model) globalThis.rsAccess('click',{before,after,first,second,command});",
      );
      add(
        "const encounter = proposal.choice.phase === 'encounter';",
        "if(proposal.choice.phase==='encounter')globalThis.rsAccess('gate',{calibration,meter,observation,choice:proposal.choice,refs:proposal.route_refs,rows:packet.frame_rows});",
      );
      add(
        "return { admitted, reason: admitted ? 'compartment_gate_bound'",
        "if(encounter)globalThis.rsAccess('admitted',{admitted,ref:observation.observation_ref});",
      );
    } else if (url.endsWith('/sic/observed-actor-composition.ts')) {
      add(
        'const trial = newlyControlledTrial(scene,h,o);',
        "if(h.selectedAccess?.after===o.observation_ref)globalThis.rsAccess('active',{h,o,rows,remaining});",
      );
      add(
        'if (p.offer.selectedAccess && (!scene',
        "if(p.offer.selectedAccess)globalThis.rsAccess('control',{offer:p.offer,refs:p.route_refs,ref:o.observation_ref});",
      );
      add(
        "const actorMotion = p.offer.kind === 'calibrate_actor_action'",
        "if(p.offer.selectedAccess)globalThis.rsAccess('return',{b,a,first,second});",
      );
    } else return mod;
    return { ...mod, source: s };
  },
});
