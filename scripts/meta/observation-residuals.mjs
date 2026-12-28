import {survey} from './observation-challenge.mjs';
import {save} from './principles.mjs';
import {ObservationLab} from '../../src/gsa/observation-lab.mjs';
import M51 from '../../docs/meta/M51-checkpoint.json' with {type:'json'};
import M54 from '../../docs/meta/M54.json' with {type:'json'};
import pool from '../../docs/meta/M54-pool.json' with {type:'json'};

// Only after the frozen evaluation. Reopen the archived public branches.
// Measure available alternatives before consulting their outcomes.
const menu=[];
for(const t of pool.cases)menu.push(await survey(t,M51.observations));
const rows=[];
const lab=new ObservationLab(M51.observations);
for(;;){
  const choice=lab.choose(menu);
  if(!choice)break;
  const event=menu.find(e=>e.source===choice.source);
  const {arms}=M54.rows.find(t=>t.source===event.source);
  const review=lab.record({...event,usual:arms.usual.path.slice(1),alternative:arms.alternative.path.slice(1)});
  if(review.changed||review.gain)console.log(choice.source.slice(0,7),review.changed,review.gain,review.after.phase);
  rows.push({choice,review});
}
const final=lab.checkpoint(),audit=lab.audit();
console.log('remaining',audit.unresolved.length,'of',audit.pairs.length,JSON.stringify(lab.state().rule),lab.state().confirmed);
save('M55',{rows,final,state:lab.state(),unresolved:audit.unresolved});
