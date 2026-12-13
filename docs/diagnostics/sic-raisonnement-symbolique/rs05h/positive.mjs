// Calibration outside the 111 games. Reuse the exact counters from the child.
import { registerHooks } from 'node:module';
import { writeFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const [dest, game, levels] = process.argv.slice(2);
const file = new URL('./audit.mjs', import.meta.url);
process.env.SIC_REPLAY_CHILD = '1';
const once = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url === file.href)
      r.source = String(r.source).replace('const audit = {', 'const audit = globalThis.calibration = {');
    return r;
  },
});
await import(file.href);
once.deregister();
process.argv.splice(2, 3, dest, 'full', levels, game);
const budget = registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/rs05h/run.mjs'))
      r.source = String(r.source).replace('actionsPerLevel: 150,', 'actionsPerLevel: 240,');
    return r;
  },
});
await import('./run.mjs');
budget.deregister();
const { counts, credit } = JSON.parse(readFileSync(dest));
const { checks, tickets, returns, positive } = globalThis.calibration;
assert.ok(returns > 0);
const report = { game, counts, credit, returns, checks, positive, tickets };
writeFileSync(dest + '.audit.json', JSON.stringify(report, null, 2) + '\n');
console.log(report);
