// Instrument the native outcome after execution. Only the experimental
// intervention changes a decision input, at one revision in level one.
import { registerHooks } from 'node:module';
import { appendFileSync } from 'node:fs';
import assert from 'node:assert/strict';

let index=0;
globalThis.readBoundary = (memory) => process.env.MASK_BOUNDARY==='1' && index===6 ? undefined : memory;
globalThis.outcome = (p, i, b, a) => {
  index++;
  appendFileSync(process.env.RECEIPTS,JSON.stringify({
    index, key:p.actions[i].data, level:b.level_epoch, test:p.boundaryTest, proof:p.question?.hypothesis_refs,
    credit:a.levels_completed>b.levels_completed, ref:b.observation_ref, after:a.observation_ref,
  })+'\n');
};
if (process.env.SIC_REPLAY_CHILD==='1') registerHooks({load(url,ctx,next){
  const r=next(url,ctx);
  function replace(key, replacement){
    const s=String(r.source);
    assert.equal(s.split(key).length,2);
    r.source=s.replace(key,replacement);
  }
  if(url.endsWith('/logos-engine/v6-native-runtime.ts')){
    const key="this.note({ kind: 'actual_outcome', family: prefix.family.id,";
    replace(key,'globalThis.outcome(prefix.proposal,prefix.index,before,after);'+key);
  }
  if(url.endsWith('/sic/public-input-exploration.ts') && process.env.MASK_BOUNDARY==='1')
    replace('testBoundary(memory?.boundary,','testBoundary(globalThis.readBoundary(memory?.boundary),');
  return r;
}});
