// Banc RS-04E, même session depuis le premier niveau et même plafond que RS-04D.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { existsSync, writeFileSync } from 'node:fs';
import { reprise } from './sondes.mjs';
const [mode, sortie] = process.argv.slice(2);
assert.ok(
  ['témoin', 'complet', 'sans-révision', 'sans-réaffectation', 'libre'].includes(mode) &&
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
    if (url.endsWith('/ss11/banc.mjs')) edit("['6','240']", "['7','240']");
    if (mode !== 'témoin') {
      if (url.endsWith('/ss11/banc.mjs')) {
        edit(
          "  const { proposer } = await import('./adaptateur.mjs');",
          "  await globalThis.chargerE(); const { proposer } = await import('./adaptateur.mjs');",
        );
        edit('proposer(input, mode, (t) => {', 'globalThis.essayerE(input) ?? proposer(input, mode, (t) => {');
      }
      if (url.endsWith('/sic/observed-actor-composition.ts')) reprise(edit);
    }
    return r;
  },
});
globalThis.chargerE = async () => {
  const { proposer, poursuivre } = await import('./pilote.mjs');
  const journal = (t) => {
    writeFileSync(sortie + '.revision.json', JSON.stringify(t));
    console.log(mode, t.source, t.sonde, t.gestes, t.extractions);
  };
  globalThis.essayerE = (input) => proposer(input, mode, journal);
  globalThis.poursuivre = (input) => poursuivre(input, journal);
};
try {
  process.argv = [process.argv[0], 'banc.mjs', 'complet', sortie];
  await import('../ss11/banc.mjs');
} finally {
  hook.deregister();
  delete globalThis.chargerE;
  delete globalThis.essayerE;
  delete globalThis.poursuivre;
}
