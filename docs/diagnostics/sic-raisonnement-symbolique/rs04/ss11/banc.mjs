// RS-04D. La limite et le mode de continuité restent ceux du témoin RS-04C.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { brancher } from './sondes.mjs';
import { existsSync, writeFileSync } from 'node:fs';
const [mode, sortie] = process.argv.slice(2);
assert.ok(['témoin', 'complet', 'isolé', 'neutre'].includes(mode) && sortie && !existsSync(sortie));
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      assert.equal(String(r.source).split(a).length, 2, a);
      r.source = String(r.source).replace(a, b);
    }
    if (url.endsWith('/transfert/banc.mjs')) edit("['5','240']", "['6','240']");
    if (url.endsWith('/ss10/banc.mjs')) edit('o.level_epoch >= 7', 'o.level_epoch >= 6');
    if (mode !== 'témoin') {
      brancher(url, edit);
      if (url.endsWith('/ss10/banc.mjs'))
        edit(
          "raccord = (await import('./construction.mjs')).raccorder;",
          "await globalThis.prêt();raccord = (await import('./construction.mjs')).raccorder;",
        );
    }
    return r;
  },
});
const traces = [];
globalThis.prêt = async () => {
  const { proposer } = await import('./adaptateur.mjs');
  globalThis.arbitre = (input) =>
    proposer(input, mode, (t) => {
      traces.push(t);
      writeFileSync(sortie + '.arbitrage.json', JSON.stringify(traces));
      console.log(mode, t.source, t.retenus, t.départ, t.gestes, t.extractions);
    });
};
try {
  process.argv = [process.argv[0], 'banc.mjs', 'complet', sortie, '160', '11'];
  await import('../ss10/banc.mjs');
} finally {
  hook.deregister();
  delete globalThis.arbitre;
  delete globalThis.prêt;
}
