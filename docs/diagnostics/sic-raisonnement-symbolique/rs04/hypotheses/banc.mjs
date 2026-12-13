// Banc RS-04F, même session depuis le premier niveau et même plafond que RS-04E.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { existsSync, writeFileSync } from 'node:fs';
import { raccorderF } from './sondes.mjs';
const [mode, sortie] = process.argv.slice(2);
assert.ok(
  ['témoin', 'complet', 'sans-sonde', 'pair-prioritaire', 'sans-retour'].includes(mode) &&
    sortie &&
    !existsSync(sortie),
);
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      assert.equal(String(r.source).split(a).length, 2, a);
      r.source = String(r.source).replace(a, b);
    }
    if (url.endsWith('/revision/banc.mjs')) edit("['7','240']", "['8','240']");
    if (mode !== 'témoin') {
      if (url.endsWith('/revision/banc.mjs')) {
        edit(
          "  const { proposer, poursuivre } = await import('./pilote.mjs');",
          "  await globalThis.chargerF(); const { proposer, poursuivre } = await import('./pilote.mjs');",
        );
        edit(
          'globalThis.essayerE = (input) => proposer(input, mode, journal);',
          'globalThis.essayerE = (input) => globalThis.essayerF(input) ?? proposer(input, mode, journal);',
        );
      }
      if (url.endsWith('/sic/observed-actor-composition.ts')) raccorderF(edit);
    }
    return r;
  },
});
globalThis.chargerF = async () => {
  const { proposer, poursuivre, observer } = await import('./pilote.mjs');
  const journal = (t) => {
    writeFileSync(sortie + '.questions.json', JSON.stringify(t));
    console.log(
      mode,
      t.questions.map((q) => q.résultat?.restants.length),
      t.gestes,
      t.extractions,
    );
  };
  globalThis.essayerF = (input) => proposer(input, mode, journal);
  globalThis.suiteF = (input) => poursuivre(input, journal);
  globalThis.lireF = (h, v, r) => observer(h, v, r, journal);
};
try {
  process.argv = [process.argv[0], 'banc.mjs', 'complet', sortie];
  await import('../revision/banc.mjs');
} finally {
  hook.deregister();
  delete globalThis.chargerF;
  delete globalThis.essayerF;
  delete globalThis.suiteF;
  delete globalThis.lireF;
}
