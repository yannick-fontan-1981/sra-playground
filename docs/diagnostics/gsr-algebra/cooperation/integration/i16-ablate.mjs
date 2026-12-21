// Diagnostic preload. Disable only the learned comparison, never the observer
// or the dispatcher. Use with GSA_I16=1, arm base, in a fresh output folder.
import { registerHooks } from 'node:module';
if (process.env.SIC_REPLAY_CHILD === '1') {
  let changed = false;
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      if (url.endsWith('/gsa-pilot.ts')) {
        const anchor = 'if (contrasts.size === 1)';
        if (String(result.source).split(anchor).length !== 2) throw Error('Missing comparison');
        result.source = String(result.source).replace(anchor, 'if (false)');
        changed = true;
      }
      return result;
    },
  });
  process.on('exit', () => {
    if (!changed) process.exitCode = 1;
  });
}
