// Isolated test instrumentation, never loaded by the autonomous campaigns.
import { registerHooks } from 'node:module';
if (process.env.SIC_REPLAY_CHILD === '1') {
  const interventions = {
    roles: ['autonomous.ts', 'offer(this.roles.predict(b));', ''],
    cycles: ['autonomous.ts', 'offer(this.cycles(b));', ''],
    coupling: ['autonomous.ts', 'offer(this.twin.predict(b));', ''],
    split: ['contingency.ts', 'if (!rank.wins', 'if (rank.branches > 1) return; if (!rank.wins'],
  };
  const [file, anchor, alt] = interventions[process.env.A11_OMIT];
  let hit = false;
  registerHooks({
    load(url, ctx, next) {
      const result = next(url, ctx);
      if (url.endsWith('/gsa/' + file)) {
        if (String(result.source).split(anchor).length !== 2) throw Error('Unrecognized source');
        result.source = String(result.source).replace(anchor, alt);
        hit = true;
      }
      return result;
    },
  });
  process.on('exit', () => {
    if (!hit) process.exitCode = 1;
  });
}
