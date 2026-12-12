// Scorer only. The transition model was checked against all actual clicks by 02.
import assert from 'node:assert/strict';
import {annotate} from '../BCA-02/reserve/controle.mjs';
import {packets} from '../BCA-02b/flux.mjs';
import {veille,touched} from './veille.mjs';

const cases=[],seen=new Set();
for(const variant of ['A','B']) {
  const prefix=[];
  let o;
  for await(const {rows,xy} of packets(new URL('../BCA-02/recus/'+variant+'-all.jsonl.gz',import.meta.url))) {
    if(!o) o=veille(rows);
    else if(rows) o.returned(rows);
    else {
      const p=o.before();
      const key=p.plan.frame;
      if(!seen.has(key)) {
        seen.add(key);
        const counts=[false,true].map(broad=>{
          let hit=0,over=0,miss=0;
          for(let x=0;x<64;x++) for(let y=0;y<64;y++) {
            const predicted=touched(p.regions,[x,y],broad)?.kind??null;
            const type=annotate(variant,[...prefix,[x,y]]).at(-1).type;
            const real=({ouverture:'open',retour:'back',soumission:'deposit'})[type]??null;
            if(real && real===predicted) hit++;
            else {
              if(predicted) over++;
              if(real) miss++;
            }
          }
          return {broad,hit,over,miss};
        });
        cases.push({variant,after:prefix.length,phase:p.phase,frame:key,
          action:p.action.kind,regions:p.regions,counts});
      }
      o.sent(xy);
      prefix.push(xy);
    }
  }
}
assert.equal(cases.length,7);
assert.ok(cases.every(c=>c.counts[1].miss===0));
console.log(JSON.stringify(cases,null,2));
