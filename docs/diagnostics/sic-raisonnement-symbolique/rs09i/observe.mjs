import '../rs09d/observe.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';

registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/observed-actor-composition.ts')) return mod;
    let s = String(mod.source).replaceAll('\r', '');
    const before = (key, add) => {
      assert.equal(s.split(key).length, 2, key);
      s = s.replace(key, add + '\n' + key);
    };
    before(
      'const interrupted=maintenance?.watch?',
      `if(reason&&'signal' in reason)globalThis.field9d('signal',{before:b.observation_ref,ref:a.observation_ref,reason,step:step.relay,actual:relayPose(after,h),proceed,output:after.tiles.get(decodeCell(reason.signal.output))?.pixels,marks:reason.signal.sites.map(p=>after.tiles.get(decodeCell(p))?.pixels)});`,
    );
    before(
      'const risk = h.relayField?.access',
      `if(jointSignal(h.relayField))globalThis.field9d('ready',{ref:o.observation_ref,reason:jointSignal(h.relayField),next:h.relay?.[0],pose:relayPose(scene,h)});`,
    );
    return { ...mod, source: s };
  },
});
