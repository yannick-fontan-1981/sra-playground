// Paired simulator control. Change only the old beam bounds in this process.
// No access to game state beyond the public initial observation.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import { createDim4Backend } from '../../../../../src/games/dim4/backend.ts';

const legacy = 'gestures: 128, nodes: 4096, width: 64';
const current = 'gestures: 128, nodes: 9216, width: 112';
// Two roles, four directions per ordinary expansion. Round in its favour.
const cap = Number(process.argv[2]);
assert(!process.argv[2] || (Number.isSafeInteger(cap) && cap > 0));
const bounds = cap ? 'gestures: 128, nodes: ' + Math.ceil(cap / 8) + ', width: 1024' : current;
let patched = 0;
registerHooks({ load(url, ctx, next) {
  const r = next(url, ctx);
  if (url.endsWith('/sic/context-support.ts')) {
    const s = String(r.source);
    assert.equal(s.split(legacy).length, 2);
    assert.equal(s.split(current).length, 2);
    r.source = s.replace(legacy, bounds);
    patched++;
  }
  return r;
}});
const { advance, readBoard } = await import('../../../../../src/sic/context-board.ts');
const { planSupports, planStances } = await import('../../../../../src/sic/context-support.ts');
assert.equal(patched, 1);
const { frame } = createDim4Backend().dispatch({ type: 'load', code: 'DIM4', level: 1 });
const b = readBoard(frame);
assert(b?.delivery?.support);
assert.equal(b.positions.length, 2);
const calls = {};
for (const search of [planSupports, planStances]) {
  let probes = 0;
  const result = await search(b, (s, step) => { probes++; return advance(s, step); });
  calls[search.name] = { probes, steps: result?.steps?.length ?? null, ...result?.stance };
}
console.log(JSON.stringify({ frame: createHash('sha256').update(JSON.stringify(frame)).digest('hex'),
  legacyLimits: bounds, stanceLimits: current, calls }, null, 2));
