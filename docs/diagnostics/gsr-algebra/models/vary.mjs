// Optional native study on synchronous public backends. The regular replay
// harness still owns all actions. Neither the solver nor the game is patched.
import { registerHooks } from 'node:module';
import { sourceInterface } from '../../../../scripts/sic-study-source-interface.mjs';

if (process.env.SIC_REPLAY_CHILD === '1') {
  const variant = process.env.M06_INTERFACE;
  if (!['palette', 'reflection', 'controls', 'palette-controls'].includes(variant))
    throw Error('Missing interface variation');
  globalThis.varyNativeInterface = (backend) => sourceInterface(backend, variant);
  registerHooks({
    load(url, context, next) {
      const r = next(url, context);
      if (url.endsWith('/runtime/native-game-dispatcher.ts')) {
        const src = String(r.source),
          call = 'const observation = await backend.dispatch({ ...request, code });';
        if (src.split(call).length !== 2) throw Error('Native dispatch boundary has changed');
        r.source = src.replace(call, 'backend = globalThis.varyNativeInterface(backend); ' + call);
      }
      return r;
    },
  });
}
