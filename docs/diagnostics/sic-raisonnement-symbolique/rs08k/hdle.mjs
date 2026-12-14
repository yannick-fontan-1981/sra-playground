// HDLE was not in the RS-08J checkout. Mount the main dispatcher and
// game only, keeping the solver on the archived revision under test.
import '../rs08d/native.mjs';
import { registerHooks } from 'node:module';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const root = pathToFileURL(resolve(process.argv[2]) + '/');
registerHooks({
  resolve(id, ctx, next) {
    if (id.endsWith('/src/runtime/native-game-dispatcher.ts'))
      return next(new URL('src/runtime/native-game-dispatcher.ts', root).href, ctx);
    return next(id, ctx);
  },
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (url.includes('/src/sic/') && url.endsWith('.ts'))
      return { ...m, source: readFileSync(new URL('src/sic/' + url.split('/src/sic/')[1], root), 'utf8') };
    if (url.endsWith('/rs05k3/levels.mjs'))
      return {
        ...m,
        source: String(m.source)
          .replace("'SS15','PRSM'].includes(code)", "'SS15','PRSM','HDLE'].includes(code)")
          .replace("const revision=git('rev-parse','HEAD');", "const revision=git('rev-parse','8bb948de5');"),
      };
    return m;
  },
});
