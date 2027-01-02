import test from 'node:test';
import assert from 'node:assert/strict';
import {certify,cohort,environment} from '../../scripts/unified/relational/conditional-diversion.mjs';
import {mark} from '../../scripts/unified/relational/stock-draw.mjs';
test('four worlds share pixels through the step before the deposit and separate after it',()=>{
  for(let k=0;k<12;k++){
    const cards=cohort(k.toString(16).padStart(40,'0'));
    for(let i=0;i<cards.length;i+=4){
      const group=cards.slice(i,i+4);
      const forecasts=group.map(card=>{
        const r=certify(card),g=environment(card);
        let s=g.start;
        const prefix=[];
        for(let j=0;j<r.first;j++){
          prefix.push(mark(g.frame(s)));
          s=g.move(s,{d:4});
        }
        return {prefix,after:mark(g.frame(s)),possible:r.reachable};
      });
      for(const f of forecasts)assert.deepEqual(f.prefix,forecasts[0].prefix);
      assert.equal(new Set(forecasts.map(t=>t.after)).size,4);
      assert.equal(forecasts.filter(t=>t.possible).length,3);
    }
  }
});
