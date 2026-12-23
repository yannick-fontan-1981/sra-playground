// Observe public steps of the existing offline SIC benchmark. No teacher action is changed.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import { transition, flatten } from '../../../../../src/gsa/goal-conditions.mjs';
let last, beforeKey;
globalThis.recordSicExample = (code, prev, board, action, plan, index) => {
  const a = flatten(prev.frame),
    b = flatten(board.frame);
  const reset = !index || beforeKey !== a;
  const { role, effect } = transition(a, b, action, reset ? undefined : last);
  appendFileSync(
    process.argv[4] + '.steps',
    JSON.stringify({
      code,
      index,
      reset,
      role,
      effect,
      family: plan?.family ?? null,
      strategy: plan?.strategy ?? null,
      won: board.levelsCompleted > prev.levelsCompleted,
    }) + '\n',
  );
  beforeKey = b;
  last = action;
};
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/scripts/compare-source100.mjs')) {
      const s = String(r.source),
        needle = 'if (observeReturn) await observeReturn(board);';
      if (s.split(needle).length !== 2) throw Error('Unrecognized teacher');
      r.source = s.replace(
        needle,
        'globalThis.recordSicExample(code,previous,board,action,plan,issued);' + needle,
      );
    }
    if (url.includes('/src/games/') && url.endsWith('/backend.ts'))
      r.source = String(r.source).replace(
        'const seed = crypto.getRandomValues(new Uint32Array(1))[0]!;',
        'const seed = 12345;',
      );
    return r;
  },
});
