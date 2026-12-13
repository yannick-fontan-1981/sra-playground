// Réutiliser la même estimation d'affectation sur les ordres de construction
// que RS-04C ne départageait pas. Les témoins choisissent le premier ou le plus court.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { estimer } from './chercher.mjs';
const [dossier, mode] = process.argv.slice(2);
assert.ok(['coût', 'premier', 'court', 'témoin'].includes(mode));
globalThis.départager = (m, s, choix) => {
  const lignes = choix.map((p) => ({
    p,
    coût: estimer(
      m,
      s,
      p.map((cell) => ({ type: 'déposer', site: cell, cell, entrées: [] })),
    ),
  }));
  const utiles = lignes
    .filter(({ p }) => !choix.some((q) => q.length < p.length && q.every((x) => p.includes(x))))
    .sort((a, b) => a.coût - b.coût);
  const unique = utiles.length === 1 || utiles[0]?.coût < utiles[1]?.coût;
  const courte = lignes.find((x) => x.p.length === Math.min(...choix.map((p) => p.length)));
  const décision =
    mode === 'premier' ? lignes[0] : mode === 'court' ? courte : mode === 'coût' && unique ? utiles[0] : undefined;
  console.log(JSON.stringify({ mode, possibles: lignes.length, utiles, premier: lignes[0], courte, décision }));
  return décision?.p;
};
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      assert.equal(String(r.source).split(a).length, 2, a);
      r.source = String(r.source).replace(a, b);
    }
    if (url.endsWith('/ss10/hypotheses.mjs'))
      edit(
        'trace.ambigu = choix.length > 1;',
        'trace.ambigu = choix.length > 1; if(trace.ambigu)return globalThis.départager(m,s,choix);',
      );
    if (url.endsWith('/ss10/variantes.mjs')) edit("['complet', 'sans-bca', 'sans-iv']", "['complet']");
    return r;
  },
});
try {
  process.argv = [process.argv[0], 'variantes.mjs', dossier, 'modifié'];
  await import('../ss10/variantes.mjs');
} finally {
  hook.deregister();
  delete globalThis.départager;
}
