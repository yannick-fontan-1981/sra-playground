// Contrast the trigger with continued action in previously admitted
// trajectories only. Count a future credit without calling it evidence
// of causal necessity for the action that preceded it.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {approved} from './semantic-choice-audit.mjs';
import {inspect} from './distill-records.mjs';
import {save,read,digest,evidence} from './harness.mjs';
import {opKey} from '../../src/gsa/factors/effects.mjs';
import {sameView,repeatAt,twoLaps} from '../../src/gsa/factors/recurring-paths.mjs';

export function measure(cohort){
  const totals={episodes:cohort.length,physical:0,host:0,completed:0,same:0,third:0,doubled:0,
    repeatedTerminal:0,drift:0,exact:0,stall:0,stuck:0,driftingCredit:0,exactCredit:0,within:0};
  const hashes=[];
  for(const {source,trace}of cohort){
    inspect(source,trace);hashes.push(trace.proof);
    const history=[];
    for(const [i,t]of trace.events.entries()){
      if(typeof t.d==='string'){totals.host++;history.length=0;continue}
      const view={w:t.w,h:t.h,pixels:t.frame,menu:t.menu.join(',')};
      const command=opKey({d:t.d,p:t.xy});
      const repeated=history.filter(q=>q.command===command&&sameView(view,q.view));
      totals.physical++;
      if(repeated.length){totals.same++;totals.repeatedTerminal+=Number(t.credit)}
      if(repeated.length>=2)totals.third++;
      const current=repeatAt(history,view,command,{flow:true});
      if(current){
        if(current.kind==='same'){
          totals.exact++;totals.exactCredit+=Number(t.credit);
          if(twoLaps(history,current.period))totals.doubled++;
          totals.stall+=Number(current.fixed);
          totals.stuck+=Number(current.fixed&&current.support>2);
        }else{
          totals.drift++;totals.driftingCredit+=Number(t.credit);
        }
        totals.within+=Number(trace.events.slice(i,i+4).some(x=>x.credit));
      }
      history.push({view,command});
      if(history.length>96)history.shift();
      if(t.credit){history.length=0;totals.completed++}
    }
  }
  return {scope:'U209n admissions, successful paths only, conditional exposure, no causal result.',
    sources:digest(hashes),totals};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const result=measure(approved()),file=evidence+'U365a-reruns.json';
  console.log(JSON.stringify(result.totals));
  if(process.argv.includes('--save'))save(file,result);
  else assert.deepEqual(read(file),result);
}
