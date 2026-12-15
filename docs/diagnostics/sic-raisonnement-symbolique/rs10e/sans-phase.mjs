// Consider every phase with the same visible marker or opening at the
// question time. Keep the observed rhythm, spatial reader and fallback.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { compatiblePhases } from '../../../../src/sic/inner-voice-histories.ts';
const file = process.env.RS_WINDOW;
const seen = new Set();
function record(type, question) {
  const text = JSON.stringify({ type, question });
  if (!seen.has(text)) appendFileSync(file + '.loss', text + '\n');
  seen.add(text);
}
globalThis.allOffsets = (cycle) => {
  const ring = cycle.positions.map((p) => p.join(','));
  const alternatives = compatiblePhases(ring, [ring[cycle.phase]]);
  if (alternatives.length > 1) record('marker', { ring, phase: cycle.phase, alternatives });
  return alternatives.map((p) => (p + ring.length - cycle.phase) % ring.length);
};
globalThis.allClocks = (cycles, t) => {
  const options = cycles.flatMap((ring) => {
    const phase = t % ring.length;
    const alternatives = compatiblePhases(ring, [ring[phase]]);
    if (alternatives.length > 1) record('clock', { ring, t, phase, alternatives });
    return alternatives.map((p) => ring.map((_, j) => ring[(j + p + ring.length - phase) % ring.length]));
  });
  return options;
};
registerHooks({
  load(url, c, n) {
    const m = n(url, c);
    let source = String(m.source);
    if (url.endsWith('/sic/marker-arrival.ts')) {
      const marker = '  const masks = new Map<string, boolean[]>();';
      assert.equal(source.split(marker).length, 2);
      source = source.replace(marker, 'const offsets = cycle ? globalThis.allOffsets(cycle):[0];' + marker);
      const hold = "commonWindow([{ start: tick, end: tick + 1, phases }], 2).status === 'ready'";
      assert.equal(source.split(hold).length, 2);
      source = source.replace(
        hold,
        "offsets.every(offset=>commonWindow([{start:tick+offset,end:tick+offset+1,phases}],2).status==='ready')",
      );
    } else if (url.endsWith('/sic/shared-arrival-timing.ts')) {
      const old = 'compareHistories(candidates,';
      assert.equal(source.split(old).length, 2);
      source = source.replace(old, 'compareHistories(globalThis.allClocks(candidates,attempted),');
    } else return m;
    return { ...m, source };
  },
});
