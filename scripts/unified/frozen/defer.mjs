// Local test only. Compare a first probe for an unknown view to the
// evidence for a recently verified revision. No game state is copied.
// Observe only the predictions actually sent and their returned verdicts.
import {registerHooks} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
export function intervention(s){
  assert.equal(createHash('sha256').update(s).digest('hex'),'c23d983d57d76cecb8038ead57cd7ec38aed06fdb8b3e0343ed98fdafd6ac792');
  return s.replace('const observed = new Set();',`
  const observed = new Set();
  const streak = new Map();
  let supported=false, previous=false;`)
  .replace('observed.clear();',`observed.clear();
      previous=supported;
      supported=false;
      streak.clear();`)
  .replace('const { action, verify, trace } = p;',`const { action, verify, trace } = p;
        // At a boundary, let the ordinary pilot make its own fresh choice
        // if the competing suggestion only probes an unobserved view.
        if (first && previous && trace.hypothesis==='change-view') continue;`)
  .replace('return pilot.feedback(next);',`const verdict=await pilot.feedback(next);
        if (vote.prediction && vote.induction?.revision){
          const n=streak.get(vote.strategy)??0;
          if (won && verdict==='credit') supported=(n>=2);
          streak.set(vote.strategy,verdict==='confirmed'?n+1:0);
        }
        return verdict;`);
}
if(process.send)registerHooks({load(url,ctx,next){
 const r=next(url,ctx);
 if(!url.endsWith('/src/gsa/composition.mjs'))return r;
 return {...r,source:intervention(String(r.source).replaceAll('\r\n','\n'))};
}});