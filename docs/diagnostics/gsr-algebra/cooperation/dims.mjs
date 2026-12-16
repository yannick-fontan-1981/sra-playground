// Test-only adapter for a separately versioned native backend.
// The ordinary chronological runner still authorizes and records every command.
import { registerHooks } from 'node:module';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const url = pathToFileURL(resolve(process.env.DIMS_ROOT, 'src/games/dims/backend.ts')).href;
  registerHooks({
    load(id, context, next) {
      const result = next(id, context);
      if (!id.endsWith('/runtime/native-game-dispatcher.ts')) return result;
      const src = String(result.source),
        anchor = 'switch (code) {';
      if (src.split(anchor).length !== 2) throw Error('Native dispatch boundary has changed');
      result.source = src.replace(
        anchor,
        anchor +
          `
        case 'DIMS': {
          const { createDimsBackend } = await import(${JSON.stringify(url)});
          backend = createDimsBackend();
          break;
        }`,
      );
      return result;
    },
  });
}
