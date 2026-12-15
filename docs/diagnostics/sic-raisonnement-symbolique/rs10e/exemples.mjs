import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
const hook = registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (url.endsWith('/sic/observed-marker-field.ts'))
      return { ...m, source: String(m.source) + '\nexport {retainMobileMarker as update};' };
    if (url.endsWith('/sic/shared-arrival-timing.ts'))
      return { ...m, source: String(m.source) + '\nexport {clockCycle as read, arrivalTicks as dates};' };
    return m;
  },
});
const { update } = await import('../../../../src/sic/observed-marker-field.ts');
const { read, dates } = await import('../../../../src/sic/shared-arrival-timing.ts');
hook.deregister();
export function track(ring, extent = 2, mirror = false, ink = 3, tag = 7) {
  const positions = [...new Set(ring)].map((v, i) => [i * (extent + 1), 0]);
  if (mirror) positions.reverse();
  const site = (v) => positions[[...new Set(ring)].indexOf(v)];
  const scene = { sites: positions.map((p) => p.join(',')), markerColor: ink, extent };
  let state = { scene },
    forecast = [];
  for (let i = 0; i < ring.length * 4; i++) {
    const [x] = site(ring[i % ring.length]);
    const frame = Array.from({ length: extent }, () => Array(positions.length * (extent + 1)).fill(0));
    for (const row of frame) row.fill(ink, x, x + extent);
    frame[0][x] = tag;
    const mobile = update(state, frame, [-1, -1], 'observed/' + i);
    assert.ok(mobile);
    state = { scene, mobile };
    if (mobile.cycle) {
      const { phase, positions: p } = mobile.cycle;
      forecast.push({
        at: i + 1,
        period: p.length,
        expected: p[(phase + 1) % p.length],
        measured: site(ring[(i + 1) % ring.length]),
      });
    }
  }
  return forecast;
}

export const samples = [true, false, true, null, null, null, true, false, true];
export function gates(values = samples) {
  const reading = read(values);
  const clock = '1,0',
    n = { clocks: new Map([[clock, {}]]), pads: new Map([['0,0', 'ground']]) };
  const cycles = Array.isArray(reading?.[0]) ? reading : [reading];
  const projection = (tick) =>
    dates(
      [
        [0, 0],
        [1, 0],
      ],
      n,
      {
        delays: { ground: tick - 1 },
        clocks: cycles.length === 1 ? { [clock]: cycles[0] } : {},
        possibleClocks: { [clock]: cycles },
      },
    )?.at(-1) ?? null;
  return { cycles, t9: projection(9), t10: projection(10), t11: projection(11), t12: projection(12) };
}
