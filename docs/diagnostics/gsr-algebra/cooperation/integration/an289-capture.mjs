// Re-run the frozen commands, one dispatcher per game, without invoking a solver.
import catalog from './catalog.json' with { type: 'json' };
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const [raw, folder, n = '3', resume] = process.argv.slice(2);
if (!raw || !folder || !Number.isInteger(+n) || +n < 1 || +n > 16)
  throw Error('expected unpacked receipts, output, [workers] [--resume]');
mkdirSync(folder, { recursive: true });
const fork = process.argv.includes('--trial');
const policy = process.argv.includes('--policy');
if (policy && !fork) throw Error('Policy requires --trial');
const trials = fork
  ? (await import(policy ? './AN309-plans.json' : './AN292-plans.json', { with: { type: 'json' } })).default
  : null;
const queue = catalog
  .filter((g) => !fork || trials[g.code])
  .map((g) => g.code)
  .filter(
    (code) =>
      resume !== '--resume' ||
      !existsSync(join(folder, code + (policy ? '.policy.gz' : fork ? '.trial.gz' : '.gz'))),
  );
const errors = [];
await Promise.all(
  Array.from({ length: +n }, async () => {
    while (queue.length) {
      const code = queue.shift();
      try {
        await promisify(execFile)(
          process.execPath,
          [
            fileURLToPath(new URL('an-replay.mjs', import.meta.url)),
            raw,
            code,
            'AN228c',
            'active',
            '--percepts=' + folder,
            ...(fork ? ['--trial'] : []),
            ...(policy ? ['--policy'] : []),
          ],
          { windowsHide: true },
        );
        console.log(code, 'ok', queue.length);
      } catch (e) {
        errors.push(code);
        console.log(code, 'failed', e.message.slice(-1000));
      }
    }
  }),
);
if (errors.length) throw Error('capture failed ' + errors.join(','));
