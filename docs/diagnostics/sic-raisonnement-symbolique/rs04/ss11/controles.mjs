// Contrôles postérieurs au gel. Modifier uniquement le classement ou
// l'application de l'avis, sans toucher aux gestes admis par le jeu.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const [, , fichier, mode, ...cas] = process.argv;
assert.ok(['tous', 'double-compte'].includes(mode));
const hook = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    function edit(a, b) {
      assert.equal(String(r.source).split(a).length, 2, a);
      r.source = String(r.source).replace(a, b);
    }
    if (url.endsWith('/ss11/variantes.mjs')) {
      const a = String(r.source).match(/\[\s*'complet',\s*'isolé',\s*'neutre'\s*\]/);
      assert.ok(a);
      edit(a[0], JSON.stringify([mode]));
    }
    if (url.endsWith('/ss11/arbitrer.mjs') && mode === 'tous') {
      edit(
        "if (avis.propose.keep.includes('accès')) candidats.push(effets);",
        'if (conditions.liens && conditions.stock && conditions.exclusivité) candidats.push(effets);',
      );
    }
    if (url.endsWith('/ss11/chercher.mjs') && mode === 'double-compte') {
      edit('disponibles.filter((p) => p !== n),', 'disponibles,');
    }
    return r;
  },
});
try {
  process.argv = [process.argv[0], 'variantes.mjs', fichier, ...cas];
  await import('./variantes.mjs');
} finally {
  hook.deregister();
}
