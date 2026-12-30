import assert from 'node:assert/strict';
import {loadApproved} from './review-plans.mjs';
import {alerts} from './stalled-course.mjs';
import {digest,save} from './harness.mjs';
const studies=[
  ['cohort','choiceprior','combined'],
  ['cohort','choiceprior','keyscadb'],
  ['anchored','anchoredcontrols','keyscadb'],
  ['anchored','anchoredcontrols','keysbcda'],
  ['dualcontrols','jointcontrolswithoutcoverageinputs','native']
];
const counter=()=>({total:0,early:0,remaining:0});
const group=()=>({episodes:0,actions:0,restored:0,openReturn:counter(),released:counter(),either:counter(),both:counter()});
const rows=[];
for(const [study,suffix,view] of studies){
  const {runs,...info}=loadApproved(process.argv[2],study,suffix,60,view);
  const won=group(),incomplete=group(),inventory=[];
  for(const {code,episodes}of runs)for(const e of episodes){
    const v=e.won?won:incomplete,n=e.steps.length;
    v.episodes++;v.actions+=n;v.restored+=e.restored;
    const {openReturn=[],released=[]}=alerts(e);
    const either=[...openReturn,...released],both=openReturn.filter(i=>released.includes(i));
    inventory.push([code,e.level,n,openReturn,released]);
    for(const [k,times] of Object.entries({openReturn,released,either,both})){
      if(!times.length)continue;
      const start=Math.min(...times);
      v[k].total++;v[k].early+=+(start<n/2);v[k].remaining+=n-start;
    }
  }
  rows.push({study,view,...info,won,incomplete,events:digest(inventory)});
  console.log(study,view,...[won,incomplete].map(v=>[v.episodes,v.openReturn.total,v.released.total,v.either.total,v.both.total,v.released.early].join('/')));
}
assert.equal(rows[0].won.episodes,400);
save(process.argv[3],{scope:'Two fixed warning definitions from U419b on archived transformed teachers and a different native intervention. Each source is controlled separately. Same admitted identities in several views. Counterfactual timing of a warning is not an effect on decisions.',rows});
