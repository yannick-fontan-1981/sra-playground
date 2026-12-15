// Essai natif séparé. Conserver l'historique et soumettre une seule
// occurrence à la même règle pour toutes les pistes de position.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
globalThis.omitSecond = (source, first, second) => {
  appendFileSync(process.env.RS_TIMING + '.withdrawn', JSON.stringify({ source, first, second }) + '\n');
  return first;
};
registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/inner-voice-windows.ts')) return mod;
    const s = String(mod.source),
      key = 'pair(begin + i), pair(begin + i + period)';
    assert.equal(s.split(key).length, 2);
    return { ...mod, source: s.replace(key, 'globalThis.omitSecond(source, ' + key + ')') };
  },
});
