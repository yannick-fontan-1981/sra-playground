import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';
const file = process.env.RS_WINDOW;
process.env.RS_TIMING = file + '.timing';
await import('../rs09l/observer.mjs');
const record = (name, data) => appendFileSync(file + '.' + name, JSON.stringify(data) + '\n');
globalThis.trackReadings = (source, history, period, phases) =>
  record('markers', { source, history, period, phases });
globalThis.phaseClocks = (samples, cycles) => record('clocks', { samples, cycles });
const forecasts = new Set();
globalThis.estimateOpening = (candidates, attempted, result) => {
  const key = JSON.stringify([candidates, attempted, result.value]);
  if (forecasts.has(key)) return;
  forecasts.add(key);
  record('openings', { candidates, attempted, at: result.value ?? null });
};
registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    let source = String(m.source);
    function hook(loc, insert) {
      assert.equal(source.split(loc).length, 2, loc);
      source = source.replace(loc, insert + loc);
    }
    if (url.endsWith('/sic/inner-voice-windows.ts'))
      hook('const prediction = compareHistories', 'globalThis.trackReadings(source,history,period,phases);');
    else if (url.endsWith('/sic/shared-arrival-timing.ts')) {
      const line = 'return periodicHistories(samples, Math.floor(samples.length / 2));';
      assert.equal(source.split(line).length, 2);
      source = source.replace(
        line,
        'const periods=periodicHistories(samples,Math.floor(samples.length/2));globalThis.phaseClocks(samples,periods);return periods;',
      );
      hook("return result.status === 'common'", 'globalThis.estimateOpening(candidates,attempted,result);');
    } else return m;
    return { ...m, source };
  },
});
