import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
// Pilot. Sum squared distances to visible target centres. No access to action feedback.
registerHooks({
  load(url, ctx, next) {
    const r = next(url, ctx);
    if (url.endsWith('/sic/slot-permutation.ts')) {
      const src = String(r.source),
        token = 'const unmeasured = prioritizeTrials(tracks, size, controls, local.models);';
      assert.equal(src.split(token).length, 2);
      r.source = src.replace(
        token,
        `const distance = ({key:[x,y]})=>targetSlots.reduce((sum,k)=>sum+(2*x-2*positions[k][0]-size+1)**2+(2*y-2*positions[k][1]-size+1)**2,0);
 const unmeasured = prioritizeTrials(tracks,size,[...controls].sort((a,b)=>distance(a)-distance(b)),local.models);`,
      );
    }
    return r;
  },
});
