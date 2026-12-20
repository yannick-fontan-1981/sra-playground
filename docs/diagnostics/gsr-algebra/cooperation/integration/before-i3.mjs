// Only for controls on the I3 tree. Keep the historical perception
// measurement and the native baseline on the pre-I3 sources.
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';

export function beforeI3() {
  const changed = ['context-delivery', 'context-route', 'coupled-motion', 'stance-requirements'];
  return registerHooks({
    load(url, ctx, next) {
      const r = next(url, ctx);
      const file = changed.find((name) => url.endsWith('/sic/' + name + '.ts'));
      if (file)
        r.source = execFileSync(
          'git',
          ['show', '44c4defa79e1bbb84bb2ef95a246758a59d81425:src/sic/' + file + '.ts'],
          { encoding: 'utf8' },
        );
      return r;
    },
  });
}
